import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('published output validates its snapshot and delegates every mode to shared view',()=>{
 let options;const calls=[];
 const shell={hidden:true},status={hidden:false,textContent:''};
 const document={querySelector:()=>shell,getElementById:()=>status};
 const window={EduvizeWisdomSelection:{choose:payload=>payload.quotes[0],clock:()=>({day:'today'})},EduvizeWisdomView:{mount:value=>calls.push(['mount',value]),clear:value=>calls.push(['clear',value])},EduvizeOutputRuntime:{start:value=>{options=value;}}};
 vm.runInNewContext(read('assets/published.js'),{window,document,Error,Array,Number,Object});
 const settings={dailyCount:1,authorRepeat:'avoid'};
 const quotes=[{id:'one',text:'Citát',author:'Autor',topic:'Téma',work_title:'Kniha',source:'Archiv',source_url:''}];
 const payload={settings,quotes},metrics={geometry:{width:872,height:488,short:488}};
 for(const mode of ['web','nsp','kiosk']){
  const signal=new AbortController().signal;
  options.render({payload,presentation:{mode,interaction:'display'}},metrics,{signal});
  const [,value]=calls.at(-1);
  assert.equal(value.payload,payload);assert.equal(value.presentation.mode,mode);
  assert.equal(value.metrics,metrics);assert.equal(value.shell,shell);assert.equal(value.status,status);
 }
 assert.throws(()=>options.render({payload:{settings,quotes:[]},presentation:{mode:'web'}},metrics,{signal:new AbortController().signal}));
 options.clear();assert.equal(calls.at(-1)[0],'clear');
 assert.equal(window.EduvizeWisdomPublished.choose(payload).id,'one');
 assert.equal(read('assets/published.js').includes('fetch('),false);
 const html=read('published.html');
 for(const banned of ['admin-auth','active-theme','output-modes','segment-display','assets/wisdom.js','assets/settings.js','localStorage','edu-profile'])assert.equal(html.includes(banned),false,banned);
});
