import fs from "node:fs";
import path from "node:path";

const manifestPath = path.resolve("archive/retired-market-briefs/manifest.json");

export const data = {
  permalink: "/_redirects",
  eleventyExcludeFromCollections: true,
  sitemapIgnore: true,
};

export function redirectLines(manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"))) {
  const lines = ["# Retired short market and company notes redirect to the weekly brief that replaced them."];
  for (const brief of manifest.briefs || []) {
    const target = `/articles/${brief.slug}/`;
    for (const slug of brief.retired || []) {
      lines.push(`/articles/${slug} ${target} 301`);
      lines.push(`/articles/${slug}/ ${target} 301`);
    }
  }
  return lines;
}

export function render() {
  return `${redirectLines().join("\n")}\n`;
}
