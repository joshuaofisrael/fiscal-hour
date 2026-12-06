import fs from "node:fs";
import site from "./src/_data/site.js";
import { coerceDate, formatDisplayDate, isFreshNews, isFutureDated, toIso, toRfc822 } from "./lib/dates.js";
import { freshNewsPosts, renderNewsSitemap } from "./lib/news-sitemap.js";
import { absoluteUrl, pathPrefixFromSiteUrl, prefixRootUrls } from "./lib/site-url.js";
import { buildCrumbs, renderBreadcrumbNav, renderJsonLd } from "./lib/structured-data.js";
import { figureCaption, imageFilesReady, insertBodyImages } from "./lib/article-images.js";
import { metaDescription } from "./lib/meta-description.js";
import { formatValidationErrors, validatePostsDir } from "./lib/validate-posts.js";
import { enforceLegalGate, hasImageRecord, isHeldPost, keepImage, keepImages } from "./lib/legal-gate.js";
import { coveragePlan, relatedPosts, relatedStories } from "./lib/related.js";
import { asReads, insertReadNext, renderNextReads } from "./lib/next-reads.js";
import { adsenseEnabled, adsensePublisherId } from "./lib/ads.js";
import { isSitemapEntry, MIN_INDEXABLE_LISTING_POSTS } from "./lib/listing-index.js";

const pathPrefix = pathPrefixFromSiteUrl(site.url);
const includeDrafts = process.env.ELEVENTY_ENV === "development";

function isUnreleased(post) {
  if (includeDrafts) return false;
  return isFutureDated(post?.data?.publishAt || post?.data?.date || post?.date);
}


function publishMs(post) {
  // Prefer publishAt, then frontmatter date, then Eleventy's page date.
  // Date-only values stay midnight UTC so they are not wrongly treated as future.
  const raw = post?.data?.publishAt || post?.data?.date || post?.date;
  const when = coerceDate(raw);
  return when ? when.getTime() : 0;
}

function byNewestPublish(a, b) {
  const delta = publishMs(b) - publishMs(a);
  if (delta) return delta;
  // Deterministic tie-break only when timestamps match exactly.
  return String(b.page?.inputPath || b.inputPath || "").localeCompare(
    String(a.page?.inputPath || a.inputPath || ""),
  );
}


function pageContext(bound) {
  const data = bound?.ctx ?? bound ?? {};
  return { ...data, page: bound?.page || data.page };
}

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/assets", {
    filter: (filePath) => !/[\\/]fixture-[^\\/]+\.(webp|avif)$/.test(filePath),
  });
  eleventyConfig.addPassthroughCopy({ CNAME: "CNAME" });
  eleventyConfig.addPassthroughCopy({ "BingSiteAuth.xml": "BingSiteAuth.xml" });
  eleventyConfig.addWatchTarget("src/assets");

  eleventyConfig.addFilter("displayDate", formatDisplayDate);
  eleventyConfig.addFilter("isoDate", toIso);
  eleventyConfig.addFilter("rfc822", toRfc822);
  eleventyConfig.addFilter("isFreshNews", (value) => isFreshNews(value));
  eleventyConfig.addFilter("freshNewsPosts", (posts) => freshNewsPosts(posts));
  eleventyConfig.addShortcode("newsSitemap", function (posts) {
    return renderNewsSitemap({ posts, site });
  });
  eleventyConfig.addFilter("absoluteUrl", (pageUrl) => absoluteUrl(site.url, pageUrl || "/"));
  eleventyConfig.addFilter("limit", (items, count) => (items || []).slice(0, count));
  eleventyConfig.addFilter("whereCategory", (posts, name) =>
    (posts || []).filter((post) => post.data.category === name),
  );
  eleventyConfig.addFilter("whereTag", (posts, tag) =>
    (posts || []).filter((post) => (post.data.tags || []).includes(tag)),
  );
  eleventyConfig.addFilter("categorySlug", (name) => {
    const desk = site.categories.find((category) => category.name === name);
    return desk?.slug || "";
  });
  eleventyConfig.addFilter("insertBodyImages", (html, images) =>
    insertBodyImages(html, images, pathPrefix),
  );
  eleventyConfig.addFilter("imageFilesReady", imageFilesReady);
  eleventyConfig.addFilter("figureCaption", figureCaption);
  eleventyConfig.addFilter("safeHttpUrl", (value) => {
    const url = String(value ?? "").trim();
    return /^https?:\/\/\S+$/i.test(url) ? url : "";
  });
  eleventyConfig.addFilter("dek", (data) => {
    if (data && typeof data === "object") {
      return String(data.description || data.summary || "").trim();
    }
    return String(data ?? "").trim();
  });
  eleventyConfig.addFilter("pageTitle", function (title) {
    const pageUrl = this.page?.url || "/";
    if (pageUrl === pathPrefix) return `${site.name} — ${site.tagline}`;
    const full = `${title || site.name} — ${site.name}`;
    if (full.length <= 60) return full;
    const bare = String(title || site.name);
    if (bare.length <= 60) return bare;
    const cut = bare.slice(0, 59);
    return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,:;–—-]+$/, "")}…`;
  });
  eleventyConfig.addFilter("metaDescription", (summary) => metaDescription(summary, site.description));
  eleventyConfig.addFilter("relatedPosts", (posts, current) => relatedStories(posts, current, 8));
  eleventyConfig.addFilter("asReads", (posts) => asReads(posts));
  eleventyConfig.addFilter("slice", (items, start, end) => {
    const list = Array.isArray(items) ? items : [];
    const from = Number(start) || 0;
    return end === undefined || end === null ? list.slice(from) : list.slice(from, Number(end));
  });
  eleventyConfig.addFilter("nextReadsHtml", (reads, heading, id) =>
    renderNextReads(reads, pathPrefix, { heading, id }),
  );
  eleventyConfig.addFilter("insertReadNext", (html, reads, heading) =>
    insertReadNext(html, reads, pathPrefix, { heading }),
  );
  eleventyConfig.addFilter("coveragePlan", (posts, current) => coveragePlan(posts, current));
  eleventyConfig.addFilter("sitemapEntry", (item) => isSitemapEntry(item));
  eleventyConfig.addFilter("keptImage", (image) => keepImage(image));
  eleventyConfig.addFilter("keptImages", (images) => keepImages(images));
  eleventyConfig.addFilter("hasProvenance", (src) => hasImageRecord(src));
  eleventyConfig.addFilter("newsroomPosts", (posts) =>
    (posts || [])
      .filter((post) => post.data.draft !== true && post.data.sample !== true && !isHeldPost(post.inputPath))
      .filter((post) => !isUnreleased(post))
      .sort(byNewestPublish),
  );

  eleventyConfig.addShortcode("structuredData", function () {
    return renderJsonLd(pageContext(this), site);
  });
  eleventyConfig.addShortcode("breadcrumbNav", function () {
    return renderBreadcrumbNav(buildCrumbs(pageContext(this), site));
  });

  eleventyConfig.addCollection("posts", (api) =>
    api
      .getFilteredByGlob("src/content/posts/**/*.md")
      .filter((post) => includeDrafts || post.data.draft !== true)
      .filter((post) => includeDrafts || !isHeldPost(post.inputPath))
      .filter((post) => !isUnreleased(post))
      .sort(byNewestPublish),
  );
  eleventyConfig.addCollection("publishedPosts", (api) =>
    api
      .getFilteredByGlob("src/content/posts/**/*.md")
      .filter((post) => post.data.draft !== true && post.data.sample !== true && !isHeldPost(post.inputPath))
      .filter((post) => !isUnreleased(post))
      .sort(byNewestPublish),
  );
  eleventyConfig.addCollection("publicTagList", (api) => {
    const tags = new Map();
    for (const post of api.getFilteredByGlob("src/content/posts/**/*.md")) {
      if (post.data.draft === true || post.data.sample === true || isHeldPost(post.inputPath)) continue;
      if (isUnreleased(post)) continue;
      for (const tag of post.data.tags || []) {
        if (typeof tag !== "string" || !tag.trim() || tag === "post") continue;
        const key = tag.trim();
        tags.set(key, (tags.get(key) || 0) + 1);
      }
    }
    return [...tags.entries()]
      .filter(([, count]) => count >= MIN_INDEXABLE_LISTING_POSTS)
      .map(([tag]) => tag)
      .sort((a, b) => a.localeCompare(b, "en"));
  });

  eleventyConfig.addTransform("prefix-root-urls", (content, outputPath) => {
    if (!outputPath || !outputPath.endsWith(".html")) return content;
    return prefixRootUrls(content, pathPrefix);
  });

  eleventyConfig.on("eleventy.before", () => {
    const expectedHost = new URL(site.url).hostname;
    const cname = fs.readFileSync("CNAME", "utf8").trim();
    if (cname !== expectedHost) {
      throw new Error(`CNAME must contain ${expectedHost} so it matches site.url. Found: ${cname}`);
    }
    if (adsenseEnabled(site.adsenseClient) !== Boolean(adsensePublisherId(site.adsenseClient))) {
      throw new Error("AdSense client id does not match its publisher id.");
    }
    if (site.gaMeasurementId && !/^G-[A-Z0-9]+$/.test(site.gaMeasurementId)) {
      throw new Error(`gaMeasurementId must look like G-XXXXXXXX. Found: ${site.gaMeasurementId}`);
    }
    enforceLegalGate();
    const dir = process.env.POSTS_DIR || "src/content/posts";
    const result = validatePostsDir(dir);
    if (!result.ok) {
      throw new Error(`Published articles failed the sources check:\n${formatValidationErrors(result)}`);
    }
    for (const warning of result.warnings) console.warn(`Source check warning: ${warning}`);
  });

  return {
    pathPrefix,
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
    templateFormats: ["md", "njk", "html", "11ty.js"],
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data",
    },
  };
}
