// A discrete, illustrative fleet simulator. One cell = 1 m.
// Radio packets influence path costs. Local occupancy checks always remain on.
'use strict';
function makeFleet(){
  const W=13,H=9,N=W*H,cell=(x,y)=>x+y*W,X=k=>k%W,Y=k=>Math.floor(k/W);
  const adjacent=Array.from({length:N},(_,k)=>[k+1,k+W,k-1,k-W].filter(n=>
    n>=0&&n<N&&Math.abs(X(n)-X(k))<=1));
  const distance=(a,b)=>Math.hypot(X(a)-X(b),Y(a)-Y(b));
  const colors=['#d76614','#167f99','#725bb2','#248361','#be3654','#3062c1','#9f6822','#9c4897'];
  const docks=[
    [cell(0,4),cell(12,4)],[cell(6,0),cell(6,8)],[cell(12,2),cell(0,6)],
    [cell(9,8),cell(3,0)],[cell(0,2),cell(12,6)],[cell(4,8),cell(8,0)],
    [cell(12,7),cell(0,1)],[cell(10,0),cell(2,8)]
  ];
  const S={W,H,X,Y,cell,preset:'traffic',count:6,radius:4,delay:200,obstacles:10,seed:17,game:false,step:.48,revision:0};
  let random,queue,command,leader,quiet;
  const inner=k=>X(k)>0&&X(k)<W-1&&Y(k)>0&&Y(k)<H-1;
  function connected(){
    const first=cell(1,1),free=new Set([first]),list=[first];
    for(const k of list)for(const n of adjacent[k]){
      if(inner(n)&&!S.blocks.has(n)&&!free.has(n)){free.add(n);list.push(n)}
    }
    return free.size===(W-2)*(H-2)-S.blocks.size;
  }
  // Dijkstra with a penalty for entering a neighbor's advertised route.
  function path(bot,occupied=new Set(),costs=new Map()){
    const start=bot.at,goal=bot.goal;
    const d=new Float32Array(N).fill(Infinity),prev=new Int16Array(N).fill(-1);
    const open=[start];d[start]=0;
    while(open.length){
      let index=0;
      for(let i=1;i<open.length;i++)if(d[open[i]]<d[open[index]])index=i;
      const u=open.splice(index,1)[0];
      if(u===goal){
        const p=[];
        for(let k=u;k!==-1;k=prev[k])p.push(k);
        return p.reverse();
      }
      for(const v of adjacent[u]){
        if(S.blocks.has(v)||occupied.has(v)||(v!==goal&&S.ends.has(v)))continue;
        const nd=d[u]+1+(costs.get(v)||0);
        if(nd>=d[v])continue;
        if(!isFinite(d[v]))open.push(v);
        d[v]=nd;prev[v]=u;
      }
    }
    return [start];
  }
  function reset(){
    let seed=S.seed;
    random=()=>((seed=seed*16807%2147483647)/2147483647);
    queue=[];command=0;leader=null;quiet=0;
    Object.assign(S,{tick:0,time:0,phase:0,complete:false,arrived:0,packets:0,received:0,
      events:[],pings:3,grant:0,notice:'',noticeUntil:0,waiting:0,revision:S.revision+1});
    S.step=S.game?.29:.48;
    const gate=S.preset==='gate'&&!S.game;
    const starts=(gate?[docks[0],docks[2],docks[4],docks[6]]:docks).slice(0,S.game?5:S.count);
    S.ends=new Set(starts.flat());S.blocks=new Set();
    S.tokens=new Set(S.game?[cell(3,2),cell(9,6)]:[]);
    const clear=new Set([cell(1,1),...S.tokens, ...starts.flat().map(k=>adjacent[k].find(inner))]);
    if(gate)for(let y=0;y<H;y++)if(y!==4)S.blocks.add(cell(6,y));
    const cells=adjacent.map((_,k)=>k).filter(k=>inner(k)&&!clear.has(k));
    while(!gate&&cells.length&&S.blocks.size<(S.game?14:S.obstacles)){
      const v=cells.splice(Math.floor(random()*cells.length),1)[0];
      S.blocks.add(v);
      if(!connected())S.blocks.delete(v);
    }
    S.bots=starts.map(([at,goal],i)=>({i,at,goal,to:at,color:colors[i],trail:[at],dir:[1,W,-1,-W,1,-W,-1,W][i],
      x:X(at),y:Y(at),inbox:new Map(),wait:0,done:false}));
    for(const b of S.bots)b.plan=path(b);
  }
  function emit(from,to,delay,ping=false){
    S.packets++;
    const data={from:from.i,to:to.map(b=>b.i),sent:S.time,delivery:S.time+delay,
      route:from.plan.slice(1,4),ping,delivered:false};
    S.events.push(data);queue.push(data);
  }
  function deliver(){
    queue=queue.filter(p=>{
      if(p.delivery>S.time+1e-7)return true;
      if(!S.game&&(S.radius===0||!p.to.some(i=>distance(S.bots[p.from].at,S.bots[i].at)<=S.radius)))return false;
      p.delivered=true;S.received++;
      for(const i of p.to)S.bots[i].inbox.set(p.from,p);
      return false;
    });
    S.events=S.events.filter(e=>S.time-e.sent<5);
  }
  function tell(msg){S.notice=msg;S.noticeUntil=S.time+1.3}
  function ping(){
    if(!S.game||S.complete)return;
    if(!S.pings){tell('empty');return}
    S.pings--;S.grant=5;
    emit(S.bots[0],S.bots.slice(1),0,true);deliver();tell('priority');
  }
  function plan(){
    const active=S.bots.filter(b=>!b.done);
    if(!S.game&&S.radius>0){
      for(const a of active)for(const b of active){
        if(a!==b&&distance(a.at,b.at)<=S.radius)emit(a,[b],S.delay/1000);
      }
    }
    deliver();
    // Reserve both ends of each move. No vertex conflicts or opposing edge swaps.
    const occupied=new Set(S.bots.map(b=>b.at));
    if(!S.game&&quiet>=3){
      leader=active.filter(b=>path(b,occupied).length>1).sort((a,b)=>b.wait-a.wait)[0];
      quiet=0;
    }
    const order=active.slice().sort((a,b)=>b.wait-a.wait||a.i-b.i);
    if(S.game)order.sort((a,b)=>(a.i!==0)-(b.i!==0));
    S.waiting=0;
    for(const b of order){
      const penalty=new Map();
      let informed=false;
      for(const [id,m] of b.inbox){
        if(S.time-m.sent>1.25||S.bots[id].done)continue;
        informed=true;
        if(id<b.i)for(const k of m.route)penalty.set(k,3);
      }
      const close=active.some(a=>a!==b&&distance(a.at,b.at)<=2.25);
      const manual=S.game&&!b.i;
      const hold=leader?b!==leader:S.game?!manual&&S.grant>0:close&&!informed&&b.wait===0;
      b.plan=path(b,occupied,leader?new Map():penalty);
      let next=b.plan[1];
      if(manual){
        next=command?b.at+command:null;command=0;
        if(next!=null&&(!adjacent[b.at].includes(next)||S.blocks.has(next)||occupied.has(next))){
          next=null;tell('blocked');
        }
        if(next===b.goal&&S.tokens.size){next=null;tell('cells')}
      }
      b.to=hold||next==null?b.at:next;
      if(b.at===b.to){b.wait++;S.waiting++}
      else{b.dir=b.to-b.at;b.wait=0;occupied.add(b.to)}
    }
    if(S.grant>0)S.grant--;
    S.tick++;
  }
  function finish(){
    for(const b of S.bots){
      if(b.to===b.at)continue;
      b.at=b.to;b.trail.push(b.at);
      if(S.game&&!b.i&&S.tokens.delete(b.at))tell('picked');
      if(b.at===b.goal){b.done=true;S.arrived++;b.plan=[b.at];if(leader===b)leader=null}
    }
    S.complete=S.arrived===S.bots.length;
    const total=S.bots.reduce((n,b)=>n+distance(b.at,b.goal),0);
    if(!S.tick||S.tick===1||total<S.best-.01){S.best=total;quiet=0}else quiet++;
  }
  function advance(seconds){
    while(seconds>1e-8&&!S.complete){
      if(S.phase===0)plan();
      const dt=Math.min(seconds,S.step-S.phase);
      S.phase+=dt;S.time+=dt;seconds-=dt;
      const f=S.phase/S.step,p=f*f*(3-2*f);
      for(const b of S.bots){
        b.x=X(b.at)+(X(b.to)-X(b.at))*p;b.y=Y(b.at)+(Y(b.to)-Y(b.at))*p;
      }
      deliver();
      if(S.phase>=S.step-1e-8){S.phase=0;finish()}
    }
  }
  reset();
  return Object.assign(S,{reset,advance,ping,move:d=>command=d,shuffle:()=>{S.seed=1+Math.floor(Math.random()*1e7);reset()}});
}
