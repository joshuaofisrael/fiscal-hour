import { chromium } from 'playwright';
import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const pages = ['/', '/calendar/', '/privacy/'];
const base = 'http://127.0.0.1:4173';
const browser = await chromium.launch({headless:true});
const out = [];
for (const path of pages) {
  const page = await browser.newPage();
  await page.goto(base + path, {waitUntil:'networkidle'});
  await page.addScriptTag({content: axeSource});
  const results = await page.evaluate(async () => await axe.run(document, { runOnly: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'] }));
  out.push({
    path,
    violations: results.violations.map(v => ({id:v.id, impact:v.impact, help:v.help, nodes:v.nodes.length, targets:v.nodes.slice(0,3).map(n=>n.target)})),
    passes: results.passes.length,
    incomplete: results.incomplete.length,
  });
  await page.close();
}
await browser.close();
fs.writeFileSync('LEGAL_GATE_A11Y_RESULTS.json', JSON.stringify(out, null, 2));
for (const row of out) {
  console.log(row.path, 'violations', row.violations.length, row.violations.map(v=>`${v.id}(${v.impact}:${v.nodes})`).join('; ') || 'none');
}
