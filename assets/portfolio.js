(() => {
  'use strict';
  const root = document.documentElement;
  const menu = document.querySelector('#menu');
  const nav = document.querySelector('#navigation');
  const items = [...nav.querySelectorAll('a')];
  const sections = items.map(link => link.hash ? document.querySelector(link.hash) : null);
  const header = document.querySelector('.header');
  root.classList.add('js');

  function setMenu(show) {
    nav.classList.toggle('shown', show);
    menu.setAttribute('aria-expanded', String(show));
    menu.setAttribute('aria-label', show ? 'Close navigation' : 'Open navigation');
  }
  menu.addEventListener('click', () => {
    const opening = menu.getAttribute('aria-expanded') !== 'true';
    setMenu(opening);
    if (opening) items[0].focus({preventScroll:true});
  });
  document.addEventListener('click', event => {
    if (event.target.closest('a') || !header.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('shown')) {
      setMenu(false);
      menu.focus({preventScroll:true});
    }
  });
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
  });
  let queued = false;
  function activeSection() {
    queued = false;
    if (!sections.every(Boolean) || document.body?.classList.contains("reading-case")) return;
    const cutoff = header.offsetHeight + Math.min(200,window.innerHeight*0.25);
    let active=0;
    sections.forEach((section,i) => { if(section.getBoundingClientRect().top <= cutoff) active=i; });
    if (window.innerHeight+window.scrollY >= document.documentElement.scrollHeight-3)
      active=sections.length-1;
    items.forEach((link,i) => {
      if (i===active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  function updateNavigation() {
    if(!queued) { queued=true; requestAnimationFrame(activeSection); }
  }
  window.addEventListener('scroll',updateNavigation,{passive:true});
  window.addEventListener('resize',()=>{ if (window.innerWidth>768) setMenu(false); updateNavigation(); });
  document.addEventListener('toggle',updateNavigation,true);
  window.addEventListener('load',updateNavigation);
  activeSection();

  const hero = document.querySelector('.hero-inner');
  const art = document.querySelector('.hero-visual img');
  if (hero && art) {
    const animate = matchMedia('(min-width: 49rem) and (hover:hover) and (prefers-reduced-motion: no-preference)');
    function moveArt(x,y) {
      art.style.setProperty('--dx',x+'px');
      art.style.setProperty('--dy',y+'px');
    }
    hero.addEventListener('pointermove',event=>{
      if(!animate.matches) return;
      const r=hero.getBoundingClientRect();
      moveArt((event.clientX-r.left-r.width/2)/r.width*16,(event.clientY-r.top-r.height/2)/r.height*10);
    },{passive:true});
    hero.addEventListener('pointerleave',()=>moveArt(0,0));
  }

  // Native, inline details remain usable when scripts or modal dialogs are unavailable.
  const modal = document.querySelector('#study');
  if(modal && typeof modal.showModal === 'function') {
    const host=modal.querySelector('.dialog-content');
    let trigger;
    document.querySelectorAll('.project').forEach(card=>{
      const summary=card.querySelector('summary');
      card.classList.add('interactive');
      summary.setAttribute('aria-haspopup','dialog');
      summary.addEventListener('click',event=>{
        event.preventDefault();
        if(modal.open) return;
        trigger=summary;
        const title=document.createElement('h2');
        title.id='study-title';
        title.textContent=card.querySelector('h3').textContent;
        const read=card.querySelector('.read-study').cloneNode(true);
        read.classList.add('full-study');
        read.textContent='Read the full case study';
        read.addEventListener('click',()=>modal.close());
        host.replaceChildren(card.querySelector('.kicker').cloneNode(true),title,card.querySelector('.study').cloneNode(true),read);
        modal.showModal();
        modal.scrollTop=0;
      });
    });
    modal.querySelector('.close').addEventListener('click',()=>modal.close());
    modal.addEventListener('click',event=>{ if(event.target===modal) modal.close(); });
    modal.addEventListener('close',()=>{ if(trigger)trigger.focus({preventScroll:true}); });
  }

  const copy = document.querySelector('.copy');
  const address = document.querySelector('.mail');
  const status = document.querySelector('.copy-status');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    copy.hidden = false;
    let reset;
    copy.addEventListener('click',async()=>{
      clearTimeout(reset);
      try {
        await navigator.clipboard.writeText(address.textContent.trim());
        copy.classList.add('copied');
        status.textContent='Email copied';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(address);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent='Email selected for copying';
      }
      reset=setTimeout(()=>{copy.classList.remove('copied');status.textContent='';},2500);
    });
  }
})();

// Retain the site's existing analytics only on the production hostname.
if (window.location.hostname === 'behzadbb.github.io') {
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=G-G6G1N9ZPQ9';
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('js', new Date());
  gtag('config', 'G-G6G1N9ZPQ9');
  document.head.append(tag);
}
