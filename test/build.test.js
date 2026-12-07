import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import matter from "gray-matter";
import site from "../src/_data/site.js";
import faq from "../src/_data/faq.js";
import { isFreshNews, isFutureDated } from "../lib/dates.js";
import { isThinListing, siteListingCounts } from "../lib/listing-index.js";
import { isHeldPost } from "../lib/legal-gate.js";

const root = path.resolve(import.meta.dirname, "..");
const bin = path.join(root, "node_modules", ".bin", "eleventy");
const EV_INDEXNOW_KEY = "e636da750714fc9967b0f4946b707533";
const ADSENSE_CLIENT = "ca-pub-5681559774142917";

function runEleventy(args, env) {
  return spawnSync(bin, args, {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, ...env },
  });
}

function read(outputDir, file) {
  return fs.readFileSync(path.join(root, outputDir, file), "utf8");
}

function walk(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else files.push(full);
  }
  return files;
}

function decodeAttr(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function listPublishedPosts() {
  const dir = path.join(root, "src/content/posts");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".md") && !name.startsWith("_"))
    .map((name) => {
      const parsed = matter(fs.readFileSync(path.join(dir, name), "utf8"));
      return { file: name.replace(/\.md$/, ""), data: parsed.data };
    })
    .filter((post) => {
      if (post.data.draft === true || post.data.sample === true) return false;
      if (isFutureDated(post.data.publishAt || post.data.date)) return false;
      return !isHeldPost(path.join(dir, `${post.file}.md`));
    });
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function htmlText(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function listingPages(subdir) {
  const dir = path.join(root, "_site", subdir);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => fs.existsSync(path.join(dir, name, "index.html")))
    .map((name) => ({
      slug: name,
      html: fs.readFileSync(path.join(dir, name, "index.html"), "utf8"),
    }));
}

function assertListingRobots(html, thin, label) {
  const robots = html.match(/<meta name="robots" content="([^"]*)">/);
  assert.ok(robots, `${label} robots`);
  const canonical = html.match(/rel="canonical" href="([^"]+)"/);
  assert.ok(canonical, `${label} canonical`);
  const sitemap = read("_site", "sitemap.xml");
  if (thin) {
    assert.equal(robots[1], "noindex,follow", label);
    assert.equal(sitemap.includes(canonical[1]), false, canonical[1]);
  } else {
    assert.equal(robots[1], "index, follow", label);
    assert.equal(sitemap.includes(canonical[1]), true, canonical[1]);
  }
}

test("production build passes and keeps the legal name off the chrome", { timeout: 120000 }, () => {
  const failed = runEleventy(["--output=_site-invalid"], {
    ELEVENTY_ENV: "production",
    POSTS_DIR: "test/fixtures/invalid-posts",
  });
  assert.notEqual(failed.status, 0, failed.stdout + failed.stderr);
  assert.match(`${failed.stdout}\n${failed.stderr}`, /sources/i);

  fs.rmSync(path.join(root, "_site"), { recursive: true, force: true });
  const prod = runEleventy(["--output=_site"], { ELEVENTY_ENV: "production" });
  assert.equal(prod.status, 0, prod.stdout + prod.stderr);

  const postsDir = path.join(root, "src/content/posts");
  for (const name of fs.readdirSync(postsDir).filter((entry) => entry.endsWith(".md"))) {
    const parsed = matter(fs.readFileSync(path.join(postsDir, name), "utf8"));
    if (parsed.data.draft === true || parsed.data.sample === true) continue;
    if (!isFutureDated(parsed.data.publishAt || parsed.data.date)) continue;
    const page = path.join(root, "_site", "articles", name.replace(/\.md$/, ""), "index.html");
    assert.equal(fs.existsSync(page), false, `${name} is still scheduled`);
  }

  const home = read("_site", "index.html");
  const robots = read("_site", "robots.txt");
  const sitemap = read("_site", "sitemap.xml");
  const news = read("_site", "news-sitemap.xml");
  const feed = read("_site", "feed.xml");
  const atom = read("_site", "atom.xml");
  const llms = read("_site", "llms.txt");
  const ads = read("_site", "ads.txt");
  const about = read("_site", "about/index.html");
  const contact = read("_site", "contact/index.html");
  const terms = read("_site", "terms/index.html");
  const privacy = read("_site", "privacy/index.html");
  const disclaimer = read("_site", "disclaimer/index.html");
  const copyright = read("_site", "copyright/index.html");
  const advertising = read("_site", "advertising/index.html");
  const corrections = read("_site", "corrections/index.html");
  const ethics = read("_site", "sources-ethics/index.html");
  const markets = read("_site", "category/markets/index.html");

  assert.equal(read("_site", "CNAME").trim(), "fiscalhour.com");
  assert.equal(read("_site", `${site.indexNowKey}.txt`).trim(), site.indexNowKey);
  assert.notEqual(site.indexNowKey, EV_INDEXNOW_KEY);
  assert.equal(fs.readFileSync(path.join(root, "CNAME"), "utf8").trim(), "fiscalhour.com");

  const published = listPublishedPosts();
  if (published.length === 0) assert.match(home, /No story has been published yet/);
  else assert.doesNotMatch(home, /No story has been published yet/);
  assert.match(home, /FiscalHour/);
  assert.match(home, /Sourced financial news/);
  assert.match(home, /href="\/category\/markets\/"/);
  assert.match(home, /href="\/category\/personal-finance\/"/);
  assert.match(home, /href="\/contact\/"/);
  assert.match(home, />Contact Us</);
  assert.match(home, /href="\/disclaimer\/"/);
  assert.match(home, /Skip to content/);
  assert.match(home, /lang="en"/);
  assert.match(home, new RegExp(`rel="canonical" href="${site.url}/"`));
  assert.match(home, /name="robots" content="index, follow"/);
  assert.match(home, /property="og:title"/);
  assert.match(home, /name="twitter:card" content="summary"/);
  assert.match(home, /NewsMediaOrganization/);
  assert.match(home, /BreadcrumbList/);
  assert.match(home, /FAQPage/);
  assert.doesNotMatch(home, /"sameAs"/);
  assert.doesNotMatch(home, /NewsArticle/);
  assert.match(home, /id="faq-heading"/);
  assert.ok(faq.length >= 5 && faq.length <= 6);
  for (const item of faq) {
    assert.ok(home.includes(item.question), item.question);
    assert.ok(home.includes(item.answer), item.question);
    assert.doesNotMatch(`${item.question} ${item.answer}`, /Joshua|Ventures/);
  }
  const homeJson = JSON.parse(home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const homeFaq = homeJson["@graph"].find((node) => node["@type"] === "FAQPage");
  assert.deepEqual(
    homeFaq.mainEntity.map((item) => item.acceptedAnswer.text),
    faq.map((item) => item.answer),
  );
  assert.equal(Object.hasOwn(homeJson["@graph"].find((node) => node["@type"] === "NewsMediaOrganization"), "sameAs"), false);
  assert.doesNotMatch(home, /Joshua|Ventures|All rights reserved|©/);
  // AdSense detached 21 Nov 2026 until the account is approved (see seo-central/site-seo-rules.md). Do not re-add.
  assert.doesNotMatch(home, /adsbygoogle\.js\?client=/);
  assert.doesNotMatch(home, /name="google-adsense-account"/);
  assert.match(home, /pagead2\.googlesyndication\.com/);
  assert.match(home, /static\.cloudflareinsights\.com/);
  assert.equal(site.gaMeasurementId, "G-MYEYDB0G8G");
  assert.match(home, /data-ga-measurement-id="G-MYEYDB0G8G"/);
  const gtagSrc = `https://www.googletagmanager.com/gtag/js?id=${site.gaMeasurementId}`;
  const head = home.slice(0, home.indexOf("</head>"));
  assert.ok(head.includes(gtagSrc));
  assert.ok(head.indexOf(gtagSrc) < head.indexOf("<title>"));
  const defaults = [...head.matchAll(/gtag\('consent', 'default', \{[\s\S]*?\}\);/g)].map((match) => match[0]);
  assert.equal(defaults.length, 2);
  for (const key of ["ad_storage", "ad_user_data", "ad_personalization", "analytics_storage"]) {
    assert.match(defaults[0], new RegExp(`'${key}': 'denied'`));
  }
  assert.match(defaults[0], /'wait_for_update': 500/);
  for (const code of ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH"]) {
    assert.match(defaults[0], new RegExp(`'${code}'`));
  }
  assert.match(defaults[1], /'analytics_storage': 'granted'/);
  for (const key of ["ad_storage", "ad_user_data", "ad_personalization"]) {
    assert.match(defaults[1], new RegExp(`'${key}': 'denied'`));
  }
  assert.doesNotMatch(defaults[1], /region/);
  const declinedAt = head.indexOf("choice === 'declined'");
  const acceptedAt = head.indexOf("choice === 'accepted'");
  const configAt = head.indexOf(`gtag('config', '${site.gaMeasurementId}')`);
  assert.ok(declinedAt !== -1 && acceptedAt !== -1 && configAt !== -1);
  assert.ok(head.indexOf(defaults[0]) < head.indexOf(defaults[1]));
  assert.ok(head.indexOf(defaults[1]) < declinedAt);
  assert.ok(declinedAt < acceptedAt && acceptedAt < configAt);
  assert.match(head, /fiscalhour-analytics-consent/);
  assert.doesNotMatch(home, /ga-disable-/);
  assert.doesNotMatch(home, /type="text\/plain"/);
  const htmlPages = walk(path.join(root, "_site")).filter((file) => file.endsWith(".html"));
  assert.ok(htmlPages.length > 10);
  for (const file of htmlPages) {
    const pageHtml = fs.readFileSync(file, "utf8");
    const pageHead = pageHtml.slice(0, pageHtml.indexOf("</head>"));
    assert.ok(pageHead.includes(gtagSrc), path.relative(root, file));
    assert.ok(pageHead.includes(`gtag('config', '${site.gaMeasurementId}')`), path.relative(root, file));
  }
  for (const untouched of [feed, atom, sitemap, news, robots, ads, llms]) {
    assert.doesNotMatch(untouched, /googletagmanager\.com/);
  }
  assert.match(home, /id="consent-accept"/);
  assert.match(home, /id="consent-decline"/);
  assert.match(home, />Accept</);
  assert.match(home, />Decline</);
  const bannerAt = home.indexOf('id="consent-banner"');
  assert.ok(bannerAt > home.indexOf("</footer>"));
  const banner = home.slice(bannerAt, home.indexOf("</div>", home.indexOf("consent-actions", bannerAt)));
  assert.doesNotMatch(banner, /Joshua|Ventures|All rights reserved|©/);
  const scriptTags = [...home.matchAll(/<script\b[^>]*>/g)].map((match) => match[0]);
  assert.match(scriptTags.at(-1), /static\.cloudflareinsights\.com\/beacon\.min\.js/);
  assert.match(
    scriptTags.at(-1),
    new RegExp(`data-cf-beacon='\\{"token": "${site.cloudflareAnalyticsToken}"\\}'`),
  );
  assert.match(home, /form-action 'none'/);
  const footer = home.slice(home.indexOf("<footer"));
  assert.doesNotMatch(footer, /©|All rights reserved|Joshua|Ventures/);
  assert.match(footer, /News only, not investment advice/);

  for (const page of [home, about, contact, terms, privacy, disclaimer, copyright, advertising, corrections, ethics, markets]) {
    assert.match(page, /rel="canonical" href="https:\/\/fiscalhour\.com\//);
    assert.match(page, /application\/ld\+json/);
    for (const content of [...page.matchAll(/<meta\s+(?:name="description"|property="og:description"|name="twitter:description")\s+content="([^"]*)"/g)].map(
      (match) => decodeAttr(match[1]),
    )) {
      assert.ok(content.length <= 160, content);
      assert.ok(content.length > 0);
    }
  }

  assert.doesNotMatch(about + corrections + ethics + markets, /Joshua|Ventures/);
  assert.match(ethics, /“X says,” “according to X”/);
  assert.match(ethics, /original/i);
  assert.match(ethics, /brief, and it is attributed/);
  assert.match(ethics, /Opinion, analysis, and speculation are labeled/);
  assert.match(ethics, /AI-generated imagery/);
  assert.match(ethics, /do not recommend buying, selling, or holding/);
  assert.match(disclaimer, /Not investment advice/);
  assert.match(disclaimer, /informational only/i);
  assert.match(disclaimer, /do not publish price predictions, price targets, or buy and sell calls/);
  assert.match(disclaimer, /<h2>AI-generated imagery<\/h2>/);
  assert.match(disclaimer, /do not depict real identifiable people or actual news events/);
  assert.match(privacy, /<h2>Advertising<\/h2>/);
  assert.match(privacy, /Google AdSense/);
  assert.match(privacy, /third-party/);
  assert.match(privacy, /https:\/\/adssettings\.google\.com/);
  assert.match(privacy, /policies\.google\.com\/technologies\/ads/);
  assert.match(privacy, /Google Analytics 4/);
  assert.match(privacy, new RegExp(escapeRegExp(site.gaMeasurementId)));
  assert.match(privacy, /_ga/);
  assert.match(privacy, new RegExp(escapeRegExp(site.gaCookieName)));
  assert.match(privacy, /id="consent-withdraw"/);
  assert.match(privacy, /id="consent-allow"/);
  assert.match(privacy, /https:\/\/policies\.google\.com\/privacy/);
  assert.match(privacy, /analytics storage stays denied/);
  assert.match(privacy, /Google Analytics loads on every visit/);
  assert.match(privacy, /analytics cookies are set only after Accept/);
  assert.match(privacy, /only cookieless pings are sent/);
  assert.match(privacy, /analytics is on by default/);
  assert.match(privacy, /https:\/\/tools\.google\.com\/dlpage\/gaoptout/);
  assert.doesNotMatch(privacy, /not loaded until you choose Accept/);
  assert.doesNotMatch(privacy, /is not loaded unless/i);
  assert.doesNotMatch(privacy, /Google tag is not loaded/);
  assert.match(privacy, /Cloudflare Web Analytics beacon as the last script/);
  assert.match(advertising, /Google AdSense/);
  assert.match(advertising, /third-party/);
  assert.match(advertising, /https:\/\/adssettings\.google\.com/);

  const legalPages = [
    ["terms/index.html", terms],
    ["privacy/index.html", privacy],
    ["disclaimer/index.html", disclaimer],
    ["copyright/index.html", copyright],
    ["advertising/index.html", advertising],
    ["contact/index.html", contact],
  ];
  for (const [file, html] of legalPages) {
    assert.ok(html.includes(site.legalNotice), file);
  }

  const legalFiles = new Set(legalPages.map(([file]) => path.normalize(path.join(root, "_site", file))));
  const identityHits = [];
  for (const file of walk(path.join(root, "_site"))) {
    if (!/\.(html|xml|txt)$/.test(file)) continue;
    const text = fs.readFileSync(file, "utf8");
    if (/Joshua|Ventures/.test(text) && !legalFiles.has(path.normalize(file))) identityHits.push(path.relative(root, file));
    if (/gmail\.com/i.test(text)) identityHits.push(`gmail in ${path.relative(root, file)}`);
  }
  assert.deepEqual(identityHits, []);

  assert.match(contact, new RegExp(`action="${site.contactFormEndpoint}"`));
  assert.equal(site.contactFormEndpoint, "https://formsubmit.co/4497ee41a1200e746e967998473d21da");
  assert.match(contact, /name="_honey"/);
  assert.match(contact, /name="_captcha" value="false"/);
  assert.match(contact, /name="_subject"/);
  assert.match(contact, /form-action https:\/\/formsubmit\.co/);
  assert.match(contact, /do not publish a street address/i);
  assert.doesNotMatch(contact, /Suite|P\.O\. Box|streetAddress|gmail\.com/i);
  const thanks = read("_site", "contact/thanks/index.html");
  assert.match(thanks, /index, follow/);
  assert.doesNotMatch(thanks, /Joshua|Ventures|gmail\.com/i);
  assert.doesNotMatch(sitemap, /404\.html/);

  for (const name of site.crawlers) assert.match(robots, new RegExp(`User-agent: ${name}\\nAllow: /`));
  assert.match(robots, /User-agent: Mediapartners-Google\nAllow: \//);
  assert.match(robots, /User-agent: \*\nAllow: \//);
  assert.doesNotMatch(robots, /disallow|noai|noimageai/i);
  assert.match(robots, new RegExp(`Sitemap: ${site.url}/sitemap\\.xml`));
  assert.match(news, /xmlns:news="http:\/\/www.google.com\/schemas\/sitemap-news\/0.9"/);
  assert.match(feed, /<rss version="2.0">/);
  assert.match(atom, /<feed xmlns="http:\/\/www.w3.org\/2005\/Atom">/);
  assert.doesNotMatch(llms, /Joshua|Ventures/);
  const fresh = published.filter((post) => isFreshNews(post.data.date));
  if (published.length === 0) {
    assert.doesNotMatch(robots, /news-sitemap/i);
    assert.match(news, /<!-- No articles were published in the last two days. -->/);
    assert.doesNotMatch(news, /<url>/);
    assert.doesNotMatch(llms, /news-sitemap/);
    assert.match(llms, /No article has been published yet/);
    assert.doesNotMatch(feed + atom, /<item>|<entry>/);
  } else {
    assert.doesNotMatch(llms, /No article has been published yet/);
    assert.match(feed, /<item>/);
    assert.match(atom, /<entry>/);
    const archive = read("_site", "archive/index.html");
    const newest = [...published]
      .sort((a, b) => {
        const stamp = (post) => new Date(post.data.publishAt || post.data.date).getTime();
        const delta = stamp(b) - stamp(a);
        if (delta) return delta;
        return b.file.localeCompare(a.file);
      })
      .slice(0, 20);
    const onHome = new Set(newest.map((post) => post.data.title));
    if (published.length > 20) assert.match(home, /href="\/archive\/"/);
    for (const post of published) {
      const loc = `/articles/${post.file}/`;
      const title = new RegExp(escapeRegExp(htmlText(post.data.title)));
      if (onHome.has(post.data.title)) assert.match(home, title);
      else {
        const page = read("_site", `articles/${post.file}/index.html`);
        assert.match(page, title);
      }
      assert.match(archive, title);
      assert.match(sitemap, new RegExp(escapeRegExp(loc)));
      assert.match(llms, new RegExp(escapeRegExp(post.data.title)));
    }
    if (fresh.length) {
      assert.match(robots, /news-sitemap\.xml/);
      assert.match(llms, /news-sitemap\.xml/);
      assert.match(news, /<url>/);
      assert.doesNotMatch(news, /<!-- No articles were published in the last two days. -->/);
      for (const post of fresh) assert.match(news, new RegExp(`/articles/${post.file}/`));
    } else {
      assert.doesNotMatch(robots, /news-sitemap/i);
      assert.doesNotMatch(llms, /news-sitemap/);
      assert.match(news, /<!-- No articles were published in the last two days. -->/);
      assert.doesNotMatch(news, /<url>/);
    }
  }
  assert.equal(site.adsenseClient, "");
  assert.equal(site.adsensePublisher, "");
  assert.doesNotMatch(ads, /pub-5681559774142917/);
  assert.match(site.cloudflareAnalyticsToken, /^([0-9a-f]{32})?$/);

  for (const url of [
    `${site.url}/`,
    `${site.url}/about/`,
    `${site.url}/contact/`,
    `${site.url}/terms/`,
    `${site.url}/privacy/`,
    `${site.url}/disclaimer/`,
    `${site.url}/copyright/`,
    `${site.url}/advertising/`,
    `${site.url}/corrections/`,
    `${site.url}/sources-ethics/`,
    `${site.url}/archive/`,
    `${site.url}/ads.txt`,
  ]) {
    assert.ok(sitemap.includes(url), url);
  }

  const counts = siteListingCounts();
  for (const category of site.categories) {
    const html = read("_site", `category/${category.slug}/index.html`);
    assertListingRobots(html, isThinListing(counts.categories.get(category.name) || 0), category.name);
  }
  for (const page of listingPages("topics")) {
    assertListingRobots(page.html, isThinListing(counts.hubs.get(page.slug) || 0), `topic ${page.slug}`);
  }
  for (const page of listingPages("tags")) {
    const title = decodeAttr(page.html.match(/<h1>([^<]*)<\/h1>/)[1]);
    assert.equal(counts.tags.get(title) > 0, true, title);
    assertListingRobots(page.html, isThinListing(counts.tags.get(title) || 0), `tag ${title}`);
  }
  const archive = read("_site", "archive/index.html");
  assert.match(archive, /name="robots" content="index, follow"/);
  assert.ok(sitemap.includes(`${site.url}/archive/`));
  const sourceHits = [];
  for (const file of walk(root)) {
    if (file.includes(`${path.sep}node_modules${path.sep}`) || file.includes(`${path.sep}_site`) || file.includes(`${path.sep}.git${path.sep}`)) {
      continue;
    }
    if (!/\.(js|njk|md|yml|css|svg|json|txt)$/.test(file) && path.basename(file) !== "CNAME") continue;
    if (/gmail\.com/i.test(fs.readFileSync(file, "utf8"))) sourceHits.push(path.relative(root, file));
  }
  assert.deepEqual(sourceHits, []);
  if (published.length === 0) assert.doesNotMatch(sitemap, /\/articles\//);
  else assert.match(sitemap, /\/articles\//);

  const layout = fs.readFileSync(path.join(root, "src/_includes/layouts/article.njk"), "utf8");
  assert.match(layout, /Not investment advice/);
  assert.match(layout, /\/disclaimer\//);
  assert.match(layout, /Last updated/);
  assert.match(layout, /coveragePlan/);
  assert.match(layout, /What happened next/);
  assert.match(layout, /related-heading/);

  const draftPath = path.join(root, "src/content/posts/2026-10-24-layout-check.md");
  fs.writeFileSync(
    draftPath,
    `---
title: "Layout check"
description: "Template check only. This is not a news report."
date: 2026-10-24
updatedAt: 2026-10-24
category: Markets
tags:
  - layout-check
draft: true
hero:
  src: fixture-hero
  alt: "Solid color square used only to check the article template, with no scene and no people"
  width: 8
  height: 8
images:
  - src: fixture-body-a
    alt: "Solid color square used only to check a body image slot, with no scene and no people"
    width: 8
    height: 8
  - src: fixture-body-b
    alt: "Solid color square used only to check a second body image slot, with no scene and no people"
    width: 8
    height: 8
sources:
  - title: "U.S. Securities and Exchange Commission"
    url: "https://www.sec.gov/"
    publisher: "U.S. Securities and Exchange Commission"
    date: 2026-10-24
---

This page checks the article template. It is not a news report.
`,
  );
  try {
    const dev = runEleventy(["--output=_site-dev"], { ELEVENTY_ENV: "development" });
    assert.equal(dev.status, 0, dev.stdout + dev.stderr);
    const article = read("_site-dev", "articles/2026-10-24-layout-check/index.html");
    assert.match(article, /Not investment advice\. <a href="\/disclaimer\/">Read the disclaimer<\/a>/);
    assert.match(article, /Last updated/);
    assert.match(article, /"@type":"NewsArticle"/);
    assert.match(article, /More in <a href="\/category\/markets\/">Markets<\/a>/);
    assert.match(article, /noindex, nofollow/);
    assert.doesNotMatch(article, /Joshua|Ventures/);
    const marketsPublished = published.filter((post) => post.data.category === "Markets");
    if (marketsPublished.length === 0) {
      assert.doesNotMatch(article, /<h2 id="related-heading">/);
    } else {
      const latestMarkets = [...marketsPublished].sort((a, b) => {
        const delta = new Date(b.data.date) - new Date(a.data.date);
        if (delta) return delta;
        return a.file.localeCompare(b.file);
      })[0];
      assert.match(article, /<h2 id="related-heading">/);
      assert.match(article, new RegExp(`/articles/${latestMarkets.file}/`));
      assert.doesNotMatch(article, /href="\/articles\/2026-10-24-layout-check\/"/);
    }
    assert.equal(fs.existsSync(path.join(root, "_site/articles/2026-10-24-layout-check/index.html")), false);
  } finally {
    fs.rmSync(draftPath, { force: true });
    fs.rmSync(path.join(root, "_site-dev"), { recursive: true, force: true });
    fs.rmSync(path.join(root, "_site-invalid"), { recursive: true, force: true });
  }
});

test("a scheduled story is built only after its publishAt time", { timeout: 180000 }, () => {
  const early = runEleventy(["--output=_site-schedule-early"], {
    ELEVENTY_ENV: "production",
    SCHEDULE_NOW: "2026-10-29T08:00:00.000Z",
  });
  assert.equal(early.status, 0, early.stdout + early.stderr);
  assert.equal(fs.existsSync(path.join(root, "_site-schedule-early/articles/2026-10-29-fed-holds-funds-rate/index.html")), false);
  assert.equal(fs.existsSync(path.join(root, "_site-schedule-early/articles/2026-10-29-microsoft-fiscal-first-quarter-revenue/index.html")), false);
  assert.equal(fs.existsSync(path.join(root, "_site-schedule-early/articles/2026-10-29-fdic-deposit-insurance-limit/index.html")), false);

  const midday = runEleventy(["--output=_site-schedule"], {
    ELEVENTY_ENV: "production",
    SCHEDULE_NOW: "2026-10-29T16:00:00.000Z",
  });
  assert.equal(midday.status, 0, midday.stdout + midday.stderr);
  const fed = read("_site-schedule", "articles/2026-10-29-fed-holds-funds-rate/index.html");
  const microsoft = read("_site-schedule", "articles/2026-10-29-microsoft-fiscal-first-quarter-revenue/index.html");
  assert.match(fed, /index, follow/);
  assert.match(fed, /"@type":"NewsArticle"/);
  assert.match(fed, /fed-hold-hero\.webp/);
  assert.match(fed, /Federal Reserve issues FOMC statement/);
  assert.doesNotMatch(fed, /Joshua|Ventures/);
  assert.match(microsoft, /msft-results-hero\.webp/);
  assert.match(microsoft, /\$92\.3 billion/);
  assert.equal(
    fs.existsSync(path.join(root, "_site-schedule/articles/2026-10-29-fdic-deposit-insurance-limit/index.html")),
    false,
  );
  const sitemap = read("_site-schedule", "sitemap.xml");
  const news = read("_site-schedule", "news-sitemap.xml");
  const home = read("_site-schedule", "index.html");
  assert.match(sitemap, /2026-10-29-fed-holds-funds-rate/);
  assert.match(sitemap, /2026-10-29-microsoft-fiscal-first-quarter-revenue/);
  assert.doesNotMatch(sitemap, /2026-10-29-fdic-deposit-insurance-limit/);
  assert.match(news, /2026-10-29T11:00:00Z/);
  assert.match(news, /2026-10-29T15:00:00Z/);
  assert.match(home, /Federal Reserve holds the funds rate/);
  assert.match(home, /Microsoft said fiscal first-quarter revenue/);
  assert.doesNotMatch(home, /FDIC deposit insurance is/);

  const dev = runEleventy(["--output=_site-schedule-dev"], {
    ELEVENTY_ENV: "development",
    SCHEDULE_NOW: "2026-10-29T08:00:00.000Z",
  });
  assert.equal(dev.status, 0, dev.stdout + dev.stderr);
  assert.equal(
    fs.existsSync(path.join(root, "_site-schedule-dev/articles/2026-10-29-fdic-deposit-insurance-limit/index.html")),
    true,
  );

  fs.rmSync(path.join(root, "_site-schedule-early"), { recursive: true, force: true });
  fs.rmSync(path.join(root, "_site-schedule"), { recursive: true, force: true });
  fs.rmSync(path.join(root, "_site-schedule-dev"), { recursive: true, force: true });
});
