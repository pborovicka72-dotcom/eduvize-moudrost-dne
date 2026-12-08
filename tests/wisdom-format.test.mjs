import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
const preview=fs.readFileSync(new URL('../assets/wisdom.js',import.meta.url),'utf8');
const published=fs.readFileSync(new URL('../assets/published.js',import.meta.url),'utf8');
test('one shared Wisdom view owns all output formatting',()=>{
 for(const page of ['index.html','signage.html','published.html']){
  const html=fs.readFileSync(new URL('../'+page,import.meta.url),'utf8');
  assert.match(html,/design-system\/wisdom-output\.css\?v=20261208-wisdom-physical-canvas-r1/);
  assert.match(html,/design-system\/editorial-output\.js\?v=20261208-wisdom-physical-canvas-r1/);
  assert.doesNotMatch(html,/assets\/(?:published\.css|wisdom-renderer\.js)/);
  assert.match(html,/class="footer edu-output-footer"/);
 }
 assert.equal(fs.existsSync(new URL('../assets/published.css',import.meta.url)),false);
 assert.equal(fs.existsSync(new URL('../assets/wisdom-renderer.js',import.meta.url)),false);
 assert.match(preview,/view\.mount\(/);
 assert.match(published,/view\.mount\(/);
 assert.doesNotMatch(published,/shell\.style\.setProperty|Object\.assign\(shell\.style/);
});
