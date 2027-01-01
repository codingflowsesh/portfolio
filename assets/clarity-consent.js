/* Consent-gated Microsoft Clarity. No Clarity request is issued before a
   visitor explicitly opts in. Separate project IDs and preferences per origin. */
(() => {
  'use strict';
  const current = document.currentScript;
  const project = current?.dataset.project;
  const host = current?.dataset.host;
  const brand = current?.dataset.brand || 'tomdigital';
  if (!project || location.hostname !== host || document.getElementById('td-privacy-widget')) return;
  const key = 'td-clarity-preference-v1';
  const noTrack = current.hasAttribute('data-no-track');
  let choice = null, scheduled = false, inserted = false;
  try { choice = localStorage.getItem(key); } catch {}
  if (!['granted','denied'].includes(choice)) choice = null;
  const globalOptOut = navigator.globalPrivacyControl === true;
  if (globalOptOut) choice = 'denied';
  const persist = value => { choice = value; try { localStorage.setItem(key,value); } catch {} };
  const signal = value => window.clarity?.('consentv2',{ad_Storage:'denied',analytics_Storage:value});
  function start() {
    if (choice !== 'granted' || globalOptOut || noTrack || inserted) return;
    inserted = true;
    window.clarity = window.clarity || function(){ (window.clarity.q = window.clarity.q || []).push(arguments); };
    signal('granted');
    const tag = document.createElement('script');
    tag.id = 'td-clarity-tag';
    tag.async = true;
    tag.src = 'https://www.clarity.ms/tag/' + encodeURIComponent(project);
    document.head.appendChild(tag);
  }
  function queueStart() {
    if (scheduled || inserted || choice !== 'granted' || noTrack || globalOptOut) return;
    scheduled = true;
    const run = () => {scheduled=false;start()};
    if ('requestIdleCallback' in window) requestIdleCallback(run,{timeout:1200}); else setTimeout(run,250);
  }
  function stop() {
    if (!inserted) return;
    signal('denied');
    window.clarity?.('stop');
    // A full reload ensures the previously loaded analytics code is removed.
    location.reload();
  }
  function mount() {
    const widget=document.createElement('aside');
    widget.id='td-privacy-widget';widget.dataset.brand=brand;widget.setAttribute('aria-label','Website analytics privacy');
    widget.innerHTML='<section id="td-privacy-panel" class="td-privacy-panel" hidden aria-label="Choose analytics preferences"><div class="td-privacy-copy"><strong>Optional analytics</strong><span>Allow masked Clarity recordings and heatmaps? <a href="/privacy/">Privacy notice</a></span><span class="td-privacy-status" role="status"></span></div><div class="td-privacy-actions"><button type="button" data-pref="denied">No thanks</button><button type="button" data-pref="granted">Allow</button></div></section>';
    document.body.appendChild(widget);
    const panel=widget.querySelector('.td-privacy-panel'),status=widget.querySelector('.td-privacy-status'),allow=widget.querySelector('[data-pref="granted"]');
    let invoker=null;
    function show(open, trigger=null) {
      if(trigger)invoker=trigger;
      panel.hidden=!open;
      document.querySelectorAll('[data-td-privacy-open]').forEach(t=>t.setAttribute('aria-expanded',String(open)));
      status.textContent=globalOptOut?'Global Privacy Control is on. Clarity is off.':choice==='granted'?'Analytics allowed.':choice==='denied'?'Analytics off.':'';
      allow.disabled=globalOptOut;
    }
    function addLink(target){
      if(!target || target.querySelector('[data-td-privacy-open]'))return;
      const b=document.createElement('button');b.type='button';b.className='td-privacy-footer-link';
      b.dataset.tdPrivacyOpen='';b.textContent='Privacy choices';b.setAttribute('aria-controls','td-privacy-panel');b.setAttribute('aria-expanded',String(!panel.hidden));
      b.addEventListener('click',()=>{show(true,b);panel.querySelector('[data-pref="denied"]').focus({preventScroll:true});});
      target.appendChild(b);
    }
    function syncLinks(){
      if(brand==='swerbzshotz'){
        addLink(document.querySelector('.about-copy .contacts'));
        addLink(document.querySelector('.faq-grid .page-note'));
        addLink(document.querySelector('.menu-panel'));
        if(noTrack)addLink(document.querySelector('main')||document.body);
      }else{
        let foot=document.querySelector('footer');
        if(!foot){foot=document.querySelector('.td-privacy-footnote');if(!foot){foot=document.createElement('div');foot.className='td-privacy-footnote';document.body.appendChild(foot)}}
        let row=foot.querySelector('.td-privacy-footer-row');if(!row){row=document.createElement('div');row.className='td-privacy-footer-row';foot.appendChild(row)}
        addLink(row);
      }
    }
    syncLinks();
    if(brand==='swerbzshotz'){const app=document.getElementById('app');if(app)new MutationObserver(syncLinks).observe(app,{childList:true});}
    widget.addEventListener('keydown', e=>{if(e.key==='Escape'&&!panel.hidden){show(false);invoker?.focus({preventScroll:true});}});
    for(const button of widget.querySelectorAll('[data-pref]')) button.addEventListener('click',()=>{
      const next=button.dataset.pref;
      if(next==='granted'&&globalOptOut)return;
      const prior=choice;persist(next);show(false);invoker?.focus({preventScroll:true});
      if(next==='granted')queueStart(); else if(prior==='granted'||inserted)stop();
    });
    window.addEventListener('storage',e=>{
      if(e.key!==key)return;
      const next=['granted','denied'].includes(e.newValue)?e.newValue:null;
      choice=globalOptOut?'denied':next;
      if(choice==='granted')queueStart();else if(inserted)stop();
      if(choice)show(false);
    });
    if(choice===null&&!noTrack)show(true);else show(false);
    if(choice==='granted')queueStart();
  }
  if (document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
