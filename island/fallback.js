// The lightweight island remains interactive when WebGL is unavailable.
// No remote resources or user data are used.
const HOMES = [
  {id:'connect',label:'寻找教会',x:290,y:405,wall:'#fff0d5',roof:'#df8873'},
  {id:'fellowship',label:'团契小屋',x:490,y:340,wall:'#f7e8ee',roof:'#a394b8'},
  {id:'care',label:'彼此担当',x:700,y:413,wall:'#fff0d5',roof:'#e8ab64'},
  {id:'worship',label:'敬拜小屋',x:750,y:548,wall:'#e8f2df',roof:'#6f9d8c'},
  {id:'prayer',label:'祷告小屋',x:515,y:637,wall:'#e8edf1',roof:'#779eae'},
  {id:'volunteer',label:'倾听小屋',x:278,y:555,wall:'#f9ebd3',roof:'#c99964'},
];

function tree(x,y,s=1,color='#6d9d76') {
  return `<g data-depth="${y}" transform="translate(${x} ${y}) scale(${s})"><ellipse cy="8" rx="27" ry="10" fill="#365e4a" opacity=".13"/><path d="M-6 5L-4-46H5L8 5Z" fill="#a8835c"/><ellipse cy="-55" rx="28" ry="34" fill="${color}"/><ellipse cx="-16" cy="-44" rx="22" ry="26" fill="${color}"/><ellipse cx="14" cy="-47" rx="25" ry="28" fill="${color}"/><ellipse cx="-10" cy="-66" rx="14" ry="18" fill="#fff" opacity=".09"/></g>`;
}

function cottage(h) {
  return `<g data-house="${h.id}" data-depth="${h.y}" role="button" tabindex="0" aria-label="打开${h.label}" class="fb-house" transform="translate(${h.x} ${h.y})">
    <title>${h.label}</title><ellipse cx="6" cy="8" rx="64" ry="19" fill="#42664e" opacity=".15"/>
    <path d="M-49-58L12-76L60-51V7L0 24L-49 3Z" fill="${h.wall}"/>
    <path d="M0-43L60-60V7L0 24Z" fill="#725a4a" opacity=".1"/>
    <path d="M-60-61L-18-111L14-78L64-56L0-35Z" fill="${h.roof}"/>
    <path d="M-18-111L41-125L77-72L14-55Z" fill="${h.roof}"/>
    <path d="M-18-111L41-125L77-72L14-55Z" fill="#fff" opacity=".15"/>
    <path d="M14-55L77-72V-64L14-47L-60-57V-65Z" fill="#7c6756" opacity=".27"/>
    <path d="M45-106V-135L58-138V-110Z" fill="#e2c9b0"/><path d="M45-135L55-141L66-137L58-132Z" fill="#faf0dd"/>
    <path d="M-21 12V-24Q-21-40-7-36Q6-32 6-19V20Z" fill="#a57a53"/><path d="M-16 12V-23Q-16-33-7-30Q1-27 1-19V17Z" fill="#bd9470"/>
    <circle cx="-1" cy="-2" r="2" fill="#f8e5a3"/>
    <path d="M-44-39L-29-35V-16L-44-20Z" fill="#8daeb1" stroke="#fff9eb" stroke-width="4"/>
    <path d="M28-29L45-34V-14L28-9Z" fill="#8daeb1" stroke="#fff9eb" stroke-width="4"/>
    <path d="M35-31L35-11M28-20L45-25" stroke="#fff9eb" stroke-width="2"/>
    <path d="M-27 15L8 25L8 31L-27 22Z" fill="#eee0c0"/>
    <ellipse cx="-40" cy="5" rx="12" ry="9" fill="#7caa7a"/><circle cx="-45" cy="0" r="3" fill="#f2c0a4"/><circle cx="-37" cy="3" r="3" fill="#fff2cc"/>
    <ellipse cx="50" cy="13" rx="13" ry="9" fill="#7caa7a"/><circle cx="46" cy="9" r="3" fill="#eec0b5"/><circle cx="55" cy="10" r="3" fill="#fff2cc"/>
    <ellipse class="fb-house-halo" cy="5" rx="67" ry="27" fill="none" stroke="#fff9df" stroke-width="4" opacity="0"/>
  </g>`;
}

export function createFallback({container,onSelect=()=>{},onReady=()=>{},onWalk=()=>{}}={}) {
  if(!container) throw new Error('An island container is required.');
  const el=document.createElement('div');
  el.className='island-flat-view';
  el.style.cssText='position:absolute;inset:0;overflow:hidden;background:#a2d7d3;';
  const shore='M145 407C170 348 245 325 313 323C366 276 446 277 506 289C591 269 642 296 681 320C757 317 815 356 839 394C905 415 926 458 897 508C922 557 868 595 816 603C773 666 688 686 617 676C562 722 467 728 398 695C301 704 247 670 214 628C147 618 91 583 108 535C69 492 93 438 145 407Z';
  let flowers='';
  for(let i=0;i<28;i++) {const a=i*2.39996,r=100+(i%6)*21;const x=500+Math.cos(a)*r*1.5,y=494+Math.sin(a)*r*.65; flowers+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M0 3V-4" stroke="#61976a" stroke-width="2"/><circle cy="-5" r="3" fill="${['#fff7cc','#f2ada5','#dfd0ee'][i%3]}"/><circle cy="-5" r="1" fill="#e5ba60"/></g>`;}
  el.innerHTML=`<style>
    .island-flat-view svg{width:100%;height:100%;display:block;touch-action:manipulation;user-select:none;outline:none}
    .island-flat-view .fb-house{cursor:pointer;outline:none}
    .island-flat-view .fb-house:hover .fb-house-halo,.island-flat-view .fb-house:focus .fb-house-halo{opacity:1}
    .island-flat-view .fb-cloud{animation:fb-drift 13s ease-in-out infinite alternate}
    .island-flat-view .fb-ripple{animation:fb-ripple 5s ease-in-out infinite alternate}
    .island-flat-view[data-motion="off"] *{animation:none!important}
    .island-flat-view[data-time="evening"]{background:#8ebcba!important}
    .island-flat-view[data-time="evening"] .fb-light{fill:#e4ab86;opacity:.16}
    @keyframes fb-drift{to{transform:translateX(17px)}}
    @keyframes fb-ripple{to{opacity:.2;transform:translateY(5px)}}
    @media(prefers-reduced-motion:reduce){.island-flat-view *{animation:none!important}}
  </style>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 70 1000 850" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Frothland 轻量小岛，可以选择六栋小屋或轻点草地散步">
    <defs>
      <radialGradient id="fb-sea"><stop stop-color="#c3e6d8"/><stop offset="1" stop-color="#a2d7d3"/></radialGradient>
      <linearGradient id="fb-grass" x2=".2" y2="1"><stop stop-color="#b4d59b"/><stop offset="1" stop-color="#98c287"/></linearGradient>
      <linearGradient id="fb-sand" x2="0" y2="1"><stop stop-color="#f8eac8"/><stop offset="1" stop-color="#d9c697"/></linearGradient>
      <filter id="fb-soft"><feGaussianBlur stdDeviation="6"/></filter>
    </defs>
    <rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#fb-sea)"/>
    <ellipse cx="510" cy="542" rx="415" ry="239" fill="#6eb3ae" opacity=".23" filter="url(#fb-soft)"/>
    <g class="fb-ripple" fill="none" stroke="#e9f8ed" stroke-width="3" opacity=".5" stroke-linecap="round"><path d="M65 358q22 8 47 0M840 315q32 8 65-2M104 689q25 8 48 0M751 757q35 8 63 0M290 774q31 8 57 0M908 600q23 8 48-2"/><path d="M110 475C38 550 111 650 204 663M818 641C880 625 948 580 933 527"/></g>
    <path d="${shore}" fill="url(#fb-sand)" transform="translate(0 18)"/>
    <path d="${shore}" fill="#f8edcf" stroke="#f9f3dc" stroke-width="5"/>
    <path d="${shore}" fill="url(#fb-grass)" transform="translate(500 490) scale(.94 .9) translate(-500 -490)" data-ground="true"/>
    <g stroke="#e2d6aa" stroke-width="26" fill="none" stroke-linecap="round" opacity=".9"><path d="M280 418Q361 451 499 505Q622 466 705 427M493 357Q454 422 499 505Q500 558 514 655M281 570Q350 514 499 505Q655 528 756 560"/></g>
    <ellipse cx="499" cy="507" rx="72" ry="44" fill="#e9ddb8"/>
    ${tree(223,366,.76)}${tree(571,306,.9,'#81ad79')}${tree(640,336,.8)}${tree(804,406,.9)}${tree(166,490,.8)}${tree(861,530,.65)}
    <g transform="translate(811 621) rotate(-28)"><rect x="-24" y="-10" width="48" height="115" rx="4" fill="#b38c61"/><path d="M-24 3H24M-24 17H24M-24 31H24M-24 45H24M-24 59H24M-24 73H24M-24 87H24" stroke="#dcc29b" stroke-width="3"/><rect x="-29" y="-19" width="9" height="21" rx="3" fill="#e3c99a"/><rect x="19" y="-19" width="9" height="21" rx="3" fill="#e3c99a"/><rect x="-29" y="84" width="9" height="22" rx="3" fill="#e3c99a"/><rect x="19" y="84" width="9" height="22" rx="3" fill="#e3c99a"/></g>
    <g transform="translate(877 735) rotate(18)"><ellipse cy="6" rx="28" ry="14" fill="#6ca9a6" opacity=".2"/><path d="M-31-2Q0-27 31-2Q6 25-31-2" fill="#fff0ca"/><path d="M-22-2Q0-17 23-2Q0 11-22-2" fill="#bf916c"/><path d="M-5-10L6 8" stroke="#f1ddad" stroke-width="5"/></g>
    ${flowers}
    ${HOMES.slice().sort((a,b)=>a.y-b.y).map(cottage).join('')}
    ${tree(410,478,1.12,'#6f9e75')}
    <g data-depth="535" transform="translate(442 525)"><path d="M0 0L35 10V18L0 8Z" fill="#b79066"/><path d="M3 8V21M31 17V28" stroke="#8d7459" stroke-width="4"/><path d="M0-7L35 3V9L0-1Z" fill="#cfad7d"/></g>
    <g id="fb-avatar" data-depth="495" transform="translate(530 495)"><ellipse cy="9" rx="13" ry="5" fill="#426957" opacity=".2"/><path d="M-7 1L-9 11M7 1L9 11" stroke="#775e49" stroke-width="5" stroke-linecap="round"/><path d="M-10 3L-9-15H9L10 3Z" fill="#f4e1a8"/><path d="M-10-13L-14-29L-3-25L8-26L14-31L12-14Z" fill="#d6a16f"/><ellipse cy="-18" rx="13" ry="11" fill="#e5b782"/><path d="M-12-25L-12-31L-7-27M7-27L12-32L12-24" fill="#cd956e"/><circle cx="-5" cy="-19" r="1.4" fill="#46524b"/><circle cx="5" cy="-19" r="1.4" fill="#46524b"/><path d="M-2-14Q0-12 2-14" fill="none" stroke="#875b49" stroke-width="1.3" stroke-linecap="round"/><path d="M-11-10L-16-2M11-10L16-2" stroke="#e5b782" stroke-width="5" stroke-linecap="round"/></g>
    ${tree(196,598,.72)}${tree(360,671,.7,'#81ab78')}${tree(670,668,.8)}
    <g fill="#d3d5c0"><ellipse cx="139" cy="553" rx="15" ry="9"/><ellipse cx="159" cy="563" rx="10" ry="6"/><ellipse cx="765" cy="657" rx="13" ry="8"/></g>
    <g class="fb-cloud" fill="#fffdf1" opacity=".8"><path d="M167 230C139 230 140 206 157 204C160 178 190 178 198 197C222 187 239 205 230 219C253 224 245 239 223 238Z"/><path d="M736 242C710 245 711 221 731 220C733 196 761 195 769 217C794 207 811 223 800 238Z"/></g>
    <rect class="fb-light" x="-2000" y="-2000" width="5000" height="5000" fill="transparent" pointer-events="none"/>
  </svg>`;
  container.appendChild(el);
  const svg=el.querySelector('svg'),avatar=el.querySelector('#fb-avatar');
  const ns='http://www.w3.org/2000/svg';
  const props=document.createElementNS(ns,'g');
  const propNodes=[...svg.querySelectorAll('[data-depth]')];
  svg.insertBefore(props,svg.querySelector('.fb-cloud'));
  function sortDepth(){propNodes.sort((a,b)=>Number(a.dataset.depth)-Number(b.dataset.depth)).forEach(node=>props.appendChild(node));}
  sortDepth();
  const targetRing=document.createElementNS(ns,'ellipse');
  Object.entries({rx:15,ry:8,fill:'none',stroke:'#fffbe9','stroke-width':3,opacity:0,'pointer-events':'none'}).forEach(([key,value])=>targetRing.setAttribute(key,value));
  svg.insertBefore(targetRing,props);
  const obstacles=HOMES.map(h=>({x:h.x+4,y:h.y+6,rx:70,ry:34}));
  [[223,366],[571,306],[640,336],[804,406],[166,490],[861,530],[410,478],[196,598],[360,671],[670,668]].forEach(([x,y])=>obstacles.push({x,y,rx:22,ry:14}));
  obstacles.push({x:460,y:535,rx:30,ry:15});
  function walkable(p){return ((p.x-500)/340)**2+((p.y-500)/160)**2<=1&&!obstacles.some(o=>((p.x-o.x)/o.rx)**2+((p.y-o.y)/o.ry)**2<1);}
  function clearLine(a,b){const n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/6);for(let i=1;i<=n;i++){if(!walkable({x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n}))return false;}return true;}
  function route(a,b){
    if(!walkable(b))return null;
    if(clearLine(a,b))return [a,b];
    // A tiny navigation grid routes the avatar around cottage footprints.
    const size=14,cols=49,rows=24,origin={x:164,y:336};
    const point=i=>({x:origin.x+(i%cols)*size,y:origin.y+Math.floor(i/cols)*size});
    const nearest=p=>{let best=-1,d=Infinity;for(let i=0;i<cols*rows;i++){const q=point(i),dd=(q.x-p.x)**2+(q.y-p.y)**2;if(dd<d&&walkable(q)&&clearLine(p,q)){best=i;d=dd;}}return best;};
    const start=nearest(a),end=nearest(b);if(start<0||end<0)return null;
    const queue=[start],previous=new Map([[start,-1]]);
    for(let head=0;head<queue.length&&!previous.has(end);head++){
      const n=queue[head],x=n%cols,y=Math.floor(n/cols);
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
        const nx=x+dx,ny=y+dy,k=ny*cols+nx;
        if(nx<0||nx>=cols||ny<0||ny>=rows||previous.has(k)||!walkable(point(k))||!clearLine(point(n),point(k)))continue;
        previous.set(k,n);queue.push(k);
      }
    }
    if(!previous.has(end))return null;
    const path=[b];for(let n=end;n!==-1;n=previous.get(n))path.unshift(point(n));path.unshift(a);
    const smooth=[a];for(let i=0;i<path.length-1;){let j=path.length-1;while(j>i+1&&!clearLine(path[i],path[j]))j--;smooth.push(path[j]);i=j;}return smooth;
  }
  let motion=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let destroyed=false,raf=0,position={x:530,y:495};
  function activate(event) {
    const house=event.target.closest('[data-house]');
    if(house){onSelect(house.dataset.house);return;}
    if(event.type==='keydown')return;
    const matrix=svg.getScreenCTM(); if(!matrix)return;
    const point=svg.createSVGPoint();point.x=event.clientX;point.y=event.clientY;
    const p=point.matrixTransform(matrix.inverse());
    const path=route({...position},{x:p.x,y:p.y});if(!path)return;
    cancelAnimationFrame(raf);const t0=performance.now(),segments=[];let total=0;
    for(let i=1;i<path.length;i++){const length=Math.hypot(path[i].x-path[i-1].x,path[i].y-path[i-1].y);segments.push({a:path[i-1],b:path[i],start:total,length});total+=length;}
    const duration=motion?total*7:0;
    targetRing.setAttribute('cx',p.x);targetRing.setAttribute('cy',p.y+7);targetRing.setAttribute('opacity',.9);
    function step(t) {
      if(destroyed)return;
      const k=duration?Math.min(1,(t-t0)/duration):1,distance=total*k,segment=segments.find(s=>distance<=s.start+s.length)||segments.at(-1);
      const f=segment.length?Math.min(1,(distance-segment.start)/segment.length):1;
      position={x:segment.a.x+(segment.b.x-segment.a.x)*f,y:segment.a.y+(segment.b.y-segment.a.y)*f};
      const bob=motion&&k<1?Math.abs(Math.sin((t-t0)/85))*2:0;
      avatar.setAttribute('transform',`translate(${position.x} ${position.y-bob})`);avatar.dataset.depth=position.y;sortDepth();
      targetRing.setAttribute('opacity',k<1?.9:0);
      if(k<1)raf=requestAnimationFrame(step);
    }
    raf=requestAnimationFrame(step);onWalk({x:p.x,y:p.y});
  }
  function key(event){if((event.key==='Enter'||event.key===' ')&&event.target.closest('[data-house]')){event.preventDefault();activate(event);}}
  svg.addEventListener('click',activate);svg.addEventListener('keydown',key);
  el.dataset.motion=motion?'on':'off';
  queueMicrotask(()=>{if(!destroyed)onReady();});
  return {
    focus(id){const h=HOMES.find(h=>h.id===id);if(h)svg.setAttribute('viewBox',`${h.x-260} ${h.y-290} 520 540`);},
    reset(){svg.setAttribute('viewBox','0 70 1000 850');},
    setTime(mode){el.dataset.time=mode==='night'||mode==='evening'?'evening':'day';},
    setMotion(enabled){motion=Boolean(enabled);el.dataset.motion=motion?'on':'off';},
    getStats(){return{mode:'svg',houses:6};},
    destroy(){destroyed=true;cancelAnimationFrame(raf);svg.removeEventListener('click',activate);svg.removeEventListener('keydown',key);el.remove();},
  };
}
