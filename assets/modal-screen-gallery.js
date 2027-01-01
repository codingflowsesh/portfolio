(()=>{
const root=document.querySelector('[data-modal-screens]');if(!root)return;
const pages=['before','home'],labels=['Original website','Redesigned website'];
const frame=root.querySelector('[data-modal-screen-frame]'),img=frame.querySelector('img'),caption=root.querySelector('[data-modal-screen-caption]'),stage=root.querySelector('.td-modal-screenshot-stage'),devices=[...root.querySelectorAll('[data-modal-device]')],buttons=[...root.querySelectorAll('[data-modal-screen]')];
let device='desktop',index=1,down=null,swipeAt=0;
function draw(){
 frame.dataset.device=device;root.classList.toggle('is-mobile-selected',device==='mobile');
 devices.forEach(b=>{const active=b.dataset.modalDevice===device;b.classList.toggle('is-selected',active);b.setAttribute('aria-pressed',String(active));});
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
 img.width=device==='desktop'?1200:390;img.height=device==='desktop'?750:844;
 img.src='/img/swerbz-shot-'+device+'-'+pages[index]+'.webp';
 img.alt='SwerbzShotz '+labels[index]+' on '+device;
 caption.textContent=(index+1)+' / 2 · '+labels[index];
 
}
function go(i){index=(i+pages.length)%pages.length;draw();}
devices.forEach(b=>b.addEventListener('click',()=>{device=b.dataset.modalDevice;draw()}));
buttons.forEach((b,i)=>b.addEventListener('click',()=>go(i)));
root.querySelectorAll('[data-modal-screen-dir]').forEach(b=>b.addEventListener('click',()=>go(index+Number(b.dataset.modalScreenDir))));
stage.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(index+(e.key==='ArrowLeft'?-1:1));}});
stage.addEventListener('pointerdown',e=>{if(!e.target.closest('button'))down={x:e.clientX,y:e.clientY,id:e.pointerId};});
stage.addEventListener('pointerup',e=>{if(!down||e.pointerId!==down.id)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;down=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.25){swipeAt=Date.now();go(index+(dx<0?1:-1));}});
stage.addEventListener('pointercancel',()=>{down=null});
root.querySelector('.td-modal-screen-live')?.addEventListener('click',e=>{if(e.detail>0&&Date.now()-swipeAt<600){e.preventDefault();swipeAt=0;}});
root.closest('.modal')?.addEventListener('td:case-reset',()=>{index=1;device=matchMedia('(max-width:760px)').matches?'mobile':'desktop';draw();});
draw();
})();
