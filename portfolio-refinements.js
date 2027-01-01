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
mobileNav?.addEventListener('click', ev => {
  const link=ev.target.closest('a[href^="#"]');
  if(!link||ev.button!==0||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
  // Native anchor history is preserved; the Lab owns tab activation on hashchange.
  closeMobileNav();
  setTimeout(()=>{
    const target=document.getElementById(link.hash.slice(1));
    if(!target)return;
    if(target.hasAttribute('data-lab-case')){
      const tab=document.querySelector('[aria-controls="'+target.id+'"]');
      tab?.focus({preventScroll:true});
    }else{
      const heading=target.querySelector('h1,h2,h3')||target;
      heading.tabIndex=-1;heading.focus({preventScroll:true});
    }
  },80);
});
const panel=document.querySelector('.proof-panel');
if(panel){
  const buttons=[...panel.querySelectorAll('[data-proof-filter]')];
  const entries=[...panel.querySelectorAll('[data-proof-category]')];
  buttons.forEach(button=>button.addEventListener('click',()=>{
    const filter=button.dataset.proofFilter;
    for(const candidate of buttons)candidate.setAttribute('aria-pressed',String(candidate===button));
    let shown=0;
    for(const entry of entries){
      const visible=filter==='all'||entry.dataset.proofCategory===filter;
      entry.hidden=!visible;
      if(visible)shown++;
    }
    panel.querySelector('.proof-count').textContent='Showing '+shown+' '+(shown===1?'capability':'capabilities');
  }));
}
