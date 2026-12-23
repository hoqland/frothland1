import { copy } from './i18n.js';

// Original Frothland homepage animation, isolated for the optional arrival preview.
function storyFrame(t, put) {
  const {sin, cos, abs, max, min, pow, PI} = Math;
  const tau = PI * 2;
  const clamp = u => min(1, max(0, u));
  const smooth = u => (u = clamp(u), u * u * (3 - 2 * u));
  const ramp = (a,b) => smooth((t - a)/(b - a));
  const blend = (a,b,u) => a + (b-a)*u;
  const bounce = (a,d) => { const u = clamp((t-a)/d); return 4*u*(1-u) };
  const compact = v => Math.round(v*1000)/1000;
  const pose = (id,x,y,rot=0,sx=1,sy=sx,a=1) => put(id,
    'translate('+compact(x)+' '+compact(y)+') rotate('+compact(rot)+') scale('+compact(sx)+' '+compact(sy)+')',compact(clamp(a)));
  const fade = (id,a) => put(id,'',compact(clamp(a)));
  const cycle = tau*t/15;
  fade('sunshine',.26+.16*sin(cycle*3)+.1*cos(cycle*5));
  fade('welcome',.27+.1*sin(3*t)+.3*ramp(9.6,12.7));
  pose('crossStar',600,83,12*sin(cycle*3),.4+.24*cos(cycle*5),.6+.28*cos(cycle*5),.47+.35*sin(cycle*5));
  const flight = clamp((t-.28)/7.25);
  const flap = sin(17*t)+.15*sin(34*t);
  pose('dove',-120+1440*flight,195-60*sin(flight*PI)+18*sin(4*PI*flight)+3*flap,5*cos(flight*PI*4)-4,.77+.18*sin(flight*PI));
  pose('nearwing',-4,1,-6+7*flap,1,.24+.85*flap);
  pose('farwing',2,-4,24+7*flap,.88,.42+.73*flap);
  pose('grass0',3*sin(cycle*4),.55*cos(cycle*5),0,1,1,.59);
  pose('grass1',-4*sin(cycle*4),0,0,1,1,.94);
  const flight1 = ramp(.22,5.42);
  const flight2 = ramp(.86,6.53);
  function flutter(name,x,y,i) {
    let open = .17+.83*abs(cos(18*t+i*2));
    pose(name,x,y,sin(t*4+i)*22,.87,.87,1-ramp(10+i,11+i));
    pose(name+'left',0,0,0,open,1);
    pose(name+'right',0,0,0,-open,1);
  }
  flutter('flutter',420+68*sin(2*t+.75)+185*flight1,392+24*cos(3*t)+16*sin(t)-110*ramp(4.1,6.1),0);
  flutter('float',997-85*sin(t*1.9)+70*flight2,380+40*sin(t*2.65),1);
  // Front lamb, left, back left, back right, right.
  const route = [
    [600,694, 600,727,1.01,1.24,1.35,4.2,10.3,13.95],
    [142,630, 338,681,.78,1.02,.25,4.4,9.65,13.32],
    [331,511, 484,507,.51,.71,1.18,5.25,9,12.49],
    [890,497, 720,506,.51,.69,.35,4.7,8.62,12.02],
    [1062,642,861,674,.82,1.02,.84,5.11,9.36,12.95]
  ];
  route.forEach(([x0,y0,x1,y1,s0,s1,a,b,depart,arrive],i)=>{
    const id='l'+i;
    const dir=[1,1,1,-1,-1][i];
    const start = ramp(a,b);
    const move = (ramp(a,a+.45)-ramp(b-.7,b)) * (i ? 1 : .54);
    const turn = ramp(depart-.46,depart-.03);
    const run = ramp(depart,depart+.34) - ramp(arrive-.26,arrive);
    const u = clamp((t-depart)/(arrive-depart));
    // In perspective, equal strides cover less screen distance toward the chapel.
    const progress = 1 - (1-u)/(1+1.9*u);
    const gait = move + run;
    const theta = t*tau*(i===0?1.77:1.95+.09*i)+i*2.4;
    const stride = sin(theta);
    const step = max(0, sin(theta*2)) * gait;
    const breeze = sin(t*2.85 + i*2.3);
    const sway = sin(2.55*t+i*1.7);
    const hop = bounce(.48+i*.085,.58)*(i===0?28:12)
      + bounce(4.93+i*.17,.54)*27 + bounce(6.38+.12*[2,0,1,3,4][i],.69)*(i===0?74:53)
      + bounce(7.63+i*.09,.51)*(i===0?47:28);
    const jump = hop + step*9.6;
    const land = bounce(7.07+.12*[2,0,1,3,4][i],.18);
    const scale = blend(blend(s0,s1,start),.15,progress);
    let x = blend(x0,x1,start)+dir*sin(start*PI)*18;
    if(i===0) x+= 15*sin(5.2*start)*sin(PI*start);
    x = blend(x,600,progress) + (10*sin(6*PI*progress+i)-45)*sin(PI*progress);
    let y = blend(y0,y1,start)-20*sin(start*PI);
    y = blend(y,339,progress);
    const away = turn>.54;
    const side = i===0 ? .49*sin(t*1.84)* (1-ramp(2.6,4.4)) : dir*(.65-.52*ramp(b-.6,b+.53));
    const visibility = 1-ramp(arrive-.28,arrive);
    pose(id,x,y,0,scale,scale,visibility);
    pose(id+'shadow',-9-jump*.31,1,-4,1-jump*.003,.97-jump*.003,1-jump*.007);
    pose(id+'lift',0,-jump+land*6,0,1,1);
    pose(id+'body',0,1.65*breeze,1.9*sway+gait*stride*2.2,
      1-.22*sin(turn*PI),1+.012*breeze-land*.065);
    const faceX=side*41 + dir*sin(PI*turn)*44;
    const bend= (1-ramp(0,.65))*(i===2||i===4?1:0)+bounce(3.4+i*.22,.68)*.43;
    const tilt=4*sway + 2*stride*gait + dir*7*bounce(5.25+i*.09,1.05);
    const headY= -111+2.6*sway+17*bend+2*gait*cos(2*theta);
    pose(id+'head',faceX,headY,tilt,1-.23*sin(PI*turn),1);
    pose(id+'scarf',faceX*.78,headY+40,tilt*.42);
    pose(id+'tie',-32*dir,1,(9*sin(t*4+i)+8*gait)*dir,dir,.93);
    pose(id+'bell',4*side,8,9*sway+11*stride*gait);
    pose(id+'side',-81*dir,-62,(sin(t*9)*19)*dir,.84,.84,away?0:abs(side)*1.5);
    fade(id+'front',away?0:1);
    fade(id+'rear',away?1:0);
    pose('l'+(i+10)+'tail',0,0,sin(t*12+i)*27);
    fade(id+'backWool',away?1:0);
    pose(id+'face',side*12,4*bend,0,1-.15*abs(side),1,away?0:1);
    const wave=6*sin(7*t+i)+gait*10*stride-18*jump/65;
    pose(id+'el',-50,-24,-wave-5,-1,1);
    pose(id+'er',50,-24,wave+4,1,1);
    const blink=pow(abs(cos((t-.55*i)*1.24+.5)),210);
    const joy=(t>5.08+.17*i && t<5.79+.12*i)||(t>6.38 && t<8.42+.08*i);
    fade(id+'joy',joy?1:0);
    pose(id+'eyes',side*1.4,0,0,1,max(.056,1-blink),joy?0:1);
    const smile=joy && (hop>8 || sin(t*8+i)>.18);
    fade(id+'smile',smile?0:1);
    fade(id+'sing',smile?1:0);
    for(let k=0;k<4;k++) {
      const sign = k<2?-1:1;
      const phase=theta+(k===0||k===3?0:PI);
      const strideX=sin(phase)*gait;
      const pawX=sign*(k%2?34:58) + 7*strideX;
      const pawY=-30 + jump - min(15,hop*.74) - max(0,hop-16) - 13*max(0,cos(phase))*gait-6*land;
      pose(id+'leg'+k,pawX,pawY, -18*strideX+sign*min(23,hop*.6));
    }
  });
  for(let i=0;i<28;i++){
    const r=(t*(.095+.007*(i%8))+i*.379)%1;
    const size = i%5===0?.2+.19*sin(PI*r):.53+.65*sin(PI*r);
    pose('mote'+i,57+i*181%1100+24*sin(r*6+i),565+(i*57%170)-353*r,10*sin(t),size,size,
      pow(sin(r*PI),1.5)*(.48+.48*cos(5*t+i)));
  }
  for(let i=0;i<7;i++){
    const r = clamp((t-5.31-i*.255)/2.28);
    const size=sin(PI*pow(r,.68))*(i===2?1.59:.72+.11*(i%3));
    const x=[328,859,600,478,725,219,976][i];
    pose('love'+i,x+16*sin(5*r+i),[450,440,389,340,349,478,457][i]-r*140,
       sin(8*r+i)*12,size,size, min(1,r*10,(1-r)*6));
  }
  const light=ramp(13.44,14.99)+1-ramp(0,.69);
  pose('blessing',600,328,0,.18+light*2.65,.18+light*2.65,light);
}

/**
 * Optional homepage-to-island preview. It owns only its dialog and never
 * changes the underlying island. The caller unlocks the dissolve after the
 * first usable world frame by calling setWorldReady().
 */
export function createArrival({ container = document.body, onFinish = () => {} } = {}) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const previousFocus = document.activeElement;
  const intro = document.createElement('dialog');
  intro.className = 'arrival';
  function phase(value) { intro.dataset.state = value; intro.dataset.phase = value; }
  phase('loading');
  intro.setAttribute('aria-label', copy.arrivalLabel);
  intro.innerHTML = `
    <div class="arrival-ambience" aria-hidden="true"></div>
    <div class="arrival-shade" aria-hidden="true"></div>
    <header class="arrival-brand"><span>frothland</span><small>${copy.tagline}</small></header>
    <div class="arrival-stage-wrap">
      <div class="arrival-stage" role="img" aria-label="${copy.arrivalScene}">
        <img class="arrival-painting" src="./assets/arrival-pasture.jpg" width="1200" height="800" alt="" decoding="async" fetchpriority="high">
        <div class="arrival-drawing" aria-hidden="true"></div>
        <div class="arrival-chapel-light" aria-hidden="true"></div>
      </div>
    </div>
    <div class="arrival-controls"><p class="arrival-status" role="status" aria-live="polite"></p><button type="button" class="arrival-enter">${copy.arrivalEnter}</button></div>`;
  container.appendChild(intro);
  if (typeof intro.showModal === 'function') intro.showModal();
  else { intro.setAttribute('open', ''); intro.setAttribute('role', 'dialog'); intro.setAttribute('aria-modal', 'true'); }

  const drawing = intro.querySelector('.arrival-drawing');
  const painting = intro.querySelector('.arrival-painting');
  const enter = intro.querySelector('.arrival-enter');
  const status = intro.querySelector('.arrival-status');
  const controller = new AbortController();
  const actors = new Map();
  let worldReady = false, assetsReady = false, disposed = false, leaving = false;
  let skipRequested = reduced.matches, elapsed = 0, last = 0, lastPaint = -1;
  let animation = 0, finishTimer = 0, assetTimer = 0;

  function draw(id, transform, opacity) {
    const actor = actors.get(id);
    if (!actor) return;
    if (transform && actor.position !== transform) {
      actor.element.setAttribute('transform', transform); actor.position = transform;
    }
    if (actor.alpha !== opacity) {
      actor.element.setAttribute('opacity', opacity); actor.alpha = opacity;
    }
  }
  function cleanUp() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(animation);
    clearTimeout(finishTimer); clearTimeout(assetTimer);
    controller.abort();
    document.removeEventListener('visibilitychange', visibility);
    reduced.removeEventListener?.('change', motionChanged);
    intro.removeEventListener('cancel', cancel);
    intro.removeEventListener('keydown', keyboard);
    enter.removeEventListener('click', skip);
    if (intro.open && typeof intro.close === 'function') intro.close();
    intro.remove();
  }
  function finish() {
    if (disposed) return;
    phase('finished');
    cleanUp();
    if (previousFocus?.isConnected && typeof previousFocus.focus === 'function') previousFocus.focus({ preventScroll: true });
    onFinish();
  }
  function dissolve(duration = 2400) {
    if (disposed || leaving || !worldReady) return;
    leaving = true;
    phase('leaving');
    enter.disabled = true;
    status.textContent = '';
    cancelAnimationFrame(animation);
    // Keep the last lamb's original journey moving during the dissolve.
    // The actual island is already rendered behind the illustration.
    if (assetsReady && !skipRequested) {
      const began = performance.now(), startTime = elapsed;
      const fadeFrame = now => {
        if (disposed) return;
        storyFrame(Math.min(14.99, startTime + (now - began) / 1000), draw);
        if (now - began < duration) animation = requestAnimationFrame(fadeFrame);
      };
      animation = requestAnimationFrame(fadeFrame);
    }
    if (reduced.matches || duration === 0) { finish(); return; }
    intro.style.setProperty('--arrival-dissolve', `${duration}ms`);
    intro.classList.add('arrival-leaving');
    finishTimer = window.setTimeout(finish, duration + 30);
  }
  function maybeFinish() {
    if (disposed || leaving) return;
    if (skipRequested && worldReady) { dissolve(reduced.matches ? 0 : 650); return; }
    if (elapsed >= 13.44 && worldReady && assetsReady) dissolve();
  }
  function tick(now) {
    if (disposed || leaving || document.hidden || skipRequested) return;
    if (last) elapsed = Math.min(15, elapsed + Math.min((now - last) / 1000, .125));
    last = now;
    if (lastPaint < 0 || now - lastPaint >= 31) {
      storyFrame(Math.min(elapsed, 14.99), draw); lastPaint = now;
    }
    if (elapsed >= 13.44 && !worldReady) {
      phase('waiting-for-world');
      status.textContent = copy.arrivalWaiting;
    }
    maybeFinish();
    if (!leaving && elapsed < 15) animation = requestAnimationFrame(tick);
  }
  function start() {
    if (!assetsReady || disposed || leaving || skipRequested || document.hidden) return;
    phase('playing');
    last = 0;
    cancelAnimationFrame(animation);
    animation = requestAnimationFrame(tick);
  }
  function skip() {
    if (disposed || leaving) return;
    skipRequested = true;
    cancelAnimationFrame(animation);
    if (!worldReady) {
      phase('waiting-for-world');
      enter.textContent = copy.arriving;
      enter.setAttribute('aria-busy', 'true');
      status.textContent = copy.arrivalOpenWhenReady;
    }
    maybeFinish();
  }
  function cancel(event) { event.preventDefault(); skip(); }
  function keyboard(event) {
    if (event.key === 'Enter' && event.target !== enter) { event.preventDefault(); skip(); }
    if (event.key === 'Escape') { event.preventDefault(); skip(); }
  }
  function visibility() {
    cancelAnimationFrame(animation); last = 0;
    if (!document.hidden) { maybeFinish(); start(); }
  }
  function motionChanged(event) {
    if (event.matches) { skipRequested = true; cancelAnimationFrame(animation); maybeFinish(); }
  }
  function assetFailed(error) {
    if (disposed) return;
    clearTimeout(assetTimer);
    console.warn('Arrival artwork unavailable; opening the island when ready.', error?.message || error);
    skipRequested = true;
    status.textContent = worldReady ? '' : copy.arrivalWaiting;
    maybeFinish();
  }

  enter.addEventListener('click', skip);
  intro.addEventListener('cancel', cancel);
  intro.addEventListener('keydown', keyboard);
  document.addEventListener('visibilitychange', visibility);
  reduced.addEventListener?.('change', motionChanged);
  assetTimer = window.setTimeout(() => { if (!assetsReady) assetFailed(new Error('Artwork loading timed out')); }, 10000);

  Promise.all([
    fetch(new URL('./arrival-scene.svg', import.meta.url), { signal: controller.signal }).then(response => {
      if (!response.ok) throw new Error(`Arrival scene HTTP ${response.status}`);
      return response.text();
    }),
    typeof painting.decode === 'function' ? painting.decode() : Promise.resolve()
  ]).then(([markup]) => {
    if (disposed) return;
    const parsed = new DOMParser().parseFromString(markup, 'image/svg+xml');
    if (parsed.querySelector('parsererror') || parsed.documentElement.localName !== 'svg') throw new Error('Invalid arrival scene');
    const svg = document.importNode(parsed.documentElement, true);
    svg.setAttribute('aria-hidden', 'true');
    svg.removeAttribute('width'); svg.removeAttribute('height');
    drawing.appendChild(svg);
    for (const element of svg.querySelectorAll('g[id]')) actors.set(element.id, { element });
    assetsReady = true;
    clearTimeout(assetTimer);
    storyFrame(reduced.matches ? 6.94 : 0, draw);
    maybeFinish();
    start();
  }).catch(error => { if (error?.name !== 'AbortError') assetFailed(error); });

  return {
    setWorldReady() {
      if (disposed) return;
      worldReady = true;
      enter.removeAttribute('aria-busy');
      enter.textContent = copy.arrivalEnter;
      status.textContent = '';
      maybeFinish();
    },
    skip,
    destroy: cleanUp
  };
}
