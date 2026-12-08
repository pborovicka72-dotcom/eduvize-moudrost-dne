import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
const source=readFileSync(new URL('../assets/wisdom-renderer.js',import.meta.url),'utf8');
test('Wisdom renderer delegates geometry to the shared output layer',()=>{
 const calls=[];
 const window={EduvizeWisdomLayout:{setGeometry:value=>calls.push(value)}};
 vm.runInNewContext(source,{window,document:{getElementById(){}}});
 window.EduvizeWisdomRenderer.setGeometry({mode:'nsp',short:488});
 assert.equal(calls.length,1);
 assert.equal(calls[0].mode,'nsp');
 assert.equal(calls[0].short,488);
});
