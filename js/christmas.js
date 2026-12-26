"use strict";

const $ = selector => document.querySelector(selector);
const fir=$('#tree img');
function fallbackTree(){
  fir.hidden=true;
  const c=document.createElement('canvas');
  c.width=720;
  c.height=800;
  c.setAttribute('aria-hidden','true');
  const ctx=c.getContext('2d');
  const random=randomSequence(400);
  ctx.translate(360,0);
  ctx.lineCap='round';
  for(let tier=12;tier>=0;tier--){
    const span=20+tier*23;
    const y=95+tier*45;
    for(let i=0;i<110;i++){
      const x=(random()*2-1)*span;
      const end=y+30+random()*36+20*(1-Math.abs(x)/span);
      ctx.strokeStyle=['#04212b','#093638','#0c4b43','#12614c'][Math.floor(i/28)];
      ctx.lineWidth=14-i/10;
      ctx.beginPath();
      ctx.moveTo(x*.69,y-10);
      ctx.quadraticCurveTo(x*.87,end-3,x,end);
      ctx.stroke();
    }
  }
  fir.before(c);
}
if(fir.complete && !fir.naturalWidth) fallbackTree();
else fir.addEventListener('error',fallbackTree,{once:true});
const lights = $('#lights').getContext('2d');
lights.scale(1.5,1.5);
const palette = ['ruby','gold','ice'];
// Coordinates share the tree illustration's 720 by 800 viewBox.
const ornaments = [
  [347,157,30,0],[397,199,31,1],[296,237,36,2],
  [362,270,42,0],[448,287,38,0],[248,323,42,1],
  [316,358,35,0],[401,357,45,2],[489,376,37,1],
  [210,413,39,0],[365,435,40,1],[461,451,44,0],
  [551,464,33,2],[263,479,42,2],[159,506,40,1],
  [322,534,47,0],[409,527,35,2],[515,545,49,1],
  [575,576,46,0],[213,570,47,0],[104,604,41,2],
  [279,626,46,1],[380,615,49,0],[466,608,41,2],
  [625,648,36,1],[162,642,46,0]
];
function place(button,x,y,size) {
  button.style.left=x/7.2+'%';
  button.style.top=y/8+'%';
  button.style.width=size/7.2+'%';
}
for (const [x,y,size,color] of ornaments) {
  const ball=document.createElement('button');
  ball.className='ball '+palette[color];
  ball.setAttribute('aria-label','装饰球');
  place(ball,x,y,size);
  $('#balls').append(ball);
}

const bulbs=[];
const rand=randomSequence(807);
function garland(x,y,end,dy,bend,count) {
  lights.beginPath();
  for(let i=0;i<=count;i++) {
    const t=i/count;
    const a=x+(end-x)*t, b=y+dy*t+bend*4*t*(1-t);
    lights.lineTo(a,b);
    bulbs.push([a,b,3+rand()*2.8]);
  }
  lights.strokeStyle='#f8bc59';
  lights.lineWidth=2;
  lights.stroke();
}
garland(312,187,415,-25,19,6);
garland(278,257,445,-41,30,10);
garland(240,307,477,14,26,14);
garland(212,395,507,-20,49,17);
garland(161,455,557,51,42,22);
garland(129,559,588,-32,68,26);
garland(84,604,631,22,70,30);
for(let i=0;i<112;i++){
  const y=102+rand()*558;
  bulbs.push([360+(rand()-.5)*(.94*y-44),y,1.6+rand()*2.8]);
}
for(const [x,y,r] of bulbs){
  glow(lights,x,y,r*5,'#ff94005c');
  glow(lights,x,y,r*2.3,'#ffc83cc7');
  dot(lights,x,y,r*.78,'#fff9c8');
}
for(let i=0;i<50;i++) {
  const y=141+rand()*532;
  const x=360+(rand()-.5)*(.94*y-21);
  sparkle(lights,x,y,rand()*8+3,'#ffda82');
}
for(const [x,y,size,name] of [[231,718,149,'red'],[476,720,160,'blue'],[348,734,136,'cream']]){
  const gift=document.createElement('button');
  gift.setAttribute('aria-label','拆开礼物');
  gift.className='gift '+name;
  gift.innerHTML='<i></i><b></b>';
  place(gift,x,y,size);
  $('#gifts').append(gift);
}

const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const main=$('main');
let ending, greeting;
function lightTree() {
  clearTimeout(ending);
  ending=setTimeout(()=>burst($('#star')),490);
  clearTimeout(greeting);
  main.classList.remove('lit');
  void main.offsetWidth; // Restart the reveal sequence on replay.
  main.classList.add('lit');
  play();
  $('#open').hidden=true;
  $('#hint').hidden=false;
  greeting=setTimeout(()=>{
    $('h1').textContent='Merry Christmas!';
    $('#message').textContent='愿你冬夜有暖意，岁岁有欢喜。';
  },reduced.matches?0:1050);
}
$('#open').onclick=lightTree;
$('#replay').onclick=lightTree;

// One animation loop for snow, light glints and sparks. Limit the backing store on mobile.
const effects=$('#effects');
const fx=effects.getContext('2d');
let w,h,treeRect,frameId=0,previous=0;
const particles=[];
const flakes=Array.from({length:125},()=>({
  x:rand(),y:rand(),size:.55+2.1*rand()**2,
  sway:rand()*16+5,velocity:16+rand()*35,alpha:.22+.68*rand()
}));
let snowing=!reduced.matches;
function updateSnow() {
  $('#snow').setAttribute('aria-pressed',String(snowing));
  play();
}
$('#snow').onclick=()=>{snowing=!snowing;updateSnow()};
updateSnow();
function measure() {
  w=effects.clientWidth;
  h=effects.clientHeight;
  treeRect=$('#tree').getBoundingClientRect();
  const scale=Math.min(devicePixelRatio,1.5,1600/Math.max(w,h));
  effects.width=w*scale;
  effects.height=h*scale;
  fx.scale(scale,scale);
}
function play() {
  const glints=main.classList.contains('lit') && !reduced.matches;
  if(!frameId && !document.hidden && (glints || snowing || particles.length))
    frameId=requestAnimationFrame(frame);
}
function burst(element) {
  if(reduced.matches) return;
  const rect=element.getBoundingClientRect();
  for(let i=0;i<22;i++){
    const a=rand()*2*Math.PI, speed=rand()*110+25;
    particles.push({x:rect.left+rect.width/2,y:rect.top+rect.height/2,
      dx:Math.cos(a)*speed,dy:Math.sin(a)*speed-48,r:rand()*6+2,life:1});
  }
  if(particles.length>120) particles.splice(0,particles.length-120);
  play();
}
function frame(time) {
  frameId=0;
  if(time-previous<30){play();return}
  const dt=Math.min(.05,(time-previous)/1000);
  previous=time;
  fx.clearRect(0,0,w,h);
  if(document.hidden) return;
  if(snowing){
    const count=Math.min(flakes.length,Math.round(w*h/7000)+28);
    for(let i=0;i<count;i++){
      const f=flakes[i];
      f.y+=f.velocity*dt/h;
      if(f.y>1.01){ f.y=-.01; f.x=rand() }
      fx.globalAlpha=f.alpha;
      const x=f.x*w+Math.sin(time*.00085+i)*f.sway;
      dot(fx,x,f.y*h,f.size,'#f9fcff');
    }
  }
  const scale=treeRect.width/720;
  const glints=main.classList.contains('lit') && !reduced.matches;
  for(let i=0;glints && i<bulbs.length;i+=5){
    const [x,y,r]=bulbs[i];
    const strength=Math.max(0,Math.sin(time*.003+i*1.23))**8;
    if(strength<.1) continue;
    fx.globalAlpha=strength;
    sparkle(fx,treeRect.left+x*scale,treeRect.top+y*scale,scale*r*3.1,'#fffed5');
  }
  for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];
    p.life-=dt*1.2;
    if(p.life<=0){particles.splice(i,1);continue}
    p.x+=p.dx*dt;
    p.y+=p.dy*dt;
    p.dy+=125*dt;
    fx.globalAlpha=p.life;
    sparkle(fx,p.x,p.y,p.r,'#ffea92');
  }
  fx.globalAlpha=1;
  play();
}
window.addEventListener('resize',measure);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    cancelAnimationFrame(frameId);
    frameId=0;
  } else play();
});
function motionChanged(){
  particles.length=0;
  snowing=!reduced.matches;
  fx.clearRect(0,0,w,h);
  updateSnow();
}
if(reduced.addEventListener) reduced.addEventListener('change',motionChanged);
else reduced.addListener(motionChanged);
measure();
play();
for(const [index,ball] of document.querySelectorAll('.ball').entries()){
  let color=ornaments[index][3];
  ball.setAttribute('aria-label','彩球 '+(index+1)+'，轻触换色');
  ball.onclick=()=>{
    color=(color+1)%palette.length;
    ball.className='ball '+palette[color];
    void ball.offsetWidth;
    ball.classList.add('glowing');
    burst(ball);
  };
}

const wishes=[
  '愿你推开家门时，\n总有一盏灯为你亮着，\n也有人等你一起吃晚饭。',
  '把今晚最亮的星星送给你。\n愿你悄悄许下的那个心愿，\n在新的一年里慢慢成真。',
  '愿你有看雪的闲暇，\n有说走就走的勇气，\n还有一个随时能分享快乐的人。'
];
const envelope=$('#envelope');
let unwrapped;
for(const [index,gift] of document.querySelectorAll('.gift').entries()){
  gift.setAttribute('aria-label','拆开第'+(index+1)+'份礼物');
  gift.onclick=()=>{
    if(unwrapped) return;
    unwrapped=gift;
    gift.classList.add('unwrap');
    burst(gift);
    setTimeout(()=>{
      $('#wish').textContent=wishes[index];
      envelope.hidden=false;
      main.inert=true;
      $('#close').focus({preventScroll:true});
    },reduced.matches?0:570);
  };
}
function closeGift(){
  if(envelope.hidden) return;
  envelope.hidden=true;
  main.inert=false;
  unwrapped.classList.remove('unwrap');
  unwrapped.focus({preventScroll:true});
  unwrapped=null;
}
$('#close').onclick=closeGift;
envelope.onclick=e=>{if(e.target===envelope) closeGift()};
document.addEventListener('keydown',e=>{if(e.key==='Escape') closeGift()});

const soundtrack=$('#soundtrack');
const music=$('#music');
let noticeTimer;
function audioState() {
  music.setAttribute('aria-pressed',String(!soundtrack.paused && !soundtrack.error));
}
function musicUnavailable() {
  audioState();
  $('#notice').hidden=false;
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>{$('#notice').hidden=true},2600);
}
soundtrack.addEventListener('playing',audioState);
soundtrack.addEventListener('pause',audioState);
soundtrack.addEventListener('error',musicUnavailable);
music.onclick=()=>{
  if(!soundtrack.paused && !soundtrack.error){
    soundtrack.pause();
    return;
  }
  $('#notice').hidden=true;
  if(!soundtrack.src || soundtrack.error) soundtrack.src=soundtrack.dataset.src;
  const pending=soundtrack.play();
  if(pending) pending.catch(e=>{if(e.name!=='AbortError') musicUnavailable()});
};
