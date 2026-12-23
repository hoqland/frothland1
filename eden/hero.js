(()=>{
const paths=new Map();
window.drawWitness=function(c,t,walk,s,hit){
 const sin=Math.sin, a=t*12,step=walk?sin(a):0,bob=walk?-Math.abs(step)*3:sin(t*3)*1.1;
 const swing=Math.sin(Math.PI*s),lean=Math.sin(Math.PI*s)**3;
 function p(d,f,b='#1a1d2d',w=1.55){let x=paths.get(d);if(!x){x=new Path2D(d);paths.set(d,x)}if(f){c.fillStyle=f;c.fill(x)}if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(x)}}
 const g=(y,h,...colors)=>{let G=c.createLinearGradient(-5,y,3,h);colors.forEach((col,i)=>G.addColorStop(i/(colors.length-1),col));return G};
 c.save();c.lineJoin='round';c.lineCap='round';
 const gold=g(-60,-41,'#fff9bd','#ffc546','#91521d','#ffe283','#764021');
 const blue=g(-73,-41,'#5c9afa','#224cd0','#142066','#040f34');
 const mail=g(-48,-15,'#c9f1ff','#405682','#142239','#52688b');
 const trim='#ffd677',ink='#1c1730';
 function leg(k){
  c.save();c.translate(k*9,-24);c.rotate(k*step*.61+k*.12);
  p('M-6 -4H5L7 18L13 20L14 24L-7 24L-8 11Z',g(0,25,'#304477','#0d182e','#51301f','#140f19'));
  p('M-7 5L2 2L8 4L6 16L1 19L-6 16Z',g(3,20,'#d5e7fe','#536789','#233456'),'#422a19');
  p('M-7 5L2 2L8 4L7 8L1 7L-7 9Z','#eaba52','#603b24',1);
  p('M-5 21L5 21L9 19',null,'#d89539',1.7);
  c.restore();
 }
 c.rotate(lean*.21-hit*.15);
 c.save();c.translate(-5,-51);c.rotate(-.13-.075*sin(t*3.5)-(walk?.26:0)-lean*.23);
 p('M11 0C-14 -11 -20 36 -38 42Q-13 50 7 40L18 4Z',g(0,46,'#1938a3','#285bda','#061c66'),'#162247',2);
 p('M-37 41Q-18 47 7 38M-31 38Q-20 30 -12 7',null,'#efbd57',2.3);
 p('M-11 12L-26 40L-13 33L-5 36L1 9','#101c5c',null);c.restore();
 leg(1);leg(-1);
 c.translate(0,bob);
 p('M-14 -52L10 -55L19 -43L15 -30L20 -17L9 -15L2 -22L-5 -15L-21 -18L-13 -37Z',mail);
 p('M-15 -33L17 -33L19 -27L4 -25L-16 -28Z','#7e4121');
 p('M-6 -29L9 -30L9 -16L3 -10L-6 -15Z','#244aba',trim,1.7);
 p('M-4 -30L3 -35L10 -30L4 -25Z','#ffd974');
 p('M-14 -48L15 -51L9 -38L0 -32L-12 -38Z',gold);
 p('M-10 -45L13 -47L7 -40L1 -36Z','#30385e',null);
 p('M6 -54Q26 -67 29 -44L16 -39L11 -44Z',gold);
 p('M19 -43L30 -45L31 -32L20 -31Z',mail);
 // Sword arm and burnished blade
 c.save();c.translate(24,-34);c.rotate(.45+.052*sin(t*3)-swing*.25+lean*1.6-(s>0?.5*sin(2*Math.PI*s):0)+step*.12);
 p('M-3 10H3V-11H-3Z','#523019');
 p('M0 -61L7 -49L6 -12L0 -6L-6 -12L-6 -49Z',g(-60,-12,'#fffce0','#d6effe','#6991aa','#f0fffc'));
 p('M0 -58L4 -48L4 -16L0 -10Z','#5982b4',null);
 p('M-4 -46L0 -55V-16L-4 -21Z','#f4ffff',null);
 p('M-13 -16L-3 -14L0 -20L4 -14L14 -16L10 -10L2 -8H-4L-10 -10Z',g(-17,-7,'#fff9bf','#dd9826','#945528'));
 p('M-4 -12L0 -17L4 -12L0 -7Z','#30c1ef','#473659',1);
 p('M-6 5L-8 -3L-3 -7L6 -6L7 2L3 6Z',g(-7,4,'#ffc964','#854721','#53311e'));
 c.restore();
 p('M-12 -45L17 -50L19 -54L2 -62L-16 -59Z',blue);
 // Broad left pauldron and armored glove
 c.save();c.translate(-14,-48);c.rotate(step*.22-.12*lean);c.translate(14,48);
 p('M-25 -44L-14 -42L-10 -23L-21 -20L-26 -30Z',mail);
 p('M-25 -37L-15 -38L-12 -29L-23 -25Z',gold);
 p('M-23 -23L-24 -28L-18 -32L-12 -30L-10 -23L-17 -19Z','#693921');
 p('M-32 -43L-27 -55Q-14 -68 -4 -53L-3 -44L-17 -38Z',gold);
 p('M-28 -47Q-23 -58 -15 -57L-8 -52L-8 -48L-18 -43Z','#996430','#ffe49b');
 p('M-22 -48L-16 -54L-12 -49L-17 -44Z','#69dbff','#442411',1.1);c.restore();
 // Blue hood, shadowed face, golden piping
 p('M-19 -61Q-14 -86 5 -82Q20 -80 22 -62L15 -51L3 -47L-16 -52L-23 -54Z',blue);
 p('M-15 -61Q-7 -78 4 -79L-3 -73L-11 -60L-15 -56Z','#557fef',null);
 p('M-6 -61L-1 -70L8 -76L18 -70L21 -61L15 -51L5 -51Z','#211b26','#ffce68',2.4);
 p('M-2 -63L7 -68L17 -67L18 -59L13 -54L5 -56L1 -59Z',g(-68,-54,'#8a4423','#ffc481','#b46739'),null);
 p('M0 -63L6 -60L12 -59L17 -61L15 -53L10 -49L3 -52Z','#2e1920',null);
 p('M4 -64L8 -63M14 -64L17 -65',null,'#ffefb3',1.65);
 p('M11 -63L13 -60L10 -60','#efa76b',null);
 p('M-11 -56L3 -49L18 -51L14 -46L2 -43Z','#1940b1','#172249',1.1);
 p('M-3 -47L2 -52L7 -47L2 -42Z','#41d7ff',trim,1.6);
 c.restore();
};
})();
