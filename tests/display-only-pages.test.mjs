import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';

test('Wisdom configuration and every output route are display-only', () => {
  for (const page of ['config.html', 'index.html', 'signage.html', 'published.html']) {
    const html = fs.readFileSync(new URL('../' + page, import.meta.url), 'utf8');
    assert.match(html.slice(0, 180), /<html\b[^>]*\bdata-edu-display-only\b/, page);
  }
});
