/* Only the shared runtime supplies identity, publication, presentation and theme. */
(function(root){'use strict';
const $=id=>document.getElementById(id),shell=document.querySelector('.web-shell'),status=$('publication-status');
let timer=null,current=null;
function stop(){clearInterval(timer);timer=null;current=null;}
const {choose,clock}=root.EduvizeWisdomSelection;
function show(){
 if(!current)return;
 root.EduvizeWisdomRenderer.render(choose(current.payload));
}
function size(){
 if(!current)return;
 root.EduvizeWisdomLayout.applyPublished({shell,presentation:current.presentation,metrics:current.metrics});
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
 clear(){stop();shell.hidden=true;root.EduvizeWisdomRenderer.render(null);$('quote').textContent='';status.hidden=false;status.textContent='Výstup není dostupný.';},
 onError(){if(!current){status.hidden=false;status.textContent='Výstup se nepodařilo ověřit. Zkusíme to znovu.';}}
});}catch{stop();shell.hidden=true;status.hidden=false;status.textContent='Výstup není dostupný.';}
})(window);
