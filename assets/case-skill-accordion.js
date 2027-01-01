(()=>{
const mobile=matchMedia('(max-width:760px)');
for(const grid of document.querySelectorAll('[data-skill-accordion]')){
 const buttons=[...grid.querySelectorAll('.td-skill-toggle')];
 const panel=b=>document.getElementById(b.getAttribute('aria-controls'));
 function set(b,open){b.setAttribute('aria-expanded',String(open));panel(b).hidden=!open}
 function reset(){buttons.forEach(b=>set(b,!mobile.matches))}
 grid.classList.add('td-accordion-ready');
 buttons.forEach(b=>b.addEventListener('click',()=>{if(!mobile.matches)return;const was=b.getAttribute('aria-expanded')==='true';buttons.forEach(other=>set(other,false));if(!was)set(b,true)}));
 mobile.addEventListener('change',reset);
 grid.closest('#exitModal')?.addEventListener('td:case-reset',reset);
 reset();
}
})();
