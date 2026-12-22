const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const root = document.documentElement;
const text = key => T[key][root.dataset.lang];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function cue(element, frames, duration) {
  if (reduced.matches) return;
  for (const animation of element.getAnimations()) animation.cancel();
  element.animate(frames,{duration,easing:'cubic-bezier(.2,.8,.2,1)'});
}

// The single strike on the launch button also marks the last cut of the loop.
// A preview is momentary. It never switches on the reel's optional audio.
let audioContext;
async function enableSound() {
  if(!window.AudioContext) return false;
  try {
    audioContext ||= new AudioContext();
    if(audioContext.state!=='running') await audioContext.resume();
    return audioContext.state==='running';
  } catch {
    return false;
  }
}
function strike(launch) {
  const ctx=audioContext;
  if(ctx?.state!=='running' || document.hidden) return;
  const now=ctx.currentTime;
  const partials=launch
    ? [[1175,.068,1.05],[1180,.021,.78],[1764,.027,.56],[3190,.013,.21],[4900,.004,.065]]
    : [[1175,.039,.41],[1764,.014,.28],[3190,.006,.12]];
  for(const [hz,level,length] of partials){
    const wave=ctx.createOscillator(), env=ctx.createGain();
    wave.frequency.value=hz;
    env.gain.setValueAtTime(0,now);
    env.gain.linearRampToValueAtTime(level,now+.006);
    env.gain.exponentialRampToValueAtTime(.0001,now+length);
    wave.connect(env).connect(ctx.destination);
    wave.start(now);
    wave.stop(now+length);
  }
}
for(const button of $$('[data-ding]')){
  button.onclick=async()=>{
    const label=button.querySelector('span');
    cue(label,[{scale:1},{scale:.92,offset:.17},{scale:1.07,offset:.52},{scale:1}],330);
    if(await enableSound()) strike(true);
  };
}

function setupLine() {
  const reel=$('.reel'), shots=$$('.scene'), buttons=$$('.station');
  const arcs=$$('.arc'), strokes=$$('.traveled');
  const run=$('#run'), sound=$('#audio'), credit=$('#credit'), say=$('#say');
  const cards=$$('.deck button'), visit=$('#visit'), videos=$$('.scene video');
  const banners={plugitin:'plugBG.png',runway:'runwayBG.webp',sauce:'sauceBG.png'};
  const lengths=[7200,5200,4800,5500];
  let stage=0, take=0, elapsed=0, raf, last, visible=false;
  let playing=!reduced.matches, bell=false;

  function setName(button,key,detail) {
    button.title=detail ? text(key)+' · '+detail : text(key);
    button.setAttribute('aria-label',button.title);
  }

  function loadGame() {
    const id=cards[take].dataset.game;
    const [name,url]=gamePages[id];
    // Leave the previous launch art in place until the wipe back to idea is over.
    const release=$('.release');
    if(stage!==0 && release.dataset.game!==id) {
      release.dataset.game=id;
      release.style.backgroundImage='url(img/games/'+banners[id]+')';
      release.querySelector('img').src='img/games/'+id+'.png';
    }
    if(reel.dataset.game===id) return;
    reel.dataset.game=id;
    $('#project').textContent=name;
    visit.href=url;
    cards.forEach((card,i)=>{
      card.dataset.place=(i-take+cards.length)%cards.length;
    });
    for (const video of videos) {
      video.preload=video.classList.contains('gameplay')?'metadata':'none';
      video.poster='img/covers/'+id+'.png';
      video.src='img/games/'+id+'.mp4';
    }
  }

  function paint() {
    loadGame();
    reel.dataset.stage=stage;
    credit.textContent=text('clip'+stage);
    visit.hidden=stage!==3;
    say.textContent=text(['idea'+take,'build'+take,'marketAll','shipPitch'][stage]);
    visit.setAttribute('aria-label',text('shipAll')+' · '+$('#project').textContent);
    cards.forEach((card,i)=>{
      const name=gamePages[card.dataset.game][0];
      setName(card,i===take?'build':'idea',name);
    });
    buttons.forEach((button,n)=>{
      const on=n===stage;
      button.setAttribute('aria-pressed',String(on));
      arcs[n].classList.toggle('done',n<stage);
      arcs[n].classList.toggle('active',on);
      shots[n].classList.toggle('current',on);
      shots[n].inert=!on;
      $('#tools-'+n).hidden=!on;
    });
    sound.setAttribute('aria-pressed',String(bell));
    setName(sound,bell?'mute':'unmute');
    setName(run,playing?'pause':'play');
    run.classList.toggle('paused',!playing);
    progress();
  }

  function progress() {
    // Skip the section under each label so the full interval reads on the arc.
    const fraction=elapsed/lengths[stage];
    const start=stage%2 ? 15 : 30;
    strokes[stage].style.strokeDashoffset=100-start-58*fraction;
    arcs[stage].classList.toggle('passed',start+58*fraction>=50);
  }
  function tick(now) {
    if(last) elapsed+=Math.min(now-last,100);
    last=now;
    if(elapsed>=lengths[stage]) return advance();
    progress();
    raf=requestAnimationFrame(tick);
  }

  // A cut starts at its source time. Resume from the same frame after a pause.
  function schedule(restart=false) {
    cancelAnimationFrame(raf);
    last=0;
    const rolling=playing && visible && !document.hidden && !$('#viewer').open && !visit.matches(':hover,:focus-visible');
    videos.forEach((video,index)=>{
      const active=shots[stage].contains(video);
      if(active && restart) {
        video.preload='auto';
        video.currentTime=stage===2 ? [0,.9,1.8][index-1] : 0;
      }
      if(active && rolling) video.play().catch(()=>{});
      else video.pause();
    });
    if(rolling) raf=requestAnimationFrame(tick);
  }
  function cut(n) {
    const before=stage;
    stage=n;
    elapsed=0;
    paint();
    schedule(true);
    if(before===n) return;
    // The incoming cut covers the previous shot in one pass.
    const incoming=shots[n], outgoing=shots[before];
    cue(outgoing,[{visibility:'visible',zIndex:-2},{visibility:'visible',zIndex:-2}],305);
    cue(incoming,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],300);
    cue($('.scene-copy'),[{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}],280);
    cue($('#tools-'+n),[{opacity:.25},{opacity:1}],220);
    if(bell && visible) strike(stage===3);
  }
  function advance() {
    if(stage===3) take=(take+1)%cards.length;
    cut((stage+1)%shots.length);
  }
  for(const [n,button] of buttons.entries()) {
    button.onclick=()=>{
      cut(n);
    };
  }
  cards.forEach((card,i)=>{
    card.onclick=()=>{
      if(i===take) return cut(1);
      take=i;
      cut(0);
      cue($('.scene-copy'),[{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}],235);
    };
  });
  for (const event of ['pointerenter','pointerleave','focus','blur'])
    visit.addEventListener(event,()=>schedule());
  $('#next').onclick=advance;
  run.onclick=()=>{
    playing=!playing;
    paint();
    schedule();
  };
  if(!window.AudioContext) sound.hidden=true;
  sound.onclick=async()=>{
    bell=!bell && await enableSound();
    paint();
    if(bell) strike(true);
  };
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    schedule();
  },{threshold:0}).observe(reel);
  document.addEventListener('visibilitychange',()=>schedule());
  reduced.addEventListener('change',()=>{
    playing=!reduced.matches;
    paint();
    schedule();
  });
  new MutationObserver(()=>schedule()).observe($('#viewer'),{attributes:true,attributeFilter:['open']});
  return paint;
}
