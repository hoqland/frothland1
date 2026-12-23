import { copy, websiteUrl, notifyParent, applyDocumentLocale, localizeFallback } from './i18n.js';

const homes = [
  { id:'connect',color:'#b87859',bg:'#f3e3d4',url:'global_christian_call.html'},
  { id:'fellowship',color:'#9383aa',bg:'#eae3ef',url:'fellowship.html'},
  { id:'care',color:'#c28b4d',bg:'#f5e8cc',url:'encouragement.html'},
  { id:'worship',color:'#749576',bg:'#e3ecd9',url:'online-worship.html'},
  { id:'prayer',color:'#648d9e',bg:'#dfeaf0',url:'prayer-groups.html'},
  { id:'volunteer',color:'#a78861',bg:'#eee5d6',url:'volunteer-hotline.html'},
].map(home=>({...home,...copy.homes[home.id]}));
applyDocumentLocale();
const $=s=>document.querySelector(s);
const dock=$('#house-dock'), loading=$('#loading'), houseDialog=$('#house-dialog');
let world=null,mode='3d',time='day',lastButton=null,hideWelcomeTimer=null;
let arrival=null,arrivalActive=false,didReady=false;
const wantsArrival=new URLSearchParams(location.search).get('arrival')==='1';
function setArrivalActive(active){arrivalActive=active;document.body.classList.toggle('arrival-active',active);document.querySelectorAll('#island-stage,.topbar,.welcome,.world-tools,.bottom-ui').forEach(el=>{el.inert=active;});}
function showWelcome(){clearTimeout(hideWelcomeTimer);$('#welcome').classList.remove('quiet');hideWelcomeTimer=setTimeout(quietWelcome,11000);}
function finishArrival(){setArrivalActive(false);world?.setMotion(!document.hidden&&!reduced.matches);showWelcome();notifyParent('frothland:island-arrived');}
function icon(id){return `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;}
for(const home of homes){const b=document.createElement('button');b.className='house-button';b.dataset.home=home.id;b.style.setProperty('--house-color',home.color);b.innerHTML=icon(home.id)+`<span>${home.short}</span>`;b.setAttribute('aria-label',home.name);b.addEventListener('click',()=>selectHome(home.id));dock.append(b);}
function quietWelcome(){clearTimeout(hideWelcomeTimer);$('#welcome').classList.add('quiet');}
function ready(){if(!didReady){didReady=true;notifyParent('frothland:island-ready');}loading.classList.add('done');window.setTimeout(()=>loading.hidden=true,550);document.body.dataset.ready='true';if(arrival)arrival.setWorldReady();else showWelcome();}
function selectHome(id){const h=homes.find(x=>x.id===id);if(!h)return;quietWelcome();lastButton=document.activeElement;world?.focus(id);$('#house-title').textContent=h.name;$('#house-description').textContent=h.desc;$('#house-icon').innerHTML=icon(h.id);$('#house-icon').style.setProperty('--badge-bg',h.bg);$('#house-icon').style.setProperty('--badge-color',h.color);$('#house-link').textContent=h.action;$('#house-link').href=websiteUrl(h.url);dock.querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',String(b.dataset.home===id)));if(!houseDialog.open)houseDialog.showModal();}
for(const d of document.querySelectorAll('dialog')){d.querySelector('.close-dialog').addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});d.addEventListener('close',()=>{if(d===houseDialog){dock.querySelectorAll('button').forEach(b=>b.removeAttribute('aria-current'));world?.reset();}lastButton?.focus?.();});}
$('#help-toggle').addEventListener('click',()=>{lastButton=document.activeElement;$('#help-dialog').showModal();});
$('#reset-view').addEventListener('click',()=>world?.reset());
$('#time-toggle').addEventListener('click',()=>{time=time==='day'?'evening':'day';world?.setTime(time);$('#time-toggle').innerHTML=icon(time==='day'?'sun':'moon');$('#time-toggle').setAttribute('aria-label',time==='day'?copy.toEvening:copy.toDay);$('#time-toggle').title=time==='day'?copy.toEvening:copy.toDay;document.body.dataset.time=time;});
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');reduced.addEventListener?.('change',e=>world?.setMotion(!e.matches&&!arrivalActive));
let toastTimer;function toast(message){const t=$('#toast');t.textContent=message;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,4800);}
async function startFallback(error){console.warn('3D unavailable; switching to interactive lightweight island.',error?.message||error);mode='light';document.body.dataset.renderer=mode;$('#world').hidden=true;$('#fallback').hidden=false;$('#render-mode').hidden=false;$('#walk-hint').textContent=copy.lightHint;$('#camera-help').hidden=true;const{createFallback}=await import('./fallback.js?v=3');world=createFallback({container:$('#fallback'),onSelect:selectHome,onReady:ready,onWalk:quietWelcome});localizeFallback($('#fallback'));world.setTime(time);world.setMotion(!reduced.matches&&!arrivalActive);if(!arrivalActive)toast(copy.lightToast);}
async function start(){try{const{createIsland}=await import('./island.js?v=3');world=createIsland({canvas:$('#world'),onSelect:selectHome,onReady:ready,onWalk:quietWelcome});document.body.dataset.renderer='3d';world.setMotion(!reduced.matches&&!arrivalActive);}catch(error){try{await startFallback(error);}catch(second){arrival?.destroy();setArrivalActive(false);loading.hidden=false;loading.classList.remove('done');loading.replaceChildren();const title=document.createElement('strong'),message=document.createElement('span'),link=document.createElement('a');title.textContent=copy.errorTitle;message.textContent=copy.errorBody;link.textContent=copy.openWebsite;link.href=websiteUrl();link.className='primary-button';loading.append(title,message,link);notifyParent('frothland:island-error');console.error(second);}}}
document.addEventListener('visibilitychange',()=>world?.setMotion(!document.hidden&&!reduced.matches&&!arrivalActive));
window.addEventListener('pagehide',()=>{clearTimeout(toastTimer);clearTimeout(hideWelcomeTimer);});
async function boot(){
  if(wantsArrival){
    setArrivalActive(true);loading.hidden=true;
    try{
      const style=document.createElement('link');style.rel='stylesheet';style.href='./arrival.css?v=4';
      const styled=new Promise((resolve,reject)=>{style.onload=resolve;style.onerror=reject;});document.head.append(style);
      const [module]=await Promise.all([import('./arrival.js?v=4'),styled]);
      arrival=module.createArrival({container:document.body,onFinish:finishArrival});
    }catch(error){console.warn('Arrival preview unavailable.',error);setArrivalActive(false);loading.hidden=false;}
  }
  await start();
}
boot();
