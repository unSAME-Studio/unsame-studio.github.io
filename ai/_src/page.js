const gamePages={
  gulltastrophe:['Gulltastrophe','https://unsame.fun/seagull'],
  runway:['Runway™','https://unsame.fun/runway'],
  plugitin:['PLUG IT IN','https://unsame.itch.io/plug-it-in'],
  gmyh:['GIVE ME YOUR HANDS','https://unsame.itch.io/give-me-your-hands'],
  solara:['Solara','https://unsame.fun/solara'],
  sauce:['Sauce','https://unsame.itch.io/sauce']
};

const showLine = setupLine();
const copyBtn = $('#copy-mail');
let copyTimer;

function setHeadline() {
  const title = text('h1a'), accent = text('weird');
  const [start, end] = title.split(accent);
  const word = document.createElement('em');
  for (const letter of accent) {
    const glyph = document.createElement('b');
    glyph.textContent = letter;
    word.append(glyph);
  }
  $('h1 span').replaceChildren(start, word, end || '');
  $('h1').setAttribute('aria-label', title + (root.lang === 'en' ? ' ' : '') + text('h1b'));
}

function translate(lang) {
  root.lang = lang;
  root.dataset.lang = lang;
  for (const el of $$('[data-k]')) el.textContent = text(el.dataset.k);
  for (const el of $$('[data-label]')) el.setAttribute('aria-label', text(el.dataset.label));
  $('#lang').textContent = lang === 'en' ? '中文' : 'EN';
  setHeadline();
  document.title = 'unSAME labs · ' + text('h1a') + (lang === 'en' ? ' ' : '') + text('h1b');
  if (copyBtn && !copyBtn.classList.contains('copied')) copyBtn.textContent = text('copy');
  showLine();
}

const urlLang = new URL(location.href).searchParams.get('lang');
let savedLang = null;
try { savedLang = localStorage.getItem('unsame-labs-lang'); } catch {}
translate(urlLang === 'zh' || urlLang === 'en' ? urlLang : (savedLang === 'zh' ? 'zh' : 'en'));

$('#lang').onclick = () => {
  const lang = root.lang === 'en' ? 'zh' : 'en';
  const url = new URL(location.href);
  url.searchParams.set('lang', lang);
  try { history.replaceState(null, '', url); } catch {}
  try { localStorage.setItem('unsame-labs-lang', lang); } catch {}
  const anchor=$$('main section').filter(el=>el.getBoundingClientRect().top<=100).pop();
  const top=anchor?.getBoundingClientRect().top;
  translate(lang);
  if(anchor) scrollBy({top:anchor.getBoundingClientRect().top-top,behavior:'instant'});
};

// One-click email copy with fallback for local file:// opens.
if (copyBtn) {
  copyBtn.onclick = async () => {
    const email = 'unsamestudio@gmail.com';
    let ok = false;
    try {
      await navigator.clipboard.writeText(email);
      ok = true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = email;
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.append(ta);
      ta.select();
      try { ok = document.execCommand('copy'); } catch {}
      ta.remove();
    }
    copyBtn.textContent = ok ? text('copied') : text('select');
    copyBtn.classList.add('copied');
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyBtn.classList.remove('copied');
      copyBtn.textContent = text('copy');
    }, 2000);
  };
}

// The ten prototypes.
for (const [name, count] of [['one', 1], ['ten', 10], ['kept', 10]])
  for (let n = 0; n < count; n++) $('.dots.' + name).append(document.createElement('i'));

// Product screenshots and the editor walkthrough share the native dialog.
const film=$('#film');
const viewer = $('#viewer'), viewerImg = $('#viewer img'), viewerCap = $('#viewer-cap');
for (const shot of $$('.shot')) {
  shot.onclick = () => {
    const cap = shot.dataset.capKey ? text(shot.dataset.capKey) : (shot.dataset.caption || '');
    film.hidden=true;
    viewerImg.hidden=false;
    viewerImg.src = shot.dataset.image;
    viewerImg.alt = cap;
    if (viewerCap) viewerCap.textContent = cap;
    viewer.showModal();
  };
}
$('#viewer-close').onclick = () => viewer.close();
viewerImg.onclick = () => viewer.close();
viewer.onclick = e => { if (e.target === viewer) viewer.close(); };

// The studio navigation, including the compact menu.
const nav=$('.navbar'), menu=$('#menu');
function toggleMenu(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',text(open?'close':'menu'));
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target)) toggleMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
const links=$$('.nav-menu a');
function onScroll(){
  nav.classList.toggle('scrolled',scrollY>14);
  const current=links.filter(link=>{
    const section=$(link.hash);
    const offset=parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
    return section.getBoundingClientRect().top-offset<innerHeight*.32;
  }).pop();
  for(const link of links) link.classList.toggle('active',link===current);
}
addEventListener('scroll',onScroll,{passive:true});
onScroll();

const views=$$('.views button');
const shot=$('.tool .shot');
let viewPicked=false;
views.forEach((button,n)=>{
  button.onclick=event=>{
    if(event?.isTrusted) viewPicked=true;
    views.forEach((item,j)=>item.setAttribute('aria-pressed',String(j===n)));
    const key=n?'shotOrder':'shotKitchen';
    shot.dataset.capKey=shot.dataset.label=key;
    shot.setAttribute('aria-label',text(key));
    shot.dataset.image=n?'img/saucer-order.webp':'img/saucer-kitchen.png';
    shot.querySelector('img').src=shot.dataset.image;
    cue(shot,[{opacity:.55},{opacity:1}],220);
  };
});

// The kitchen screenshot is the Chinese build and the order one the English build,
// so each language opens on the one it can read, until the visitor picks a view.
function matchView() {
  const want=root.lang==='en'?1:0;
  if(!viewPicked && views[want].getAttribute('aria-pressed')!=='true') views[want].onclick();
}
matchView();
$('#lang').addEventListener('click',matchView);

// The original editor walkthrough lives one level below the launch brand.
$('#watch').onclick=()=>{
  viewerCap.textContent=text('shotVideo');
  viewerImg.hidden=true;
  film.hidden=false;
  viewer.showModal();
  film.play().catch(()=>{});
};
viewer.addEventListener('close',()=>{
  if(film.hidden) return;
  film.pause();
  film.currentTime=0;
  film.hidden=true;
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden) film.pause();
});

const overnight=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting) return;
  overnight.disconnect();
  if(reduced.matches) return;
  for(const [index,dot] of $$('.dots.ten i').entries()){
    dot.animate([{scale:0},{scale:1.16,offset:.6},{scale:1}],
      {duration:280,delay:35*index,fill:'backwards',easing:'ease-out'});
  }
  for(const [index,dot] of $$('.kept i').slice(1).entries()){
    dot.animate([{scale:1,background:'#ffe500'},{scale:0,offset:.5},{scale:1}],
      {duration:260,delay:720+24*index,fill:'backwards',easing:'ease-out'});
  }
},{threshold:.45});
overnight.observe($('.overnight'));

// Two rows of covers drifting opposite ways, as on the unsame.fun mixtape.
const covers = 'splitclash gmyh solara plugitin sushiunroll lovestickin hophopdonut runway seasidepicnic flamingowhisky gulltastrophe touchofradium sauce amoeba emotionless potarumaku thejamgame trashbeat microwavestory littlecleaner canorous laughline shine system8'.split(' ');
$$('.scroll-row').forEach((row,n)=>{
  const half=covers.slice(n*12,n*12+12);
  for(const [index,name] of [...half,...half].entries()) {
    const game=gamePages[name];
    const cover=document.createElement(game?'a':'div'), img=new Image();
    if(game){
      cover.href=game[1];
      cover.target='_blank';
      cover.rel='noopener';
      if(index>=half.length) {
        cover.tabIndex=-1;
        cover.setAttribute('aria-hidden','true');
      }
    }
    cover.className='game-cover';
    img.src='img/covers/'+name+'.png';
    img.alt=game?game[0]:'';
    cover.append(img);
    row.append(cover);
  }
});
