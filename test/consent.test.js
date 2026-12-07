import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { test } from "node:test";

const source = fs.readFileSync(path.resolve(import.meta.dirname, "../src/assets/js/consent.js"), "utf8");
const head = fs.readFileSync(path.resolve(import.meta.dirname, "../src/_includes/partials/head.njk"), "utf8");
const REGION = ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH"];

function harness({ choice, defineGtag = true } = {}) {
  const timeline = [];
  const storage = new Map();
  if (choice) storage.set("fiscalhour-analytics-consent", choice);
  const banner = {
    id: "consent-banner",
    hidden: true,
    contains() {
      return false;
    },
  };
  const buttons = {};
  for (const id of ["consent-accept", "consent-decline", "consent-withdraw", "consent-allow"]) {
    buttons[id] = { id, parentNode: banner };
  }
  const listeners = {};
  const document = {
    getElementById(id) {
      if (id === "consent-banner") return banner;
      if (id === "main") return { focus() {} };
      return null;
    },
    createElement() {
      return { async: false, src: "" };
    },
    head: {
      appendChild(node) {
        timeline.push(["script", node.src]);
      },
    },
    addEventListener(type, fn) {
      listeners[type] = fn;
    },
    activeElement: null,
  };
  const sandbox = {
    document,
    localStorage: {
      getItem: (key) => (storage.has(key) ? storage.get(key) : null),
      setItem: (key, value) => storage.set(key, String(value)),
    },
  };
  sandbox.window = { dataLayer: [], document };
  if (defineGtag) {
    sandbox.window.gtag = function () {
      timeline.push(["gtag", Array.from(arguments)]);
    };
  }
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox);
  return {
    banner,
    storage,
    timeline,
    dataLayer: sandbox.window.dataLayer,
    click(id) {
      listeners.click({ target: buttons[id] });
    },
  };
}

function gtagCalls(timeline) {
  return timeline.filter((entry) => entry[0] === "gtag").map((entry) => entry[1]);
}

function plain(value) {
  return JSON.parse(JSON.stringify(value));
}

function runHead({ choice, storageThrows = false } = {}) {
  const inline = head.match(/<script>\n([\s\S]*?)\n<\/script>/)[1].replaceAll("{{ site.gaMeasurementId }}", "G-MYEYDB0G8G");
  const storage = new Map();
  if (choice) storage.set("fiscalhour-analytics-consent", choice);
  const sandbox = {
    localStorage: {
      getItem(key) {
        if (storageThrows) throw new Error("blocked");
        return storage.has(key) ? storage.get(key) : null;
      },
    },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(inline, sandbox);
  return sandbox.dataLayer.map((args) => plain(Array.from(args)));
}

function commandAt(calls, name) {
  return calls.findIndex((call) => call[0] === name);
}

test("a visitor with no choice sees the banner and consent.js does not load the tag", () => {
  const page = harness();
  assert.equal(page.banner.hidden, false);
  assert.deepEqual(gtagCalls(page.timeline), []);
  assert.equal(page.timeline.some((entry) => entry[0] === "script"), false);
});

test("decline stores the choice and denies analytics storage", () => {
  const page = harness();
  page.click("consent-decline");
  assert.equal(page.storage.get("fiscalhour-analytics-consent"), "declined");
  assert.equal(page.banner.hidden, true);
  assert.deepEqual(plain(gtagCalls(page.timeline)), [["consent", "update", { analytics_storage: "denied" }]]);
  assert.equal(page.timeline.some((entry) => entry[0] === "script"), false);
});

test("accept stores the choice and grants analytics storage without injecting gtag.js", () => {
  const page = harness();
  page.click("consent-accept");
  assert.equal(page.storage.get("fiscalhour-analytics-consent"), "accepted");
  assert.equal(page.banner.hidden, true);
  assert.deepEqual(plain(gtagCalls(page.timeline)), [["consent", "update", { analytics_storage: "granted" }]]);
  assert.equal(gtagCalls(page.timeline).some((call) => call[0] === "config"), false);
  assert.equal(page.timeline.some((entry) => entry[0] === "script"), false);
});

test("a remembered choice hides the banner and leaves the tag load to the head", () => {
  for (const choice of ["accepted", "declined"]) {
    const page = harness({ choice });
    assert.equal(page.banner.hidden, true);
    assert.deepEqual(gtagCalls(page.timeline), []);
    assert.equal(page.timeline.some((entry) => entry[0] === "script"), false);
  }
});

test("withdraw stores a decline and denies analytics storage", () => {
  const page = harness({ choice: "accepted" });
  page.click("consent-withdraw");
  assert.equal(page.storage.get("fiscalhour-analytics-consent"), "declined");
  assert.equal(page.timeline.some((entry) => entry[0] === "script"), false);
  const updates = gtagCalls(page.timeline).filter((call) => call[0] === "consent" && call[1] === "update");
  assert.deepEqual(plain(updates), [["consent", "update", { analytics_storage: "denied" }]]);
});

test("allowing analytics from the privacy control grants storage and does not inject the tag", () => {
  const page = harness({ choice: "declined" });
  page.click("consent-allow");
  assert.equal(page.storage.get("fiscalhour-analytics-consent"), "accepted");
  page.click("consent-allow");
  const updates = gtagCalls(page.timeline).filter((call) => call[0] === "consent" && call[1] === "update");
  assert.deepEqual(
    updates.map((call) => plain(call[2])),
    [{ analytics_storage: "granted" }, { analytics_storage: "granted" }],
  );
  assert.equal(page.timeline.some((entry) => entry[0] === "script"), false);
});

test("consent updates never grant ad storage", () => {
  const page = harness();
  page.click("consent-accept");
  page.click("consent-decline");
  page.click("consent-withdraw");
  for (const call of gtagCalls(page.timeline)) {
    const params = call[2] || {};
    assert.notEqual(params.ad_storage, "granted");
    assert.notEqual(params.ad_user_data, "granted");
    assert.notEqual(params.ad_personalization, "granted");
  }
});

test("a missing gtag queues the update and does not set a denied default", () => {
  const page = harness({ defineGtag: false });
  page.click("consent-decline");
  const calls = page.dataLayer.map((args) => plain(Array.from(args)));
  assert.deepEqual(calls, [["consent", "update", { analytics_storage: "denied" }]]);
  assert.equal(page.timeline.some((entry) => entry[0] === "script"), false);
});

test("the head snippet denies the EEA first, then grants analytics elsewhere", () => {
  const calls = runHead();
  assert.equal(calls[0][0], "consent");
  assert.equal(calls[0][1], "default");
  assert.deepEqual(calls[0][2].region, REGION);
  assert.equal(calls[0][2].analytics_storage, "denied");
  assert.equal(calls[0][2].ad_storage, "denied");
  assert.equal(calls[0][2].ad_user_data, "denied");
  assert.equal(calls[0][2].ad_personalization, "denied");
  assert.equal(calls[0][2].wait_for_update, 500);
  assert.equal(calls[1][1], "default");
  assert.equal(calls[1][2].analytics_storage, "granted");
  assert.equal(calls[1][2].ad_storage, "denied");
  assert.equal(Object.hasOwn(calls[1][2], "region"), false);
  assert.equal(commandAt(calls, "config") > 1, true);
  assert.deepEqual(calls.find((call) => call[0] === "config"), ["config", "G-MYEYDB0G8G"]);
  assert.equal(calls.some((call) => call[0] === "consent" && call[1] === "update"), false);
});

test("a stored decline updates analytics storage to denied before config", () => {
  const calls = runHead({ choice: "declined" });
  const updateAt = calls.findIndex((call) => call[0] === "consent" && call[1] === "update");
  const configAt = commandAt(calls, "config");
  assert.ok(updateAt !== -1 && updateAt < configAt);
  assert.deepEqual(calls[updateAt][2], { analytics_storage: "denied" });
  assert.equal(
    calls.filter((call) => call[0] === "consent" && call[1] === "update" && call[2].analytics_storage === "granted").length,
    0,
  );
});

test("a stored accept grants analytics storage before config", () => {
  const calls = runHead({ choice: "accepted" });
  const updateAt = calls.findIndex((call) => call[0] === "consent" && call[1] === "update");
  const configAt = commandAt(calls, "config");
  assert.ok(updateAt !== -1 && updateAt < configAt);
  assert.deepEqual(calls[updateAt][2], { analytics_storage: "granted" });
});

test("a blocked consent read still configures the tag without an update", () => {
  const calls = runHead({ storageThrows: true });
  assert.equal(calls.some((call) => call[1] === "update"), false);
  assert.deepEqual(calls.find((call) => call[0] === "config"), ["config", "G-MYEYDB0G8G"]);
});
