const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const root=document.documentElement;


const hoverPreview = $('#portrait-hover');
const portraitDialog = $('#portrait-dialog');
for (const button of $$('.photo-open')) {
  const photo = button.querySelector('img');
  button.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse' || portraitDialog.open) return;
    hoverPreview.querySelector('img').src = photo.src;
    hoverPreview.showPopover?.();
  });
  button.addEventListener('pointerleave', () => hoverPreview.hidePopover?.());
  button.addEventListener('click', () => {
    hoverPreview.hidePopover?.();
    const fullPhoto = portraitDialog.querySelector('img');
    fullPhoto.src = photo.src;
    fullPhoto.alt = photo.alt;
    portraitDialog.setAttribute('aria-label', photo.alt);
    portraitDialog.showModal();
  });
}
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') hoverPreview.hidePopover?.();
});
portraitDialog.querySelector('button').onclick = () => portraitDialog.close();
portraitDialog.onclick = event => {
  if (event.target === portraitDialog) portraitDialog.close();
};

/* tema */
const setTheme=t=>{root.dataset.theme=t;$('#theme').textContent=t==='dark'?'☀️':'🌙'};
try{const t=localStorage.getItem('theme');if(t)setTheme(t)}catch(e){}
$('#theme').onclick=()=>{const t=root.dataset.theme==='dark'?'light':'dark';setTheme(t);try{localStorage.setItem('theme',t)}catch(e){}};

/* menu no celular */
const menu=$('#menu'),burger=$('#burger');
const toggle=o=>{menu.classList.toggle('open',o);burger.setAttribute('aria-expanded',o)};
burger.onclick=()=>toggle(!menu.classList.contains('open'));
menu.onclick=e=>{if(e.target.tagName==='A')toggle(false)};

function onScroll() {
  const max = root.scrollHeight - innerHeight;
  $('#progress').style.transform = `scaleX(${max ? scrollY / max : 0})`;
}
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* aparecer ao rolar */
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});
  $$('.reveal').forEach(el=>io.observe(el));
}else $$('.reveal').forEach(el=>el.classList.add('in'));


/* contador */
if($('#years') && !calm){let t0;const step=t=>{t0??=t;const p=Math.min((t-t0)/1500,1);$('#years').textContent=Math.round(15*p)+'+';if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)}

/* luz e inclinação seguindo o mouse */
if($('.hero') && !calm&&matchMedia('(hover:hover)').matches){
  const hero=$('.hero'),tilt=$('#tilt');
  hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();hero.style.setProperty('--mx',e.clientX-r.left+'px');hero.style.setProperty('--my',e.clientY-r.top+'px')});
  tilt.addEventListener('pointermove',e=>{const r=tilt.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;tilt.style.transform=`perspective(900px) rotateY(${x*7}deg) rotateX(${-y*7}deg)`});
  tilt.addEventListener('pointerleave',()=>tilt.style.transform='');
}

/* seleção de serviços: monta a mensagem do WhatsApp */
const specs=$$('.spec');
function update(){
  const sel=specs.filter(s=>s.getAttribute('aria-pressed')==='true');
  const url=sel.length
    ?'https://wa.me/5563992038278?text='+encodeURIComponent('Olá, Wriell! Quero solicitar um diagnóstico sobre:\n'+sel.map(s=>'• '+s.dataset.n).join('\n'))
    :'https://wa.me/message/BM4GUNJSSCSEH1';
  $$('.wa-pick').forEach(a=>a.href=url);
  $('#count').textContent=sel.length+(sel.length===1?' serviço selecionado':' serviços selecionados');
  $('#tray').classList.toggle('show',sel.length>0);
  document.body.classList.toggle('picking',sel.length>0);
}
const serviceCheck = $('#service-check')?.content;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
specs.forEach(s=>{
  const area = s.querySelector('.emo');
  const icon = area.querySelector('svg');
  let touchTimer;
  function resetIcon() {
    clearTimeout(touchTimer);
    icon.pauseAnimations();
    // Show the finished drawing while idle, before the next interaction.
    icon.setCurrentTime(icon.id === 'service-blocks-wave' ? 0 : 1.6);
  }
  function replayIcon() {
    clearTimeout(touchTimer);
    icon.setCurrentTime(0);
    icon.unpauseAnimations();
  }
  resetIcon();
  area.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch') replayIcon();
  });
  area.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'touch') resetIcon();
  });
  area.addEventListener('pointerup', event => {
    if (event.pointerType === 'touch') {
      replayIcon();
      touchTimer = setTimeout(resetIcon, 2400);
    }
  });
  s.addEventListener('focus', () => {
    if (s.matches(':focus-visible') && !reducedMotion.matches) replayIcon();
  });
  s.addEventListener('blur', resetIcon);
  reducedMotion.addEventListener('change', resetIcon);
  s.querySelector('.add').append(serviceCheck.cloneNode(true));
  s.onclick=()=>{s.setAttribute('aria-pressed',s.getAttribute('aria-pressed')!=='true');update()};
  s.onpointermove=e=>{const r=s.getBoundingClientRect();s.style.setProperty('--x',e.clientX-r.left+'px');s.style.setProperty('--y',e.clientY-r.top+'px')};
});

/* etapas da abordagem */
const steps=$$('.step'),panels=$$('.panel p');
let now=0,timer;
const show=i=>{now=i;steps.forEach((s,k)=>s.setAttribute('aria-selected',k===i));panels.forEach((p,k)=>p.hidden=k!==i)};
steps.forEach((s,i)=>s.onclick=()=>{clearInterval(timer);show(i)});
if(steps.length && !calm)timer=setInterval(()=>show((now+1)%4),4500);

/* copiar contato */
$$('.copy').forEach(b=>b.onclick=async()=>{
  try{await navigator.clipboard.writeText(b.dataset.c);b.textContent='Copiado ✓'}catch(e){b.textContent='Não copiou'}
  setTimeout(()=>b.textContent='Copiar',1800);
});

$('#year').textContent=new Date().getFullYear();

const serviceDetails = $('.service-details');
if (serviceDetails) {
  const topics = [...serviceDetails.querySelectorAll('article')];
  const tabList = document.createElement('div');
  tabList.className = 'service-tabs';
  tabList.setAttribute('role', 'tablist');
  tabList.setAttribute('aria-label', 'Detalhes dos serviços');

  const playback = document.createElement('button');
  playback.type = 'button';
  playback.className = 'topic-playback';
  playback.textContent = 'Pausar apresentação';
  let currentTopic = 0;
  let paused = false;
  const progress = document.createElement('div');
  progress.className = 'topic-progress';
  progress.setAttribute('aria-hidden', 'true');
  const fill = document.createElement('div');
  progress.append(fill);
  const countdown = fill.animate(
    [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }],
    { duration: 8000, fill: 'both' }
  );
  countdown.onfinish = () => selectTopic((currentTopic + 1) % topics.length);

  function syncPlayback() {
    playback.textContent = paused ? 'Retomar apresentação' : 'Pausar apresentação';
    if (paused || document.hidden || topics[currentTopic].contains(document.activeElement)) {
      countdown.pause();
    } else {
      countdown.play();
    }
  }

  playback.addEventListener('click', () => {
    paused = !paused;
    syncPlayback();
  });
  document.addEventListener('visibilitychange', syncPlayback);
  serviceDetails.addEventListener('focusin', syncPlayback);
  serviceDetails.addEventListener('focusout', () => queueMicrotask(syncPlayback));

  function selectTopic(index, manual = false) {
    if (manual) paused = true;
    if (index !== currentTopic) countdown.currentTime = 0;
    currentTopic = index;
    topics.forEach((topic, i) => {
      const tab = tabList.children[i];
      tab.setAttribute('aria-selected', i === index);
      tab.tabIndex = i === index ? 0 : -1;
      topic.hidden = i !== index;
    });
    syncPlayback();
  }

  topics.forEach((topic, index) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.textContent = topic.querySelector('h2').textContent;
    tab.id = 'service-tab-' + index;
    topic.id = 'service-topic-' + index;
    topic.tabIndex = 0;
    topic.setAttribute('role', 'tabpanel');
    topic.setAttribute('aria-labelledby', tab.id);
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', topic.id);
    tab.addEventListener('click', () => selectTopic(index, true));
    tab.addEventListener('keydown', event => {
      const count = topics.length;
      const positions = {
        ArrowLeft: (index + count - 1) % count,
        ArrowRight: (index + 1) % count,
        Home: 0,
        End: count - 1
      };
      const next = positions[event.key];
      if (typeof next !== 'number') return;
      event.preventDefault();
      selectTopic(next, true);
      tabList.children[next].focus();
    });
    tabList.append(tab);
  });
  selectTopic(0);
  serviceDetails.prepend(tabList, progress, playback);
}
