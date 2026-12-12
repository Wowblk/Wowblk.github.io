'use strict';
const $=s=>document.querySelector(s);
const url=new URL(location.href), lang=$('#lang'),demo=$('#demo'),time=$('#timing');
let cn=url.searchParams.get('lang')==='zh',orange=true,playing=false,last=0;
const strings=[...document.querySelectorAll('[data-cn]')];
for(const node of strings)node.dataset.en=node.textContent;
function labels(){
  $('#order').textContent=cn?(orange?'橙色先行 ⇄':'蓝色先行 ⇄'):(orange?'Orange first ⇄':'Blue first ⇄');
  $('#play').textContent=cn?(playing?'暂停':'播放'):(playing?'Pause':'Play');
}
function translate(){
  document.documentElement.lang=cn?'zh-CN':'en';
  for(const node of strings)node.textContent=cn?node.dataset.cn:node.dataset.en;
  $('.signature span').textContent=cn?'Zhensheng Xian':'冼震声';
  $('.signature span').lang=cn?'en':'zh';
  lang.textContent=cn?'EN':'中文';
  lang.lang=cn?'en':'zh';
  $('.portrait').alt=cn?'冼震声':'Zhensheng Xian';
  $('.robots').alt=cn?'轮式机器人与四足机器人沿着不同路径接近交汇点。':'A rover and a quadruped approaching the intersection of two paths.';
  $('nav').setAttribute('aria-label',cn?'导航':'Navigation');
  $('#demo svg').setAttribute('aria-label',cn?'两台机器人先后通过同一个路口。':'Two robots take turns crossing an intersection.');
  time.setAttribute('aria-label',cn?'时间':'Time');
  $('.desk').href=cn?'./?lang=zh':'./';
  labels();
}
lang.hidden=false;
lang.onclick=()=>{
  cn=!cn;
  const next=new URL(location.href);
  if(cn)next.searchParams.set('lang','zh');else next.searchParams.delete('lang');
  history.replaceState(null,'',next);
  translate();
};
translate();

// The paths are a schematic. The slider controls a six-second time interval.
function draw(){
  const position=first=>Math.min(1,Math.max(0,(Number(time.value)-(first?0:368))/632));
  $('#orange').setAttribute('transform','translate('+(25+450*position(orange))+' 76)');
  $('#blue').setAttribute('transform','translate(250 '+(17+119*position(!orange))+')');
}
let frame;
function tick(now){
  if(!playing)return;
  if(last)time.value=Number(time.value)+Math.min(now-last,100)/6;
  last=now;
  draw();
  if(Number(time.value)>=1000)play(false);
  else frame=requestAnimationFrame(tick);
}
function play(on){
  cancelAnimationFrame(frame);
  playing=on;
  last=0;
  if(on){
    if(Number(time.value)>=1000)time.value=0;
    frame=requestAnimationFrame(tick);
  }
  labels();
}
$('.experiment').hidden=false;
$('#play').onclick=()=>play(!playing);
$('#order').onclick=()=>{orange=!orange;draw();labels()};
time.oninput=()=>{play(false);draw()};
demo.ontoggle=()=>{if(!demo.open)play(false)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)play(false)});
function follow(){
  if(location.hash==='#demo')demo.open=true;
}
window.addEventListener('hashchange',follow);
follow();draw();
