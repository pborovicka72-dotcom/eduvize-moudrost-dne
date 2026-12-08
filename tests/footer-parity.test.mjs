import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const html = ['index.html', 'signage.html', 'published.html'].map(read);
const footer = source => source.match(/<footer class="footer edu-output-footer" id="footer">[\s\S]*?<\/footer>/)?.[0];

function fakeFooter() {
  const source = { textContent: '' };
  const meta = { hidden: false };
  const elements = { '#footer-source': source, '#footer-meta': meta };
  return { source, meta, hidden: false, dataset: {}, querySelector: selector => elements[selector] };
}

test('all Wisdom output pages keep the same global footer structure and assets', () => {
  for (const page of html) {
    assert.equal(footer(page), footer(html[0]));
    assert.match(page, /output-header\.css/);
    assert.match(page, /output-integrity\.css/);
    assert.match(page, /wisdom-selection\.js\?v=20261208-wisdom-loading-r2/);
    assert.match(page, /wisdom-renderer\.js\?v=20261208-wisdom-common-format-r1/);
    assert.doesNotMatch(footer(page), /footer-caption/);
  }
});

test('preview and publication both use the shared content renderer', () => {
  for (const file of ['assets/wisdom.js', 'assets/published.js']) {
    const script = read(file);
    assert.match(script, /EduvizeWisdomRenderer\.render\(/);
    assert.match(script, /EduvizeWisdom(?:Renderer\.setGeometry|Layout\.applyPublished)\(/);
    assert.doesNotMatch(script, /footer\.textContent\s*=/);
  }
  assert.match(read('assets/wisdom-renderer.js'), /EduvizeWisdomSelection\.renderFooter\(/);
  for (const page of html) {
    assert.match(page, /<blockquote class="quote" id="quote" aria-live="polite"><\/blockquote>/);
    assert.match(page, /class="edu-output-loading edu-output-loading--screen" data-edu-loading role="status"/);
    assert.match(page, /output-loading\.css/);
  }
  assert.match(read('assets/wisdom-renderer.js'), /loading\.hidden=true/);
});

test('shared footer renderer preserves the global layout with and without provenance', () => {
  const context = { window: {}, Intl, Date, Math };
  vm.runInNewContext(read('assets/wisdom-selection.js'), context);
  const render = context.window.EduvizeWisdomSelection.renderFooter;
  const target = fakeFooter();
  render(target, { source: 'Archiv školy', license: 'CC BY' });
  assert.equal(target.source.textContent, 'Původ citátu: Archiv školy');
  assert.equal(target.meta.hidden, false);
  assert.equal(target.hidden, false);
  assert.equal(target.dataset.rights, 'CC BY');
  render(target, { source: '' });
  assert.equal(target.source.textContent, '');
  assert.equal(target.meta.hidden, true);
  assert.equal(target.hidden, true);
  render(target, null);
  assert.equal(target.meta.hidden, true);
  assert.equal(target.hidden, true);
});
