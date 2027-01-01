(() => {
  const videos=[...document.querySelectorAll('.td-autoplay-video')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const state=new WeakMap();
  const visible=new WeakSet();
  function sync(v){
    const s=state.get(v);
    const allowed=visible.has(v)&&!document.hidden&&!document.querySelector('#exitModal[aria-hidden="false"]')&&!v.closest('[hidden], [data-device-shot][aria-hidden="true"], .modal[aria-hidden="true"], .hidden, .td-preview-manually-paused');
    if(!allowed){s.internal=true;v.pause();s.internal=false;return;}
    if(reduced.matches||s.userPaused)return;
    if(!v.src){v.src=v.dataset.src;v.muted=true;}
    if(v.paused)v.play().catch(()=>{});
  }
  const obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&e.intersectionRatio>=.35)visible.add(e.target);else visible.delete(e.target);sync(e.target)}),{threshold:[0,.35,.75]});
  videos.forEach(v=>{
    const s={internal:false,userPaused:false};state.set(v,s);v.muted=true;
    v.addEventListener('pause',()=>{if(v.controls&&visible.has(v)&&!document.hidden&&!v.closest('[hidden], .modal[aria-hidden="true"], .hidden')&&!s.internal&&v.currentTime>0)s.userPaused=true;});
    v.addEventListener('play',()=>{s.userPaused=false;});
    v.addEventListener('error',()=>{v.classList.add('td-video-failed');});
    // A deliberate click on native controls must work even with reduced motion.
    v.addEventListener('pointerdown',()=>{if(!v.src)v.src=v.dataset.src;});
    if(reduced.matches&&v.controls&&!v.src){v.src=v.dataset.src;v.preload='none';}
    obs.observe(v);
  });
  document.addEventListener('visibilitychange',()=>videos.forEach(sync));
  document.addEventListener('td:preview-change',()=>videos.forEach(sync));
  reduced.addEventListener('change',()=>videos.forEach(v=>{if(reduced.matches){state.get(v).internal=true;v.pause();state.get(v).internal=false;}sync(v);}));
})();
