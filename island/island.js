import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';

// The scene is independent of its interface and business pages.
// World coordinates are x/z; all buildings stand on the island at y = LAND.
export const HOUSE_LOCATIONS = {
  connect: [-6.4, -3.4], fellowship: [-6.7, 2.15], care: [-2.85, 5.25],
  worship: [0.75, -5.05], prayer: [6.0, -3.15], volunteer: [6.4, 2.15]
};

export function createIsland({ canvas, onSelect = () => {}, onReady = () => {}, onWalk = () => {} }) {
  const LAND = .62;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let movingScenery = !reduced, disposed = false, frame = 0, elapsed = 0, selected = null;
  let mode = 'day', modeAmount = 0, targetModeAmount = 0, focusTarget = null;
  const mobile = window.matchMedia('(pointer: coarse)').matches;
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: false, powerPreference: 'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.8));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#9ad7dc');
  scene.fog = new THREE.Fog('#9ad7dc', 55, 150);
  const camera = new THREE.OrthographicCamera(-20, 20, 15, -15, .1, 200);
  const originalTarget = new THREE.Vector3(0, .75, .1);
  const originalOffset = new THREE.Vector3(18, 22, 26);
  camera.position.copy(originalTarget).add(originalOffset);
  camera.lookAt(originalTarget);
  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(originalTarget);
  controls.enableDamping = true;
  controls.dampingFactor = .08;
  controls.enablePan = false;
  controls.rotateSpeed = .47;
  controls.zoomSpeed = .65;
  controls.minZoom = .75;
  controls.maxZoom = 2.1;
  controls.minPolarAngle = .38;
  controls.maxPolarAngle = 1.16;
  controls.touches.ONE = THREE.TOUCH.ROTATE;
  controls.touches.TWO = THREE.TOUCH.DOLLY_PAN;

  const hemi = new THREE.HemisphereLight('#f5fffc', '#a0b477', 2.0);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff1d3', 3.15);
  sun.position.set(-12, 24, 13);
  sun.castShadow = true;
  sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  sun.shadow.camera.left = -19; sun.shadow.camera.right = 19;
  sun.shadow.camera.top = 19; sun.shadow.camera.bottom = -19;
  sun.shadow.camera.near = .5; sun.shadow.camera.far = 70;
  sun.shadow.normalBias = .05;
  sun.shadow.bias = -.0003;
  sun.shadow.radius = 4;
  scene.add(sun);
  const fill = new THREE.DirectionalLight('#bfdfff', .65);
  fill.position.set(15, 12, -12); scene.add(fill);

  const geometryCache = new Map(), materials = new Map(), pickables = [], colliders = [];
  const treeCrowns = [], flags = [], windowMats = [], birds = [], lampBulbs = [];
  let seed = 73421;
  const rand = () => {seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646;};
  const range = (a,b) => a + (b-a)*rand();
  const mat = (color, options = {}) => {
    const key = color + JSON.stringify(options);
    if (!materials.has(key)) materials.set(key, new THREE.MeshStandardMaterial({color, roughness:.88, ...options}));
    return materials.get(key);
  };
  const M = {
    sand: mat('#f1d59f'), sandSide: mat('#e7c48e'), grass: mat('#9bc779'), grassDark: mat('#78a65f'),
    wood: mat('#bc8155'), darkWood: mat('#86583f'), paleWood: mat('#dfb783'),
    white: mat('#fff5e0'), stone: mat('#b8bda9'), darkStone: mat('#8f9d94'),
    leaf: mat('#6da76c'), leafLight: mat('#8fc883'), leafDark: mat('#57926a'),
    gold: mat('#e9b554'), pink: mat('#ed9f9d'), teal: mat('#5a9f9c')
  };
  const sphereGeo = new THREE.SphereGeometry(1, 12, 9);
  const smallSphereGeo = new THREE.SphereGeometry(1, 8, 6);
  const unitBox = new THREE.BoxGeometry(1,1,1);
  const cylinderGeo = new THREE.CylinderGeometry(1,1,1,10);
  function roundedGeo(w,h,d,r=.10) {
    r=Math.min(r,w*.45,h*.45,d*.45);
    const key = [w,h,d,r].join(',');
    if (geometryCache.has(key)) return geometryCache.get(key);
    const x=-w/2+r/2, y=-h/2+r/2, width=w-r, height=h-r, corner=Math.min(r,width/2,height/2);
    const s = new THREE.Shape();
    s.moveTo(x+corner,y); s.lineTo(x+width-corner,y); s.quadraticCurveTo(x+width,y,x+width,y+corner);
    s.lineTo(x+width,y+height-corner); s.quadraticCurveTo(x+width,y+height,x+width-corner,y+height);
    s.lineTo(x+corner,y+height); s.quadraticCurveTo(x,y+height,x,y+height-corner);
    s.lineTo(x,y+corner); s.quadraticCurveTo(x,y,x+corner,y);
    const g = new THREE.ExtrudeGeometry(s,{depth:Math.max(.01,d-r), bevelEnabled:true, bevelThickness:r/2, bevelSize:r/2, bevelSegments:2, steps:1, curveSegments:3});
    g.translate(0,0,-d/2+r/2); geometryCache.set(key,g); return g;
  }
  function mesh(geo, material, parent=scene, position=[0,0,0], scale=null, shadow=true) {
    const obj = new THREE.Mesh(geo,material);
    obj.position.set(...position); if(scale) obj.scale.set(...scale);
    obj.castShadow = shadow; obj.receiveShadow = true; parent.add(obj); return obj;
  }
  function box(w,h,d,material,parent,pos,rounded=.0) {
    return rounded ? mesh(roundedGeo(w,h,d,rounded),material,parent,pos) : mesh(unitBox,material,parent,pos,[w,h,d]);
  }
  function ball(material,parent,pos,scale,small=false) { return mesh(small?smallSphereGeo:sphereGeo,material,parent,pos,scale); }
  function cyl(rt,rb,height,material,parent,pos,segments=10) {
    return mesh(new THREE.CylinderGeometry(rt,rb,height,segments),material,parent,pos);
  }
  function tube(points,r,material,parent=scene) {
    return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),Math.max(8,points.length*4),r,5,false),material,parent);
  }

  const islandPts = [
    [-10.7,-2.4],[-10.1,-5.7],[-7.4,-8.0],[-3.7,-8.35],[-.7,-9.0],[3.4,-8.4],
    [7.2,-7.0],[10.4,-3.6],[10.65,.4],[9.8,4.35],[7.0,7.1],[3.4,8.5],
    [-.1,8.1],[-3.8,8.7],[-7.7,6.5],[-10.2,3.4]
  ];
  function islandShape(scale=1) {
    const curve = new THREE.CatmullRomCurve3(islandPts.map(p=>new THREE.Vector3(p[0]*scale,p[1]*scale,0)),true,'catmullrom',.45);
    const points=curve.getPoints(128);
    const shape = new THREE.Shape(points.map(p=>new THREE.Vector2(p.x,p.y)));
    return shape;
  }
  // Layers of shallow water, sand and soft grass retain a rounded, toy-like coastline.
  const shoreMaterials = [new THREE.MeshBasicMaterial({color:'#b7ebde',transparent:true,opacity:.50}),new THREE.MeshBasicMaterial({color:'#e4f7df',transparent:true,opacity:.40})];
  const shoreLayers = [1.14,1.075].map((s,i)=>{
    const o=mesh(new THREE.ShapeGeometry(islandShape(s),64),shoreMaterials[i],scene,[0,-.22+i*.03,0],null,false);
    o.rotation.x=-Math.PI/2; return o;
  });
  function islandLayer(scale,depth,y,material,bevel) {
    const g=new THREE.ExtrudeGeometry(islandShape(scale),{depth,bevelEnabled:true,bevelSegments:3,bevelThickness:bevel,bevelSize:bevel,steps:1,curveSegments:8});
    g.rotateX(-Math.PI/2); const o=mesh(g,material,scene,[0,y,0]); return o;
  }
  const sand = islandLayer(1,.48,-.33,M.sand,.22);
  const land = islandLayer(.905,.28,.17,M.grass,.16);
  land.userData.ground = true; pickables.push(land);
  // Small banks along the far shore soften the otherwise level walkable surface.
  [[-7,-5.8,2.5],[4,-6.3,3],[8,-1.7,2]].forEach(([x,z,s])=>ball(M.grass,scene,[x,.29,z],[s,.57,s*.64]));

  const waterMat = new THREE.ShaderMaterial({
    uniforms:{uTime:{value:0},uNight:{value:0}},
    vertexShader:`varying vec3 vWorld; void main(){vec4 p=modelMatrix*vec4(position,1.0);vWorld=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`precision highp float; varying vec3 vWorld; uniform float uTime; uniform float uNight;
      void main(){vec2 p=vWorld.xz;float a=sin(p.x*.44+p.y*.20+uTime*.30);float b=sin(p.y*.60-p.x*.14-uTime*.25);
      float shimmer=smoothstep(.96,1.0,sin(p.x*.89+p.y*.27+uTime*.22)*sin(p.y*1.43-uTime*.33));
      float longWave=smoothstep(.986,1.0,sin(p.y*2.05+p.x*.11+sin(p.x*.23)*.6+uTime*.4));
      vec3 base=mix(vec3(.29,.67,.71),vec3(.43,.78,.78),(.5+.5*a*b)*.5+.23);
      base+=shimmer*.075+longWave*.032;float edge=clamp(length(p)/130.,0.,1.);base=mix(base,vec3(.61,.84,.86),edge);
      base=mix(base,base*vec3(.38,.52,.69),uNight*.80);gl_FragColor=vec4(base,1.);}`
  });
  const water = mesh(new THREE.PlaneGeometry(600,600),waterMat,scene,[0,-.27,0],null,false);
  water.rotation.x=-Math.PI/2; water.receiveShadow=false;

  // Stone paths, with gentle bends, link each cottage to a shared village green.
  const pathMat=mat('#dfd8af'), pathAlt=mat('#d0c99f');
  function steppingPath(points, width=.62) {
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(p[0],LAND+.018,p[1])));
    const length=curve.getLength(), n=Math.ceil(length/.67);
    for(let i=0;i<=n;i++){
      const p=curve.getPointAt(i/n), tangent=curve.getTangentAt(i/n);
      const stone=mesh(roundedGeo(width*range(.91,1.08),.07,range(.39,.48),.10),i%3===0?pathAlt:pathMat,scene,[p.x,p.y,p.z]);
      stone.rotation.y=Math.atan2(tangent.x,tangent.z)+range(-.15,.15);
    }
  }
  steppingPath([[.8,7.7],[1,5.1],[.8,3.1],[.3,1.3]],.83);
  steppingPath([[-6.4,-1.8],[-4.7,-.8],[-2.2,.7],[-.9,1.4]]);
  steppingPath([[-6.7,3.7],[-4.5,3.4],[-2,2.1],[-.9,1.4]]);
  steppingPath([[-2.8,6.6],[-1.1,5.3],[.7,3.2]]);
  steppingPath([[.75,-3.25],[.8,-2.1],[.2,-1.1]]);
  steppingPath([[6,-1.6],[4.3,-.4],[2.3,.7],[1.1,1.2]]);
  steppingPath([[6.4,3.7],[4.6,3.6],[2.8,2.5],[1.1,1.2]]);
  const plaza=mesh(new THREE.CylinderGeometry(2.1,2.12,.065,48),mat('#e3dbba'),scene,[0,LAND+.003,.55],null,false);
  // A ring of little stones reads as a village square rather than a hard circle.
  for(let i=0;i<22;i++){
    const a=i/22*Math.PI*2;
    const p=box(.42,.055,.16,pathAlt,scene,[Math.cos(a)*2.03,LAND+.065,.55+Math.sin(a)*2.03],.04);p.rotation.y=-a+Math.PI/2;
  }

  function archGeometry(w,h,d) {
    const s=new THREE.Shape(), r=w/2;
    s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r);s.absarc(0,h-r,r,0,Math.PI,false);s.lineTo(-r,0);
    const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:.018,bevelSize:.018,bevelSegments:2,curveSegments:12,steps:1});return g;
  }
  function addWindow(parent,x,y,z,size=.58,round=false) {
    const glow=mat('#ffe4aa',{emissive:'#ffbf62',emissiveIntensity:.09});windowMats.push(glow);
    if(round){
      const frame=new THREE.Mesh(new THREE.TorusGeometry(size*.47,.065,7,20),M.white);frame.position.set(x,y,z+.06);parent.add(frame);
      const glass=mesh(new THREE.CircleGeometry(size*.44,20),glow,parent,[x,y,z+.035],null,false);
    }else{
      box(size+.14,size+.16,.12,M.white,parent,[x,y,z],.05);
      box(size,size,.04,glow,parent,[x,y,z+.08],.035);
    }
    box(.045,size,.04,M.white,parent,[x,y,z+.12]);box(size,.045,.04,M.white,parent,[x,y,z+.12]);
    box(size+.20,.09,.23,M.paleWood,parent,[x,y-size*.53,z+.09],.035);
  }
  function flowerBox(parent,x,y,z,w=.82) {
    box(w,.24,.26,M.wood,parent,[x,y,z],.06);
    for(let j=0;j<4;j++){
      const px=x-w*.35+j*w*.23;
      ball(M.leaf,parent,[px,y+.16,z],[.16,.12,.12],true);
      ball(j%2?M.pink:M.white,parent,[px,y+.25,z+.02],[.10,.10,.10],true);
      ball(M.gold,parent,[px+.035,y+.29,z+.06],[.035,.035,.035],true);
    }
  }
  function heartGeometry(size=.18) {
    const s=new THREE.Shape();s.moveTo(0,-size*.65);
    s.bezierCurveTo(-size*1.7,size*.15,-size*.9,size*1.45,0,size*.55);
    s.bezierCurveTo(size*.9,size*1.45,size*1.7,size*.15,0,-size*.65);
    return new THREE.ExtrudeGeometry(s,{depth:.06,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:2,curveSegments:8});
  }
  const houseGroups = {};
  function house(id,{roof,wall,trim='#fff3df',angle=0,chapel=false}) {
    const [x,z]=HOUSE_LOCATIONS[id],g=new THREE.Group();g.position.set(x,LAND,z);g.rotation.y=angle;scene.add(g);houseGroups[id]=g;
    const w=chapel?2.85:2.55,d=chapel?2.7:2.25,h=chapel?2.30:1.85;
    const roofMat=mat(roof),wallMat=mat(wall),trimMat=mat(trim),stepMat=mat('#d2bca0');
    box(w+.25,.20,d+.28,stepMat,g,[0,.08,0],.14);
    box(w,h,d,wallMat,g,[0,h/2+.14,0],.16);
    box(w+.15,.13,d+.15,trimMat,g,[0,h+.10,0],.045);
    // Chunky gabled roof, rounded on every outside edge.
    const rise=chapel?1.1:.94, rw=w/2+.26, rd=d+.52;
    const s=new THREE.Shape();s.moveTo(-rw,0);s.lineTo(0,rise);s.lineTo(rw,0);s.closePath();
    const geo=new THREE.ExtrudeGeometry(s,{depth:rd,bevelEnabled:true,bevelThickness:.09,bevelSize:.08,bevelSegments:3,curveSegments:3,steps:1});
    const top=mesh(geo,roofMat,g,[0,h+.13,-rd/2]);
    const slope=Math.atan2(rise,rw);
    for(const side of [-1,1])for(let j=0;j<5;j++){
      const xx=side*(.16+j*rw/5), yy=rise-Math.abs(xx)/rw*rise;
      const stripe=box(rw/5+.08,.075,rd+.08,mat(new THREE.Color(roof).multiplyScalar(j%2?1.04:.96).getStyle()),g,[xx,h+.19+yy,0],.045);
      stripe.rotation.z=-side*slope;
    }
    const ridge=cyl(.095,.095,rd+.18,roofMat,g,[0,h+.16+rise,0],8);ridge.rotation.x=Math.PI/2;
    box(.35,.7,.38,wallMat,g,[w*.30,h+.80,-d*.25],.06);
    box(.48,.14,.49,trimMat,g,[w*.30,h+1.14,-d*.25],.04);
    const doorFrame=mesh(archGeometry(.80,1.43,.07),trimMat,g,[0,.19,d/2+.015]);
    mesh(archGeometry(.65,1.29,.075),mat('#9d694a'),g,[0,.20,d/2+.10]);
    for(const xx of [-.17,0,.17])box(.016,.82,.012,mat('#b48058'),g,[xx,.64,d/2+.19]);
    ball(M.gold,g,[.20,.77,d/2+.24],[.055,.055,.055],true);
    box(1.0,.13,.55,stepMat,g,[0,.06,d/2+.26],.07);
    const winY=1.17;
    addWindow(g,-.88,winY,d/2+.06,.55);addWindow(g,.88,winY,d/2+.06,.55);
    flowerBox(g,-.88,.78,d/2+.26,.72);flowerBox(g,.88,.78,d/2+.26,.72);
    // Side windows show at the initial three-quarter angle.
    const sideWindow=new THREE.Group();sideWindow.position.set(w/2+.02,0,0);sideWindow.rotation.y=Math.PI/2;g.add(sideWindow);
    addWindow(sideWindow,0,1.05,0,.65);
    addWindow(g,0,h+.48,rd/2+.07,.39,true);
    if(chapel){
      const tower=new THREE.Group();tower.position.set(0,h+.68,-.65);g.add(tower);
      box(.76,1.23,.78,trimMat,tower,[0,.61,0],.08);
      addWindow(tower,0,.69,.40,.32,true);
      const cap=mesh(new THREE.ConeGeometry(.66,.83,4),roofMat,tower,[0,1.52,0]);cap.rotation.y=Math.PI/4;
      box(.11,.65,.10,M.paleWood,tower,[0,2.06,0],.035);
      box(.43,.11,.10,M.paleWood,tower,[0,2.17,0],.035);
    }
    // Cottage details suggest each place's role without unreadable tiny text.
    if(id==='fellowship'){
      for(let j=0;j<6;j++){
        const flag=mesh(new THREE.ConeGeometry(.15,.27,3),[M.pink,M.gold,M.teal][j%3],g,[-1.12+j*.45,1.9+Math.sin(j/5*Math.PI)*.13,d/2+.38]);
        flag.rotation.z=Math.PI;flags.push(flag);
      }
      tube([[-1.35,1.98,d/2+.38],[0,2.06,d/2+.38],[1.35,1.98,d/2+.38]],.014,M.darkWood,g);
    }
    if(id==='care')mesh(heartGeometry(.20),M.pink,g,[0,1.86,d/2+.12]);
    if(id==='connect'){
      const emblem=mesh(new THREE.TorusGeometry(.23,.018,5,18),M.white,g,[0,1.94,d/2+.12]);
      const meridian=mesh(new THREE.TorusGeometry(.23,.018,5,18),M.white,g,[0,1.94,d/2+.12]);meridian.scale.x=.42;
      box(.43,.025,.025,M.white,g,[0,1.94,d/2+.15]);
    }
    // A freestanding, rounded wooden sign at each door.
    cyl(.055,.075,.66,M.wood,g,[w/2+.38,.38,d/2+.38]);
    box(.62,.43,.13,roofMat,g,[w/2+.38,.82,d/2+.38],.07);
    if(id==='prayer'){
      box(.17,.25,.025,M.white,g,[w/2+.29,.82,d/2+.46],.018);
      box(.17,.25,.025,M.white,g,[w/2+.48,.82,d/2+.46],.018);
    }else if(id==='volunteer'){
      box(.36,.24,.03,M.white,g,[w/2+.38,.82,d/2+.46],.02);
      tube([[w/2+.20,.93,d/2+.49],[w/2+.38,.80,d/2+.49],[w/2+.56,.93,d/2+.49]],.012,roofMat,g);
    }else{
      mesh(new THREE.CircleGeometry(.10,16),M.white,g,[w/2+.38,.82,d/2+.46],null,false);
    }
    g.traverse(o=>{if(o.isMesh){o.userData.houseId=id;pickables.push(o);}});
    colliders.push({x,z,r:1.65});
    return g;
  }
  house('connect',{roof:'#6bada9',wall:'#f2e9c9',angle:.12});
  house('fellowship',{roof:'#d98676',wall:'#fff0c3',angle:.12});
  house('care',{roof:'#c9898f',wall:'#f5e3d5',angle:-.06});
  house('worship',{roof:'#77a79c',wall:'#fff4de',angle:0,chapel:true});
  house('prayer',{roof:'#a296bc',wall:'#f1e8dc',angle:-.12});
  house('volunteer',{roof:'#d2ac65',wall:'#f4ecd5',angle:-.20});

  function tree(x,z,scale=1,center=false) {
    const g=new THREE.Group();g.position.set(x,LAND,z);g.scale.setScalar(scale);scene.add(g);
    cyl(.14,.22,1.50,M.wood,g,[0,.75,0],8);
    const branch=cyl(.08,.11,.85,M.wood,g,[.20,1.21,0],7);branch.rotation.z=-.52;
    const crown=new THREE.Group();g.add(crown);crown.position.y=1.6;
    [[0,.62,0,1.06],[-.65,.28,.10,.77],[.64,.35,.07,.78],[-.26,.70,-.55,.72],[.29,.69,.58,.76],[0,1.20,-.03,.72]].forEach(([a,b,c,s],i)=>{
      const p=ball([M.leaf,M.leafLight,M.leafDark][i%3],crown,[a,b,c],[s,s*.92,s*.88]);
      p.rotation.y=i;
    });
    treeCrowns.push({group:crown,base:1.6,phase:range(0,7),amount:center?.012:.018});
    if(center){
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;ball(mat('#edab86'),crown,[Math.cos(a)*.85,.40+(i%2)*.52,Math.sin(a)*.85],[.13,.15,.13],true);
      }
      colliders.push({x,z,r:.68});
    }
    return g;
  }
  tree(-.17,-.02,1.36,true);
  [[-8.5,-5.8,1.1],[-5.2,-6.7,.85],[-3.6,-6.4,1.1],[-9.1,-.7,.96],[-8.5,5.0,.85],[-5.2,6.6,.64],
    [3.55,-6.9,1.03],[7.7,-5.65,1.03],[8.85,-.4,.9],[8.3,4.65,.82],[4.9,6.35,.63],[-4.0,-3.1,.62]].forEach(p=>tree(...p));

  function bench(x,z,angle=0) {
    const g=new THREE.Group();g.position.set(x,LAND,z);g.rotation.y=angle;scene.add(g);
    for(const xx of [-.55,.55]){box(.11,.47,.40,M.darkWood,g,[xx,.235,0]);box(.09,.75,.09,M.darkWood,g,[xx,.52,-.20]);}
    for(let i=0;i<3;i++)box(1.48,.095,.12,M.paleWood,g,[0,.50,-.13+i*.13],.035);
    box(1.46,.18,.08,M.paleWood,g,[0,.85,-.23],.04);
  }
  bench(-2.3,.15,-Math.PI/2);bench(2.35,.15,Math.PI/2);
  function lamp(x,z){
    cyl(.045,.065,1.65,M.darkWood,scene,[x,LAND+.825,z]);
    const lantern=box(.30,.40,.30,mat('#f9df9f',{emissive:'#ffbb65',emissiveIntensity:.16}),scene,[x,LAND+1.78,z],.05);lampBulbs.push(lantern.material);
    const hat=mesh(new THREE.ConeGeometry(.26,.20,4),M.darkWood,scene,[x,LAND+2.06,z]);hat.rotation.y=Math.PI/4;
    box(.39,.07,.39,M.darkWood,scene,[x,LAND+1.53,z],.025);
  }
  lamp(2.0,4.6);lamp(-4.2,1.9);lamp(3.8,-1.7);

  // A small garden gate and fence on the quiet back edge.
  function fence(points){
    for(let i=0;i<points.length;i++){
      const [x,z]=points[i];box(.12,.68,.13,M.white,scene,[x,LAND+.34,z],.04);
      if(i){const [px,pz]=points[i-1],dx=x-px,dz=z-pz,len=Math.hypot(dx,dz);
        for(const h of [.27,.52]){const bar=box(.07,.09,len,M.white,scene,[(x+px)/2,LAND+h,(z+pz)/2],.025);bar.rotation.y=Math.atan2(dx,dz);}}
    }
  }
  fence([[-3.4,-7.25],[-2.4,-7.5],[-1.4,-7.6],[-.4,-7.6]]);
  fence([[2.5,-7.6],[3.5,-7.45],[4.5,-7.1]]);

  // Daisies and grasses use instancing: detail without hundreds of draw calls.
  const flowerPositions=[];
  const beds=[[-7.8,-1.8,11],[-5.4,3.8,9],[-4.2,5.6,10],[4.8,-1.6,9],[7.65,3.5,10],[2.5,-3.6,10],[-2.2,-1.7,8],[.0,6.0,7]];
  beds.forEach(([x,z,n])=>{for(let i=0;i<n;i++)flowerPositions.push([x+range(-.52,.52),z+range(-.42,.42),range(.16,.31),i%3]);});
  const stemGeo=new THREE.CylinderGeometry(.014,.020,1,4);
  const stems=new THREE.InstancedMesh(stemGeo,M.leafDark,flowerPositions.length);
  const petals=new THREE.InstancedMesh(smallSphereGeo,M.white,flowerPositions.length*5);
  const hearts=new THREE.InstancedMesh(smallSphereGeo,M.gold,flowerPositions.length);
  const dummy=new THREE.Object3D();
  flowerPositions.forEach(([x,z,h,c],i)=>{
    dummy.position.set(x,LAND+h/2,z);dummy.scale.set(1,h,1);dummy.rotation.set(0,0,0);dummy.updateMatrix();stems.setMatrixAt(i,dummy.matrix);
    dummy.position.set(x,LAND+h+.025,z);dummy.scale.set(.039,.025,.039);dummy.updateMatrix();hearts.setMatrixAt(i,dummy.matrix);
    for(let j=0;j<5;j++){
      const a=j*Math.PI*.4;dummy.position.set(x+Math.cos(a)*.065,LAND+h,z+Math.sin(a)*.065);dummy.scale.set(.065,.027,.043);dummy.rotation.y=-a;dummy.updateMatrix();petals.setMatrixAt(i*5+j,dummy.matrix);
      petals.setColorAt(i*5+j,new THREE.Color(c===0?'#fff4dd':c===1?'#eaa2ab':'#ffe3a2'));
    }
  });
  [stems,petals,hearts].forEach(o=>{o.receiveShadow=true;scene.add(o);});
  const grassGeo=new THREE.ConeGeometry(.045,.24,3);
  const grassTufts=new THREE.InstancedMesh(grassGeo,mat('#80ad65'),240);
  let placed=0,tries=0;
  while(placed<240 && tries++<2000){
    const x=range(-9.2,9.2),z=range(-7.2,7.2);
    if(x*x/90+z*z/55>1 || colliders.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+.5) || Math.hypot(x,z)<2.7)continue;
    dummy.position.set(x,LAND+.09,z);dummy.rotation.set(range(-.2,.2),rand()*Math.PI,range(-.2,.2));dummy.scale.setScalar(range(.65,1.2));dummy.updateMatrix();grassTufts.setMatrixAt(placed++,dummy.matrix);
  }
  grassTufts.count=placed;scene.add(grassTufts);

  function rock(x,z,s=1,y=-.06) {
    const g=new THREE.Group();g.position.set(x,y,z);scene.add(g);
    const r=mesh(new THREE.DodecahedronGeometry(.7,1),M.stone,g,[0,.33*s,0],[s,s*.8,s*.8]);r.rotation.set(.2,range(0,6),.05);
    const r2=mesh(new THREE.DodecahedronGeometry(.43,0),M.darkStone,g,[s*.5,.19*s,s*.3],[s,s*.75,s]);r2.rotation.set(.1,2,.3);
  }
  rock(-11.1,1.4,1.05);rock(10.9,-3,.8);rock(7.65,7.9,.68);rock(-7.8,7.8,.62);rock(-9.9,-7.2,.7);
  // Wooden pier, mooring posts and rope.
  const pier=new THREE.Group();pier.position.set(1.15,0,8.1);scene.add(pier);
  for(let i=0;i<12;i++)box(1.7,.15,.34,i%3?M.paleWood:M.wood,pier,[0,.34,i*.36],.045);
  for(const x of [-.77,.77])for(const z of [0,1.8,3.95]){
    cyl(.10,.14,.88,M.wood,pier,[x,.13,z],8);cyl(.13,.13,.10,M.paleWood,pier,[x,.62,z],8);
  }
  for(const x of [-.77,.77])tube([[x,.64,0],[x,.48,.9],[x,.64,1.8],[x,.49,2.9],[x,.64,3.95]],.022,mat('#e4d5af'),pier);
  const lifeRing=mesh(new THREE.TorusGeometry(.23,.075,8,20),M.white,pier,[.83,.32,2.4]);lifeRing.rotation.y=Math.PI/2;
  const boat=new THREE.Group();boat.position.set(3.15,-.03,10.1);boat.rotation.y=-.36;scene.add(boat);
  const hull=ball(mat('#e9c993'),boat,[0,.14,0],[.49,.26,1.05]);
  ball(mat('#6f9f99'),boat,[0,.29,0],[.40,.12,.87]);
  box(.88,.10,.20,M.paleWood,boat,[0,.35,.10],.05);box(.80,.10,.18,M.paleWood,boat,[0,.35,-.48],.04);
  const oar=cyl(.027,.027,1.5,M.wood,boat,[.12,.47,.10],6);oar.rotation.set(.35,0,1.1);
  tube([[1.94,.6,10.05],[2.3,.05,9.95],[2.8,.25,9.8]],.018,mat('#dfd3b1'));
  // A towel and parasol on the lower left beach.
  const towel=box(1.0,.035,1.65,mat('#f3c4aa'),scene,[-4.8,.09,8.1],.06);towel.rotation.y=-.28;
  for(let j=-1;j<=1;j++)box(.06,.04,1.6,M.white,scene,[-4.8+j*.25,.11,8.1]);
  const parasol=new THREE.Group();parasol.position.set(-6.2,.03,7.2);scene.add(parasol);
  cyl(.035,.05,1.72,M.paleWood,parasol,[0,.86,0],8);
  const canopy=mesh(new THREE.ConeGeometry(.85,.48,8),mat('#e9a493'),parasol,[0,1.78,0]);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;ball(M.white,parasol,[Math.cos(a)*.76,1.57,Math.sin(a)*.76],[.08,.06,.08],true);}

  // Tiny shells around the sandy edge.
  for(let i=0;i<18;i++){
    const a=range(0,Math.PI*2),x=Math.cos(a)*range(10.0,10.5),z=Math.sin(a)*range(8.1,8.5);
    const shell=ball(i%2?M.white:mat('#edb9a3'),scene,[x,.09,z],[.11,.055,.15],true);shell.rotation.y=a;
  }

  // Billowing cotton clouds at the horizon, and a few sea birds.
  const clouds=[];
  [[-16,7,-16,1.3],[14,9,-21,1.55],[-19,9,7,.88]].forEach(([x,y,z,s])=>{
    const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);scene.add(g);
    [[-1,0,0,.9],[0,.3,0,1.3],[1.2,.05,0,1],[.1,-.18,.45,1]].forEach(([a,b,c,r])=>ball(mat('#fff8e8'),g,[a,b,c],[r,.65*r,.60*r]));
    clouds.push({group:g,x,phase:rand()*6});
  });
  for(let i=0;i<4;i++){
    const g=new THREE.Group();scene.add(g);
    const left=mesh(new THREE.SphereGeometry(1,8,5),M.white,g,[-.22,0,0],[.29,.055,.12]);
    const right=mesh(new THREE.SphereGeometry(1,8,5),M.white,g,[.22,0,0],[.29,.055,.12]);
    ball(M.white,g,[0,0,.03],[.10,.09,.23],true);birds.push({group:g,left,right,phase:i*1.6,radius:12+i*1.4,y:5+i*.55});
  }

  // A little resident lets visitors feel the scale of their new home.
  const resident=new THREE.Group();resident.position.set(.75,LAND,4.4);scene.add(resident);
  const skin=mat('#e2ae81'),shirt=mat('#f8edd4'),trousers=mat('#7396a1'),hair=mat('#734f3e');
  const torso=ball(shirt,resident,[0,.53,0],[.24,.29,.16]);
  ball(skin,resident,[0,.94,0],[.245,.245,.225]);
  ball(hair,resident,[0,1.065,-.065],[.251,.17,.21]);
  const hatTop=cyl(.20,.28,.15,mat('#d4b875'),resident,[0,1.19,0],16);
  cyl(.36,.36,.055,mat('#dec68a'),resident,[0,1.11,.02],20);
  const eyes=mat('#564538');
  ball(eyes,resident,[-.084,.96,.204],[.022,.033,.018],true);ball(eyes,resident,[.084,.96,.204],[.022,.033,.018],true);
  const legs=[];
  for(const side of [-1,1]){
    const leg=new THREE.Group();leg.position.set(side*.10,.34,0);resident.add(leg);
    box(.13,.28,.14,trousers,leg,[0,-.10,0],.05);box(.14,.105,.22,M.darkWood,leg,[0,-.26,.035],.04);legs.push(leg);
    const arm=cyl(.061,.071,.31,skin,resident,[side*.27,.54,0],8);arm.rotation.z=side*.15;
  }
  const backpack=box(.29,.28,.16,mat('#c88b66'),resident,[0,.56,-.19],.08);
  const shadow=mesh(new THREE.CircleGeometry(.29,24),new THREE.MeshBasicMaterial({color:'#47724d',transparent:true,opacity:.20,depthWrite:false}),scene,[resident.position.x,LAND+.025,resident.position.z],null,false);shadow.rotation.x=-Math.PI/2;
  resident.traverse(o=>{if(o.isMesh)o.castShadow=false;});
  const targetMarker=mesh(new THREE.RingGeometry(.13,.18,32),new THREE.MeshBasicMaterial({color:'#fff7d9',transparent:true,opacity:.8,depthWrite:false}),scene,[0,LAND+.035,0],null,false);targetMarker.rotation.x=-Math.PI/2;targetMarker.visible=false;
  // Batch static objects by material while preserving each building's click identity.
  // Animated pieces and instanced flowers stay independent.
  const batchedSources=new Set();
  const animatedRoots=new Set([resident,boat,water,land,targetMarker,shadow,...shoreLayers,
    ...treeCrowns.map(o=>o.group),...clouds.map(o=>o.group),...birds.map(o=>o.group)]);
  scene.updateMatrixWorld(true);
  const batches=new Map();
  scene.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material))return;
    for(let p=o;p;p=p.parent)if(animatedRoots.has(p))return;
    const key=[o.material.uuid,o.castShadow,o.receiveShadow,o.userData.houseId||''].join(':');
    if(!batches.has(key))batches.set(key,[]);
    batches.get(key).push(o);
  });
  pickables.length=0;pickables.push(land);
  batches.forEach(objects=>{
    const transformed=objects.map(o=>{
      batchedSources.add(o.geometry);
      let g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);
      if(g.index){const flat=g.toNonIndexed();g.dispose();g=flat;}
      return g;
    });
    const total=transformed.reduce((sum,g)=>sum+g.attributes.position.count,0);
    const combined=new THREE.BufferGeometry();
    for(const [attribute,size] of [['position',3],['normal',3],['uv',2]]){
      const values=new Float32Array(total*size);let offset=0;
      for(const g of transformed){
        if(g.attributes[attribute])values.set(g.attributes[attribute].array,offset);
        offset+=g.attributes.position.count*size;
      }
      combined.setAttribute(attribute,new THREE.BufferAttribute(values,size));
    }
    transformed.forEach(g=>g.dispose());
    const original=objects[0],batch=new THREE.Mesh(combined,original.material);
    batch.castShadow=original.castShadow;batch.receiveShadow=original.receiveShadow;
    if(original.userData.houseId){batch.userData.houseId=original.userData.houseId;pickables.push(batch);}
    objects.forEach(o=>o.removeFromParent());scene.add(batch);
  });

  let destination=null, route=[];
  const keys = new Set();
  const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
  let down=null, pointerCount=0;
  function insideIsland(x,z){return (x*x)/(9.35*9.35)+(z*z)/(7.65*7.65)<1;}
  function walkable(x,z){return insideIsland(x,z)&&colliders.every(c=>Math.hypot(x-c.x,z-c.z)>=c.r+.22);}
  function clearLine(a,b){
    const distance=Math.hypot(b.x-a.x,b.z-a.z),steps=Math.ceil(distance/.16);
    for(let i=0;i<=steps;i++){const t=steps?i/steps:0;if(!walkable(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false;}
    return true;
  }
  let navigation=null;
  function planRoute(start,end){
    if(clearLine(start,end))return [end];
    if(!navigation){
      navigation=new Map();
      for(let ix=0;ix<48;ix++)for(let iz=0;iz<40;iz++){
        const x=-9.4+ix*.4,z=-7.8+iz*.4;
        if(walkable(x,z))navigation.set(ix+iz*48,{id:ix+iz*48,ix,iz,x,z});
      }
    }
    const nearest=p=>{
      let best=null,distance=Infinity;
      navigation.forEach(n=>{const d=Math.hypot(n.x-p.x,n.z-p.z);if(d<distance&&clearLine(p,n)){best=n;distance=d;}});
      return best;
    };
    const first=nearest(start),last=nearest(end);if(!first||!last)return [];
    const open=[first],cost=new Map([[first.id,0]]),parents=new Map(),closed=new Set();
    let found=false;
    while(open.length){
      open.sort((a,b)=>(cost.get(a.id)+Math.hypot(a.x-end.x,a.z-end.z))-(cost.get(b.id)+Math.hypot(b.x-end.x,b.z-end.z)));
      const current=open.shift();if(current.id===last.id){found=true;break;}closed.add(current.id);
      for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
        if(!dx&&!dz)continue;
        const neighbor=navigation.get(current.ix+dx+(current.iz+dz)*48);
        if(!neighbor||closed.has(neighbor.id)||Math.abs(neighbor.ix-current.ix)>1||!clearLine(current,neighbor))continue;
        const nextCost=cost.get(current.id)+Math.hypot(dx,dz)*.4;
        if(nextCost<(cost.get(neighbor.id)??Infinity)){
          cost.set(neighbor.id,nextCost);parents.set(neighbor.id,current);
          if(!open.includes(neighbor))open.push(neighbor);
        }
      }
    }
    if(!found)return [];
    const nodes=[end];let current=last;
    while(current){nodes.unshift(new THREE.Vector3(current.x,LAND,current.z));current=parents.get(current.id);}
    const smooth=[];let anchor=start,index=0;
    while(index<nodes.length){
      let next=index;for(let i=nodes.length-1;i>=index;i--)if(clearLine(anchor,nodes[i])){next=i;break;}
      smooth.push(nodes[next]);anchor=nodes[next];index=next+1;
    }
    return smooth;
  }
  function setDestination(x,z){
    if(!insideIsland(x,z))return;
    for(const c of colliders){
      const dx=x-c.x,dz=z-c.z,distance=Math.hypot(dx,dz),radius=c.r+.24;
      if(distance<radius){const angle=distance>.001?Math.atan2(dz,dx):Math.atan2(resident.position.z-c.z,resident.position.x-c.x);x=c.x+Math.cos(angle)*radius;z=c.z+Math.sin(angle)*radius;}
    }
    if(!walkable(x,z))return;
    const goal=new THREE.Vector3(x,LAND,z),planned=planRoute(resident.position,goal);
    if(!planned.length)return;
    route=planned;destination=route.shift();targetMarker.position.set(x,LAND+.035,z);targetMarker.visible=true;
    onWalk({x,z});
  }
  function pointerDown(e){pointerCount++;down=pointerCount===1?{x:e.clientX,y:e.clientY,t:performance.now()}:null;}
  function pointerUp(e){
    pointerCount=Math.max(0,pointerCount-1);
    if(!down)return;const start=down;down=null;
    if(Math.hypot(e.clientX-start.x,e.clientY-start.y)>7||performance.now()-start.t>600)return;
    const r=canvas.getBoundingClientRect();pointer.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);
    raycaster.setFromCamera(pointer,camera);
    const hits=raycaster.intersectObjects(pickables,false);
    if(hits.length){
      const hit=hits[0];
      if(hit.object.userData.houseId){
        const id=hit.object.userData.houseId;selected=id;
        const [x,z]=HOUSE_LOCATIONS[id];setDestination(x,z+1.95);onSelect(id);
      } else if(hit.object.userData.ground)setDestination(hit.point.x,hit.point.z);
    }
  }
  function pointerCancel(){pointerCount=0;down=null;}
  function keyDown(e){if(/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName))return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','W','A','S','D'].includes(e.key)){keys.add(e.key.toLowerCase());e.preventDefault();destination=null;route=[];targetMarker.visible=false;}}
  function keyUp(e){keys.delete(e.key.toLowerCase());}
  canvas.addEventListener('pointerdown',pointerDown);canvas.addEventListener('pointerup',pointerUp);canvas.addEventListener('pointercancel',pointerCancel);
  window.addEventListener('keydown',keyDown);window.addEventListener('keyup',keyUp);
  const cancelFocus=()=>{focusTarget=null;};controls.addEventListener('start',cancelFocus);
  function resize(){
    const {width,height}=canvas.getBoundingClientRect();if(width<2||height<2)return;
    const aspect=width/height,view=aspect<1?30/aspect:25.5;
    camera.left=-view*aspect/2;camera.right=view*aspect/2;camera.top=view/2;camera.bottom=-view/2;camera.updateProjectionMatrix();renderer.setSize(width,height,false);
  }
  const ro=new ResizeObserver(resize);ro.observe(canvas);resize();
  const clock=new THREE.Clock();
  const nightBackground=new THREE.Color('#426a83'),dayBackground=new THREE.Color('#9ad7dc');
  const nightSun=new THREE.Color('#c9d5fa'),daySun=new THREE.Color('#fff1d3');
  const movement=new THREE.Vector3(), cameraForward=new THREE.Vector3(),cameraRight=new THREE.Vector3();
  let first=true;
  function tick(){
    if(disposed)return;frame=requestAnimationFrame(tick);const dt=Math.min(clock.getDelta(),.05);
    if(document.hidden)return;
    if(movingScenery)elapsed+=dt;
    waterMat.uniforms.uTime.value=elapsed;
    modeAmount=THREE.MathUtils.damp(modeAmount,targetModeAmount,3,dt);
    waterMat.uniforms.uNight.value=modeAmount;
    scene.background.copy(dayBackground).lerp(nightBackground,modeAmount);scene.fog.color.copy(scene.background);
    hemi.intensity=2.0-modeAmount*1.17;sun.intensity=3.15-modeAmount*2.32;sun.color.copy(daySun).lerp(nightSun,modeAmount);
    renderer.toneMappingExposure=1.24-modeAmount*.05;
    windowMats.forEach(m=>m.emissiveIntensity=.09+modeAmount*1.0);
    lampBulbs.forEach(m=>m.emissiveIntensity=.16+modeAmount*1.2);
    if(movingScenery){
      treeCrowns.forEach(({group,phase,amount})=>group.rotation.z=Math.sin(elapsed*.65+phase)*amount);
      clouds.forEach(({group,x,phase})=>group.position.x=x+Math.sin(elapsed*.06+phase)*.8);
      boat.position.y=-.03+Math.sin(elapsed*1.2)*.035;boat.rotation.z=Math.sin(elapsed*.85)*.025;
      shoreLayers.forEach((o,i)=>o.scale.setScalar(1+Math.sin(elapsed*.6+i)*.003));
      birds.forEach(({group,left,right,phase,radius,y})=>{
        const a=elapsed*.065+phase;group.position.set(Math.cos(a)*radius,y+Math.sin(a*2)*.4,Math.sin(a)*radius-4);group.rotation.y=-a;
        left.rotation.z=-.22+Math.sin(elapsed*3+phase)*.28;right.rotation.z=.22-Math.sin(elapsed*3+phase)*.28;
      });
    }
    movement.set(0,0,0);
    if(keys.size){
      camera.getWorldDirection(cameraForward);cameraForward.y=0;cameraForward.normalize();cameraRight.crossVectors(cameraForward,new THREE.Vector3(0,1,0));
      if(keys.has('arrowup')||keys.has('w'))movement.add(cameraForward);
      if(keys.has('arrowdown')||keys.has('s'))movement.sub(cameraForward);
      if(keys.has('arrowright')||keys.has('d'))movement.add(cameraRight);
      if(keys.has('arrowleft')||keys.has('a'))movement.sub(cameraRight);
      if(movement.lengthSq())movement.normalize().multiplyScalar(2.4*dt);
    }else if(destination){
      movement.copy(destination).sub(resident.position);movement.y=0;
      const distance=movement.length();if(distance<.06){resident.position.x=destination.x;resident.position.z=destination.z;destination=route.shift()||null;targetMarker.visible=Boolean(destination);movement.set(0,0,0);}else movement.multiplyScalar(Math.min(distance,2.4*dt)/distance);
    }
    const walking=movement.lengthSq()>.0000001;
    if(walking){
      let nx=resident.position.x+movement.x,nz=resident.position.z+movement.z;
      for(const c of colliders){
        const dx=nx-c.x,dz=nz-c.z,dist=Math.hypot(dx,dz),r=c.r+.15;
        if(dist<r){const factor=r/Math.max(.001,dist);nx=c.x+dx*factor;nz=c.z+dz*factor;}
      }
      if(insideIsland(nx,nz)){resident.position.x=nx;resident.position.z=nz;}
      const desired=Math.atan2(movement.x,movement.z),diff=Math.atan2(Math.sin(desired-resident.rotation.y),Math.cos(desired-resident.rotation.y));resident.rotation.y+=diff*Math.min(1,dt*10);
      legs[0].rotation.x=Math.sin(clock.elapsedTime*11)*.4;legs[1].rotation.x=-legs[0].rotation.x;resident.position.y=LAND+Math.abs(Math.sin(clock.elapsedTime*11))*.035;
    }else{legs.forEach(o=>o.rotation.x*=.8);resident.position.y=LAND;}
    shadow.position.set(resident.position.x,LAND+.025,resident.position.z);
    if(focusTarget){
      const old=controls.target.clone();controls.target.lerp(focusTarget.position,1-Math.exp(-dt*3));camera.position.add(controls.target.clone().sub(old));camera.zoom=THREE.MathUtils.damp(camera.zoom,focusTarget.zoom,3,dt);camera.updateProjectionMatrix();
      if(controls.target.distanceTo(focusTarget.position)<.006&&Math.abs(camera.zoom-focusTarget.zoom)<.006)focusTarget=null;
    }
    controls.update();renderer.render(scene,camera);
    if(first){first=false;onReady();}
  }
  tick();
  return {
    focus(id){if(!houseGroups[id])return;selected=id;const p=houseGroups[id].position.clone();p.y=1.2;focusTarget={position:p.multiplyScalar(.72),zoom:1.28};},
    reset(){selected=null;focusTarget={position:originalTarget.clone(),zoom:1};camera.position.copy(controls.target).add(originalOffset);},
    setTime(value){mode=value;targetModeAmount=(value==='night'||value==='evening'||value==='sunset')?1:0;},
    setMotion(value){movingScenery=Boolean(value);},
    getStats(){return {drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,pixelRatio:renderer.getPixelRatio(),mode,selected,avatar:{x:resident.position.x,z:resident.position.z},webgl:2};},
    destroy(){
      disposed=true;cancelAnimationFrame(frame);ro.disconnect();controls.removeEventListener('start',cancelFocus);controls.dispose();
      canvas.removeEventListener('pointerdown',pointerDown);canvas.removeEventListener('pointerup',pointerUp);canvas.removeEventListener('pointercancel',pointerCancel);window.removeEventListener('keydown',keyDown);window.removeEventListener('keyup',keyUp);
      const gs=new Set(batchedSources),ms=new Set();scene.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>ms.add(m));}});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());renderer.dispose();
    }
  };
}
