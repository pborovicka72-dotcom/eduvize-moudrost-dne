(()=>{'use strict';
const settings=window.EduvizeWisdomSettings;
const defaults={audience:'all',dailyCount:1,authorRepeat:'avoid',topics:[],authors:[],outputType:'nsp',showSourceLink:false,layoutOrientation:'landscape',layoutStyle:1,layoutBlock:1};
const $=id=>document.getElementById(id);
function read(){return {...defaults,topics:[],authors:[]};}
let draftKey;
const save=()=>settings.assertContext(draftKey);
async function get(){const r=await fetch(new URL('data/approved.json',document.baseURI).href,{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);const d=await r.json();if(!Array.isArray(d))throw Error('Invalid database');return d.filter(q=>q&&q.language==='cs'&&typeof q.text==='string'&&q.text.trim()&&typeof q.author==='string');}
const uniq=a=>[...new Set(a.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'cs'));
function choices(id,values,selected){$(id).replaceChildren();for(const v of values){const label=document.createElement('label');label.className='edu-choice';const input=document.createElement('input');input.type='checkbox';input.value=v;input.checked=selected.includes(v);label.append(input,document.createTextNode(v));$(id).append(label);}}
const checked=id=>[...$(id).querySelectorAll('input:checked')].map(e=>e.value);
const matches=(q,s)=>q.language==='cs'&&(!s.topics.length||s.topics.includes(q.topic))&&(!s.authors.length||s.authors.includes(q.author))&&(!q.audience||q.audience==='all'||s.audience==='all'||q.audience===s.audience);
async function initConfig(){await window.EduvizeAdminAuth?.ready;draftKey=settings.storageKey();const s=read();let orientation=s.layoutOrientation,style=s.layoutStyle,block=s.layoutBlock;for(const id of ['audience','dailyCount','authorRepeat','outputType']){const field=$(id);if(field)field.value=s[id];}let data=[];const catalog=window.EduvizeWisdomCatalog;if(catalog){choices('topics',catalog.topics,s.topics);choices('authors',catalog.authors,s.authors);$('matches').textContent='Katalog: '+catalog.count+' citátů · '+catalog.topics.length+' témat · '+catalog.authors.length+' autorů';}const collect=()=>({audience:$('audience').value,dailyCount:Number($('dailyCount').value),authorRepeat:$('authorRepeat').value,topics:checked('topics'),authors:checked('authors'),outputType:$('outputType').value,showSourceLink:false,layoutOrientation:orientation,layoutStyle:style,layoutBlock:block});function outputUrl(cfg){const path=cfg.outputType==='nsp'?'signage.html':'index.html';const url=new URL(path,location.href);url.searchParams.set('v','20261130-wisdom-segment-reuse-r1');if(cfg.outputType==='nsp'){const selected=window.EduvizeSegmentSelection?.params?.()||window.EduvizeNSPPicker?.defaultSelection||{orientation:'landscape',style:1,block:1};for(const [key,value] of Object.entries(selected))url.searchParams.set('segment_'+key,String(value));}url.searchParams.set('audience',cfg.audience);url.searchParams.set('dailyCount',String(cfg.dailyCount));url.searchParams.set('authorRepeat',cfg.authorRepeat);for(const topic of cfg.topics)url.searchParams.append('topic',topic);for(const author of cfg.authors)url.searchParams.append('author',author);return window.EduvizeOutputModes.url(url,cfg.outputType).href;}window.eduvizeWisdomOutputUrl=()=>outputUrl(collect());function filterChoices(){if(!data.length)return;const cfg=collect();const authorsAllowed=new Set(data.filter(q=>(!cfg.topics.length||cfg.topics.includes(q.topic))&&(!q.audience||q.audience==='all'||cfg.audience==='all'||q.audience===cfg.audience)).map(q=>q.author));const topicsAllowed=new Set(data.filter(q=>(!cfg.authors.length||cfg.authors.includes(q.author))&&(!q.audience||q.audience==='all'||cfg.audience==='all'||q.audience===cfg.audience)).map(q=>q.topic));const needle=$('authorSearch').value.toLocaleLowerCase('cs');for(const label of $('authors').children){const input=label.querySelector('input');label.hidden=(!authorsAllowed.has(input.value)&&!input.checked)||!label.textContent.toLocaleLowerCase('cs').includes(needle)}for(const label of $('topics').children){const input=label.querySelector('input');label.hidden=!topicsAllowed.has(input.value)&&!input.checked}}function refresh(){filterChoices();const cfg=collect();try{save(cfg);}catch(error){$('status').textContent=error.message;return;}const count=data.filter(q=>matches(q,cfg)).length;$('matches').textContent=count+' z '+data.length+' citátů odpovídá výběru'+(count===0?' — upravte filtry.':'');$('openOutput').href=outputUrl(cfg);$('status').textContent='Změny se projeví po uložení nastavení.';}const loading=get().then(d=>{data=d;if(!catalog){choices('topics',uniq(d.map(q=>q.topic)),s.topics);choices('authors',uniq(d.map(q=>q.author)),s.authors);}$('status').textContent='Načteno '+d.length+' citátů';refresh();}).catch(e=>{console.error('Moudrost dne: načtení kategorií a autorů',e);$('matches').textContent=catalog?'Seznamy témat a autorů jsou dostupné; nepodařilo se načíst počty citátů.':'Nepodařilo se načíst seznam témat a autorů.';$('status').textContent='Chyba načítání: '+e.message;throw e;});$('authorSearch').addEventListener('input',()=>{const needle=$('authorSearch').value.toLocaleLowerCase('cs');filterChoices()});for(const [id,target,selectAll] of [['allTopics','topics',true],['noneTopics','topics',false],['allAuthors','authors',true],['noneAuthors','authors',false]])$(id).onclick=()=>{for(const box of $(target).querySelectorAll('input'))box.checked=selectAll&&!box.closest('label').hidden;refresh()};for(const id of ['audience','dailyCount','authorRepeat','outputType','topics','authors'])$(id).addEventListener('change',refresh);return loading;}
function initDisplay(){
 const s={...defaults,topics:[],authors:[]},params=new URLSearchParams(location.search);
 if(params.has('audience'))s.audience=['all','primary','secondary'].includes(params.get('audience'))?params.get('audience'):s.audience;
 if(params.has('dailyCount'))s.dailyCount=[1,2,3].includes(Number(params.get('dailyCount')))?Number(params.get('dailyCount')):s.dailyCount;
 if(params.has('authorRepeat'))s.authorRepeat=params.get('authorRepeat')==='allow'?'allow':'avoid';
 if(params.has('topic'))s.topics=params.getAll('topic');
 if(params.has('author'))s.authors=params.getAll('author');
 const view=window.EduvizeWisdomView;
 view.layout();
 if(params.get('preview')==='1'&&params.get('ev_inner')==='1')window.addEventListener('message',event=>{
  if(event.source!==window.parent||event.origin!==location.origin||event.data?.type!=='eduvize-wisdom-preview-segment')return;
  let next;try{next=new URL(event.data.url)}catch{return}
  if(next.origin!==location.origin||next.pathname!==location.pathname||next.searchParams.get('preview')!=='1'||next.searchParams.get('ev_inner')!=='1'||next.searchParams.get('viewMode')!=='nsp')return;
  const identity=url=>{const copy=new URL(url.href);for(const key of ['orientation','style','block','segment_orientation','segment_style','segment_block','interaction','paging'])copy.searchParams.delete(key);copy.searchParams.sort();return copy.href;};
  if(identity(next)!==identity(new URL(location.href)))return;
  history.replaceState(null,'',next.href);
  requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
 });
 get().then(data=>{
  const quotes=data.filter(q=>matches(q,s));
  view.mount({payload:{settings:s,quotes},presentation:view.previewPresentation(),allowEmpty:true});
 }).catch(()=>view.previewError('Citáty se nepodařilo načíst.'));
}
window.EduvizeWisdom={initConfig,initDisplay,read,bindDraft:()=>{draftKey=settings.storageKey();},assertDraft:()=>settings.assertContext(draftKey)};
})();
