import slugify from "@sindresorhus/slugify";
import { listingCounts, MIN_INDEXABLE_LISTING_POSTS, readPublishedPosts } from "../lib/listing-index.js";
import site from "./_data/site.js";

const categorySlug = new Map(site.categories.map((category) => [category.name, category.slug]));

export const data = {
  permalink: "/_redirects",
  eleventyExcludeFromCollections: true,
  sitemapIgnore: true,
};

export function render() {
  const posts = readPublishedPosts();
  const counts = listingCounts(posts);
  const tagCategory = new Map();
  for (const post of posts) {
    const category = post.data.category;
    for (const tag of post.data.tags || []) {
      if (typeof tag !== "string" || !tag.trim() || tag === "post") continue;
      const key = tag.trim();
      if (!tagCategory.has(key)) tagCategory.set(key, category);
    }
  }

  const lines = ["# One story tags redirect to the section that story belongs to."];
  const slugs = [];
  for (const [tag, count] of counts.tags) {
    if (count >= MIN_INDEXABLE_LISTING_POSTS) continue;
    const slug = slugify(tag, { decamelize: false });
    const dest = categorySlug.get(tagCategory.get(tag));
    if (!slug || !dest) continue;
    slugs.push([slug, dest]);
  }
  slugs.sort((a, b) => a[0].localeCompare(b[0], "en"));
  for (const [slug, dest] of slugs) {
    lines.push(`/tags/${slug} /category/${dest}/ 301`);
    lines.push(`/tags/${slug}/ /category/${dest}/ 301`);
  }
  return `${lines.join("\n")}\n`;
}
