import assert from 'node:assert/strict';
import fs from 'node:fs';
const js=fs.readFileSync(new URL('../assets/published.js',import.meta.url),'utf8');
const renderer=fs.readFileSync(new URL('../assets/wisdom-renderer.js',import.meta.url),'utf8');
for(const page of ['index.html','signage.html','published.html']){
 const html=fs.readFileSync(new URL('../'+page,import.meta.url),'utf8');
 assert.match(html,/design-system\/wisdom-output\.css\?v=20261208-wisdom-common-format-r1/);
 assert.match(html,/design-system\/editorial-output\.js\?v=20261208-wisdom-common-format-r1/);
 assert.doesNotMatch(html,/assets\/published\.css/);
 assert.match(html,/class="footer edu-output-footer"/);
}
assert.equal(fs.existsSync(new URL('../assets/published.css',import.meta.url)),false);
assert.match(js,/EduvizeWisdomLayout\.applyPublished/);
assert.doesNotMatch(js,/shell\.style\.setProperty|Object\.assign\(shell\.style/);
assert.match(renderer,/EduvizeWisdomLayout\.setGeometry/);
assert.match(renderer,/EduvizeWisdomSelection\.renderFooter/);
console.log('Wisdom formatting delegates to the shared layer');
