/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText, f);
require.extensions['.css'] = m => { m.exports = {}; };
const { placeCategories } = require('../data/places.ts');
const Category = require('../app/[locale]/explore/[category]/page.tsx');
const { villaSeo } = require('../lib/villaSeo.ts');
const { pageMetadata } = require('../lib/seo.ts');
const nodes = e => !e || typeof e !== 'object' ? [] : Array.isArray(e) ? e.flatMap(nodes) : [e, ...nodes(e.props?.children)];
process.env.VERCEL_ENV = 'production';
process.env.NEXT_PUBLIC_SITE_URL = 'https://www.legolfe.com';
(async () => {
  const titles = new Set(), descriptions = new Set();
  for (const locale of ['fr', 'en']) for (const { id } of placeCategories) {
    const props = { params: Promise.resolve({ locale, category: id }) };
    const metadata = await Category.generateMetadata(props);
    assert.ok(!titles.has(metadata.title.absolute), 'Distinct category titles');
    assert.ok(!descriptions.has(metadata.description), 'Distinct category descriptions');
    titles.add(metadata.title.absolute); descriptions.add(metadata.description);
    assert.ok(metadata.description.includes('Saint-Tropez'), 'Local search context');
    assert.ok(nodes(await Category.default(props)).some(node => node.props?.children === metadata.description), 'Search summary matches visible category introduction');
    assert.equal(metadata.alternates.canonical, `https://www.legolfe.com/${locale}/explore/${id}`);
    assert.equal(metadata.robots.index, true);
  }
  // Only actual listing facts: no invented facilities, price or availability.
  const villa = { name: 'Maison des Pins', location: 'Grimaud', guests: 8, bedrooms: 4, description: 'Un long texte propriétaire. '.repeat(100) };
  const fr = villaSeo(villa, 'fr'), en = villaSeo(villa, 'en');
  assert.ok(fr.description.includes('8 voyageurs, 4 chambres'));
  assert.ok(en.description.includes('8 guests, 4 bedrooms'));
  assert.ok(fr.description.includes('Grimaud') && en.description.includes('Grimaud'));
  assert.ok(fr.description.length < 210 && en.description.length < 210);
  assert.ok(!fr.description.includes('Un long texte'));
  assert.ok(!en.description.includes('Un long texte'), 'English summary independent of untranslated owner text');
  assert.ok(villaSeo({ ...villa, guests: 1, bedrooms: 1 }, 'fr').description.includes('1 voyageur, 1 chambre.'));
  assert.ok(villaSeo({ ...villa, guests: 1, bedrooms: 1 }, 'en').description.includes('1 guest, 1 bedroom.'));
  process.env.VERCEL_ENV = 'preview';
  assert.equal(pageMetadata({ ...fr, path: '/fr/villa/test', locale: 'fr' }).robots.index, false);
  console.log('PASS: 16 localized category metadata/introduction pairs, canonical URLs, factual bilingual villa summaries and preview noindex.');
})().catch(error => { console.error(error); process.exitCode = 1; });
