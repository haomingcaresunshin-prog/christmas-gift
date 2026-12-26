"use strict";

function randomSequence(seed) {
  return () => (seed = seed * 16807 % 2147483647) / 2147483647;
}

function glow(ctx, x, y, radius, color) {
  const g = ctx.createRadialGradient(x,y,0,x,y,radius);
  g.addColorStop(0,color);
  g.addColorStop(1,color.slice(0,7)+'00');
  ctx.fillStyle=g;
  ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
}

function dot(ctx, x, y, radius, color) {
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.arc(x,y,radius,0,Math.PI*2);
  ctx.fill();
}

function sparkle(ctx,x,y,r,color) {
  ctx.save();
  ctx.translate(x,y);
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.moveTo(0,-r);
  for(let i=0;i<4;i++) {
    ctx.quadraticCurveTo(.09*r,-.09*r,r,0);
    ctx.rotate(Math.PI/2);
  }
  ctx.fill();
  ctx.restore();
}

function landscape() {
  const land = document.querySelector('#land');
  const w=land.clientWidth, h=land.clientHeight;
  const ratio=Math.min(window.devicePixelRatio,2,2400/Math.max(w,h));
  land.width=w*ratio;
  land.height=h*ratio;
  const c=land.getContext('2d');
  c.scale(ratio,ratio);
  const rand=randomSequence(378);
  const narrow=w<h*.75;
  function shape(points,color) {
    c.fillStyle=color;
    c.beginPath();
    for(let i=0;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
    c.fill();
  }
  glow(c,w*.5,h*.58,h*.66,'#5288ca61');
  // A cold haze behind the treetops, with warmer reflected light in the centre.
  glow(c,w*.26,h*.65,h*.43,'#64a5dc40');
  glow(c,w*.81,h*.65,h*.37,'#887bc03c');
  glow(c,w*.5,h*.72,h*.4,'#ffb68c44');
  for(let i=0;i<Math.min(1250,w*h/1750);i++){
    const x=w*rand(),y=h*.8*rand(),r=rand()**3;
    c.globalAlpha=rand()*.8+.2;
    if(r>.9) {
      glow(c,x,y,11,'#ffd78655');
      sparkle(c,x,y,2+rand()*4,'#ffeca9');
    } else dot(c,x,y,.45+r,'#e3f2ff');
  }
  c.globalAlpha=1;
  // Two fine trails of shooting stars.
  for(const [x,y] of [[w*.24,h*.35],[w*.79,h*.294]]){
    const l=Math.min(w*.16,155);
    const trail=c.createLinearGradient(x,y,x+l,y-l*.45);
    trail.addColorStop(0,'#fff3ce');
    trail.addColorStop(1,'#b7dfff00');
    shape([x,y,x+l,y-l*.45,x,y+1.3],trail);
    sparkle(c,x,y,5,'#fff2c8');
  }
  // Crescent cut out with intersecting arcs.
  const mx=w*(narrow?.114:.143),my=h*(narrow?.286:.171),r=Math.min(w*.043,h*.039);
  glow(c,mx,my,4.5*r,'#ffdd994a');
  c.save();
  c.translate(mx,my);
  c.rotate(-.44);
  c.beginPath();
  const a=Math.acos(.27);
  c.arc(0,0,r,a,-a);
  c.arc(r*.54,0,r,Math.PI+a,Math.PI-a,true);
  c.fillStyle='#fff2c6';
  c.shadowBlur=14;
  c.shadowColor='#ffdb84';
  c.fill();
  c.restore();

  function pine(x,y,s,color,cap) {
    c.save();
    c.translate(x,y);
    c.scale(s/100,s/100);
    c.fillStyle=color;
    c.fillRect(-2,-50,4,50);
    for(let k=1;k<=9;k++){
      const top=-109+9*k;
      const b=k*2.3+3, base=top+20;
      for(const sign of [-1,1]){
        c.scale(sign,1);
        const tip=b*(.88+.21*rand());
        shape([-1,top,tip*.47,top+11,tip,base,tip*.75,base-1,tip*.84,base+2,tip*.36,base,-1,base+2],color);
        if(cap) {
          const t=tip;
          shape([-1,top,t*.45,top+10,t*.4,top+8,t*.78,base-4,t,base-1,
            t*.86,base-1,t*.72,base-2,t*.68,base-1,t*.42,base-5,
            t*.28,base-5,t*.19,base-8,-1,base-6],cap);
          shape([-1,top,t*.32,top+7,t*.63,base-8,t*.88,base-3,
            t*.54,base-6,t*.34,base-9,t*.22,base-9,-1,base-12],'#a8c6e445');
        }
        c.scale(sign,1);
      }
    }
    c.restore();
  }
  const hill=(x,layer)=> h*(.67+layer*.047+.038*Math.sin(x/w*5-layer*.62)-.045*Math.cos(x/w*6.28));
  for(let k=0;k<4;k++){
    const color=['#354e80','#263f71','#192f58','#102347'][k];
    const path=[0,h];
    for(let x=0;x<=w+5;x+=5) {
      const y=hill(x,k);
      path.push(x,y);
      pine(x,y+3,h*(.02+rand()*.058)*(1+k*.22),color);
    }
    shape([...path,w,h],color);
  }
  function hut(x,y,s){
    c.save();
    c.translate(x,y);
    c.scale(s,s);
    c.fillStyle='#251e35';
    c.fillRect(-43,-30,90,32);
    c.fillRect(21,-56,9,22);
    c.fillStyle='#bacbec';
    c.fillRect(19,-58,13,5);
    shape([-43,0,-43,-32,-15,-57,11,-31,11,0],'#4a3040');
    shape([-54,-25,-16,-65,26,-25,12,-25,-15,-50,-39,-25],'#101c39');
    shape([-16,-65,26,-25,56,-25,33,-65],'#7595c9');
    shape([-56,-30,-17,-68,34,-68,42,-57,-14,-60,-44,-29],'#e2e7ff');
    shape([-17,-68,24,-30,57,-30,55,-24,20,-24,-17,-57],'#cdddfc');
    for(const [a,b] of [[-30,-14],[-3,-14],[25,-13],[39,-13],[-16,-36]]){
      glow(c,a,b,19,'#ff841fad');
      c.fillStyle='#ffda85';
      c.fillRect(a-4,b-6,8,12);
      c.fillStyle='#ad5727';
      c.fillRect(a-.6,b-6,1.2,12);
      c.fillRect(a-4,b-1,8,1);
    }
    c.restore();
  }
  for(const [pos,alt,size] of [[.09,.76,.62],[.21,.791,1],[.75,.746,.65],[.84,.753,.76],[.94,.73,1]]){
    hut(w*pos,h*alt,Math.min(h/880,w/900)*size);
  }
  function bank(base,slope,top,bottom) {
    const g=c.createLinearGradient(0,h*(base-.03),0,h);
    g.addColorStop(0,top);
    g.addColorStop(1,bottom);
    c.beginPath();
    c.moveTo(0,h);
    c.lineTo(0,h*(base-slope));
    c.quadraticCurveTo(w*.47,h*(base+.04),w,h*(base+slope));
    c.lineTo(w,h);
    c.fillStyle=g;
    c.fill();
  }
  bank(.748,-.04,'#9fb5e2','#344979');
  bank(.815,.067,'#7e97c8','#273d69');
  for(let side=0;side<2;side++){
    c.save();
    if(side){c.translate(w,0);c.scale(-1,1)}
    for(let i=0;i<13;i++) {
      const x=rand()**2*.19;
      pine(w*x,h*(.839+.026*rand()),h*(.29-x)*(.25+rand()*.7),'#0f2545','#4e6891');
    }
    for(const [x,s] of [[.112,.245],[.061,.34],[.005,.48]]){
      pine(w*x,h*(.9-x*.33),h*s*(narrow?.55:1)*(side?.91:1),'#081936','#29436d');
    }
    c.restore();
  }
  bank(.858,-.025,'#8ba5d7','#263963');
  bank(.91,.042,'#546fa2','#071737');
  for(let i=0;i<w*.65;i++){
    dot(c,rand()*w,h*(.865+.135*rand()),.2+rand()*1.2,'#dae8ff69');
  }
  glow(c,w/2,h*.81,h*.22,'#ffe3a45c');
}
landscape();
window.addEventListener('resize',landscape);
