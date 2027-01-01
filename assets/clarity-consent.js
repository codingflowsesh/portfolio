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
    widget.innerHTML='<button type="button" class="td-privacy-toggle" aria-expanded="false" aria-controls="td-privacy-panel">Privacy choices</button><section id="td-privacy-panel" class="td-privacy-panel" hidden><h2 id="td-privacy-title">Help improve this site?</h2><p>With your permission, Microsoft Clarity uses clicks, scrolls, heatmaps and masked session recordings to understand how the site works. Advertising storage stays off. <a href="/privacy/">Privacy notice</a>.</p><div class="td-privacy-actions"><button type="button" data-pref="denied">No thanks</button><button type="button" data-pref="granted">Allow analytics</button></div><p class="td-privacy-status" role="status"></p></section>';
    document.body.appendChild(widget);
    const toggle=widget.querySelector('.td-privacy-toggle'),panel=widget.querySelector('.td-privacy-panel'),status=widget.querySelector('.td-privacy-status'),allow=widget.querySelector('[data-pref="granted"]');
    function show(open) {
      panel.hidden=!open; toggle.setAttribute('aria-expanded',String(open));
      status.textContent=globalOptOut?'Your browser’s Global Privacy Control is on. Clarity is off.':choice==='granted'?'Clarity analytics is allowed.':choice==='denied'?'Clarity analytics is off.':'';
      allow.disabled=globalOptOut;
    }
    toggle.addEventListener('click',()=>show(panel.hidden));
    widget.addEventListener('keydown', e=>{if(e.key==='Escape'&&!panel.hidden){show(false);toggle.focus();}});
    for(const button of widget.querySelectorAll('[data-pref]')) button.addEventListener('click',()=>{
      const next=button.dataset.pref;
      if(next==='granted'&&globalOptOut)return;
      const prior=choice;persist(next);show(false);toggle.focus({preventScroll:true});
      if(next==='granted')queueStart(); else if(prior==='granted'||inserted)stop();
    });
    window.addEventListener('storage',e=>{
      if(e.key!==key)return;
      const next=['granted','denied'].includes(e.newValue)?e.newValue:null;
      choice=globalOptOut?'denied':next;
      if(choice==='granted')queueStart();else if(inserted)stop();
    });
    if(choice===null&&!noTrack)show(true);else show(false);
    if(choice==='granted')queueStart();
  }
  if (document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
