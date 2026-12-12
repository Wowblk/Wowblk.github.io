'use strict';
const $=q=>document.querySelector(q), all=q=>Array.from(document.querySelectorAll(q));
const body=document.body, channels=['about','research','notes','contact','demo','whisper','interests'].map(id=>$('#'+id)), phone=matchMedia('(max-aspect-ratio:13/10),(max-width:850px),(max-height:550px)');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let reader=false, cn=false, paused=reduced.matches, orange=true, sound=false, audio, source, elapsed=0;
const text=(en,zh)=>cn?zh:en;
const phrase=(sel,en,zh)=>$(sel).textContent=text(en,zh);
const on=(el,state)=>el.setAttribute('aria-pressed',String(state));
const current=()=>Math.max(0,channels.findIndex(s=>'#'+s.id===location.hash));
const go=i=>{location.hash=channels[i].id};
const covers=all('.shelf a');
let chosen=0,bootTimer,world;
const activeNav=()=>current()>3?1:current();
function select(i,focus=false){
  chosen=(i+covers.length)%covers.length;
  covers.forEach((a,n)=>a.classList.toggle('selected',chosen===n));
  $('#position').textContent='0'+(chosen+1)+' / 03';
  $('#open').href=covers[chosen].href;
  $('#open').textContent=text(['Explore project →','Research interests →','Read notes →'][chosen],['查看项目 →','研究方向 →','阅读笔记 →'][chosen]);
  if(focus)covers[chosen].focus({preventScroll:true});
}
covers.forEach((a,i)=>{
  a.addEventListener('pointermove',e=>{if(i!==chosen&&e.pointerType==='mouse')select(i)});
  a.addEventListener('focus',()=>select(i));
});
function boot(){
  if(!$('.boot').hidden)return;
  select(0);
  if(reader||reduced.matches){go(1);return}
  if(sound) {
    const tone=audio.createOscillator(),volume=audio.createGain();
    tone.frequency.value=880;volume.gain.value=.03;
    volume.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.28);
    tone.connect(volume).connect(audio.destination);tone.start();tone.stop(audio.currentTime+.3);
  }
  if(phone.matches)$('.mini').append($('.boot'));
  else $('.glass').append($('.boot'));
  $('.boot').hidden=false;
  bootTimer=setTimeout(()=>{stopBoot();go(1)},1100);
}
function stopBoot(){clearTimeout(bootTimer);$('.boot').hidden=true}
function step(d){
  if(current()===1) select(chosen+d,true);
  else go((activeNav()+d+4)%4);
}
function back(){
  if(!$('.boot').hidden)stopBoot();
  else if(reader)view();
  else if(current()>=4||current()===2)go(1);
  else if(body.classList.contains('zoomed'))zoom();
  else go(0);
}
const names=['About','Research','Notes','Contact'];
const labels=['简介','研究','笔记','联系'];
names.forEach((n,i)=>{
  const b=document.createElement('button');
  b.tabIndex=-1;
  b.onclick=()=>go(i);
  $('.deck').append(b);
});
all('[data-cn]').forEach(el=>el.dataset.en=el.textContent);
function controls(){
  phrase('#lang','中文','EN');
  $('.academic').href='academic.html'+(cn?'?lang=zh':'')+(current()===0?'':location.hash);
  phrase('#view span',reader?'Desk view':'Reading view',reader?'桌面模式':'阅读模式');
  const zoomed=body.classList.contains('zoomed');
  on($('#zoom'),zoomed);phrase('#zoom span',zoomed?'Zoom out':'Zoom',zoomed?'缩小':'放大');
  phrase('#yield',orange?'Orange first ⇄':'Blue first ⇄',orange?'橙色先行 ⇄':'蓝色先行 ⇄');
  phrase('#pause',paused?'Play':'Pause',paused?'播放':'暂停');
  phrase('#audio span',sound?'Sound on':'Sound off',sound?'声音开':'声音关');
  on($('#audio'),sound);
  $('#audioIcon').setAttribute('d',sound?'M14 7q3 3 0 6m2-9q6 6 0 12':'m14 8 5 5m0-5-5 5');
  all('.deck button').forEach((b,i)=>{b.dataset.tip=text(names[i],labels[i]);b.classList.toggle('on',i===activeNav())});
  select(chosen);
  $('.console').dataset.tip=text('Research library','研究库');
  all('.rover,.touchpad').forEach(b=>b.dataset.tip=text('Motion demo','路径演示'));
  $('.lamp').dataset.tip=text('Desk lamp','台灯');$('.power').dataset.tip=text('Reading view','阅读模式');
}
function show(jump=true){
  if(body.classList.contains('touring'))$('#endTour').click();
  const n=current();
  stopBoot();
  if([5,6,2].includes(n))chosen=[5,6,2].indexOf(n);
  channels.forEach((s,i)=>s.hidden=!reader&&i!==n);
  all('nav a').forEach((a,i)=>{if(i===activeNav())a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  $('.glass').classList.toggle('home',n===0);
  if(reader){
    if(jump&&location.hash) channels[n].scrollIntoView();
  }else{
    $('#pages').scrollTop=0;
    $('.room').scrollTop=0;
    if(jump) window.scrollTo(0,0);
    const screen=$('.display');screen.classList.remove('tune');void screen.offsetWidth;screen.classList.add('tune');
  }
  controls();
}
function language(){
  cn=!cn;
  const link=new URL(location.href);
  if(cn)link.searchParams.set('lang','zh');else link.searchParams.delete('lang');
  history.replaceState(null,'',link);
  document.documentElement.lang=cn?'zh-CN':'en';
  all('[data-cn]').forEach(el=>el.textContent=cn?el.dataset.cn:el.dataset.en);
  $('#lang').lang=cn?'en':'zh';
  show(false);
}
function view(){
  reader=!reader;body.classList.toggle('reader',reader);
  body.classList.remove('zoomed');
  if(reader&&sound)toggleSound();
  window.scrollTo(0,0);show(current()!==0);
}
function zoom(){if(!reader&&!phone.matches){body.classList.toggle('zoomed');controls()}}
$('.console').onclick=e=>{e.preventDefault();boot()};
$('.glass').addEventListener('click',e=>{
  if(!e.target.closest('a,button,svg.map')&&!window.getSelection()?.toString())zoom();
});
$('.touchpad').onclick=()=>go(4);
const svgNS='http://www.w3.org/2000/svg';
for(let k=0;k<46;k++){
  const p=document.createElementNS(svgNS,'path');
  p.setAttribute('d',`M-5 ${340+k*2} C 210 ${530-k*2}, 505 ${500+k*2}, 854 ${110+k*3.4}`);
  p.setAttribute('opacity',.17+.26*Math.cos(k/10)**2);
  p.setAttribute('stroke-width',k%12===0?1.45:.55);
  $('#ribbon').append(p);
}
$('#lang').onclick=language;
$('#view').onclick=$('.power').onclick=view;
$('#zoom').onclick=zoom;
$('.lamp').onclick=()=>on($('.lamp'),!body.classList.toggle('dim'));
$('#yield').onclick=()=>{orange=!orange;elapsed=0;paused=false;controls()};
$('#pause').onclick=()=>{paused=!paused;controls()};
window.addEventListener('hashchange',()=>show());
phone.addEventListener('change',()=>{stopBoot();body.classList.remove('zoomed');if(sound&&phone.matches)toggleSound();controls()});
window.addEventListener('keydown',e=>{
  if(body.classList.contains('touring'))return;
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.target.isContentEditable)return;
  const k=e.key.toLowerCase();
  if(k>='1'&&k<='4'&&k.length===1) go(+k-1);
  if(k==='d')go(4);
  if(!reader && (k==='arrowleft'||k==='arrowright')){e.preventDefault();step(k==='arrowleft'?-1:1)}
  if(k==='z')zoom();
  if(k==='m'&&!reader&&!phone.matches)toggleSound();
  if(k==='enter'&&!reader&&current()===1&&!e.target.closest('button,a'))covers[chosen].click();
  if(k==='escape')back();
});
// Only synthesize the quiet rain track after an explicit user action.
function toggleSound(){
  if(sound){source.stop();audio.suspend();sound=false}
  else{
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    audio??=new AC();audio.resume();
    const buf=audio.createBuffer(1,audio.sampleRate*5,audio.sampleRate),samples=buf.getChannelData(0);
    let low=0;
    for(let i=0;i<samples.length;i++){
      const n=Math.random()*2-1;low=.965*low+.035*n;samples[i]=low*.27+n*.018;
    }
    source=audio.createBufferSource();source.buffer=buf;source.loop=true;
    const filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=4100;
    source.connect(filter);filter.connect(audio.destination);source.start();sound=true;
  }
  controls();
}
$('#audio').onclick=toggleSound;
document.addEventListener('visibilitychange',()=>{if(sound)document.hidden?audio.suspend():audio.resume()});
// Pixel art: two different robots exchanging a packet.
function draw(canvas,t){
  const c=canvas.getContext('2d');c.clearRect(0,0,172,48);
  const ice='#b2f4ff',blue='#548aca',amber='#ffb35e',dark='#0f193c',ivory='#fff0cf';
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const line=(x,y,X,Y,size,col)=>{
    let steps=Math.max(Math.abs(X-x),Math.abs(Y-y));
    for(let i=0;i<=steps;i++)rect(Math.round(x+(X-x)*i/steps),Math.round(y+(Y-y)*i/steps),size,size,col)
  };
  for(let x=2;x<170;x+=6)rect(x,45,4,1,blue);
  // Camera rover
  rect(13,40,42,3,blue);rect(31,18,6,11,blue);
  rect(14,26,40,11,ice);rect(10,30,48,7,blue);rect(12,30,44,4,ice);
  rect(16,24,9,3,amber);rect(44,27,5,2,blue);
  for(let x of [14,30,46]){
    rect(x,35,10,10,dark);rect(x+2,35,6,10,blue);rect(x,37,10,6,blue);rect(x+3,38,4,4,ice);
  }
  rect(22,2,2,11,ice);rect(21,0,4,4,amber);
  rect(19,10,31,10,ice);rect(21,8,27,14,ice);rect(23,10,24,10,dark);
  const blink=t%4300>4140;
  for(let x of [28,40])rect(x,13,3,blink?1:5,ice);
  // Articulated arm
  rect(122,41,37,4,amber);rect(126,36,29,5,ivory);rect(131,33,18,3,blue);
  line(136,31,143,11,8,amber);line(137,30,144,11,4,ivory);
  line(144,10,123,4,7,ivory);line(144,14,122,8,3,amber);
  line(122,6,111,17,5,ivory);
  for(const [x,y] of [[136,30],[144,9],[121,4]]){
    rect(x-2,y,12,8,amber);rect(x,y-2,8,12,amber);rect(x+1,y+1,6,6,dark);rect(x+3,y+3,2,2,ivory);
  }
  rect(109,17,7,7,amber);rect(102,16,10,2,ivory);rect(102,24,10,2,ivory);
  for(let i=60;i<99;i+=7)rect(i,20,3,1,ice);
  const x=Math.round(74-18*Math.cos(t/650));
  rect(x,17,8,7,dark);rect(x,17,8,2,amber);rect(x,22,8,2,amber);rect(x,19,2,3,amber);rect(x+6,19,2,3,amber);
}
const ctx=$('#rain').getContext('2d');
const drops=Array.from({length:98},()=>({x:Math.random()*1672,y:Math.random()*530,v:.012+Math.random()*.081}));
function rain(t){
  ctx.clearRect(0,0,1672,941);
  ctx.strokeStyle='rgba(177,222,255,.29)';
  for(const {x,y,v} of drops){
    let h=110+(y+v*t)%430;
    if((x>402&&x<1268)||(x>1350&&h<235)||(x>1300&&h>225)||(x<355&&h>380))continue;
    ctx.beginPath();ctx.moveTo(x,h);ctx.lineTo(x+1,h-v*160);ctx.stroke();
  }
}
function move(){
  const t=(elapsed%6400)/6400;
  const progress=(first)=> Math.min(1,Math.max(0,(t-(first?0:.36))/.64));
  $('#botA').setAttribute('transform','translate('+(13+294*progress(orange))+' 46)');
  $('#botB').setAttribute('transform','translate(160 '+(10+72*progress(!orange))+')');
}
// Standard Gamepad mapping, polled only after a controller connects.
let pad=null, held=[];
window.addEventListener('gamepadconnected',e=>{if(e.gamepad.mapping==='standard'){pad=e.gamepad.index;held=e.gamepad.buttons.map(b=>b.pressed)}});
window.addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index===pad)pad=null});
function input(){
  if(pad===null||!document.hasFocus())return;
  const gp=navigator.getGamepads?.()[pad];
  if(!gp)return;
  const down=i=>gp.buttons[i]?.pressed&&!held[i];
  if(body.classList.contains('touring')){
    if(down(14))$('#previous').click();if(down(15))$('#next').click();if(down(1))$('#endTour').click();
    held=gp.buttons.map(b=>b.pressed);return;
  }
  if(!reader){
    if(current()===1&&down(0))covers[chosen].click();
    else if((current()>=4||current()===1||current()===2)&&down(1))back();
    else for(const [i,n] of [0,3,2,1].entries())if(down(i))go(n);
    if(down(14)||down(4))step(-1);
    if(down(15)||down(5))step(1);
    if(down(17)||down(9))go(4);
  }
  if(down(12)||down(13))(reader?window:$('#pages')).scrollBy(0,down(12)?-140:140);
  held=gp.buttons.map(b=>b.pressed);
}
let last=0;
function frame(now){
  requestAnimationFrame(frame);
  if(now-last<40)return;
  const delta=Math.min(90,now-last);last=now;
  input();
  if(!reader){
    if(!reduced.matches){
      if(!phone.matches&&!body.classList.contains('webgl'))rain(now);
      if(phone.matches)draw($('.mini .art'),now);
    }

  }
  if(!paused&&(reader||current()===4)){elapsed+=delta;move()}
}
all('canvas.art').forEach(a=>draw(a,0));move();
body.classList.add('ready');body.classList.remove('reader');
if(new URL(location.href).searchParams.get('lang')==='zh')language();
show();requestAnimationFrame(frame);


async function initRoom(){
  if(navigator.connection?.saveData||world||reader||location.protocol==='file:')return;
  world=true;
  try{
    const {start}=await import('./world.min.js?v=study1');
    world=await start({$,body,phone,reduced,go,boot,zoom,view,text,activeNav});
  }catch(error){console.warn('Using the illustrated desk.',error)}
}
phone.addEventListener('change',initRoom);
$('#view').addEventListener('click',initRoom);
initRoom();
