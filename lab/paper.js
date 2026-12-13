'use strict';
(()=>{
  const desk=document.querySelector('.academic'),link=desk||document.querySelector('.desk');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const body=document.body;
  if(reduced.matches||!link)return;
  const sketch=new Image(),leaf=document.createElement('div');
  sketch.alt='';leaf.className='pageSheet';leaf.append(sketch);
  function prepare(){sketch.src='lab/team.webp'}
  if(!desk)prepare();
  else for(const event of ['pointerenter','focus','touchstart'])link.addEventListener(event,prepare,{once:true,passive:true});
  let timer;
  function clear(){
    body.classList.remove('to-paper','from-paper','paper-in','paper-out');
    leaf.remove();clearTimeout(timer);sketch.getAnimations().forEach(a=>a.cancel());
  }
  window.addEventListener('pageshow',e=>{if(e.persisted)clear()});
  let arriving=false;
  try{
    const entry=JSON.parse(sessionStorage.getItem('desk-link'));
    sessionStorage.removeItem('desk-link');
    arriving=entry?.path===location.pathname&&Date.now()-entry.time<16000;
  }catch{}
  function unfold(incoming){
    prepare();body.append(leaf);
    if(desk){
      body.classList.add(incoming?'from-paper':'to-paper');
      return;
    }
    body.classList.add(incoming?'paper-in':'paper-out');
    const r=document.querySelector('.robots').getBoundingClientRect();
    const t=sketch.getBoundingClientRect();
    if(r.width&&r.bottom>0&&r.top<innerHeight){
      const x=(r.x+r.width/2)-(t.x+t.width/2),y=(r.y+r.height/2)-(t.y+t.height/2);
      sketch.animate([{transform:'none'},{transform:'translate('+x+'px,'+y+'px) scale('+r.width/t.width+')'}],
        {duration:incoming?470:360,easing:'cubic-bezier(.26,.73,.24,1)',fill:'both',direction:incoming?'normal':'reverse'});
    }else leaf.animate([{opacity:0},{opacity:1}],{duration:340,fill:'both',direction:incoming?'reverse':'normal'});
  }
  if(arriving){
    unfold(true);
    timer=setTimeout(clear,desk?535:480);
  }
  link.addEventListener('click',event=>{
    if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||event.button||reduced.matches||body.classList.contains('reader'))return;
    event.preventDefault();clear();
    const dest=link.href;
    if(body.classList.contains('is-lab'))document.querySelector('#dock').click();
    unfold(false);
    timer=setTimeout(()=>{
      try{sessionStorage.setItem('desk-link',JSON.stringify({path:new URL(dest).pathname,time:Date.now()}))}catch{}
      location.assign(dest);timer=setTimeout(clear,2000);
    },desk?590:365);
  });
  addEventListener('keydown',e=>{if(e.key==='Escape')clear()});
})();
