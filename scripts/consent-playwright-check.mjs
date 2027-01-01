import { chromium } from "playwright";
import fs from "node:fs";

const TRACKING =
  /googletagmanager|google-analytics|pagead2|adsbygoogle|doubleclick|fundingchoices|googleads|cloudflareinsights\.com\/beacon/i;

function classify(url) {
  return TRACKING.test(url) ? "nonessential" : "other";
}

async function snapshot(page, label) {
  const cookies = await page.context().cookies();
  const localStorage = await page.evaluate(() => {
    const out = {};
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      out[key] = localStorage.getItem(key);
    }
    return out;
  });
  return { label, cookies: cookies.map((c) => ({ name: c.name, domain: c.domain })), localStorage };
}

async function runContext({ name, locale, timezoneId, baseURL, gpc = false }) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    locale,
    timezoneId,
    extraHTTPHeaders: gpc ? { "Sec-GPC": "1" } : undefined,
  });
  if (gpc) {
    await context.addInitScript(() => {
      Object.defineProperty(Navigator.prototype, "globalPrivacyControl", {
        get: () => true,
      });
    });
  }
  const page = await context.newPage();
  const requests = [];
  page.on("request", (req) => {
    const url = req.url();
    if (classify(url) === "nonessential") requests.push({ stage: currentStage, url });
  });

  let currentStage = "first-load";
  await page.goto(baseURL, { waitUntil: "networkidle" });
  const first = await snapshot(page, "first-load");
  const beforeScripts = await page.evaluate(() =>
    [...document.querySelectorAll("script[src]")].map((n) => n.src),
  );

  currentStage = "after-reject";
  if (await page.locator("#consent-decline").isVisible().catch(() => false)) {
    await page.click("#consent-decline");
    await page.waitForTimeout(500);
  } else if (gpc) {
    // GPC path already stored a decline and hid the banner.
  }
  const afterReject = await snapshot(page, "after-reject");

  currentStage = "after-withdraw";
  await page.goto(new URL("/privacy/", baseURL).toString(), { waitUntil: "networkidle" });
  if (await page.locator("#consent-withdraw").isVisible().catch(() => false)) {
    await page.click("#consent-withdraw");
    await page.waitForTimeout(500);
  }
  const afterWithdraw = await snapshot(page, "after-withdraw");

  currentStage = "after-accept";
  await page.goto(new URL("/privacy/", baseURL).toString(), { waitUntil: "networkidle" });
  if (await page.locator("#consent-allow").isVisible().catch(() => false)) {
    await page.click("#consent-allow");
  } else {
    await page.evaluate(() => localStorage.setItem("fiscalhour-analytics-consent", "accepted"));
    await page.reload({ waitUntil: "networkidle" });
  }
  await page.waitForTimeout(1500);
  const afterAccept = await snapshot(page, "after-accept");

  await browser.close();
  return {
    name,
    locale,
    timezoneId,
    gpc,
    baseURL,
    beforeScripts,
    trackingRequests: requests,
    snapshots: { first, afterReject, afterWithdraw, afterAccept },
    note: "Real geo-IP for EEA/UK/CH cannot be simulated; locale/timezone only.",
  };
}

const targets = [
  { name: "local-US", locale: "en-US", timezoneId: "America/New_York", baseURL: "http://127.0.0.1:4173/" },
  { name: "local-EEA-like", locale: "de-DE", timezoneId: "Europe/Berlin", baseURL: "http://127.0.0.1:4173/" },
  { name: "local-GPC", locale: "en-US", timezoneId: "America/New_York", baseURL: "http://127.0.0.1:4173/", gpc: true },
  { name: "live-US", locale: "en-US", timezoneId: "America/New_York", baseURL: "https://fiscalhour.com/" },
  { name: "live-EEA-like", locale: "de-DE", timezoneId: "Europe/Berlin", baseURL: "https://fiscalhour.com/" },
];

const results = [];
for (const target of targets) {
  results.push(await runContext(target));
}

const outPath = "LEGAL_GATE_CONSENT_RESULTS.json";
fs.writeFileSync(outPath, JSON.stringify(results, null, 2));
for (const result of results) {
  const beforeAccept = result.trackingRequests.filter((r) => r.stage !== "after-accept");
  console.log(
    `${result.name}: nonessential before accept/after reject=${beforeAccept.length}; after-accept total tracking hits=${result.trackingRequests.filter((r) => r.stage === "after-accept").length}`,
  );
  if (beforeAccept.length) {
    for (const hit of beforeAccept.slice(0, 8)) console.log("  ", hit.stage, hit.url);
  }
}
console.log("wrote", outPath);
