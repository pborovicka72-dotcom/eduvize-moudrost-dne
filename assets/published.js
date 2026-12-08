/* Only the shared runtime supplies identity, publication, presentation and theme. */
(function(root){'use strict';
const $=id=>document.getElementById(id),shell=document.querySelector('.web-shell'),status=$('publication-status');
let timer=null,current=null;
function stop(){clearInterval(timer);timer=null;current=null;}
const {choose,clock}=root.EduvizeWisdomSelection;
function show(){
 if(!current)return;
 const q=choose(current.payload),s=current.payload.settings;
 $('quote').textContent=q.text;$('author').textContent=q.author;$('topic').textContent=q.topic;
 $('quote').dataset.length=q.text.length>300?'long':q.text.length>170?'medium':'short';
 const title=q.work_title.trim();$('work').textContent=/^(Rozhovor nebo doložený veřejný výrok|.*u zahraničních autorů český překlad)/i.test(title)?'':title;
 $('work').hidden=!$('work').textContent;

 $('footer-source').textContent=q.source?'Původ citátu: '+q.source:'';$('footer-meta').hidden=!q.source;
}
function size(){
 if(!current)return;
 const {presentation:p,metrics:m}=current,html=document.documentElement;
 // CSS viewport units refer to the browser, while this output is painted in a scaled NSP segment.
 // Give compact publications the same sizing reference as the native segment preview.
 const compact=p.mode==='nsp'&&m.geometry.short<720;
 html.toggleAttribute('data-wisdom-published-compact',compact);
 if(compact)html.style.setProperty('--wisdom-segment-vmin',m.geometry.short/100+'px');
 else html.style.removeProperty('--wisdom-segment-vmin');
 for(const mode of ['web','nsp','kiosk'])html.classList.toggle(mode+'-output',p.mode===mode);
 if(p.mode==='web'&&!shell.querySelector('.edu-web-header'))root.EduvizeBrand?.mount('web');
 html.dataset.secondarySources=p.mode!=='web'&&(m.geometry.width/m.geometry.height>=2.7||(m.geometry.width<=1200&&m.geometry.height<=720))?'hidden':'visible';
 for(const [k,v] of Object.entries(m.header))shell.style.setProperty('--edu-header-'+k,v+'px');
 for(const [k,v] of Object.entries(m.text))shell.style.setProperty('--edu-text-'+k,v+'px');
 root.EduvizeWisdomPublishedHeaderMetrics={width:m.geometry?.width||root.innerWidth,height:m.geometry?.height||root.innerHeight,header:m.header};
 if(p.mode==='web'){
  for(const k of ['width','height','min-height','position','left','top','transform','transform-origin'])shell.style.removeProperty(k);
 }else{
  const w=m.geometry.width,h=m.geometry.height;
  Object.assign(shell.style,{width:w+'px',height:h+'px',minHeight:'0',position:'absolute',left:'50%',top:'50%',transform:'translate(-50%,-50%) scale('+Math.min(root.innerWidth/w,root.innerHeight/h)+')',transformOrigin:'center center'});
 }
 root.EduvizeOutputHeader?.update?.();
}
function verify(payload){
 if(!payload?.settings||!Array.isArray(payload.quotes)||!payload.quotes.length||payload.quotes.length>1000||!Number.isInteger(payload.settings.dailyCount)||payload.settings.dailyCount<1||payload.settings.dailyCount>3)throw Error('Invalid Wisdom publication');
 for(const q of payload.quotes)for(const key of ['id','text','author','topic','work_title','source','source_url'])if(typeof q[key]!=='string')throw Error('Invalid quote');
}
root.addEventListener('resize',()=>{size();});
// Exposed pure selection enables deterministic timezone and rotation regression tests.
root.EduvizeWisdomPublished=Object.freeze({choose,clock});
try{root.EduvizeOutputRuntime.start({appId:'wisdom',
 render(snapshot,metrics,{signal}){
  stop();verify(snapshot.payload);if(signal.aborted)return;
  current={payload:snapshot.payload,presentation:snapshot.presentation,metrics};
  signal.addEventListener('abort',stop,{once:true});shell.hidden=false;status.hidden=true;size();show();
  timer=setInterval(()=>{if(!document.hidden)show();},60000);
 },
 clear(){stop();shell.hidden=true;for(const id of ['quote','author','topic','work','footer-source'])$(id).textContent='';$('footer-meta').hidden=true;status.hidden=false;status.textContent='Výstup není dostupný.';},
 onError(){if(!current){status.hidden=false;status.textContent='Výstup se nepodařilo ověřit. Zkusíme to znovu.';}}
});}catch{stop();shell.hidden=true;status.hidden=false;status.textContent='Výstup není dostupný.';}
})(window);
