import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const pages = ['index.html', 'signage.html', 'published.html'].map(read);
const footer = source => source.match(/<footer class="footer edu-output-footer" id="footer" data-edu-footer-quiet>[\s\S]*?<\/footer>/)?.[0];

test('all Wisdom outputs use the same DOM contract and shared view', () => {
 for (const page of pages) {
  assert.equal(footer(page), footer(pages[0]));
  assert.match(page, /editorial-output\.js\?v=20261209-wisdom-geometry-r2/);
  assert.match(page, /preview-viewport\.js\?v=20261209-wisdom-origin-r1/);
  assert.match(page, /output-header\.css\?v=20261209-shared-header-footer-r1/);
  assert.match(page, /output-integrity\.css\?v=20261209-web-brand-r1/);
  assert.match(page, /typography\.js\?v=20261208-wisdom-typography-r1/);
  assert.match(page, /wisdom-output\.css\?v=20261209-web-brand-r1/);
  assert.match(page, /web-brand\.js\?v=20261209-web-brand-r1/);
  assert.match(page, /<header class="web-header"><\/header>/);
  assert.doesNotMatch(page, /class="web-logo"/);
  assert.doesNotMatch(page, /editorial-output\.css/);
  assert.match(page, /wisdom-selection\.js\?v=20261208-wisdom-unified-view-r1/);
  assert.doesNotMatch(page, /wisdom-renderer\.js|assets\/published\.css/);
  assert.match(page, /<blockquote class="quote" id="quote" aria-live="polite"><\/blockquote>/);
  assert.match(footer(page), /<span class="footer-caption" id="footer-source"><\/span>/);
  assert.doesNotMatch(footer(page), /footer-meta/);
  assert.match(page, /class="edu-output-loading edu-output-loading--screen" data-edu-loading role="status"/);
  assert.match(page, /output-loading\.css/);
 }
});

test('preview and publication pass data to the same shared view', () => {
 for (const file of ['assets/wisdom.js', 'assets/published.js']) {
  const source = read(file);
  assert.match(source, /EduvizeWisdomView/);
  assert.match(source, /view\.mount\(/);
  assert.doesNotMatch(source, /footer\.textContent|quote\.textContent\s*=|setInterval\(/);
 }
});
