(()=>{
 const root=document.querySelector('[data-modal-screens]');if(!root)return;
 const modal=root.closest('.modal'),pair=root.querySelector('[data-modal-pair]'),before=root.querySelector('[data-compare-before]'),video=root.querySelector('[data-compare-video]'),play=root.querySelector('[data-compare-play]'),devices=[...root.querySelectorAll('[data-modal-device]')],reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let device='desktop',visible=false,userPaused=false,manual=false,attempt=0;
 const source=d=>'/img/swerbzshotz-card-'+d+'.mp4';
 const opened=()=>modal.getAttribute('aria-hidden')==='false'&&!modal.classList.contains('hidden');
 function button(){play.textContent=video.paused?'Play preview':'Pause preview';play.setAttribute('aria-label',video.paused?'Play website preview':'Pause website preview')}
 function stop(){attempt++;video.pause();button()}
 function sync(){if(!opened()||document.hidden||!visible||userPaused||(reduced.matches&&!manual)){stop();return}if(!video.getAttribute('src')){video.src=source(device);video.muted=true;}if(video.paused){const id=++attempt;video.play().then(()=>{if(id!==attempt||!opened()||document.hidden||!visible||userPaused)video.pause();button()}).catch(()=>button());}}
 function draw(d){const changed=d!==device;device=d;pair.dataset.device=device;root.classList.toggle('is-mobile-selected',device==='mobile');devices.forEach(b=>{const active=b.dataset.modalDevice===device;b.classList.toggle('is-selected',active);b.setAttribute('aria-pressed',String(active))});before.width=device==='desktop'?1200:390;before.height=device==='desktop'?750:844;before.src='/img/swerbz-shot-'+device+'-before.webp?v=14';before.alt='Original SwerbzShotz '+device+' homepage, with selected photos omitted at client request';video.poster='/img/swerbz-shot-'+device+'-home.webp';if(changed){stop();video.removeAttribute('src');video.load();}sync();}
 devices.forEach(b=>b.addEventListener('click',()=>draw(b.dataset.modalDevice)));
 play.addEventListener('click',()=>{if(!video.paused){userPaused=true;stop()}else{userPaused=false;manual=true;sync()}});
 video.addEventListener('play',button);video.addEventListener('pause',button);video.addEventListener('error',button);
 const observer=new IntersectionObserver(entries=>{const e=entries[0];visible=e.isIntersecting&&e.intersectionRatio>=.3;sync()},{threshold:[0,.3,.75]});observer.observe(video);
 modal.addEventListener('td:case-reset',()=>{userPaused=false;manual=false;draw(matchMedia('(max-width:760px)').matches?'mobile':'desktop');document.dispatchEvent(new Event('td:preview-change'));});
 new MutationObserver(()=>{if(!opened())stop();document.dispatchEvent(new Event('td:preview-change'));sync()}).observe(modal,{attributes:true,attributeFilter:['aria-hidden']});
 document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',()=>{manual=false;sync()});
 draw('desktop');button();
})();
