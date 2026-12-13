'use strict';
function makeLab({$,all,body,reduced,text,go,phone,current,view,isReader}){
  const S=makeFleet(),panel=$('#workshop'),map=$('#map2D'),ctx=map.getContext('2d');
  const L={S,active:false,top:false,seen:false,playing:false,celebrate:-1,drawScope,weather:'night'};
  const set=(selector,value)=>{const el=$(selector);if(el.textContent!==value)el.textContent=value};
  const pressed=(sel,val)=>$(sel).setAttribute('aria-pressed',String(val));
  const btn=$('#run'),weather=$('#weather');
  let frameID=0,heldDir=0,padDir=0,lastFrame=-1,from=null,lastMode=null;
  const timing=()=>S.time.toFixed(1)+' s';
  const result=()=>S.arrived+' / '+S.bots.length;
  const score=()=>S.received+' / '+S.packets;
  function climate(){
    const h=new Date().getHours(),mode=weather.value;
    const choice=mode==='auto'?(h<6||h>=19?'night':h<10?'dawn':h<16?'day':'dusk'):mode;
    L.weather=body.dataset.weather=choice;
    weather.setAttribute('aria-label',text('Window scene','窗外景色'));
    const name=weather.querySelector('[value="'+choice+'"]').textContent;
    set('#weatherName',name);
    weather.title=mode==='auto'?text('Local time · ','当地时间 · ')+name:name;
  }
  try{const val=localStorage.getItem('desk-weather');if([...weather.options].some(o=>o.value===val))weather.value=val}catch{}
  weather.onchange=()=>{
    try{localStorage.setItem('desk-weather',weather.value)}catch{}
    climate();$('#rain').getContext('2d').clearRect(0,0,1672,941);
  };
  setInterval(()=>{if(weather.value==='auto')climate()},60000);
  const sliders=[['bots','count',''],['radius','radius',' m'],['delay','delay',' ms'],['walls','obstacles','']];
  const preset=$('#preset');
  preset.onchange=()=>{
    S.preset=preset.value;
    if(S.preset==='custom')return;
    const settings={traffic:[6,4,200,10],cross:[2,3,0,0],gate:[4,4,200,8]};
    sliders.forEach(([id,key],i)=>{$('#'+id).value=S[key]=settings[S.preset][i]});
    S.seed=17;S.reset();L.playing=!reduced.matches;labels();redraw();
  };
  for(const [id,key] of sliders){
    $('#'+id).oninput=e=>{
      S[key]=Number(e.target.value);
      if(key==='obstacles'||key==='count'){S.preset=preset.value='custom';S.reset();L.playing=!reduced.matches}
      if(key==='radius'&&!S.radius)for(const b of S.bots)b.inbox.clear();
      labels();redraw();
    };
  }
  function labels(){
    climate();
    for(const [id,key,unit] of sliders){
      set('output[for="'+id+'"]',key==='radius'&&!S.radius?text('Off','关闭'):S[key]+unit);
      const input=$('#'+id);
      input.style.setProperty('--level',(input.value-input.min)/(input.max-input.min)*100+'%');
    }
    preset.setAttribute('aria-label',text('Scenario','选择场景'));
    pressed('#simulate',!S.game);pressed('#playGame',S.game);pressed('#angle',L.top);
    set('#angle',L.top?text('Perspective','透视'):text('Top view','俯视'));
    $('#mission').hidden=!S.game;$('#params').hidden=S.game;$('#method').hidden=S.game;
    set('#run',S.complete?text('Run again','再来一次'):L.playing?text('Pause','暂停'):S.time?text('Resume','继续'):text('Start','开始'));
    map.setAttribute('aria-label',text('Robot paths and matching docks','机器人路径和对应的停靠点'));
    all('[data-dir]').forEach((b,i)=>b.setAttribute('aria-label',text(['Up','Left','Down','Right'][i],['上','左','下','右'][i])));
    status();
  }
  const notices={empty:['No messages left','消息已用完'],priority:['Teammates yielding','队友正在让行'],blocked:['Path blocked','前方受阻'],cells:['Collect both batteries first','请先收集两块电池'],picked:['Battery collected','已收集电池']};
  function status(){
    set('#docked',result());set('#clock',timing());set('#packets',score());
    set('#cells',(2-S.tokens.size)+' / 2');set('#charges',S.pings+' / 3');
    $('#ping').disabled=!S.pings||S.complete;
    set('#lastRun',result()+'  ·  '+timing()+'  ·  TX '+S.packets);
    let msg;
    if(S.complete){
      msg=S.game?(S.packets===0?text('★ Silent Cooperation','★ 无声协作'):text('★ Team home','★ 全队到达')):text('All robots docked','全部机器人已到达');
      msg+=' · '+timing();
    }else if(S.game){
      msg=S.time<S.noticeUntil?text(...notices[S.notice]):S.bots[0].done?text('Waiting for your team','等待队友到达'):!L.playing?text('Move to start','移动小车即可开始'):S.tokens.size?text('Collect the gold batteries','收集金色电池'):text('Head to the orange dock →','前往右侧橙色停靠点 →');
    }else msg=!L.playing?text('Paused','已暂停'):!S.radius?text('Radio off · local checks on','通信已关闭 · 本地避障开启'):S.waiting?text(S.waiting+' waiting for clearance',S.waiting+' 台正在让行'):text('Planning routes','规划路线中');
    $('#medal').hidden=!(S.complete&&S.game);
    if(S.game&&S.complete)set('#medal b',S.packets?text('Team home','全队到达'):text('Silent Cooperation','无声协作'));
    set('#labStatus',msg);
    $('#labStatus').classList.toggle('won',S.complete);
  }
  function activate(game,reset=false){
    if(!L.active){from=document.activeElement;window.scrollTo(0,0)}
    if(game!==lastMode||reset){
      S.game=game;S.reset();L.playing=!game&&!reduced.matches;L.top=game;lastMode=game;
    }
    if(game)$('#mission').setAttribute('aria-label',text('Driving challenge','驾驶挑战'));
    L.seen=L.active=true;panel.hidden=false;
    body.classList.remove('zoomed');body.classList.add('is-lab');
    panel.classList.toggle('gaming',game);
    $('.room').inert=true;$('footer').inert=true;
    $('#method').open=false;
    $('.labPanel').scrollTop=0;heldDir=padDir=0;labels();redraw();
    if(!panel.contains(document.activeElement))$('#dock').focus({preventScroll:true});
  }
  function close(){
    if(!L.active)return;
    heldDir=padDir=0;L.active=false;panel.hidden=true;
    body.classList.remove('is-lab');$('.room').inert=false;$('footer').inert=false;
    if(S.game)L.playing=false;
    if(current()===4&&!isReader())$('#resumeLab').focus({preventScroll:true});
    else if(from?.isConnected&&from.offsetWidth)from.focus({preventScroll:true});
    redraw();
  }
  function open(game){
    if(isReader())view();
    const hash=game?'#game':'#demo';
    if(location.hash===hash)activate(game);
    else location.hash=hash;
  }
  function sync(jump){
    if(isReader()||current()!==4)close();
    else if(jump)activate(location.hash==='#game');
  }
  all('a[href="#demo"],a[href="#game"]').forEach(a=>a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();open(a.hash==='#game');
  }));
  $('#resumeLab').onclick=()=>open(false);$('#startGame').onclick=()=>open(true);
  $('#simulate').onclick=()=>open(false);$('#playGame').onclick=()=>open(true);
  $('#angle').onclick=()=>{L.top=!L.top;labels()};
  $('#dock').onclick=close;
  $('#restart').onclick=()=>{S.reset();L.playing=false;heldDir=padDir=0;labels();redraw()};
  $('#shuffle').onclick=()=>{S.preset=preset.value='custom';S.shuffle();L.playing=!reduced.matches;labels();redraw()};
  btn.onclick=()=>{if(S.complete)S.reset();L.playing=!L.playing;heldDir=padDir=0;labels();redraw()};
  function drive(dir){
    if(S.complete)return;
    if(!L.playing){L.playing=true;labels()}
    heldDir=dir;S.move(dir);
  }
  function ping(){if(!S.complete){L.playing=true;S.ping();labels();redraw()}}
  $('#ping').onclick=ping;
  const dirs={arrowup:-13,arrowdown:13,arrowleft:-1,arrowright:1,w:-13,s:13,a:-1,d:1};
  function keyboard(e){
    if(!L.active)return false;
    if(e.ctrlKey||e.altKey||e.metaKey)return true;
    const k=e.key.toLowerCase();
    if(k==='escape')close();
    else if(e.target.closest('select,input'))return true;
    else if(S.game&&dirs[k]){if(!e.repeat)drive(dirs[k]);e.preventDefault()}
    else if(k===' '&&!e.repeat&&(S.game||!e.target.closest('button,input,summary'))){
      e.preventDefault();S.game?ping():btn.click();
    }
    return true;
  }
  addEventListener('keyup',e=>{if(dirs[e.key.toLowerCase()]===heldDir)heldDir=0});
  addEventListener('blur',()=>heldDir=padDir=0);
  all('[data-dir]').forEach(b=>{
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);drive(+b.dataset.dir)};
    b.onlostpointercapture=()=>heldDir=0;
    b.onclick=e=>{if(!e.detail){drive(+b.dataset.dir);heldDir=0}};
  });
  function gamepad(gp,down){
    if(!L.active){
      if(!isReader()&&!body.classList.contains('touring')&&(down(17)||down(9))){open(down(17));return true}
      return false;
    }
    if(down(1)){close();return true}
    if(down(9))btn.click();
    if(down(2))open(!S.game);
    if(S.game){
      if(down(0))ping();
      const [x,y]=gp.axes,btnDir=[12,13,14,15].find(n=>gp.buttons[n]?.pressed);
      const next=btnDir?[-13,13,-1,1][btnDir-12]:Math.max(Math.abs(x),Math.abs(y))<.45?0:Math.abs(x)>Math.abs(y)?Math.sign(x):13*Math.sign(y);
      if(next!==padDir&&next){drive(next);heldDir=0}
      padDir=next;
    }else if(down(0))btn.click();
    return true;
  }
  function drawScope(c,w,h){
    c.clearRect(0,0,w,h);c.save();
    c.scale(w/400,h/90);c.lineWidth=2.5;c.lineJoin='round';
    for(const rx of [false,true]){
      const y=rx?76:35;
      c.strokeStyle=rx?'#ffb975':'#73f3e6';
      c.beginPath();c.moveTo(0,y);
      const ticks=[...new Set(S.events.filter(e=>!rx||e.delivered).map(e=>rx?e.delivery:e.sent))].sort((a,b)=>a-b);
      for(const t of ticks){
        const x=391-(S.time-t)*95;
        c.lineTo(x,y);c.lineTo(x,y-24);c.lineTo(x+6,y-24);c.lineTo(x+6,y);
      }
      c.lineTo(400,y);c.stroke();
    }
    c.restore();
  }
  function drawMap(){
    const c=ctx,pi=Math.PI;
    c.clearRect(0,0,1300,900);
    c.fillStyle='#f3eddb';c.fillRect(0,0,1300,900);
    c.strokeStyle='#8195a444';c.lineWidth=1;
    c.beginPath();
    for(let x=0;x<=1300;x+=25){c.moveTo(x,0);c.lineTo(x,900)}
    for(let y=0;y<=900;y+=25){c.moveTo(0,y);c.lineTo(1300,y)}
    c.stroke();
    c.fillStyle='#3d536855';
    for(let x=0;x<14;x++)for(let y=0;y<10;y++)c.fillRect(x*100-2,y*100-2,4,4);
    const xy=k=>[S.X(k)*100+50,S.Y(k)*100+50];
    c.lineCap=c.lineJoin='round';
    for(const b of S.bots){
      const [gx,gy]=xy(b.goal),x=b.x*100+50,y=b.y*100+50;
      c.strokeStyle=b.color;c.fillStyle=b.color;
      c.save();c.translate(gx,gy);c.lineWidth=6;
      c.beginPath();c.arc(0,0,33,0,pi*2);c.stroke();
      c.globalAlpha=.16;c.fill();c.globalAlpha=1;c.font='bold 32px monospace';c.textAlign='center';
      c.fillText(String(b.i+1),0,11);c.restore();
      c.globalAlpha=S.game&&b.i?.34:.9;
      c.lineWidth=6;c.beginPath();for(const k of b.trail)c.lineTo(...xy(k));c.lineTo(x,y);c.stroke();
      if(!b.done&&(!S.game||b.i)){
        c.setLineDash([12,14]);c.globalAlpha=S.game?.34:.7;
        c.lineWidth=4;c.beginPath();c.moveTo(x,y);
        for(const k of b.plan.slice(1))c.lineTo(...xy(k));c.stroke();c.setLineDash([]);
      }
      c.globalAlpha=1;
      if(S.game&&!b.i&&!b.done){
        c.lineWidth=6;c.beginPath();c.arc(x,y,47,0,pi*2);c.stroke();
      }
    }
    for(const p of S.events){
      const age=S.time-p.sent,span=Math.max(.24,p.delivery-p.sent);
      if(age>span)continue;
      const a=S.bots[p.from];
      for(const i of p.to){
        const b=S.bots[i],x=a.x*100+50,y=a.y*100+50,X=b.x*100+50,Y=b.y*100+50;
        c.lineWidth=2;c.strokeStyle='#06889e88';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
        const f=age/span;
        c.fillStyle='#036981';c.beginPath();c.arc(x+(X-x)*f,y+(Y-y)*f,8,0,pi*2);c.fill();
        c.fillStyle='#74fffa';c.beginPath();c.arc(x+(X-x)*f,y+(Y-y)*f,5,0,pi*2);c.fill();
      }
    }
    for(const k of S.blocks){
      const [x,y]=xy(k);
      c.fillStyle='#44323729';c.beginPath();c.roundRect(x-39,y-35,91,91,13);c.fill();
      c.fillStyle='#23374b';c.beginPath();c.roundRect(x-42,y-42,84,84,9);c.fill();
      c.fillStyle='#597283';c.fillRect(x-30,y-23,60,7);
    }
    for(const k of S.tokens){
      const [x,y]=xy(k);
      c.fillStyle='#ffdc4880';c.beginPath();c.arc(x,y,47,0,pi*2);c.fill();
      c.fillStyle='#c27602';c.fillRect(x-18,y-28,36,56);c.fillRect(x-9,y-34,18,6);
      c.fillStyle='#fff3a8';c.fillRect(x-11,y-3,22,6);c.fillRect(x-3,y-11,6,22);
    }
    if(document.querySelector('#tableView .world'))return;
    for(const b of S.bots){
      c.save();c.translate(b.x*100+50,b.y*100+50);
      c.fillStyle='#19294039';c.beginPath();c.ellipse(6,8,42,36,0,0,pi*2);c.fill();
      c.fillStyle=b.color;c.beginPath();c.arc(0,0,35,0,pi*2);c.fill();
      c.fillStyle='#fff';c.font='bold 34px monospace';c.textAlign='center';c.fillText(String(b.i+1),0,12);c.restore();
    }
  }
  function redraw(){
    frameID++;L.paint=frameID;
    status();
    if(L.seen)drawMap();
    for(const id of ['#wave','#monitorWave']){
      const can=$(id);drawScope(can.getContext('2d'),can.width,can.height);
    }
  }
  function frame(dt){
    if(document.hidden||!L.playing||S.complete||isReader())return;
    if(S.game&&(heldDir||padDir)&&(S.phase===0||S.phase+dt>S.step+1e-6))S.move(heldDir||padDir);
    S.advance(dt);
    if(S.complete){L.playing=false;L.celebrate=performance.now();labels()}
    if(S.complete||S.time-lastFrame>=.048||S.time<lastFrame){redraw();lastFrame=S.time}
  }
  return Object.assign(L,{open,close,labels,sync,keyboard,gamepad,frame,redraw});
}
