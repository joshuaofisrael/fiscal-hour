import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import matter from "gray-matter";
import { redirectLines } from "../src/redirects.11ty.js";

const root = path.resolve(import.meta.dirname, "..");
const manifest = JSON.parse(
  fs.readFileSync(path.join(root, "archive/retired-market-briefs/manifest.json"), "utf8"),
);

test("retired notes stay in the archive and redirect to a weekly brief", () => {
  const lines = redirectLines(manifest);
  const slugs = manifest.briefs.flatMap((brief) => brief.retired);
  assert.equal(slugs.length, 47);
  for (const brief of manifest.briefs) {
    const live = path.join(root, "src/content/posts", `${brief.slug}.md`);
    assert.equal(fs.existsSync(live), true, brief.slug);
    for (const slug of brief.retired) {
      const archived = path.join(root, "archive/retired-market-briefs", `${slug}.md`);
      const published = path.join(root, "src/content/posts", `${slug}.md`);
      assert.equal(fs.existsSync(archived), true, slug);
      assert.equal(fs.existsSync(published), false, slug);
      assert.ok(lines.includes(`/articles/${slug}/ /articles/${brief.slug}/ 301`), slug);
    }
  }
});

test("weekly brief prose does not use a hyphen or a dash", () => {
  for (const brief of manifest.briefs) {
    const file = path.join(root, "src/content/posts", `${brief.slug}.md`);
    const parsed = matter(fs.readFileSync(file, "utf8"));
    const chunks = [
      parsed.data.title,
      parsed.data.description,
      parsed.data.hero?.alt,
      ...(parsed.data.images || []).map((image) => image.alt),
      parsed.content.replace(/\[[^\]]*\]\([^)]*\)/g, " ").replace(/https?:\/\/\S+/g, " "),
    ];
    for (const chunk of chunks) {
      assert.equal(/[-–—]/.test(String(chunk)), false, `${brief.slug}: ${String(chunk).slice(0, 80)}`);
    }
  }
});
