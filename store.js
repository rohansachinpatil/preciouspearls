'use strict';
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const mobile = matchMedia('(max-width: 700px)');
const photos = name => 'assets/' + name + '.webp';
const instagram='https://www.instagram.com/precious_pearls_8/';
const phone='https://wa.me/919284199812';
const messageLink=text=>phone+'?text='+encodeURIComponent(text);
const entries=[
  // Product gallery photographs are supplied originals. Only the homepage uses studio previews.
  ['emerald','Green Lotus Pearl Necklace',['Necklaces','Pearls','Lotus','Black beads','Mangalsutras'],'A green lotus sits between rows of tiny pearls. Twin strands of black beads frame the neckline, and five pearl drops finish the pendant.',['emerald-detail','emerald-silk']],
  ['lotus','Pink Lotus Necklace',['Necklaces','Lotus','Pearls'],'Two strands of pearls meet at an open pink lotus. Five small drops sit beneath its green leaves.',['lotus-velvet','lotus-tray']],
  ['onyx','Black Bead Necklace Set',['Necklaces','Bracelets','Black beads','Mangalsutras','Jewellery sets'],'Black and gold-toned beads alternate along the necklace and matching bracelet. A single wine-red bead sits at the centre of each piece.',['onyx-silk']],
  ['crescent','Crescent Pearl Bracelet',['Bracelets','Pearls'],'Two gold-toned crescents meet around a clear centre stone on a double row of pearls.',['crescent-velvet']],
  ['ruby','Ruby Heart Set',['Earrings','Necklaces','Jewellery sets'],'Five red hearts hang from a line of faceted gold-toned beads. The matching drop earrings repeat the heart motif.',['ruby-velvet']],
  ['lotus-set','Lotus Necklace & Earrings',['Necklaces','Earrings','Lotus','Pearls','Jewellery sets'],'A double strand of pearls with a pink lotus pendant and matching earrings. The green leaves and tiny pearl drops pick up the colours of the pendant.',['lotus-tray','lotus-velvet']],
  ['star','Floral Drop Earrings',['Earrings','Pearls'],'Choose between a delicate floral stud with a single pearl drop and a larger circular design edged in pearls.',['star-detail']],
  ['garnet','Red Petal Necklace Set',['Necklaces','Earrings','Jewellery sets'],'Clusters of golden beads lead to a pendant with three deep red petals. The same motif appears on the matching earrings.',['garnet-detail']]
];
const catalog=Object.fromEntries(entries.map(([id,name,tags,description,extra])=>[id,{id,name,tags,description,images:[id,...extra]}]));
const groups={
  'All jewellery':Object.keys(catalog),
  'Bestsellers':['onyx','emerald','crescent','garnet','lotus-set','star','lotus','ruby'],
  'New arrivals':['garnet','lotus-set','star','crescent','emerald','onyx','ruby','lotus']
};
const filters=[...Object.keys(groups),'Necklaces','Earrings','Bracelets','Jewellery sets','Mangalsutras','Lotus','Pearls','Black beads'];
const studio=['onyx','emerald','crescent','garnet','lotus-set','star'];
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('precious-pearls:'+key))??fallback}catch{return fallback}};
const save=(key,value)=>{try{localStorage.setItem('precious-pearls:'+key,JSON.stringify(value))}catch{}};
const escapeText=str=>String(str).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let cart=read('cart',[]).filter(i=>catalog[i.id]);
let favorites=read('saved',[]).filter(id=>catalog[id]);
let requestNote=read('request','');
function card(id,shelf=false){
  const p=catalog[id];
  const cutout=shelf && studio.includes(id);
  return `<button class="product" data-item="${id}" style="--size:${id==='crescent'?73:79}%">
    <span class="label">${p.name}<span class="price">Enquire</span></span>
    <img class="${cutout?'':'styled-shot'}" loading="lazy" src="${photos(cutout?'preview-'+id:id)}" alt=""></button>`;
}
function renderShelves(){
  $$('.shelf').forEach(shelf=>{
    const ids=[...groups[shelf.dataset.shelf]];
    const rail=$('.rail',shelf);
    rail.innerHTML=ids.map(id=>card(id,true)).join('');
    const pages=$('.rail-pages',shelf);
    pages.innerHTML=Array.from({length:Math.ceil(ids.length/2)},(_,n)=>
      `<button aria-label="Show ${shelf.dataset.shelf.toLowerCase()} page ${n+1}" aria-pressed="${n===0}"></button>`
    ).join('');
    rail.scrollLeft=0;
  });
}
renderShelves();
$$('.shelf').forEach(shelf=>{
  const rail=$('.rail',shelf),prev=$('.prev',shelf),next=$('.next',shelf);
  const pages=$('.rail-pages',shelf);
  const update=()=>{
    const start=rail.scrollLeft<2;
    const end=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2;
    prev.hidden=!mobile.matches && start;
    next.hidden=!mobile.matches && end;
    prev.disabled=start;
    next.disabled=end;
    if(mobile.matches){
      const page=Math.round(rail.scrollLeft/rail.clientWidth);
      Array.from(pages.children).forEach((button,n)=>button.setAttribute('aria-pressed',String(n===page)));
    }
  };
  const goTo=left=>rail.scrollTo({left,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  const shift=dir=>{
    const amount=mobile.matches?rail.clientWidth:rail.firstElementChild.getBoundingClientRect().width;
    goTo((Math.round(rail.scrollLeft/amount)+dir)*amount);
  };
  pages.onclick=e=>{
    const n=Array.from(pages.children).indexOf(e.target);
    if(n>=0)goTo(n*rail.clientWidth);
  };
  prev.onclick=()=>shift(-1);
  next.onclick=()=>shift(1);
  rail.addEventListener('scroll',update,{passive:true});
  mobile.addEventListener('change',update);
  new ResizeObserver(update).observe(rail);
  update();
});
const notes=[
  [$('.quotes h2').textContent,$('.quotes p').textContent,'Enquire on WhatsApp',$('.quotes a').href],
  ['Dispatch & delivery','We dispatch orders in 10–15 days. Please mention the date of your event when you enquire so we can discuss timing.','Ask about dispatch',messageLink('Hello Precious Pearls, could you help me check the dispatch date for an order?')],
  ['Order policy','We confirm your design and price with you before you order. Cash on delivery is unavailable. We do not accept returns.','DM us on Instagram',instagram]
];
let note=0;
function showNote(n){
  note=(n+notes.length)%notes.length;
  const [heading,copy,cta,link]=notes[note];
  $('.quotes h2').textContent=heading;
  $('.quotes p').textContent=copy;
  $('.quotes a').textContent=cta;
  $('.quotes a').href=link;
  $('.quotes').dispatchEvent(new Event('notechange'));
}
$('.quotes .prev').onclick=()=>showNote(note-1);
$('.quotes .next').onclick=()=>showNote(note+1);

const panel=$('#store'),inside=$('.inside'),back=$('.back');
const title=$('#drawer-heading');
const stack=[];
let screenState;
const scrollArea=()=>$('.cart-content',inside)||inside;
function updateHeader(){
  const count=cart.reduce((sum,i)=>sum+i.qty,0);
  $$('.count').forEach(el=>{el.textContent=count;el.hidden=!count && !!el.closest('.bag')});
  $('.bag').ariaLabel='Shopping bag, '+count+' items';
  $('.saved-count').textContent=favorites.length?' ('+favorites.length+')':'';
}
updateHeader();
function show(view,arg='',replace=false){
  if(!panel.open)stack.length=0;
  else if(!replace)stack.push({...screenState,scroll:scrollArea().scrollTop,
    focus:document.activeElement?.dataset.item});
  screenState={view,arg};
  render();
  if(!panel.open)panel.showModal();
  inside.scrollTop=0;
  if(view==='search')$('#query').focus();
  else $('.close').focus({preventScroll:true});
  panel.dispatchEvent(new Event('viewchange'));
}
function goBack(){
  if(!stack.length){panel.close();return}
  const previous=stack.pop();
  screenState=previous;
  render();
  scrollArea().scrollTop=previous.scroll||0;
  const target=previous.focus && $('.inside [data-item="'+previous.focus+'"]');
  (target||$('.close',panel)).focus({preventScroll:true});
}
function continueShopping(){
  while(stack.length && !['shop','search','account'].includes(stack.at(-1).view)) stack.pop();
  if(stack.length)goBack();
  else panel.close();
}
back.onclick=goBack;
$('.close').onclick=()=>panel.close();
panel.addEventListener('click',e=>{if(e.target===panel && e.clientX<panel.getBoundingClientRect().left)panel.close()});
const selectGroup=name=>groups[name] || Object.keys(catalog).filter(id=>catalog[id].tags.includes(name));
const grid=ids=>`<div class="grid">${ids.map(id=>card(id)).join('')}</div>`;
const shopLink=(label='Shop all',group='All jewellery')=>`<button class="action" data-shop="${group}">${label}</button>`;
const pageLink=(name,text)=>`<button data-page="${name}">${text}</button>`;
function resultList(query){
  const terms=query.toLowerCase().trim().split(/\s+/);
  const matches=Object.keys(catalog).filter(id=>{
    const p=catalog[id];
    const text=[p.name,...p.tags,p.description].join(' ').toLowerCase();
    return terms.every(word=>text.includes(word));
  });
  return matches.length?grid(matches):'<div class="space flow"><p>No pieces found. Try “pearl”, “gold” or “lotus”.</p><button class="link" data-clear>Show all jewellery</button></div>';
}
const outbound=(href,label,style='link')=>`<a class="${style}" href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`;
const policy='<div class="policy">Customisation available<br>Dispatch in 10–15 days<br><strong>No COD &nbsp;·&nbsp; No returns</strong></div>';
const contact=`<div class="contact">${outbound(phone,'9284199812')} ${outbound(instagram,'@precious_pearls_8')}</div>`;
function itemView(p){
  const url=messageLink('Hello Precious Pearls, I’d like to enquire about the '+p.name+'. Please share the price, availability and customisation options.');
  const current=screenState.photo||p.id;
  return `<button class="detail-image" data-enlarge aria-label="Enlarge ${p.name} photo">
    <img id="detail-shot" src="${photos(current)}" alt="${p.name}">
    <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15.5 15.5 22 22M6.5 10h7M10 6.5v7"/></svg>
    </button>
    <div class="thumbnails">${p.images.map((image,i)=>`<button data-photo="${image}" aria-label="View photo ${i+1}" aria-pressed="${image===current}"><img src="${photos(image)}" alt=""></button>`).join('')}</div>
    <div class="space detail-body">
      <p>${p.description}</p>
      ${policy}
      ${outbound(url,'Ask for price on WhatsApp','action')}
      <div class="split">
        <button class="link" data-add="${p.id}">Add to cart</button>
        <button class="link" data-save="${p.id}" aria-pressed="${favorites.includes(p.id)}">${favorites.includes(p.id)?'Remove from saved':'Save for later'}</button>
      </div>
      ${contact}
    </div>`;
}
function enquiry(){
  const items=cart.map(row=>row.qty+' × '+catalog[row.id].name).join('\n');
  const custom=requestNote.trim()?'\n\nCustomisation request: '+requestNote.trim():'';
  return messageLink('Hello Precious Pearls, I’d like to order the following jewellery.\n\n'+items+custom+'\n\nPlease confirm availability, the total price and the dispatch date.');
}
function cartView(){
  if(!cart.length)return '<div class="space flow"><p>Your cart is empty.</p>'+shopLink('Explore the collection')+'</div>';
  return '<div class="cart-content">'+cart.map(({id,qty},i)=>{
    const p=catalog[id];
    return `<div class="cart-row">
      <button data-item="${id}"><img src="${photos(id)}" alt="${p.name}"></button>
      <div><h3>${p.name}</h3>
        <div class="controls">
          <button data-qty="-1" data-row="${i}" aria-label="Decrease quantity">−</button><span>${qty}</span>
          <button data-qty="1" data-row="${i}" aria-label="Increase quantity">+</button>
          <button class="link" data-qty="0" data-row="${i}">Remove</button></div>
      </div></div>`;
  }).join('')+`<div class="space flow">
    <label class="custom">Customisation request (optional)<textarea maxlength="500" id="order-note" rows="3" placeholder="Tell us about colours, sizing or your event date.">${escapeText(requestNote)}</textarea></label>
    ${policy}
    <p>We’ll confirm the price and availability on WhatsApp before you order.</p>
    </div></div><div class="space flow cart-actions">
    <a class="action" id="order-link" target="_blank" rel="noopener noreferrer" href="${enquiry()}">Enquire on WhatsApp</a>
    <button class="link" data-continue>Continue shopping</button>
    ${contact}</div>`;
}
const stories={
  philosophy:['Handmade in Nashik','philosophy','A necklace starts with the way you plan to wear it. For a sari with a bold border, you might choose a single lotus pendant. For a simpler neckline, you might prefer the fullness of several rows of pearls.','We make our jewellery by hand in Nashik. If you’d like a different length or want to match a colour in your outfit, send us a photo and we’ll discuss what’s possible.'],
  journal:['Journal','sunlight','A short necklace leaves room for the border of a sari. Try the green lotus with ivory silk, or pick up a hint of pink in your blouse with our pink lotus pendant.','For a matching look, wear the lotus earrings with the necklace. If you prefer a quieter detail, choose a single pearl drop instead.']
};
function render(){
  const {view,arg}=screenState;
  panel.dataset.view=view;
  panel.classList.toggle('wide',['shop','search'].includes(view));
  back.hidden=!stack.length;
  let label='',html='';
  switch(view){
    case 'menu':
      label='Menu';
      html=`<nav class="plain-list"><button data-shop="All jewellery">Shop</button><a href="#philosophy" data-dismiss>About</a>
        ${pageLink('orders','Orders')}${pageLink('journal','Journal')}${pageLink('search','Search')}
        ${pageLink('account','Saved'+$('.saved-count').textContent)}${outbound(instagram,'Instagram','')}</nav>`;
      break;
    case 'shop':{
      label=arg;
      let list=selectGroup(arg).slice();
      if(screenState.sort)list.sort((a,b)=>catalog[a].name.localeCompare(catalog[b].name)*screenState.sort);
      html=`<div class="filter-bar">
        <select id="category" aria-label="Filter collection">${filters.map(n=>`<option ${arg===n?'selected':''}>${n}</option>`).join('')}</select>
        <select id="sort" aria-label="Sort by"><option value="0">Featured</option><option value="1">Name A–Z</option><option value="-1">Name Z–A</option></select>
      </div>`+grid(list);
      break;
    }
    case 'item':label=catalog[arg].name;html=itemView(catalog[arg]);break;
    case 'cart':label='Cart';html=cartView();break;
    case 'search':
      label='Search';
      html=`<div class="space"><input type="search" id="query" placeholder="Search jewellery" aria-label="Search jewellery" value="${escapeText(arg)}"></div><div id="results">${resultList(arg)}</div>`;break;
    case 'account':
      label='Saved pieces ('+favorites.length+')';
      html=favorites.length?grid(favorites):'<div class="space flow"><p>Choose “Save for later” on a piece to find it here on this device.</p>'+shopLink()+'</div>';break;
    case 'orders':
      label='Orders & enquiries';
      html=`<div class="space flow">
        <h3>How to order</h3>
        <p>Tap “Ask for price on WhatsApp” on any piece. For several pieces, add them to your cart and send one enquiry.</p>
        <p>For a custom design, tell us your colours, size or occasion. You can also send a photo on Instagram.</p>
        <h3>Dispatch & payment</h3>
        <p>Dispatch takes 10–15 days. Delivery time depends on your location. Confirm the design and size before ordering.</p>
        <strong>No cash on delivery (COD). No returns.</strong>
        ${outbound(phone,'WhatsApp · 9284199812','action')}
        ${outbound(instagram,'Instagram · @precious_pearls_8')}</div>`;
      break;
    default:{
      const [heading,image,opening,body]=stories[view];
      label=heading;
      html=`<img class="cover" src="${photos(image)}" alt="Precious Pearls handmade jewellery"><article class="space flow"><h3>${view==='journal'?'Pairing pearls with a sari':'Precious Pearls'}</h3><p>${opening}</p><p>${body}</p>${shopLink('Explore the collection')}${contact}</article>`;
    }
  }
  title.textContent=label;
  inside.innerHTML=html;
  if($('#sort'))$('#sort').value=screenState.sort||'0';
}
inside.addEventListener('input',e=>{
  if(e.target.id==='order-note'){
    requestNote=e.target.value;
    save('request',requestNote);
    $('#order-link').href=enquiry();
  }
  if(e.target.id==='query'){
    screenState.arg=e.target.value;
    $('#results').innerHTML=resultList(screenState.arg);
    inside.scrollTop=0;
  }
});
inside.addEventListener('change',e=>{
  if(e.target.id==='category'||e.target.id==='sort'){
    screenState.arg=$('#category').value;
    screenState.sort=Number($('#sort').value);
    render();
    inside.scrollTop=0;
    $('#'+e.target.id).focus({preventScroll:true});
  }
});
document.addEventListener('click',e=>{
  const button=e.target.closest('button,a');
  if(!button)return;
  const d=button.dataset;
  if(d.shop)show('shop',d.shop);
  if(d.page)show(d.page);
  if(d.item)show('item',d.item);
  if(d.photo)selectPhoto(d.photo);
  if('enlarge' in d && !ignoreTap)openViewer();
  if('clear' in d){
    const query=$('#query');
    query.value='';
    query.dispatchEvent(new Event('input',{bubbles:true}));
    query.focus();
  }
  if('continue' in d)continueShopping();
  if(d.add){
    const existing=cart.find(row=>row.id===d.add);
    if(existing)existing.qty++;
    else cart.push({id:d.add,qty:1});
    save('cart',cart);updateHeader();show('cart');
  }
  if(d.save){
    if(favorites.includes(d.save))favorites=favorites.filter(x=>x!==d.save);
    else favorites.push(d.save);
    save('saved',favorites);
    updateHeader();
    button.setAttribute('aria-pressed',String(favorites.includes(d.save)));
    button.textContent=favorites.includes(d.save)?'Remove from saved':'Save for later';
  }
  if(d.qty!==undefined){
    const offset=scrollArea().scrollTop;
    const i=Number(d.row);
    cart[i].qty+=Number(d.qty);
    if(d.qty==='0'||cart[i].qty<1)cart.splice(i,1);
    save('cart',cart);updateHeader();render();
    scrollArea().scrollTop=offset;
  }
  if('dismiss' in d)panel.close();
});

// The drawer and fullscreen viewer share the same selected photo.
const viewer=$('#viewer'),zoom=$('.magnify',viewer),photoWindow=$('.photo-window',viewer);
function resetZoom(){
  zoom.setAttribute('aria-pressed','false');
  zoom.setAttribute('aria-label','Zoom in');
  photoWindow.scrollTo(0,0);
}
function selectPhoto(name){
  const product=catalog[screenState.arg];
  if(!product.images.includes(name))return;
  screenState.photo=name;
  $('#detail-shot').src=photos(name);
  $$('[data-photo]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.photo===name)));
  if(!viewer.open){
    panel.dispatchEvent(new Event('photochange'));
    return;
  }
  resetZoom();
  const image=$('img',zoom);
  image.src=photos(name);
  image.alt=product.name;
  $('.photo-controls span',viewer).textContent=(product.images.indexOf(name)+1)+' / '+product.images.length;
}
function openViewer(){
  $('h2',viewer).textContent=catalog[screenState.arg].name;
  viewer.showModal();
  selectPhoto(screenState.photo||screenState.arg);
}
function stepPhoto(direction){
  const {images}=catalog[screenState.arg];
  const pos=images.indexOf(screenState.photo||screenState.arg);
  selectPhoto(images[(pos+direction+images.length)%images.length]);
}
$('.close',viewer).onclick=()=>viewer.close();
$('.prev',viewer).onclick=()=>stepPhoto(-1);
$('.next',viewer).onclick=()=>stepPhoto(1);
zoom.onclick=event=>{
  if(ignoreTap)return;
  if(zoom.getAttribute('aria-pressed')==='true')return resetZoom();
  const rect=zoom.getBoundingClientRect();
  const x=event.detail ? (event.clientX-rect.left)/rect.width : .5;
  const y=event.detail ? (event.clientY-rect.top)/rect.height : .5;
  zoom.setAttribute('aria-pressed','true');
  zoom.setAttribute('aria-label','Zoom out');
  photoWindow.scrollTo(zoom.offsetWidth*x-rect.width/2,zoom.offsetHeight*y-rect.height/2);
};
document.addEventListener('keydown',e=>{
  if(!panel.open || screenState.view!=='item' || e.altKey || e.ctrlKey || e.metaKey)return;
  if(viewer.open && zoom.getAttribute('aria-pressed')==='true')return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    stepPhoto(e.key==='ArrowLeft'?-1:1);
  }
});
let swipeStart,ignoreTap=false;
document.addEventListener('touchstart',e=>{
  swipeStart=e.touches.length===1 && e.target.closest('.detail-image,.magnify[aria-pressed="false"]') ? e.touches[0] : null;
},{passive:true});
document.addEventListener('touchend',e=>{
  if(!swipeStart)return;
  const dx=e.changedTouches[0].clientX-swipeStart.clientX;
  const dy=e.changedTouches[0].clientY-swipeStart.clientY;
  swipeStart=null;
  if(Math.abs(dx)>38 && Math.abs(dx)>Math.abs(dy)*1.4){
    ignoreTap=true;
    setTimeout(()=>ignoreTap=false,300);
    stepPhoto(dx<0?1:-1);
  }
},{passive:true});
document.addEventListener('touchcancel',()=>swipeStart=null,{passive:true});
