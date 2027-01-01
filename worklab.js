import { mountDispatch } from './lab-dispatch.js?v=1';
import { mountSignal } from './lab-signal.js?v=3';
import { mountRelay } from './lab-relay.js?v=1';
const lab=document.querySelector('[data-lab]');
const modules={dispatch:mountDispatch,signal:mountSignal,relay:mountRelay};
const panels=[...lab.querySelectorAll('[data-lab-case]')];
const tabs=[...lab.querySelectorAll('[data-lab-tab]')];
const tablist=lab.querySelector('.wl-tabs');
tablist.setAttribute('role','tablist');
const shortcuts={
 dispatch:[['Queue','.dispatch-queue'],['Workflow','.dispatch-detail'],['Next action','.dispatch-actionbar']],
 signal:[['Incidents','.signal-inbox'],['Map','.signal-map-header'],['Evidence','.signal-evidence'],['Response','.ir-console']],
 relay:[['Brief','.relay-controls'],['Nodes','.relay-map-area'],['Inspector','.relay-inspector']]
};
function addJumpLinks(el){
 const nav=document.createElement('div');nav.className='wl-jump';nav.setAttribute('role','navigation');nav.setAttribute('aria-label','Jump inside this demo');
 const label=document.createElement('span');label.textContent='JUMP TO';nav.append(label);
 for(const [name,selector] of shortcuts[el.dataset.instrument]){
   const button=document.createElement('button');button.type='button';button.textContent=name;
   button.addEventListener('click',()=>{const dest=el.querySelector(selector);if(!dest)return;
     dest.style.scrollMarginTop='54px';dest.tabIndex=-1;dest.focus({preventScroll:true});dest.scrollIntoView({block:'start',behavior:'instant'});
   });nav.append(button);
 }
 el.before(nav);
}
const mounted=new Set();
const responseHash=()=>location.hash==='#incident-response';
const indexFromHash=()=>responseHash()?panels.findIndex(p=>p.id==='case-aiops'):panels.findIndex(p=>location.hash==='#'+p.id);
function activate(i,writeHash=false,focus=false) {
  const panel=panels[i];
  if (!panel) return;
  panels.forEach((p,n)=>{
    const key=tabs[n].dataset.labTab;
    p.hidden=n!==i;p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby','wl-tab-'+key);
    tabs[n].setAttribute('role','tab');tabs[n].setAttribute('aria-controls',p.id);
    tabs[n].setAttribute('aria-selected',String(i===n));tabs[n].tabIndex=i===n?0:-1;
  });
  if(!mounted.has(i)){
    const el=panel.querySelector('[data-instrument]');
    modules[el.dataset.instrument](el);
    el.querySelector(".wl-fallback")?.remove();
    addJumpLinks(el);
    mounted.add(i);
  }
  if(writeHash) history.replaceState(null,'','#'+panel.id);
  if(focus) tabs[i].focus({preventScroll:true});
}
tabs.forEach((t,i)=>{
 t.addEventListener('click',e=>{if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();activate(i,true)});
 t.addEventListener('keydown',e=>{
   let dest=({ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1})[e.key];
   if(dest!==undefined){e.preventDefault();activate(dest,true,true)}
   else if(e.key===' '){e.preventDefault();activate(i,true)}
 });
});
panels.forEach((p,i)=>p.querySelector('.wl-next').addEventListener('click',e=>{
 if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();activate((i+1)%tabs.length,true,true);tablist.scrollIntoView({block:'start',behavior:'instant'});
}));
activate(Math.max(0,indexFromHash()));
function scrollDestination(){const dest=responseHash()?document.querySelector('#incident-response'):tablist;dest?.scrollIntoView({block:'start',behavior:'instant'});}
if(responseHash())requestAnimationFrame(scrollDestination);
window.addEventListener('hashchange',()=>{const i=indexFromHash();if(i>=0){activate(i);scrollDestination();}});
