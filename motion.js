// Keep the document and touch scrolling native. Animations only affect the artwork and text.
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const store = document.querySelector('#store');
  const notes = document.querySelector('.quotes');
  const by = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  // Small, interruptible responses use Motion's Web Animations driver.
  const active = new Map();
  function move(node, frames, duration = .34, delay = 0) {
    if (!node || !window.Motion || reduce.matches) return;
    active.get(node)?.cancel();
    const effect = Motion.animate(node, frames, { duration, delay, ease: [.2,.72,.26,1] });
    active.set(node, effect);
    const cleanup = () => {
      if (active.get(node) === effect) {
        active.delete(node);
        effect.cancel();
      }
    };
    effect.then(cleanup,cleanup);
  }
  reduce.addEventListener('change', () => {
    if (!reduce.matches) return;
    active.forEach(effect => effect.cancel());
    active.clear();
  });
  const lift = { transform: ['translateY(16px)','translateY(0px)'], opacity: [.22,1] };
  store.addEventListener('viewchange', () => {
    const rows = all('.plain-list > *, .grid .product, .detail-body > *, .cart-row, article > *', store);
    rows.slice(0,8).forEach((el,i) => move(el,lift,.38,i*.04));
    move(by('#detail-shot',store),{ transform:['scale(.91)','scale(1)'],opacity:[.45,1] },.52);
  });
  store.addEventListener('photochange', () => {
    move(by('#detail-shot',store), { opacity:[.25,1], clipPath:['inset(5%)','inset(0%)'] },.36);
  });
  notes.addEventListener('notechange', () => {
    all('[aria-live] > *',notes).forEach((node,i) => move(node,lift,.42,i*.045));
  });
  all('.rail').forEach(rail => {
    let last = 0;
    const settle = () => {
      const width = rail.firstElementChild.offsetWidth;
      const index = Math.round(rail.scrollLeft/width);
      if (last === index || !width) return;
      last = index;
      const count = Math.round(rail.clientWidth/width);
      all('img',rail).slice(index,index+count).forEach((node,i) => {
        move(node,{opacity:[.7,1],scale:[.91,1]},.42,i*.05);
      });
    };
    rail.addEventListener('scrollend',settle);
  });

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ignoreMobileResize:true});
  const media = gsap.matchMedia();
  const open = 'inset(0% 0% 0% 0%)';
  const fromBottom = 'inset(100% 0% 0% 0%)';
  const fromSides = 'inset(0% 48% 0% 48%)';
  // Start reveals only when a section enters the viewport. Untouched sections stay visible
  // for deep links, offline browsing, printing and assistive technology.
  function reveal(trigger) {
    const sequence = gsap.timeline({paused:true,defaults:{ease:'power3.out',immediateRender:false}});
    const finish = () => sequence.progress(1).pause();
    ScrollTrigger.create({
      trigger, start:'top bottom', end:'bottom top',
      onEnter: self => self.progress > .8 ? finish() : sequence.restart(),
      onLeave: finish, onLeaveBack: finish
    });
    return sequence;
  }
  const travel = (trigger,start,end,scrub=.5) => ({
    trigger, start, end, scrub, invalidateOnRefresh:true
  });
  let entered = false;
  media.add({
    enabled:'(prefers-reduced-motion: no-preference)',
    narrow:'(max-width:700px)',
    horizontal:'(orientation:landscape) and (max-height:540px)'
  }, ctx => {
    const {enabled,narrow} = ctx.conditions;
    if (!enabled) return;

    // Separate layers for the opening sequence and continuous scroll transforms.
    if (!entered && window.scrollY < 10) {
      entered = true;
      gsap.timeline({defaults:{ease:'power3.out'}})
        .from('.hero img',{scale:1.135,transformOrigin:'55% 35%',duration:1.55},0)
        .from('.mast > *',{y:-14,opacity:0,stagger:.05,duration:.56,clearProps:'transform,opacity'},0)
        .fromTo('.hero h1 span',{clipPath:fromBottom,y:30},{clipPath:open,y:0,duration:.76,stagger:.11},.08)
        .from('.hero-copy > *',{y:25,opacity:0,stagger:.09,duration:.66},.3);
    }
    gsap.timeline({scrollTrigger:travel('.hero','top top','bottom top',.35),defaults:{ease:'none'}})
      .to('.hero picture',{scale:1.17,yPercent:15,transformOrigin:'52% 32%',duration:1},0)
      .to('.hero h1',{yPercent:-57,opacity:.1,duration:.8},.08)
      .to('.hero-copy',{yPercent:-35,opacity:.2,duration:.44},.56);

    // Both shelves unfold from the middle. The photograph and the label move independently.
    all('.shelf').forEach(shelf => {
      const cards = all('.product',shelf);
      const rows = cards.slice(0,narrow?2:3);
      const enter = reveal(shelf);
      enter.fromTo(by('h2',shelf),{clipPath:fromBottom,y:24},{clipPath:open,y:0,duration:.63},0)
        .from(by('.shelf-title .link',shelf),{opacity:.12,y:18,duration:.72},0)
        .fromTo(by('.rail',shelf),{clipPath:fromSides},{clipPath:open,duration:.86,ease:'power3.inOut'},.02)
        .from(rows.map(el=>by('img',el)),{
          scale:.6,rotation:i=>i%2?10:-10,yPercent:24,opacity:.18,
          stagger:.095,duration:1,ease:'power4.out'
        },0);
      enter.from(by('.rail-pages',shelf),{opacity:.2,duration:.46},.42);
    });

    // Pan within clipped photo frames. No scale ever exposes an edge.
    all('.directory .image-link, .story picture').forEach((frame,i) => {
      const photo = by('img',frame);
      const crop = i===0 ? 'inset(8% 33% 8% 33%)' : i===1 ? 'inset(0% 94% 0% 0%)' : 'inset(0% 0% 0% 94%)';
      reveal(frame).fromTo(frame,{clipPath:crop},{clipPath:open,duration:.91,ease:'power4.inOut'});
      gsap.timeline({scrollTrigger:travel(frame,'top bottom','bottom top',.55),defaults:{ease:'none'}})
        .fromTo(photo,{scale:1,yPercent:0,transformOrigin:'50% 50%'},{scale:1.19,yPercent:-7,duration:.16})
        .to(photo,{scale:1.025,yPercent:0,duration:.38})
        .to(photo,{scale:1.19,yPercent:7,duration:.46});
    });

    all('.index-panel').forEach((panel,i) => {
      const timeline = reveal(panel);
      timeline.fromTo(by('h2',panel),{clipPath:'inset(0% 100% 0% 0%)'},{clipPath:open,duration:.72},narrow?i*.09:0)
        .from(all('li',panel),{opacity:.12,x:-12,y:15,stagger:.067,duration:.52},.1)
        .from(by('.link',panel),{y:12,opacity:.15,duration:.8},0);
    });

    all('.story-text').forEach(block => {
      reveal(block).fromTo(by('h2',block),{clipPath:fromBottom,y:32},{
        clipPath:open,y:0,duration:.82,ease:'power4.out'
      });
      const copy = by('div',block);
      reveal(copy).from(all('p, strong, .link',copy),{
        y:27,opacity:.12,duration:.68,stagger:.082,ease:'power3.out'
      });
    });
    if (!narrow) reveal('.inset').fromTo('.inset',{clipPath:fromBottom},{clipPath:open,ease:'power3.inOut',duration:.92});
    reveal(notes)
      .from(by('[aria-live]',notes),{y:45,scale:.89,opacity:.2,duration:.85},0)
      .fromTo(all('.step',notes),{scale:.4},{scale:1,duration:.68,stagger:.08},.2);
    reveal('footer').fromTo('footer a',{clipPath:fromBottom,opacity:.14},{clipPath:open,opacity:1,stagger:.095,duration:.73,ease:'power3.out'});
  });
  document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
