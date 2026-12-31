import assert from "node:assert/strict";
import { test } from "node:test";
import salesTax from "../src/_data/salesTax.js";
import { buildCrumbs } from "../lib/structured-data.js";
import site from "../src/_data/site.js";

test("every state row has an https official source", () => {
  assert.equal(salesTax.states.length, 51);
  for (const row of salesTax.states) {
    assert.ok(row.name, "state name");
    assert.match(row.source.url, /^https:\/\//);
    assert.ok(row.source.title);
    assert.ok(row.source.publisher);
    assert.equal(row.source.date, salesTax.checked);
    assert.ok(row.localStack);
  }
});

test("city pages only include verified combined rates", () => {
  assert.ok(salesTax.cities.length >= 15);
  for (const city of salesTax.cities) {
    assert.ok(city.combinedRate, city.slug);
    assert.match(city.combinedRate, /\d/);
    assert.match(city.source.url, /^https:\/\//);
    assert.ok(city.breakdown);
    assert.ok(city.state);
  }
  assert.ok(salesTax.cities.some((city) => city.slug === "new-york-city" && city.combinedRate === "8.875%"));
  assert.ok(salesTax.cities.some((city) => city.slug === "los-angeles" && city.combinedRate === "10.25%"));
  assert.ok(salesTax.cities.some((city) => city.slug === "milwaukee" && city.combinedRate === "7.9%"));
  assert.ok(salesTax.cities.some((city) => city.slug === "charlotte" && city.combinedRate === "8.25%"));
});

test("verified state rates include California, Texas, and Delaware none", () => {
  const byName = Object.fromEntries(salesTax.states.map((row) => [row.name, row]));
  assert.equal(byName.California.stateRate, "7.25%");
  assert.equal(byName.Texas.stateRate, "6.25%");
  assert.equal(byName.Pennsylvania.stateRate, "6%");
  assert.equal(byName.Delaware.stateRate, "None");
  assert.equal(byName.Kentucky.stateRate, "6%");
  assert.equal(byName.Michigan.stateRate, "6%");
});

test("sales tax breadcrumbs nest under the hub", () => {
  const hub = buildCrumbs({ kind: "sales-tax", title: "U.S. sales tax rates", page: { url: "/sales-tax/" } }, site);
  assert.equal(hub.at(-1).name, "Sales tax rates");
  const city = buildCrumbs(
    { kind: "sales-tax", title: "New York City sales tax rate", page: { url: "/sales-tax/cities/new-york-city/" } },
    site,
  );
  assert.equal(city[1].name, "Sales tax rates");
  assert.equal(city[1].url.includes("/sales-tax/"), true);
  assert.equal(city[2].name, "New York City sales tax rate");
});

test("no invented ZIP database fields", () => {
  const blob = JSON.stringify(salesTax);
  assert.doesNotMatch(blob, /zipCode|zip_code|postalCode/i);
});
