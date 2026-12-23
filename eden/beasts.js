/* The Silver Pair & the Thornkin. Each pose is built at the ground origin. */
(() => {
  const outlines = new Map();
  const shape = d => {
    if(!outlines.has(d)) outlines.set(d,new Path2D(d));
    return outlines.get(d);
  };
  const {sin, cos, PI, max} = Math;
  window.drawBeast = function(c,kind,t,moving=false,strike=0,hit=0,seed=0) {
    const wolf=kind==='wolf', dark=wolf?'#183558':'#29162a';
    const phase=t*(wolf?14:12)+seed*2.45;
    const breathe=sin(t*3.6+seed*2.7);
    const leap=sin(PI*strike)**2, draw=sin(PI*2*strike)*sin(PI*strike);
    const pace=moving?1:0;
    const bounce=moving?-2.2*Math.abs(sin(phase)):breathe*.7;
    c.save();
    c.lineJoin='round'; c.lineCap='round';
    const p=(d,f=null,s=null,w=1.4)=>{
      const o=shape(d);
      if(f){c.fillStyle=f;c.fill(o);}
      if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(o);}
    };
    const g=(y0,y1,...colors)=>{
      const gradient=c.createLinearGradient(-2,y0,3,y1);
      colors.forEach((v,i)=>gradient.addColorStop(i/(colors.length-1),v));return gradient;
    };
    function pivot(x,y,a){
      c.save();c.translate(x,y);c.rotate(a);c.translate(-x,-y);
    }
    const release=()=>c.restore();
    const ache=hit>0?hit:0;
    pivot(0,0,-.12*ache);
    const metal=g(-32,-17,'#ffef98','#c17a28','#ffdf77','#9b551a');
    if(wolf){
      const ice='#8aeaff',snow='#ebfdff',blue='#4578a6',shade='#324e7e';
      // The tail sweeps behind the hips.
      pivot(-16,-22,.2*sin(phase*.35)-pace*.15-.3*leap);
      p('M-13-24C-25-36-31-25-41-38L-39-28L-42-30Q-40-17-26-16L-29-14Q-19-14-13-20Z',g(-35,-16,snow,ice,'#4577ac','#253962'),dark,1.6);
      p('M-40-35Q-37-29-26-29L-32-26L-23-23Q-35-21-40-35Z',snow);
      p('M-42-36Q-38-30-32-30',null,ice,2);
      release();
      function hind(far){
        const a=phase+(far?PI:0);
        c.save();c.translate(far?5:0,far?-3:0);
        pivot(-15,-18,pace*.59*cos(a)-.42*leap);
        p('M-21-24Q-28-17-18-11L-22-6L-17-4L-9-13L-9-20Z',far?shade:g(-22,-7,'#cbecff',blue,shade),dark);
        pivot(-19,-6,pace*.84*max(0,sin(a)));
        p('M-22-8L-22-2Q-23 0-20 0H-12Q-10-3-15-4L-17-7Z',far?blue:g(-7,0,blue,snow),dark,1.3);
        p('M-15-2L-15 0M-18-2L-18 0',null,shade,.9);
        release();release();release();
      }
      function front(far){
        const a=phase+(far?0:PI);
        c.save();c.translate(far?6:0,far?-3:0);
        pivot(9,-22,pace*.61*cos(a)-leap*.6);
        p('M3-23L4-11L6-8L13-8L15-23Z',far?shade:g(-22,-9,'#cadaee',blue),dark);
        pivot(9,-10,pace*.95*max(0,sin(a)));
        p('M5-12L7-4L6-1Q7 1 17 0Q19-3 13-4L12-12Z',far?blue:g(-11,-3,blue,snow),dark);
        if(!far)p('M13-2V0M10-2V0',null,shade,.9);
        release();release();release();
      }
      hind(true);front(true);
      const reach=3.7*leap-2*draw;
      c.save();c.translate(0,bounce);
      p('M-24-18Q-25-29-13-29L0-30Q9-36 18-29Q25-23 18-16Q13-9 2-15L-9-16L-13-12L-14-17L-21-12Z',
        g(-30,-12,'#faffff','#a1d8f9','#5488b9','#284873'),dark,1.8);
      p('M-24-21Q-22-29-10-29L3-31L-2-26L1-25L-17-26Z',ice);
      p('M-22-19L-15-24L-3-24L-10-20L-7-20L-14-16L-14-19L-20-15Z','#b9e8fb');
      release();
      front(false);hind(false);
      c.save();c.translate(reach,bounce-leap*.6);
      p('M19-38Q13-42 2-34L-6-33L-1-30L-9-26L1-26L-4-21L4-22L0-15L7-18L8-12L12-16L16-10L18-14L22-14L21-18Q27-22 24-33Z',
        g(-37,-10,'#f2ffff','#bdefff','#619bd4','#284574'),dark,1.65);
      p('M19-38L4-33L9-32L0-28L8-29L3-24L13-28L10-22L18-26L14-19L21-24Z',snow);
      p('M-6-33L5-35L12-39',null,ice,1.5);
      p('M10-31Q11-23 22-21L21-17Q9-18 7-30Z',metal,dark,1.25);
      p('M17-24L21-20L18-15L13-19Z','#157fae','#ffe390',1.5);
      p('M17-22L19-20L17-18L15-20Z','#afffff');
      pivot(18,-31,breathe*.025+.14*draw);
      p('M24-39L31-47L31-35L27-32Z',shade,dark,1.5);
      pivot(25,-26,.45*leap);
      p('M24-29L37-26L36-22L28-21L23-24Z',snow,dark);
      p('M25-27L36-26L32-23L27-23Z','#602338');
      release();
      p('M14-31L12-34L16-34L11-48Q17-47 23-41Q30-41 33-34L34-30L40-28L38-25L28-25L23-28L23-23L19-26L18-23L10-26L15-29L10-29Z',
        g(-43,-26,'#f3fcff','#91d9f7','#f1ffff'),dark,1.6);
      p('M13-46L21-39L17-35Z',shade);
      p('M22-39L28-39L24-35L30-34L22-32L17-35L20-36L18-39Z','#6296ca');
      p('M23-34L31-32L30-29L26-29L20-32Z',dark);
      p('M25-32L30-31L28-30L26-30Z','#48ffff');
      p('M28-28L31-27L30-22Z M34-27L36-27L35-23Z',snow,dark,.75);
      p('M36-29L40-29L39-26L36-26Z',dark);
      p('M12-47L17-44M23-40L27-40',null,ice,1.8);
      release();release();
    }else{
      const wine='#5f2039',scarlet='#c44239',ember='#ff914c';
      const skin=g(-34,-14,'#ff8653','#b93934','#612039');
      const brow=g(-48,-25,'#ff955f','#d44431','#762038');
      const horn=g(-61,-40,'#ffe9a7','#c28e60','#663d42','#361f3b');
      const iron=g(-35,-16,'#a3a1a0','#514057','#2e2139');
      // Tapered thorn tail.
      pivot(-10,-17,.23*sin(t*4+seed));
      p('M-8-16Q-21-4-25-19L-28-17L-27-27L-19-20L-22-20Q-20-13-10-22Z',skin,dark,1.5);
      release();
      function leg(far){
        const a=phase+(far?PI:0);
        c.save(); c.translate(far?5:-8,far?-2:0);
        pivot(0,-16,pace*.65*cos(a)+(far?-.28:.19)*leap);
        p('M-5-16L-5-9L-7-4L1-3L6-11L5-17Z',far?wine:skin,dark,1.8);
        pivot(-3,-6,.58*max(0,sin(a))*pace);
        p('M-7-8L-8-2L-6 0L5 0L5-3L0-6L1-8Z',g(-8,0,'#866878','#463149','#261c32'),dark,1.5);
        p('M-2-3L-1 0M2-3L3 0',null,'#b38680',1);
        release();release();release();
      }
      leg(true); leg(false);
      c.save();c.translate(0,bounce);
      pivot(-2,-14,.12*leap-.13*draw+.03*breathe);
      // Far arm bends forward as the heavy hand swings.
      pivot(10,-25,-pace*.4*cos(phase)-.83*leap);
      p('M8-28Q20-34 20-19L25-17L26-12L21-7L20-12L16-9L15-14L12-12Z',skin,dark,1.9);
      p('M15-19L22-22L24-18L16-15Z',iron,dark);
      p('M22-13Q24-10 21-8L22-12 M17-13L16-9L15-12',horn);
      release();
      p('M-12-30L8-31Q18-25 12-15L10-9L3-12L1-9L-6-12L-13-10L-10-19Z',skin,dark,1.8);
      p('M-9-22L12-17L11-12L-8-15Z M-9-14L9-24L12-21L-5-10Z','#412037',dark,1.3);
      p('M2-20L7-17L4-13L-1-16Z','#ffb947',dark);
      p('M-13-30L-20-36L-19-25L-25-27L-20-19L-9-19Z',iron,dark,1.7);
      pivot(4,-30,.04*sin(t*2+seed)-.19*ache+.08*draw);
      // Forward-curving ridged horns and red ears.
      p('M11-44Q23-51 20-60Q31-50 20-37L14-34Z',horn,dark,1.9);
      p('M18-48L23-44M16-44L21-40',null,'#411f34',1.5);
      p('M14-37L26-42Q25-33 16-31Z',wine,dark);
      p('M-12-42Q-5-52 9-48L11-51L13-47Q20-44 20-35L17-30Q17-24 11-22L9-19L6-22Q-10-22-12-36Z',brow,dark,2);
      p('M-9-32L-22-40L-18-32L-12-29L-9-26Z',brow,dark,1.3);
      p('M-11-37Q-26-50-15-61Q-17-51-3-47L-2-40Z',horn,dark,2);
      p('M-15-50L-18-46M-10-48L-15-42M-6-46L-10-39',null,'#4e2434',1.5);
      p('M-14-55Q-13-50-5-48 M0-46Q6-49 11-45',null,'#ffac6d',1.4);
      p('M-3-42L8-37L6-40L10-39L14-43L11-37L7-34Z','#8c2631');
      p('M-6-39L7-35L5-30L-2-31Z M11-35L19-39L17-32L12-30Z',dark);
      p('M-4-37L6-34L4-32L0-32Z M12-34L18-37L16-33L13-32Z','#ff9b12');
      p('M-1-35L5-34L3-32L1-33Z M13-34L17-35L15-33L13-33Z','#fff596');
      p('M8-34L12-30L8-29L5-30Z','#792035');
      p('M-3-30Q7-25 17-30L13-24L5-24Z',dark);
      p('M0-30L4-28L2-25Z M12-28L16-30L14-25Z M6-25L8-28L10-25Z','#ffe4ae');
      release();
      // The near arm raises the jagged bone mace and strikes across the body.
      pivot(-11,-25,-.13+.26*pace*cos(phase)-.64*draw-1.05*leap);
      p('M-6-22Q-9-31-15-29Q-23-27-19-18L-13-10L-6-13Z',skin,dark,1.7);
      p('M-18-24Q-16-29-10-25L-16-22Z',ember);
      p('M-20-18L-8-21L-6-17L-17-13Z',iron,dark);
      p('M-18-17L-10-19',null,'#d9a35e',1.6);
      pivot(-10,-12,-.1*pace*sin(phase)-.52*draw+1.05*leap);
      p('M-19-11L9-9L8-5L-19-8Z','#a06537',dark,1.3);
      p('M3-12L7-12L7-3L2-5Z',iron,dark,1);
      p('M6-12L9-15L12-12L16-14L17-10L21-7L17-4L16-1L12-3L8-1L6-5Z',
        g(-14,-2,'#fff1c8','#d6ab7e','#865745'),dark,1.6);
      p('M10-12L12-9L17-10L13-7L9-7Z','#fff6cc');
      p('M-18-13L-15-16L-8-16L-4-12L-6-7L-11-5L-17-7Z',g(-16,-6,'#ff7d44','#a42b36','#63203c'),dark,1.5);
      p('M-15-12L-14-8M-11-13L-10-9',null,wine,1.2);
      release();release();
      release();release();
    }
    if(ache>.05){
      c.globalAlpha*=ache*.9;
      c.translate(2,wolf?-23:-29);
      c.rotate(ache);
      p('M0-23 3-4 13-9 7-2 24 0 6 2 11 9 3 5 0 19-2 5-14 8-6 2-21 0-6-3-10-11-2-5Z','#fff7cc','#ffae44',1);
    }
    release();c.restore();
  };
})();
