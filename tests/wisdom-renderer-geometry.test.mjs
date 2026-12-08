import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('both entry points delegate geometry and content to one shared view',()=>{
 const preview=read('assets/wisdom.js'),published=read('assets/published.js');
 assert.match(preview,/view\.layout\(\)/);
 assert.match(preview,/view\.mount\(\{payload:/);
 assert.match(published,/view\.mount\(\{payload:/);
 assert.doesNotMatch(preview,/EduvizeWisdomLayout|EduvizeWisdomRenderer/);
 assert.doesNotMatch(published,/EduvizeWisdomLayout|EduvizeWisdomRenderer/);
});
