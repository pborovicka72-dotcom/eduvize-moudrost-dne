/* Published snapshot adapter. All visible Wisdom content uses the shared view. */
(function(root){'use strict';
const shell=document.querySelector('.web-shell'),status=document.getElementById('publication-status');
const view=root.EduvizeWisdomView;
function verify(payload){
 if(!payload?.settings||!Array.isArray(payload.quotes)||!payload.quotes.length||payload.quotes.length>1000)throw Error('Invalid Wisdom publication');
 for(const q of payload.quotes)for(const key of ['id','text','author','topic','work_title','source','source_url'])if(typeof q[key]!=='string')throw Error('Invalid quote');
}
root.EduvizeWisdomPublished=Object.freeze({choose:root.EduvizeWisdomSelection.choose,clock:root.EduvizeWisdomSelection.clock});
try{root.EduvizeOutputRuntime.start({appId:'wisdom',
 render(snapshot,metrics,{signal}){
  verify(snapshot.payload);
  view.mount({payload:snapshot.payload,presentation:snapshot.presentation,metrics,shell,status,signal});
 },
 clear(){view.clear({shell,status});},
 onError(){if(shell.hidden)view.statusError(status,'Výstup se nepodařilo ověřit. Zkusíme to znovu.');}
});}catch{view.clear({shell,status});}
})(window);
