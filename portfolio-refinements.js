/* Mobile disclosure navigation and honest, local capability filtering. */
const mobileNav = document.querySelector('.mobile-nav');
const mobileSize = matchMedia('(max-width: 900px)');
const closeMobileNav = (restore = false) => {
  if (!mobileNav?.open) return;
  mobileNav.open = false;
  if (restore && mobileSize.matches) mobileNav.querySelector('summary').focus({preventScroll:true});
};
mobileNav?.addEventListener('keydown', ev => {
  if (ev.key === 'Escape' && mobileNav.open) {ev.preventDefault();closeMobileNav(true);}
});
mobileNav?.addEventListener('focusout', ev => {
  if (ev.relatedTarget && !mobileNav.contains(ev.relatedTarget)) closeMobileNav();
});
document.addEventListener('pointerdown', ev => {
  if (mobileNav?.open && !mobileNav.contains(ev.target)) closeMobileNav();
});
mobileSize.addEventListener('change', ev => {if(!ev.matches)closeMobileNav();});
function goToProjectAnchor(ev) {
  const link=ev.target.closest('a[href^="#"]');
  if(!link||ev.button!==0||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
  const target=document.getElementById(link.hash.slice(1));
  if(!target)return;
  // A single navigation owner prevents native fragment smooth-scrolling from
  // racing the Lab's tab activation/scroll. Keep normal fragment history.
  ev.preventDefault();
  if(location.hash!==link.hash)history.pushState(null,'',link.hash);
  closeMobileNav();
  if(target.hasAttribute('data-lab-case')){
    const tab=document.querySelector('[aria-controls="'+target.id+'"]');
    if(tab){
      tab.click(); // The Lab handles activation, lazy mount and aria state.
      tab.focus({preventScroll:true});
      if (link.hasAttribute('data-proof-notes')) {
        const notes=target.querySelector('.wl-notes');
        if(notes){ notes.open=true;notes.querySelector('summary').focus({preventScroll:true});notes.scrollIntoView({block:'start',behavior:'instant'}); }
      } else tab.parentElement.scrollIntoView({block:'start',behavior:'instant'});
    }else target.scrollIntoView({block:'start',behavior:'instant'});
  }else{
    const heading=target.querySelector('h1,h2,h3')||target;
    heading.tabIndex=-1;heading.focus({preventScroll:true});
    if(target.id==='top')window.scrollTo({top:0,behavior:'instant'});
    else target.scrollIntoView({block:'start',behavior:'instant'});
  }
}
mobileNav?.addEventListener('click',goToProjectAnchor);
const panel=document.querySelector('.proof-panel');
if(panel){
  panel.addEventListener('click',goToProjectAnchor);
  const buttons=[...panel.querySelectorAll('[data-proof-filter]')];
  const entries=[...panel.querySelectorAll('[data-proof-category]')];
  const selectProofFilter = button => {
    const filter=button.dataset.proofFilter;
    for(const candidate of buttons)candidate.setAttribute('aria-pressed',String(candidate===button));
    let shown=0;
    for(const entry of entries){
      const visible=filter==='all'||entry.dataset.proofCategory.split(/\s+/).includes(filter);
      entry.hidden=!visible;
      if(visible)shown++;
    }
    panel.querySelector('.proof-count').textContent='Showing '+shown+' of '+entries.length+' capabilities';
  };
  buttons.forEach(button=>button.addEventListener('click',()=>selectProofFilter(button)));
  selectProofFilter(buttons.find(button=>button.dataset.proofFilter==='core') || buttons[0]);
}
