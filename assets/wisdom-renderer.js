/* The same DOM rendering and segment sizing for preview and publication. */
(function(root){'use strict';
const $=id=>document.getElementById(id);
function setGeometry({mode,short}){
 const side=Number(short),compact=mode==='nsp'&&side<720;
 const html=document.documentElement;
 html.toggleAttribute('data-wisdom-compact',compact);
 if(compact)html.style.setProperty('--wisdom-segment-vmin',side/100+'px');
 else html.style.removeProperty('--wisdom-segment-vmin');
 // The published shell is scaled inside a browser window. Footer units must
 // refer to the physical segment, just as they do in the native live preview.
 if(mode!=='web'&&Number.isFinite(side)&&side>0){
  html.style.setProperty('--edu-footer-text-size',Math.max(18,Math.min(28,side*.015))+'px');
  html.style.setProperty('--edu-footer-control-size',Math.max(48,Math.min(76,side*.038))+'px');
 }else{
  html.style.removeProperty('--edu-footer-text-size');
  html.style.removeProperty('--edu-footer-control-size');
 }
}
function render(quote){
 const q=quote||null;
 $('quote').textContent=q?.text||'Pro zvolené nastavení nejsou dostupné citáty.';
 $('quote').dataset.length=q?.text?.length>300?'long':q?.text?.length>170?'medium':'short';
 $('author').textContent=q?.author||'';
 $('topic').textContent=q?.topic||'';
 const title=String(q?.work_title||'').trim();
 $('work').textContent=/^(Rozhovor nebo doložený veřejný výrok|.*u zahraničních autorů český překlad)/i.test(title)?'':title;
 $('work').hidden=!$('work').textContent;
 root.EduvizeWisdomSelection.renderFooter($('footer'),q);
}
root.EduvizeWisdomRenderer=Object.freeze({render,setGeometry});
})(window);
