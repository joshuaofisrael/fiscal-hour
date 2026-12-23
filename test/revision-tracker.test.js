import assert from "node:assert/strict";
import { test } from "node:test";
import revisionTracker from "../src/_data/revisionTracker.js";
import { rowsToCsv } from "../lib/revision-csv.js";
import { buildGraph } from "../lib/structured-data.js";
import site from "../src/_data/site.js";

test("GDP rows keep first, previous and latest vintages in annual-rate units", () => {
  const q3 = revisionTracker.gdp.find((row) => row.period === "2026-Q3");
  assert.equal(q3.initial_value, 3.4);
  assert.equal(q3.initial_release_date, "2026-10-29");
  assert.equal(q3.previous_value, 4.3);
  assert.equal(q3.latest_value, 4.3);
  assert.equal(q3.latest_release_date, "2026-12-23");
  assert.equal(q3.revision, 0.9);
  const q1 = revisionTracker.gdp.find((row) => row.period === "2026-Q1");
  assert.equal(q1.initial_value, 2.0);
  assert.equal(q1.latest_value, 2.5);
  assert.equal(q1.latest_label, "2026 annual update");
  assert.equal(revisionTracker.gdp.every((row) => row.unit.includes("annual rate")), true);
});

test("payroll rows keep first prints and later BLS revisions in thousands of jobs", () => {
  const october = revisionTracker.payrolls.find((row) => row.period === "2026-10");
  assert.equal(october.initial_value, 165);
  assert.equal(october.latest_value, 144);
  assert.equal(october.revision, -21);
  const november = revisionTracker.payrolls.find((row) => row.period === "2026-11");
  assert.equal(november.initial_value, -6);
  assert.equal(november.latest_value, -6);
  const september = revisionTracker.payrolls.find((row) => row.period === "2026-09");
  assert.equal(september.initial_value, 29);
  assert.equal(september.previous_value, 60);
  assert.equal(september.latest_value, 3);
  assert.equal(
    revisionTracker.payrolls.every((row) => row.unit.includes("thousands of jobs")),
    true,
  );
});

test("the csv matches the tracker rows and does not include CPI or PCE", () => {
  const csv = rowsToCsv(revisionTracker.rows);
  assert.match(csv.split("\n")[0], /^series,period,period_label,unit,/);
  assert.equal(csv.trim().split("\n").length, revisionTracker.rows.length + 1);
  assert.match(csv, /2026-Q3/);
  assert.match(csv, /2026-10/);
  assert.doesNotMatch(csv, /\bCPI\b|\bPCE\b/);
  assert.doesNotMatch(csv, /price target|you should buy|trading signal/i);
  assert.equal(revisionTracker.rows.every((row) => row.source_url.startsWith("https://")), true);
  assert.equal(revisionTracker.faq.some((item) => /CPI and PCE/.test(item.question)), true);
});

test("the revision tracker dataset points at its csv", () => {
  const graph = buildGraph(
    {
      kind: "revision-tracker",
      title: "Revision tracker",
      description: "First versus latest.",
      updatedAt: "2026-12-23",
      page: { url: "/data/revision-tracker/" },
    },
    site,
  );
  const dataset = graph["@graph"].find((node) => node["@type"] === "Dataset");
  assert.equal(dataset.distribution.contentUrl, "https://fiscalhour.com/data/revision-tracker/revisions.csv");
});
