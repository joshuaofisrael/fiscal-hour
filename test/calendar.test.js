import assert from "node:assert/strict";
import { test } from "node:test";
import releaseCalendar from "../src/_data/releaseCalendar.js";
import { rowsToCsv } from "../lib/release-csv.js";
import { insertReadNext, renderNextReads } from "../lib/next-reads.js";
import { annotateReleaseRows } from "../lib/release-status.js";

const seriesOrder = releaseCalendar.seriesOrder;

test("the release calendar copies the checked agency dates and no others", () => {
  const byKey = (series, date) =>
    releaseCalendar.rows.find((row) => row.series === series && row.release_date === date);
  assert.equal(byKey("CPI", "2026-12-10").reference_period, "November 2026");
  assert.equal(byKey("CPI", "2026-12-10").status, "released");
  assert.equal(byKey("CPI", "2027-01-13").reference_period, "December 2026");
  assert.equal(byKey("CPI", "2026-12-10").release_time, "8:30 a.m.");
  assert.equal(byKey("Jobs report", "2026-12-04").status, "released");
  assert.equal(byKey("PCE", "2026-12-23").status, "released");
  assert.equal(byKey("PCE", "2027-01-28").reference_period, "December 2026");
  assert.equal(byKey("GDP", "2026-12-23").status, "released");
  assert.equal(byKey("GDP", "2027-01-28").event.includes("advance estimate"), true);
  assert.equal(byKey("PMMS", "2026-12-17").status, "released");
  assert.equal(byKey("PMMS", "2026-12-24").status, "released");
  assert.equal(byKey("PMMS", "2026-12-31").release_time, "12:00 p.m. ET");
  assert.equal(byKey("FOMC", "2026-12-09").status, "released");
  assert.equal(byKey("FOMC", "2026-12-30").event, "FOMC minutes");
  assert.equal(byKey("FOMC", "2026-12-09").release_time, "2:00 p.m.");
  assert.equal(releaseCalendar.rows.some((row) => row.series === "GDP" && row.release_date.startsWith("2027")), true);
  assert.equal(releaseCalendar.rows.every((row) => row.source_url.startsWith("https://")), true);
  assert.equal(releaseCalendar.faq.length, 4);
  assert.equal(releaseCalendar.checked, "2027-01-01");
  assert.equal(releaseCalendar.officialSources.length >= 6, true);
});

test("upcoming and past labels are computed from the current date, not hardcoded next flags", () => {
  const seed = releaseCalendar.rows.map(({ next, status, ...row }) => ({
    ...row,
    status: status === "tentative" ? "tentative" : "scheduled",
  }));
  const afterNewYear = annotateReleaseRows(seed, "2027-01-01T12:00:00-05:00", seriesOrder);
  const byKey = (series, date) => afterNewYear.find((row) => row.series === series && row.release_date === date);

  assert.equal(byKey("FOMC", "2026-12-30").status, "released");
  assert.equal(byKey("FOMC", "2026-12-30").next, false);
  assert.equal(byKey("PMMS", "2026-12-31").status, "released");
  assert.equal(byKey("PMMS", "2026-12-31").next, false);
  assert.equal(byKey("PMMS", "2027-01-07").next, true);
  assert.equal(byKey("FOMC", "2027-01-27").next, true);
  assert.equal(byKey("CPI", "2027-01-13").next, true);
  assert.equal(byKey("Jobs report", "2027-01-08").next, true);
  assert.equal(byKey("PCE", "2027-01-28").next, true);
  assert.equal(byKey("GDP", "2027-01-28").next, true);

  const beforeMinutes = annotateReleaseRows(seed, "2026-12-29T12:00:00-05:00", seriesOrder);
  assert.equal(
    beforeMinutes.find((row) => row.series === "FOMC" && row.release_date === "2026-12-30").next,
    true,
  );
  assert.equal(
    beforeMinutes.find((row) => row.series === "PMMS" && row.release_date === "2026-12-31").next,
    true,
  );
});

test("the csv is the same rows as the page data", () => {
  const csv = rowsToCsv(releaseCalendar.rows);
  assert.match(csv.split("\n")[0], /^series,agency,/);
  assert.equal(csv.trim().split("\n").length, releaseCalendar.rows.length + 1);
  assert.match(csv, /2027-01-28/);
  assert.match(csv, /2026-12-31/);
  assert.match(csv, /2027-01-13/);
  assert.doesNotMatch(csv, /price target|you should buy/i);
});

test("background reads are inserted once, after the third paragraph", () => {
  const html = "<p>One</p><p>Two</p><p>Three</p><p>Four</p>";
  const out = insertReadNext(html, [{ url: "/calendar/", title: "Calendar", src: "" }]);
  assert.ok(out.includes("Three</p><aside"));
  assert.ok(out.indexOf("Four</p>") > out.indexOf("background-heading"));
  assert.equal(out.match(/id="background-heading"/g).length, 1);
  const rendered = renderNextReads(
    [{ url: "/a/", title: 'Tom & "Jerry"', src: "nope" }],
    "/",
    { heading: "Related stories", id: "related-heading" },
  );
  assert.match(rendered, /Tom &amp; &quot;Jerry&quot;/);
  assert.match(rendered, /id="related-heading"/);
  assert.doesNotMatch(rendered, /<img/);
});
