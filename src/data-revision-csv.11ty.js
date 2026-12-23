import { rowsToCsv } from "../lib/revision-csv.js";

export const data = {
  permalink: "/data/revision-tracker/revisions.csv",
  eleventyExcludeFromCollections: true,
  sitemapIgnore: true,
};

export function render({ revisionTracker }) {
  return rowsToCsv(revisionTracker.rows);
}
