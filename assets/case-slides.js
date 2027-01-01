(() => {
 document.querySelectorAll('[data-case-pages]').forEach(root=>{
  const panels=[...root.querySelectorAll('[data-case-panel]')];
  const controls=[...root.querySelectorAll('[data-case-step]')];
  const pageStatus=root.querySelector('.td-case-page-status');
  function setPage(n,focus=false){
   panels.forEach(p=>p.hidden=p.dataset.casePanel!==n);
   controls.forEach(b=>{if(b.closest('.td-case-page-nav'))b.setAttribute('aria-pressed',String(b.dataset.caseStep===n))});
   pageStatus.textContent='Page '+n+' of 2';
   root.dataset.currentStep=n;root.closest('.modal')?.classList.toggle('td-case-tech-only',n==='2');
   if(focus)root.querySelector('.td-case-page-nav [data-case-step="'+n+'"]')?.focus({preventScroll:true});
   const box=root.closest('.modal-box');if(box)box.scrollTop=0;
   document.dispatchEvent(new Event('td:preview-change'));
  }
  root.closest('.modal')?.addEventListener('td:case-reset',()=>{setPage('1');root.querySelector('[data-case-shot=new]')?.click()});
  controls.forEach(b=>b.addEventListener('click',()=>setPage(b.dataset.caseStep,true)));
  const shots=[...root.querySelectorAll('[data-case-shot]')],shotPanels=[...root.querySelectorAll('[data-case-shot-panel]')];
  const stage=root.querySelector('.td-case-compare-stage'),count=root.querySelector('.td-case-slide-count');
  let selected=shots.find(b=>b.getAttribute('aria-pressed')==='true')?.dataset.caseShot||'new';
  function setShot(key){
    if(!shots.some(b=>b.dataset.caseShot===key))return;
    const changed=selected!==key;selected=key;
    shots.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.caseShot===key)));
    shotPanels.forEach(x=>{
      x.hidden=x.dataset.caseShotPanel!==key;
      if(!x.hidden&&changed&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        x.animate([{opacity:.45,transform:'translateX('+(key==='new'?'18px':'-18px')+')'},{opacity:1,transform:'translateX(0)'}],{duration:230,easing:'ease-out'});
      }
    });
    if(count)count.textContent=key==='old'?'1 / 2 · Original website':'2 / 2 · New website';
    document.dispatchEvent(new Event('td:preview-change'));
  }
  shots.forEach(b=>b.addEventListener('click',()=>setShot(b.dataset.caseShot)));
  root.querySelectorAll('[data-case-direction]').forEach(b=>b.addEventListener('click',()=>setShot(selected==='old'?'new':'old')));
  if(root.closest('.modal')&&stage){
    let down=null;
    stage.addEventListener('pointerdown',e=>{
      if(e.pointerType==='mouse' && e.target.closest('video'))return;
      down={x:e.clientX,y:e.clientY,id:e.pointerId};
    });
    stage.addEventListener('pointerup',e=>{
      if(!down||e.pointerId!==down.id)return;
      const dx=e.clientX-down.x,dy=e.clientY-down.y;down=null;
      if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.35)setShot(dx<0?'new':'old');
    });
    stage.addEventListener('pointercancel',()=>{down=null});
    stage.addEventListener('keydown',e=>{
      if(e.target.tagName==='VIDEO')return;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();setShot(e.key==='ArrowLeft'?'old':'new');}
    });
  }

 });
})();
