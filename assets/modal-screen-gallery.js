(()=>{
 const root=document.querySelector('[data-modal-screens]');if(!root)return;
 const modal=root.closest('.modal'),pair=root.querySelector('[data-modal-pair]'),before=root.querySelector('[data-compare-before]'),after=root.querySelector('[data-compare-video]'),play=root.querySelector('[data-compare-play]'),devices=[...root.querySelectorAll('[data-modal-device]')],reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const clips=[before,after],visible=new Map(clips.map(v=>[v,false])),epochs=new Map(clips.map(v=>[v,0]));
 let device='desktop',userPaused=false,manual=false;
 const source=(v,d)=>v===before?'/img/swerbz-shot-'+d+'-before-scroll.mp4':'/img/swerbzshotz-card-'+d+'.mp4';
 const opened=()=>modal.getAttribute('aria-hidden')==='false'&&!modal.classList.contains('hidden');
 const canPlay=v=>opened()&&!document.hidden&&visible.get(v)&&!userPaused&&(!reduced.matches||manual);
 function updateControl(){const active=clips.some(v=>!v.paused);play.textContent=active?'Pause previews':'Play previews';play.setAttribute('aria-label',active?'Pause both website previews':'Play both website previews');}
 function stop(v){epochs.set(v,epochs.get(v)+1);v.pause();}
 function sync(){
  clips.forEach(v=>{
   if(!canPlay(v)){stop(v);return}
   if(!v.getAttribute('src')){v.src=source(v,device);v.muted=true;}
   if(v.paused){const id=epochs.get(v)+1;epochs.set(v,id);v.play().then(()=>{if(id!==epochs.get(v)||!canPlay(v))v.pause();updateControl();}).catch(updateControl);}
  });updateControl();
 }
 function draw(d){const changed=d!==device;device=d;pair.dataset.device=device;root.classList.toggle('is-mobile-selected',device==='mobile');devices.forEach(b=>{const active=b.dataset.modalDevice===device;b.classList.toggle('is-selected',active);b.setAttribute('aria-pressed',String(active))});before.poster='/img/swerbz-shot-'+device+'-before.webp?v=15';after.poster='/img/swerbz-shot-'+device+'-home.webp';if(changed)clips.forEach(v=>{stop(v);v.removeAttribute('src');v.load()});sync();}
 devices.forEach(b=>b.addEventListener('click',()=>draw(b.dataset.modalDevice)));
 play.addEventListener('click',()=>{if(clips.some(v=>!v.paused)){userPaused=true;clips.forEach(stop);updateControl()}else{userPaused=false;manual=true;sync()}});
 clips.forEach(v=>['play','pause','error'].forEach(e=>v.addEventListener(e,updateControl)));
 const observer=new IntersectionObserver(entries=>{entries.forEach(e=>visible.set(e.target,e.isIntersecting&&e.intersectionRatio>=.3));sync()},{threshold:[0,.3,.75]});clips.forEach(v=>observer.observe(v));
 modal.addEventListener('td:case-reset',()=>{userPaused=false;manual=false;draw(matchMedia('(max-width:760px)').matches?'mobile':'desktop');document.dispatchEvent(new Event('td:preview-change'));});
 new MutationObserver(()=>{if(!opened())clips.forEach(stop);document.dispatchEvent(new Event('td:preview-change'));sync()}).observe(modal,{attributes:true,attributeFilter:['aria-hidden']});
 document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',()=>{manual=false;sync()});
 draw('desktop');updateControl();
})();
