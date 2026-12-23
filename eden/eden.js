(()=>{
'use strict';
const $=id=>document.getElementById(id),cv=$('field'),c=cv.getContext('2d'),PI=Math.PI,T=PI*2;
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n)),dist=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);
let w,h,dpr,k,l,r,topY,bot,hero,units,enemies,wolves,fx,goal,focus,paused,done,time=0,last=0,hover=null,started=false,ending=0;
const alertRange=92;
let regroup=0;
const baseAttack=32,ringAttack=baseAttack*1.1,bag=$('inventory'),drop=$('drop');
let ring='none',loot=null,notice=0;
const equipped=()=>ring==='worn';
const owned=()=>equipped()||ring==='stored';
const attackPower=()=>equipped()?ringAttack:baseAttack;
function showGear(){
 $('bag').classList.toggle('filled',owned());
 $('bag').classList.toggle('worn',equipped());
 $('bag').setAttribute('aria-label',owned()?'物品栏，信任环'+(equipped()?'已装备':'未装备'):'物品栏');
 $('damage').textContent=String(attackPower());
 $('buff').hidden=!equipped();
 $('emptyBag').hidden=owned();$('ringDetails').hidden=!owned();
 $('ringState').textContent=equipped()?'已装备':'未装备';
 $('equip').textContent=equipped()?'卸下':'装备';
 $('reward').hidden=!owned();
}
function dropRing(v){
 if(ring!=='none')return;
 ring='dropped';loot={x:v.x,y:v.y,wait:1.15};
 positionLoot();drop.hidden=false;
 effect(v.x,v.y,'#ffe797','ring',.8);burst(v,'#ffe994',15);
 sound(660,.32,.055,880);
}
function positionLoot(){
 drop.style.left=loot.x+'px';drop.style.top=loot.y+'px';
}
function collect(){
 if(!loot||ring!=='dropped')return;
 loot=null;drop.hidden=true;ring='worn';showGear();
 $('lootNote').hidden=false;notice=3.6;
 effect(hero.x,hero.y,'#ffe993','ring',.75);burst(hero,'#fff9bc',12);
 [659,831,988].forEach((n,i)=>sound(n,.44,.055,n,.085*i));
}
function openBag(){
 if(bag.open)return;
 if(loot)collect();
 $('lootNote').hidden=true;notice=0;showGear();bag.showModal();
}
$('bag').onclick=$('reward').onclick=openBag;
$('closeBag').onclick=()=>bag.close();
drop.onclick=collect;
drop.oncontextmenu=e=>{e.preventDefault();collect()};
$('equip').onclick=()=>{
 if(!owned())return;
 ring=equipped()?'stored':'worn';showGear();sound(equipped()?840:440,.25,.06);
};
bag.addEventListener('click',e=>{
 const b=bag.getBoundingClientRect();
 if(e.target===bag&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))bag.close();
});
const small=()=>w<620||h<555;
function resize(){
 const old=[l,r,topY,bot]; w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,2);
 cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
 k=clamp(Math.min(w/940,h/670),.72,1.46);
 l=w*(w>600?.14:.1);r=w-l;topY=Math.max(h*.255,104*k+13);bot=h-(small()?103:141);
 bot=Math.min(bot,h*.82);
 if(bot<topY+97*k){k=clamp(h/555,.47,.76);topY=65+68*k;bot=h-89;}
 if(units){for(const u of [...units,...(goal?[goal]:[]),...(loot?[loot]:[])]){
  u.x=l+(u.x-old[0])*(r-l)/(old[1]-old[0]);u.y=topY+(u.y-old[2])*(bot-topY)/(old[3]-old[2]);
 }fx=[];if(loot)positionLoot();}
}
function make(kind,x,y,hp,seed){
 return {kind,x:l+x*(r-l),y:topY+y*(bot-topY),hp,max:hp,seed,face:x>.46?-1:1,hit:0,walking:false,cd:0,swing:0,death:0};
}
function reset(){
 hero=make('hero',.43,.56,360,0);
 enemies=[[.18,.20],[.73,.15],[.92,.64],[.22,.91]].map(([x,y],i)=>make('rebel',x,y,165,i+1));
 ring='none';loot=null;notice=0;drop.hidden=$('lootNote').hidden=true;showGear();
 wolves=[];units=[hero,...enemies];fx=[];goal=focus=hover=null;paused=done=started=false;ending=regroup=0;
 $('finish').hidden=true;$('wolves').disabled=false;$('timer').textContent='';$('hint').style.opacity=1;
 $('wolfLabel').textContent='召唤双狼';hud();cv.style.cursor='crosshair';
}
const living=()=>enemies.filter(e=>e.hp>0);
function hud(){
 $('score').textContent=(4-living().length)+' / 4';$('hp').textContent=hero.hp+' / 360';$('health').style.width=hero.hp/3.6+'%';
}
let audio,muted=false;
function sound(hz,duration,level,to=hz,delay=0,type='sine'){
 if(muted||!window.AudioContext)return;
 try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume();
 const a=audio.currentTime+delay,o=audio.createOscillator(),v=audio.createGain();
 o.type=type;o.frequency.setValueAtTime(hz,a);o.frequency.exponentialRampToValueAtTime(to,a+duration);
 v.gain.setValueAtTime(.0001,a);v.gain.linearRampToValueAtTime(level,a+.015);v.gain.exponentialRampToValueAtTime(.0001,a+duration);
 o.connect(v).connect(audio.destination);o.start(a);o.stop(a+duration+.04)}catch{}
}
function effect(x,y,color,type='ring',duration=.5,label=''){
 fx.push({x,y,color,type,duration,age:0,label,dx:(Math.random()-.5)*87*k,dy:(-15-Math.random()*62)*k});
}
function burst(u,col,n){for(let i=0;i<n;i++)effect(u.x,u.y-26*k,col,'spark',.28+Math.random()*.46)}
function begin(){started=true;$('hint').style.opacity=0}
function nearest(u,range=Infinity){
 let closest=null;
 for(const e of enemies){
  if(!e.hp)continue;
  const d=dist(u,e);
  if(d<range){closest=e;range=d}
 }
 return closest;
}
function attack(e){
 if(done||paused||ending||!e)return;
 begin();focus=e;goal=null;regroup=0;effect(e.x,e.y,'#ff9850');sound(285,.12,.04,145);
}
function summon(){
 if(done||paused||ending||wolves.length)return;
 begin();
 for(const i of [-1,1]){
  const u=make('wolf',0,0,1,i);u.x=clamp(hero.x-hero.face*34*k,l,r);u.y=clamp(hero.y+i*47*k,topY,bot);u.face=hero.face;
  if(dist(hero,u)<39*k)u.x=clamp(hero.x+38*k,l,r);
  units.push(u);wolves.push(u);effect(u.x,u.y,'#94f4ff','magic',.9);burst(u,'#b8feff',16)
 }
 $('wolves').disabled=true;$('wolfLabel').textContent='双狼出战';$('timer').textContent='✓';
 sound(302,.88,.11,568);sound(440,1.12,.085,665,.13);sound(880,.85,.035,990,.24);
}
function walk(u,t,speed,step,reach){
 const d=dist(u,t);if(Math.abs(t.x-u.x)>1)u.face=t.x>=u.x?1:-1;
 if(d<=reach+.5)return false;
 const f=Math.min(speed*step*k,d-reach)/d;u.x+=f*(t.x-u.x);u.y+=f*(t.y-u.y);u.walking=true;return true;
}
function blow(u,v,damage,period){
 if(u.cd>0||v.hp<=0)return;
 u.cd=period;u.swing=.39;u.victim=v;u.damage=damage;
}
function resolve(u){
 const v=u.victim;u.victim=null;
 if(!v||v.hp<=0||dist(u,v)>96*k)return;
 const enemy=u.kind==='rebel',wolf=u.kind==='wolf';
 const damage=u===hero?attackPower():u.damage;
 v.hit=1;v.hp=Math.max(0,Math.round((v.hp-damage)*10)/10);
 const color=enemy?'#ff917e':wolf?'#acfbff':'#fff59e';
 effect(v.x,v.y-(enemy?64:54)*k,color,'number',.67,'−'+damage);
 burst(v,color,6);sound(enemy?112:wolf?170:250,.17,enemy?.045:.08,46,0,'triangle');
 if(!enemy&&!wolf)sound(1020,.16,.035,340);
 if(!v.hp){
  burst(v,'#ffc86f',19);v.death=.43;sound(230,.28,.065,48);
  if(focus===v){focus=null;regroup=.65}
 }
 if(!v.hp&&v.kind==='rebel')dropRing(v);
 hud();
 if(!hero.hp||!living().length)ending=.67;
}
function end(){
 if(loot)collect();$('lootNote').hidden=true;
 done=true;ending=0;const win=hero.hp>0;
 $('result').textContent=win?'战斗胜利':'见证者倒下了';
 $('summary').textContent=win?'伊甸园恢复了宁静。':'击败悖逆 '+(4-living().length)+' / 4';
 $('again').textContent='再战一次';$('finish').hidden=false;
 (win?[392,494,587,784]:[262,196,132]).forEach((n,i)=>sound(n,.55,.07,n,.13*i));
}
function pause(){
 if(done||ending)return;
 paused=!paused;$('finish').hidden=!paused;
 if(paused){$('result').textContent='已暂停';$('summary').textContent='击败悖逆 '+(4-living().length)+' / 4';$('again').textContent='继续战斗'}
}
function tick(dt){
 if(loot&&(loot.wait-=dt)<=0)collect();
 if(notice>0&&(notice-=dt)<=0)$('lootNote').hidden=true;
 time+=dt;fx=fx.filter(e=>(e.age+=dt)<e.duration);
 for(const u of units){
  u.hit=Math.max(0,u.hit-dt*5);u.cd-=dt;u.death=Math.max(0,u.death-dt);u.walking=false;
  if(u.swing>0){u.swing=Math.max(0,u.swing-dt);if(u.swing<=.21&&u.victim&&u.hp>0&&!ending)resolve(u)}
 }
 if(ending){ending-=dt;if(ending<=0)end();return}
 if(!started)return;
 regroup=Math.max(0,regroup-dt);
 const nearby=alertRange*k;
 if(goal&&!walk(hero,goal,209,dt,1))goal=null;
 // Ground orders can approach a nearby enemy or retreat past it. Only a
 // deliberate attack command may target something across the clearing.
 if(!focus&&!regroup){
  const e=nearest(hero,nearby);
  if(e&&(!goal||dist(goal,e)<dist(hero,e))){focus=e;goal=null}
 }
 if(focus&&!walk(hero,focus,202,dt,50*k))blow(hero,focus,baseAttack,.7);
 for(const u of wolves){
  const e=focus,side=u.seed;
  if(!e){
   const back=hero.x-hero.face*48*k;
   const x=back<l||back>r?hero.x+hero.face*48*k:back;
   const y=clamp(hero.y,topY+37*k,bot-37*k)+side*37*k;
   if(!walk(u,{x,y},236,dt,7*k))u.face=hero.face;
   continue;
  }
  const dir=hero.x<e.x?1:-1;
  const flank={x:clamp(e.x+dir*21*k,l,r),y:clamp(e.y+side*36*k,topY,bot)};
  if(!walk(u,flank,255,dt,6*k)||dist(u,e)<42*k){u.face=u.x<e.x?1:-1;blow(u,e,13,.81)}
 }
 for(const e of living()){
  if(dist(e,hero)<nearby&&!walk(e,hero,84,dt,45*k))blow(e,hero,11,1.11);
 }
 const a=units.filter(u=>u.hp>0);
 for(let i=0;i<a.length;i++)for(let j=0;j<i;j++){
  const u=a[i],v=a[j],x=u.x-v.x,y=(u.y-v.y)*1.28,d=Math.hypot(x,y)||.01;
  const radius=(u.kind==='wolf'||v.kind==='wolf'?44:40)*k;
  if(d<radius){const f=(radius-d)*Math.min(.48,dt*20)/d;
   if(u!==hero){u.x+=x*f;u.y+=y*f}
   if(v!==hero){v.x-=x*f;v.y-=y*f}
  }
 }
 for(const u of a){u.x=clamp(u.x,l,r);u.y=clamp(u.y,topY,bot)}
}
function pick(x,y){
 return living().map(e=>[e,Math.hypot(x-e.x,(y-e.y+34*k)*.74)]).filter(o=>o[1]<Math.max(35,45*k)).sort((a,b)=>a[1]-b[1])[0]?.[0]
}
cv.oncontextmenu=e=>e.preventDefault();
cv.onpointermove=e=>{hover=pick(e.clientX,e.clientY);cv.style.cursor=hover?'pointer':'crosshair'};
cv.onpointerleave=()=>hover=null;
cv.onpointerdown=e=>{
 if(paused||done||ending||e.button===1)return;
 e.preventDefault();cv.focus({preventScroll:true});const x=e.clientX,y=e.clientY,target=pick(x,y);
 if(target)return attack(target);
 begin();focus=null;regroup=0;goal={x:clamp(x,l,r),y:clamp(y,topY,bot)};effect(goal.x,goal.y,'#a3ff89');sound(440,.1,.03,588);
};
$('attack').onclick=()=>attack(nearest(hero));$('wolves').onclick=summon;$('pause').onclick=pause;
$('again').onclick=()=>{if(paused)pause();else reset();cv.focus({preventScroll:true})};
$('sound').onclick=()=>{muted=!muted;$('sound').setAttribute('aria-pressed',String(!muted));sound(590,.22,.06)};
if(matchMedia('(pointer:coarse)').matches)$('hint').textContent='点地移动　·　点怪攻击　·　轻点技能召唤双狼';
window.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code==='KeyI'){e.preventDefault();if(bag.open)bag.close();else openBag();return}
 if(bag.open)return;
 if(e.code==='Space'||e.code==='Escape'){e.preventDefault();pause()}
 else if(e.code==='KeyW')summon();else if(e.code==='KeyA')attack(nearest(hero));
});
function ellipse(x,y,rx,ry,col,stroke=0){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,T);
 if(stroke){c.strokeStyle=col;c.lineWidth=stroke;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function text(str,x,y,size,col){
 c.font='bold '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';c.textAlign='center';c.lineJoin='round';c.lineWidth=3.5;c.strokeStyle='#121810ed';c.strokeText(str,x,y);c.fillStyle=col;c.fillText(str,x,y)
}
function drawUnit(u){
 const isHero=u===hero,wolf=u.kind==='wolf',s=u.swing>0?1-u.swing/.39:0;
 c.save();c.translate(u.x,u.y);c.scale(k*u.face,k);
 if(!u.hp){c.globalAlpha=u.death/.43;c.rotate(.8*(1-c.globalAlpha));c.scale(1,c.globalAlpha)}
 if(s>.21&&s<.82&&!wolf){
  c.save();c.rotate(-1.7+3.2*s);c.globalAlpha*=Math.sin((s-.21)*PI/.61);
  c.beginPath();c.moveTo(33,-87);c.quadraticCurveTo(103,-46,53,4);c.quadraticCurveTo(83,-42,33,-87);
  c.fillStyle=isHero?'#fff0a3':'#fa7743';c.fill();c.restore()
 }
 if(isHero)drawWitness(c,time,u.walking,s,u.hit);else drawBeast(c,u.kind,time,u.walking,s,u.hit,u.seed);
 c.restore()
}
function render(){
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
 for(let i=0;i<30;i++){const x=((i*457+time*(6+i%4))%(w+15)),y=h*(.18+.69*((i*211)%101)/101)+11*Math.sin(time+i);
 c.globalAlpha=.36+.3*Math.sin(i+time*1.9);ellipse(x,y,1.7,1.7,'#ffffbc')}
 c.globalAlpha=1;
 const a=units.filter(u=>u.hp||u.death>0).sort((u,v)=>u.y-v.y);
 for(const u of a){
  ellipse(u.x-4*k,u.y+2*k,32*k,11*k,'#13231960');ellipse(u.x,u.y,22*k,7*k,'#0e271855');
  if(u===hero||u===focus||u===hover||u.kind==='wolf'){
   const size=u===hero?40:u.kind==='wolf'?31:33;
   ellipse(u.x,u.y,size*k,size*.41*k,'#101814ac',3.8*k);
   ellipse(u.x,u.y,size*k,size*.41*k,u===hero?'#87ff59':u.kind==='wolf'?'#78e6ff':'#ff5840',2.5*k)
  }
 }
 for(const u of a)drawUnit(u);
 const tags=[];
 for(const u of a){
  if(!u.hp||u.kind==='wolf')continue;
  const heroTag=u===hero,bw=Math.round((heroTag?79:56)*k),bh=Math.max(5,6*k),x=Math.round(u.x),margin=heroTag?94:72;
  let y=Math.round(u.y-margin*k);
  for(const b of tags)if(Math.abs(x-b.x)<bw+6&&Math.abs(y-b.y)<27)y=b.y-28;
  tags.push({x,y});c.fillStyle='#1c170f';c.fillRect(x-bw/2-1.5,y-1.5,bw+3,bh+3);
  c.fillStyle='#432524';c.fillRect(x-bw/2,y,bw,bh);
  c.fillStyle=heroTag?'#7bea45':'#f43d34';c.fillRect(x-bw/2,y,bw*u.hp/u.max,bh);
  c.fillStyle='#fff7';c.fillRect(x-bw/2,y,bw*u.hp/u.max,1.5);
  text(heroTag?'见证者':'悖逆',x,y-6,Math.max(14,k*(heroTag?17:15)),heroTag?'#fff8c5':'#fff0db')
 }
 for(const e of fx){
  const p=e.age/e.duration;c.globalAlpha=1-p;
  if(e.type==='number')text(e.label,e.x,e.y-p*39*k,Math.max(16,19*k),e.color);
  else if(e.type==='spark')ellipse(e.x+e.dx*p,e.y+e.dy*p+50*p*p,2.6*k,2.6*k,e.color);
  else{const v=(10+p*(e.type==='magic'?53:26))*k;ellipse(e.x,e.y,v,v*.48,e.color,3);if(e.type==='magic')ellipse(e.x,e.y-24*k,28*k,43*k,'#91efff83')}
 }
 c.globalAlpha=1
}
function frame(ms){let dt=clamp((ms-last)/1000,0,.08);last=ms;if(!paused&&!done&&!bag.open){while(dt>0){const n=Math.min(.017,dt);tick(n);dt-=n;if(done)break}render()}requestAnimationFrame(frame)}
resize();reset();window.addEventListener('resize',()=>{resize();render()});requestAnimationFrame(frame);
})();
