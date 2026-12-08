/* One deterministic daily selection for the native preview and published output. */
(function(root){'use strict';
function hash(text){let value=2166136261;for(let i=0;i<text.length;i++)value=Math.imul(value^text.charCodeAt(i),16777619);return value>>>0;}
function clock(now=new Date()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Prague',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now).map(part=>[part.type,part.value]));
 return {day:parts.year+'-'+parts.month+'-'+parts.day,minutes:Number(parts.hour)*60+Number(parts.minute)};
}
function choose(payload,now=new Date()){
 const {day,minutes}=clock(now),settings=payload.settings,pool=[...payload.quotes].sort((a,b)=>hash(day+'|'+a.id)-hash(day+'|'+b.id)||a.id.localeCompare(b.id,'cs'));
 const count=Math.min(settings.dailyCount,pool.length),selected=[],authors=new Set();
 if(!count)return null;
 for(const quote of pool){if(selected.length===count)break;if(settings.authorRepeat==='avoid'&&authors.has(quote.author)&&pool.length>count)continue;selected.push(quote);authors.add(quote.author);}
 for(const quote of pool){if(selected.length===count)break;if(!selected.includes(quote))selected.push(quote);}
 return selected[Math.min(count-1,Math.floor(minutes/(1440/count)))];
}
function renderFooter(footer,quote){
 const source=footer.querySelector('#footer-source'),meta=footer.querySelector('#footer-meta');
 if(!source||!meta||!footer.querySelector('.footer-caption'))throw Error('Wisdom footer structure is missing');
 const provenance=String(quote?.source||'').trim();
 source.textContent=provenance?'Původ citátu: '+provenance:'';
 meta.hidden=!provenance;
 footer.dataset.rights=String(quote?.license||quote?.rights||'');
}
root.EduvizeWisdomSelection=Object.freeze({clock,choose,renderFooter});
})(window);
