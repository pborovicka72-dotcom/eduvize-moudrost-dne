import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source=readFileSync(new URL('../assets/wisdom-renderer.js',import.meta.url),'utf8');

function renderGeometry(browserShort,segmentShort,mode='nsp'){
 const values=new Map();
 const html={toggleAttribute(){},style:{
  setProperty:(key,value)=>values.set(key,value),
  removeProperty:key=>values.delete(key)
 }};
 const window={innerHeight:browserShort,document:{documentElement:html}};
 vm.runInNewContext(source,{window,document:window.document,Number,Math,Object});
 window.EduvizeWisdomRenderer.setGeometry({mode,short:segmentShort});
 return values;
}

test('NSP footer keeps the live segment measurements inside a larger public browser',()=>{
 for(const short of [488,1080,2160]){
  const live=renderGeometry(short,short);
  const published=renderGeometry(1800,short);
  assert.deepEqual(published,live);
  assert.ok(live.has('--edu-footer-text-size'));
  assert.ok(live.has('--edu-footer-control-size'));
 }
 assert.equal(renderGeometry(488,488).get('--edu-footer-text-size'),'18px');
 assert.equal(renderGeometry(488,488).get('--edu-footer-control-size'),'48px');
});

test('ordinary web page leaves footer sizing to its responsive CSS',()=>{
 const web=renderGeometry(900,900,'web');
 assert.equal(web.has('--edu-footer-text-size'),false);
 assert.equal(web.has('--edu-footer-control-size'),false);
});
