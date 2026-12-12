// Three.js 0.180.0. Bundle with esbuild lab/room.js --bundle --format=esm --minify --outfile=lab/world.min.js
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export async function start({$,body,phone,reduced,go,boot,zoom,view,text,activeNav}){
  const room=$('.scene'),glass=$('.glass'),tip=$('#objectTip')
  const canvas=document.createElement('canvas')
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'low-power'})
  if(!gl)return null
  const render=new T.WebGLRenderer({canvas,context:gl,antialias:true})
  const city=await new T.TextureLoader().loadAsync('lab/city.webp')
  city.colorSpace=T.SRGBColorSpace
  const stage=new T.Scene(),Z=11,H=9.41,W=16.72,F=-2.29
  const camera=new T.PerspectiveCamera(2*Math.atan(H/(2*Z))*180/Math.PI,W/H,.1,54)
  const PI=Math.PI,half=PI/2,V=(x,y,z)=>new T.Vector3(x,y,z)
  const put=(p,o,x=0,y=0,z=0)=>{p.add(o);o.position.set(x,y,z);return o}
  const group=(p,x,y,z)=>put(p,new T.Group(),x,y,z)
  const mat=(color,metalness=.02,roughness=.43,map=null)=>new T.MeshStandardMaterial({color,roughness,metalness,map})
  const flat=(color,map=null)=>new T.MeshBasicMaterial({color,map})
  const mesh=(p,g,m,x,y,z)=>put(p,new T.Mesh(g,m),x,y,z)
  const box=(p,m,x,y,z,w,h,d,r=0)=>mesh(p,r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d),m,x,y,z)
  const sheet=(p,m,x,y,z,w,h)=>mesh(p,new T.PlaneGeometry(w,h),m,x,y,z)
  const cyl=(p,m,x,y,z,r,h,axis='y',top=r,n=36)=>{
    const o=mesh(p,new T.CylinderGeometry(top,r,h,n),m,x,y,z)
    if(axis==='z')o.rotation.x=half
    if(axis==='x')o.rotation.z=-half
    return o
  }
  const orb=(p,m,x,y,z,a,b=a,c=b)=>{
    const o=mesh(p,new T.SphereGeometry(1,32,20),m,x,y,z)
    o.scale.set(a,b,c);return o
  }
  const ring=(p,m,x,y,z,r,s)=>mesh(p,new T.TorusGeometry(r,s,10,44),m,x,y,z)
  const line=(p,m,r,pts)=>mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(t=>V(...t))),32,r,9,false),m,0,0,0)
  const texture=(w,h,draw)=>{
    const c=document.createElement('canvas');c.width=w;c.height=h
    draw(c.getContext('2d'),w,h)
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
  }
  let seed=331
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const glow=texture(128,128,c=>{
    const f=c.createRadialGradient(64,64,0,64,64,64)
    ;[1,.62,.26,.08,0].forEach((a,i)=>f.addColorStop(i/4,'rgba(255,255,255,'+a+')'))
    c.fillStyle=f;c.fillRect(0,0,128,128)
  })
  const halo=(p,x,y,z,size,color,opacity=.65)=>{
    const s=put(p,new T.Sprite(new T.SpriteMaterial({map:glow,color,opacity,blending:T.AdditiveBlending,depthWrite:false})),x,y,z)
    s.scale.set(size,size,1);return s
  }
  const pool=(p,x,y,z,w,d,opacity=1,color=0x020009)=>{
    const m=flat(color,glow);m.transparent=true;m.opacity=opacity;m.depthWrite=false
    const o=sheet(p,m,x,y+.004,z,w,d);o.rotation.x=-half;return o
  }
  const black=mat(0x090b14,.26,.28), rubber=mat(0x14151d,.04,.69), alloy=mat(0x384354,.58,.33)
  const silver=mat(0xa5a7ab,.67,.29),brass=mat(0xe4a777,.59,.35),white=mat(0xedeafa,.035,.35)
  const charcoal=mat(0x22212c,.09,.37),amber=flat(0xffc26a),aqua=flat(0xb3fdff),ink=flat(0x050a12)
  const point=(p,x,y,z,c,n,d)=>put(p,new T.PointLight(c,n,d,1.8),x,y,z)
  stage.add(new T.HemisphereLight(0xb9d3ff,0xffb295,.82))
  put(stage,new T.DirectionalLight(0xffede6,1.1),-4,6,5)
  put(stage,new T.DirectionalLight(0x74a6ff,1.42),4,4,-6)
  point(stage,0,-.25,1.5,0x287bff,18,9)
  point(stage,-6,.3,-1.65,0x238aff,15,5)
  point(stage,-3.9,1.2,4.6,0xff9c59,10,7)

  // A distant skyline, individual light trails, and rain on a nearer window.
  const skyline=flat(0xacbcd8,city)
  sheet(stage,skyline,0,2.12,-9,31.6,17.8)
  const street=group(stage,0,-1.30,-8.83)
  const cars=Array.from({length:72},(_,i)=>{
    const o=halo(street,0,i%2?.02:-.045,0,.26,i%2?0xff4f20:0xffebba,.97)
    o.scale.y=.115
    return {o,pos:rand()*31,speed:(i%2?1:-1)*(.32+rand()*.34)}
  })
  const towers=[[-13.1,5.06],[-11.9,3.6],[-10.7,4.44],[12.1,6.19],[11.5,6.19],[14.4,7.21]]
  const lights=towers.map(([x,y])=>halo(stage,x,y,-8.8,.43,0xff3629))
  const count=610,pos=new Float32Array(count*6)
  const drops=Array.from({length:count},()=>[rand()*24-12,rand()*9,.15+rand()**3*3.6])
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage))
  const rainfall=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xabe4ff,transparent:true,opacity:.4,depthWrite:false}))
  rainfall.frustumCulled=false;stage.add(rainfall)
  for(const x of [-11.05,-4,4,11.05]){
    box(stage,black,x,3,-4.4,.25,12,.41)
    box(stage,alloy,x+.11,3,-4.16,.035,12,.055)
  }
  box(stage,black,0,-1.65,-4.1,29,.36,.67)
  box(stage,alloy,0,-1.48,-3.85,29,.054,.3)
  box(stage,rubber,0,-2.4,-4.18,29,1.5,.44)
  const walnut=texture(2048,1024,(c,w,h)=>{
    c.fillStyle='#482922';c.fillRect(0,0,w,h)
    for(let i=0;i<20000;i++){
      const y=rand()*h,x=rand()*(w+380)-380,a=rand()*381
      c.strokeStyle=rand()<.52?'rgba(236,162,95,'+rand()*.20+')':'rgba(18,6,15,'+rand()*.58+')'
      c.beginPath();c.moveTo(x,y)
      c.bezierCurveTo(x+a*.24,y+6*Math.sin(y/12),x+a*.71,y+9*Math.sin(y/24),x+a,y+rand()*5)
      c.lineWidth=rand()*2.2;c.stroke()
    }
    for(let y=0;y<h;y+=210){
      c.fillStyle='#1d1217cc';c.fillRect(0,y,w,2)
      c.fillStyle='#c0784847';c.fillRect(0,y+2,w,1)
    }
  })
  const wood=mat(0xf3e2d4,.075,.58,walnut);wood.bumpMap=walnut;wood.bumpScale=.27
  sheet(stage,wood,0,F,1.6,23,11.7).rotation.x=-half
  pool(stage,5.82,F,.45,4.5,4.7,.93)
  pool(stage,-5.7,F,.8,5.05,4.3,.99)
  pool(stage,0,F,-1.2,16,5,1)
  pool(stage,0,F,-.5,12,4.2,.96)
  for(const s of [-1,1]){
    line(stage,black,.052,[[0,F+.2,-.6],[s*2,F+.09,-.6],[s*3.6,F+.08,-1.35],[s*5.5,F+.08,-1.2],[s*6,F+.35,-.6]])
    line(stage,rubber,.031,[[0,F+.18,-.65],[s*2,F+.092,-1.3],[s*4.6,F+.067,-.58],[s*6,F+.06,-1.3],[s*10,F+.08,-.87]])
  }
  // The glass stays HTML, sharing the same projection as the monitor face.
  const monitor=group(stage,0,.795,0)
  monitor.name='monitor'
  box(monitor,black,0,0,-.22,8.63,4.56,.38,.09)
  box(monitor,alloy,0,0,-.074,8.54,4.47,.11,.046)
  box(monitor,rubber,0,0,-.03,8.49,4.42,.06,.025)
  box(monitor,ink,0,0,.002,8.41,4.31,.01)
  box(monitor,aqua,3.92,-2.193,.01,.069,.012,.014)
  pool(stage,0,F,-.12,6.3,2.9)
  box(monitor,black,0,-2.31,-.47,.75,1.38,.43,.08)
  box(monitor,alloy,0,F-.73,-.24,3.58,.13,1.32,.05)
  box(monitor,rubber,0,F-.66,-.24,3.52,.046,1.24,.023)

  // Articulated desk lamp, with a lit inner reflector.
  const lamp=group(stage,6.63,3.64,-.33);lamp.name='lamp'
  const bronze=mat(0x78533d,.56,.31)
  for(const z of [-.22,.22]){
    line(lamp,black,.059,[[0,.43,z],[1.65,1.12,z],[2.45,-1,z],[1.9,-5.45,z]])
    line(lamp,bronze,.032,[[0,.55,z],[1.63,1.24,z],[2.58,-1,z],[2.08,-5.45,z]])
    for(const [x,y] of [[1.65,1.12],[2.45,-1],[0,.48]])cyl(lamp,brass,x,y,z,.14,.098,'z')
  }
  const shade=group(lamp,0,0,0);shade.rotation.z=-.39;shade.rotation.x=-.052
  cyl(shade,bronze,0,.59,0,.31,.56)
  for(let i=0;i<5;i++)cyl(shade,black,0,.51+i*.063,0,.321,.018)
  const profile=[[.97,-.33],[.99,-.29],[.94,-.21],[.81,.05],[.58,.29],[.36,.39],[.02,.41]]
  mesh(shade,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),64),mat(0x402b23,.51,.37))
  ring(shade,brass,0,-.32,0,.963,.031).rotation.x=half
  const lining=flat(0xffac46),bulb=flat(0xfff9cf)
  cyl(shade,lining,0,-.315,0,.944,.02)
  orb(shade,bulb,0,-.34,0,.29)
  const flame=halo(shade,-.1,-.53,.66,3.65,0xff8c29,.6)
  const bulbLight=point(shade,0,-.7,0,0xff992e,23,8)
  const deskLight=point(stage,4.7,.3,3.05,0xff933f,15,7.5)
  // Curved ventilated console. Both plates use a vertically swept profile.
  const ps=group(stage,6.05,F,.095);ps.name='console'
  ps.rotation.y=.028;ps.scale.y=.94
  pool(ps,0,0,0,4.8,4.6);pool(ps,0,.001,0,3.2,3.6)
  cyl(ps,black,0,.09,0,1.025,.18,'y',.95,64).scale.x=.81
  const strip=flat(0x69bdff)
  const curve=(s,v,u)=>s*(.36+.069*(1-v)**3+.162*v**7+.036*Math.sin(u*PI))
  function skin(s,inside){
    const g=new T.BoxGeometry(.055,4.36,2.25,1,34,15)
    const pt=g.attributes.position
    for(let k=0;k<pt.count;k++){
      let x=pt.getX(k),y=pt.getY(k),z=pt.getZ(k),v=y/4.36+.5,u=z/2.25+.5
      const crown=(.31*u-.15*Math.sin(PI*u))*v**6
      if(inside)pt.setXYZ(k,curve(s,v,u)*.79+x*.7,.16+v*4.03+crown*.2,z*.925)
      else pt.setXYZ(k,curve(s,v,u)+x,.14+v*4.35+crown,z)
    }
    g.computeVertexNormals()
    return g
  }
  const piano=mat(0x080914,.35,.17)
  box(ps,piano,0,2.17,-.045,.619,4.11,2.11,.125)
  for(const s of [-1,1]){
    mesh(ps,skin(s,false),white)
    mesh(ps,skin(s,true),piano)
    for(let i=0;i<22;i++)box(ps,alloy,s*.371,4.075,-.97+i*.088,.12,.18,.043,.01)
    const a=Array.from({length:20},(_,i)=>{const v=i/19;return [curve(s,v,1)-s*.07,.16+4.04*v,1.061]})
    line(ps,strip,.016,a)
    line(ps,strip,.018,[a[19],[s*.448,4.166,.67],[s*.415,4.166,-.33],[s*.41,4.195,-.98]])
  }
  for(const [y,w,h] of [[.68,.042,.26],[1.43,.062,.124],[1.76,.091,.16]]){
    box(ps,silver,0,y,1.021,w,h,.015,.007);box(ps,ink,0,y,1.03,w*.66,h*.82,.014)
  }
  const psGlow=halo(ps,0,4.24,1.18,1.85,0x1747ff,.46)
  const ledLight=point(ps,-.19,4.41,1.25,0x1346ff,1.75,2.8)
  const psFloor=point(ps,.07,.33,1.3,0x0a41ff,.98,2.3)

  // Clear blue game cases with typeset spines.
  const shelf=group(stage,-5.72,F,.02);shelf.rotation.y=.068
  pool(shelf,0,0,.1,5.5,4.4)
  const plastic=mat(0x0a358b,.15,.19)
  for(const [i,label] of ['RESEARCH','NOTES','CONTACT'].entries()){
    const spine=texture(768,104,(c,w,h)=>{
      c.fillStyle='#0b162d';c.fillRect(0,0,w,h)
      c.fillStyle='#304166';c.fillRect(0,0,w,4);c.fillRect(0,h-4,w,4)
      c.fillStyle=['#89ffe3','#ffaeef','#ff9990'][i]
      c.font='bold 63px Arial';c.fillText(['△','□','○'][i],55,71)
      c.fillStyle='#e1edff';c.font='bold 46px Arial';c.letterSpacing='6px';c.fillText(label,167,69)
      for(let i=0;i<6;i++)c.fillRect(693+i*5,29,i%2?2:1,42)
    })
    spine.minFilter=T.LinearFilter
    const item=group(shelf,.035*i,.217+(2-i)*.43,0);item.rotation.y=.03-i*.036;item.name='box'+(i+1)
    box(item,plastic,0,0,0,2.85,.422,1.86,.062)
    box(item,alloy,0,0,.93,2.64,.357,.012)
    sheet(item,flat(0xd6e5ff,spine),0,0,.941,2.61,.34)
    box(item,silver,0,.19,.88,2.65,.013,.076)
  }
  const rover=group(shelf,0,1.29,.035);rover.name='robot';rover.rotation.y=-.53
  pool(rover,0,0,.1,3.8,2.25)
  const enamel=mat(0xffc682,.09),red=mat(0xe45022)
  box(rover,alloy,0,.47,0,1.42,.29,1.41,.04)
  box(rover,enamel,0,.62,0,1.53,.18,1.49,.031)
  for(const s of [-1,1]){
    box(rover,enamel,s*.66,.476,.723,.118,.15,.081,.02)
    cyl(rover,alloy,s*.66,.476,.774,.038,.024,'z',.038,6)
    box(rover,alloy,s*.527,.857,.182,.164,.22,.26,.03)
    for(let i=0;i<4;i++)box(rover,brass,s*.528,.98,.101+i*.055,.148,.052,.029)
    line(rover,s<0?red:brass,.019,[[s*.413,.838,.39],[s*.49,1.15,.245],[s*.122,1.2,.05],[0,.85,.053]])
  }
  box(rover,black,0,.74,-.12,1.31,.093,1.08,.025)
  for(const s of [-1,1]){
    for(const z of [-.56,.56]){
      const wheel=group(rover,s*.877,.345,z)
      pool(rover,s*.877,.001,z,.89,1.11)
      cyl(wheel,rubber,0,0,0,.33,.357,'x')
      for(let i=0;i<16;i++){
        const a=i*PI/8
        box(wheel,rubber,0,.317*Math.sin(a),.317*Math.cos(a),.351,.089,.06).rotation.x=-a
      }
      cyl(wheel,silver,s*.186,0,0,.217,.025,'x')
      cyl(wheel,alloy,s*.209,0,0,.14,.03,'x')
      cyl(wheel,brass,s*.23,0,0,.073,.03,'x',.073,6)
      cyl(rover,silver,s*.596,.746,z,.043,.14,'y',.043,6)
    }
    for(let i=0;i<3;i++)box(rover,brass,s*(.5-i*.09),.51,.71,.035,.088,.048)
    line(rover,s<0?red:rubber,.028,[[s*.61,.77,-.23],[s*.56,1.09,-.36],[0,1.17,-.27],[.05,.89,.33]])
    box(rover,amber,s*.596,.635,.75,.114,.055,.03)
  }
  cyl(rover,brass,0,.97,.15,.106,.49)
  cyl(rover,alloy,0,1.096,.15,.232,.19)
  const head=group(rover,0,1.42,.15);head.rotation.y=.44
  box(head,white,0,0,0,1.21,.561,.563,.105)
  box(head,black,0,0,.266,1.097,.457,.118,.07)
  line(head,alloy,.021,[[-.43,.19,-.1],[-.44,.41,-.12],[-.54,.68,-.18]])
  orb(head,amber,-.54,.68,-.18,.051)
  const eyes=[],eyeGlow=[]
  for(const s of [-1,1]){
    cyl(head,alloy,s*.276,0,.336,.202,.069,'z')
    ring(head,silver,s*.276,0,.378,.165,.018)
    cyl(head,ink,s*.276,0,.38,.151,.038,'z')
    eyes.push(orb(head,aqua,s*.276,0,.406,.054,.094,.027))
    eyeGlow.push(halo(head,s*.276,0,.45,.63,0x34baff,.47))
  }
  // Controller shell, individual thumbsticks, triggers and button targets.
  const pad=group(stage,0,F+.604,3.882);pad.name='pad'
  const padShadow=pool(stage,0,F,3.91,3.81,1.73)
  pool(stage,0,F,3.95,2.74,1.32,.84)
  box(stage,black,0,F+.161,3.851,1.19,.32,.69,.114)
  box(pad,rubber,0,.083,0,1.641,.724,.505,.22)
  box(pad,black,0,-.095,.102,1.397,.494,.42,.201)
  box(pad,white,0,.287,-.061,1.717,.461,.45,.209)
  box(pad,black,0,.31,.192,.894,.415,.16,.077)
  box(pad,strip,0,.315,.228,.831,.393,.124,.058)
  box(pad,white,0,.352,.251,.79,.368,.121,.067)
  const sticks=[]
  for(const s of [-1,1]){
    const handle=group(pad,s*.777,-.089,0)
    const shell=new T.SphereGeometry(1,44,31),p=shell.attributes.position
    for(let i=0;i<p.count;i++){
      const t=(1-p.getY(i))/2,k=1-.45*t+.12*Math.sin(2*PI*t)
      p.setXYZ(i,p.getX(i)*.356*k+s*(.376*t-.18),.607-t*1.165,p.getZ(i)*.298+.055-.26*t*t)
    }
    shell.computeVertexNormals()
    mesh(handle,shell,white)
    orb(pad,white,s*.679,.182,.063,.351,.341,.259)
    box(pad,white,s*.538,.278,.10,.262,.435,.35,.096)
    box(pad,black,s*.681,.497,-.058,.439,.097,.228,.047)
    box(pad,alloy,s*.68,.483,-.21,.411,.125,.221,.049)
    box(pad,rubber,s*.502,.39,.277,.055,.104,.028,.014)
    const stick=group(pad,s*.342,-.117,.303)
    sticks.push(stick)
    cyl(stick,black,0,0,.015,.185,.07,'z')
    cyl(stick,charcoal,0,0,.081,.139,.134,'z',.088)
    cyl(stick,rubber,0,0,.154,.144,.055,'z')
    ring(stick,black,0,0,.188,.131,.018)
    cyl(stick,charcoal,0,0,.183,.106,.024,'z')
  }
  for(let i=0;i<3;i++)for(let j=i;j<5-i;j++)cyl(pad,black,(j-2)*.039,.074-i*.032,.32,.011,.013,'z')
  const homeKey=group(pad,0,-.105,.327);homeKey.name='reader'
  cyl(homeKey,black,0,0,0,.083,.032,'z')
  box(homeKey,aqua,0,.007,.017,.075,.045,.006)
  for(const s of [-1,1])box(homeKey,black,s*.018,.008,.021,.008,.017,.003)
  const keyLights=[]
  for(let i=0;i<4;i++){
    const u=[0,0,-1,1][i],v=[-1,1,0,0][i]
    const dKey=group(pad,-.706+u*.099,.192+v*.099,.337)
    dKey.name='nav'+i
    box(dKey,charcoal,0,0,0,v?.088:.118,v?.118:.088,.041,.018)
    box(dKey,silver,0,0,.023,v?.067:.097,v?.097:.067,.025,.012)
    const key=group(pad,.706+u*.15,.192+v*.15,.33)
    key.name='nav'+i
    const tint=[0x5aaaff,0x13ffce,0xfa86cc,0xff614f][i]
    cyl(key,alloy,0,0,-.018,.084,.073,'z')
    cyl(key,white,0,0,.024,.071,.036,'z')
    const mark=flat([0x1a518d,0x007b69,0x963f79,0xc43029][i])
    if(i===0)for(const s of [1,-1])box(key,mark,0,0,.045,.11,.012,.005).rotation.z=s*PI/4
    else if(i===3)ring(key,mark,0,0,.045,.048,.007)
    else {
      const n=i+2
      for(let j=0;j<n;j++){
        const a=2*PI*j/n+(i===1?PI:0)
        box(key,mark,.036*Math.sin(a),.036*Math.cos(a),.045,i===1?.119:.084,.012,.005).rotation.z=-a
      }
    }
    keyLights.push(halo(key,0,0,.064,.47,tint,.2))
  }

  // A notebook with a plotted trajectory and a turned aluminium pen.
  const book=group(stage,2.941,F+.022,4.072);book.rotation.y=.24;book.name='nav2'
  pool(book,0,-.02,0,4.4,3.1)
  box(book,black,0,.01,0,2.9,.052,1.84,.021)
  const graph=texture(896,550,(c,w,h)=>{
    c.fillStyle='#f0d8b7';c.fillRect(0,0,w,h)
    c.lineWidth=1;c.strokeStyle='#c2aa91';c.beginPath()
    for(let x=0;x<w;x+=21){c.moveTo(x,0);c.lineTo(x,h)}
    for(let y=0;y<h;y+=21){c.moveTo(0,y);c.lineTo(w,y)}
    c.stroke()
    c.strokeStyle='#39364f';c.lineWidth=4
    for(const x of [92,210,330,389]){
      c.beginPath();c.arc(x,267+114*Math.sin(x/79),21,0,PI*2);c.stroke()
    }
    c.beginPath();c.moveTo(92,370);c.bezierCurveTo(230,371,265,116,390,155);c.stroke()
    c.fillStyle='#39364f';c.font='italic 28px Georgia';c.fillText('Multi-robot planning',36,66)
    c.font='italic 25px Georgia';c.fillText('q(t)',90,435)
    c.fillStyle='#947867';c.fillRect(w/2-4,0,8,h)
  })
  box(book,mat(0xe6d2c2),0,.065,0,2.84,.075,1.78,.027)
  sheet(book,mat(0xffffff,0,.8,graph),0,.105,0,2.826,1.749).rotation.x=-half
  const pen=group(book,.73,.165,.098);pen.rotation.y=-.99
  cyl(pen,black,0,0,0,.051,1.315,'z');cyl(pen,silver,0,0,.67,.054,.1,'z')
  cyl(pen,brass,0,0,-.747,.01,.19,'z',.051)
  for(let j=0;j<3;j++)cyl(pen,silver,0,0,-.56+j*.049,.053,.02,'z')
  for(const [x,z,r] of [[-3.76,3.15,.381],[-2.94,3.62,.283],[-2.31,3.13,.18]]){
    pool(stage,x,F,z,1.69,1.22)
    ring(stage,silver,x,F+.082,z,r,.078).rotation.x=half
    ring(stage,black,x,F+.14,z,r,.041).rotation.x=half
    ring(stage,brass,x,F+.13,z,r-.079,.025).rotation.x=half
  }
  line(stage,black,.042,[[-7,F+.05,2.5],[-5.2,F+.08,2.26],[-4.3,F+.08,3.87],[-6,F+.08,4],[-7.2,F+.05,2.62]])
  const reel=group(stage,3.54,F,1.82)
  pool(reel,0,0,0,1.34,1.31)
  for(const y of [.045,.412])cyl(reel,brass,0,y,0,.265,.042)
  for(let i=0;i<14;i++)cyl(reel,silver,0,.075+.024*i,0,.212,.021)
  const motor=group(stage,-2.18,F,3.24);motor.rotation.y=-.62
  cyl(motor,alloy,0,.17,0,.135,.35,'z')
  cyl(motor,silver,0,.17,.18,.11,.025,'z')
  cyl(motor,brass,0,.17,.245,.035,.15,'z')
  box(motor,black,0,.036,0,.33,.073,.38,.018)
  line(motor,red,.011,[[0,.18,-.18],[-.21,.091,-.28],[-.4,.026,-.57],[.04,.026,-.72]])
  cyl(reel,rubber,0,.434,0,.12,.023)
  const pointer=new T.Vector2(),ray=new T.Raycaster()
  const labels={
    console:['Power on · Research library','开机 · 研究库'],lamp:['Desk lamp','台灯'],reader:['Reading view','阅读模式'],
    pad:['Spin controller','旋转手柄'],robot:['Wake rover · Motion illustration','唤醒机器人 · 路径示意'],
    nav0:['About','简介'],nav1:['Research library','研究库'],nav2:['Notes','笔记'],nav3:['Contact','联系']
  }
  let turning=-10,spin=-10,time=0,mx=0,my=0,x=0,y=0,lens=1,prev=0,lastFrame=0,lampLevel=1
  const hit=e=>{
    const b=canvas.getBoundingClientRect()
    pointer.set((e.clientX-b.left)*2/b.width-1,1-(e.clientY-b.top)*2/b.height)
    ray.setFromCamera(pointer,camera)
    const nearest=ray.intersectObjects([ps,lamp,monitor,shelf,pad,book],true)
    for(const {object} of nearest){
      if(object.isSprite||object.material.transparent)continue
      let target=object
      while(target&&!target.name)target=target.parent
      if(target?.name)return target.name.replace('box','nav')
    }
    return ''
  }
  const clearTip=()=>{tip.hidden=true;canvas.style.cursor=''}
  document.addEventListener('pointermove',e=>{
    if(phone.matches||e.pointerType==='touch'||!body.classList.contains('webgl'))return
    mx=e.clientX/innerWidth*2-1;my=1-e.clientY/innerHeight*2
    if(e.target!==canvas||body.classList.contains('reader'))return clearTip()
    const id=hit(e)
    canvas.style.cursor=id==='monitor'?'zoom-in':id?'pointer':''
    if(!labels[id]){tip.hidden=true;return}
    tip.textContent=text(...labels[id]);tip.hidden=false
    tip.style.left=Math.max(12+tip.offsetWidth/2,Math.min(innerWidth-tip.offsetWidth/2-12,e.clientX))+'px'
    tip.style.top=Math.max(65,e.clientY-5)+'px'
  },{passive:true})
  canvas.addEventListener('pointerleave',clearTip)
  canvas.addEventListener('click',e=>{
    const id=hit(e)
    clearTip()
    if(id==='monitor')phone.matches?glass.scrollIntoView({behavior:reduced.matches?'instant':'smooth'}):zoom()
    if(id==='console'){boot();turning=-10}
    if(id==='pad')spin=time
    if(id==='robot'){turning=time;go(4)}
    if(id==='lamp')$('.lamp').click()
    if(id==='reader')view()
    if(id.startsWith('nav'))go(+id.slice(-1))
  })
  let stopped=false,dirty=true
  const fallback=()=>{
    stopped=true;body.classList.remove('webgl');clearTip()
    canvas.remove();glass.style.removeProperty('--dy');glass.style.removeProperty('--lens')
  }
  canvas.addEventListener('webglcontextlost',fallback)
  const resize=()=>{
    if(body.classList.contains('reader')||stopped)return
    const w=Math.ceil(Math.min(phone.matches?956:2230,room.offsetWidth*Math.min(1.6,devicePixelRatio)))
    render.setSize(w,Math.round(w*H/W),false);dirty=true
  }
  if(window.ResizeObserver)new ResizeObserver(resize).observe(room)
  addEventListener('resize',resize,{passive:true})
  const ease=(v,n,s)=>v+(n-v)*s
  function animate(delta){
    const still=reduced.matches,zoomed=body.classList.contains('zoomed')
    const pan=still||phone.matches||zoomed?0:1
    const t=still?0:time,step=still?1:1-Math.exp(-delta*7)
    x=ease(x,mx*.66*pan,step);y=ease(y,my*.28*pan,step)
    const maxZoom=phone.matches?1.6:Math.min(1.62,innerHeight/(room.offsetWidth*.257)*.772)
    const target=zoomed?maxZoom:1
    lens=ease(lens,target,step)
    if(Math.abs(lens-target)<.0005)lens=target
    const shift=.795*(lens-1)/(maxZoom-1)
    const dy=.795*(lens-1)+shift
    camera.position.set(x,.61+y,Z/lens)
    camera.setViewOffset(W,H,-x*lens,camera.position.y*lens-dy,W,H)
    if(shift!==prev||lens!==1){
      glass.style.setProperty('--dy',(shift/4.3*100)+'%')
      glass.style.setProperty('--lens',lens)
      prev=shift
    }
    for(const {pos,speed,o} of cars)o.position.x=((pos+t*speed)%31+31)%31-15.5
    lights.forEach((l,i)=>l.material.opacity=.2+.73*Math.pow(.5+.5*Math.cos(t*2.1+i*1.7),4))
    for(let i=0;i<count;i++){
      const [u,v,s]=drops[i],h=7-((v+t*s)%9)
      pos.set([u,h,-4.56,u-.006*s,h+s*.051,-4.56],i*6)
    }
    geo.attributes.position.needsUpdate=true
    lampLevel=ease(lampLevel,body.classList.contains('dim')?0:1,step)
    flame.material.opacity=.62*lampLevel
    bulbLight.intensity=16*lampLevel;deskLight.intensity=13*lampLevel
    lining.color.setRGB(.064+.936*lampLevel,.033+.39*lampLevel,.009+.044*lampLevel)
    bulb.color.setRGB(.16+.84*lampLevel,.116+.84*lampLevel,.069+.65*lampLevel)
    const glowLevel=$('.boot').hidden?1:3.3+Math.sin(t*10)
    psGlow.material.opacity=.31*glowLevel
    psFloor.intensity=.63*glowLevel;ledLight.intensity=1.05*glowLevel
    strip.color.setRGB(.03*glowLevel,.21*glowLevel,1)
    const a=still?1:Math.min(1,(time-spin)/2.05),lift=Math.sin(PI*a)**2
    pad.rotation.set(-.28+lift*.33,2*PI*(a*a*(3-2*a)),lift*.072,'YXZ')
    pad.position.set(0,F+.604+lift*.417,3.882+lift*.91)
    padShadow.material.opacity=1-lift*.82
    const n=activeNav()
    keyLights.forEach((l,i)=>l.material.opacity=i===n?.81:.05)
    const age=time-turning,wake=still?0:Math.max(0,1-age/3.6)
    head.rotation.y=.73+x*.32+Math.sin(age*4.4)*wake*1.08
    head.rotation.x=-.06-wake*.21+Math.sin(t*1.5)*.025
    eyes.forEach(e=>e.scale.y=t%5.2>5?.009:.071+wake*.04)
    eyeGlow.forEach(e=>e.material.opacity=.27+.7*wake)
    render.render(stage,camera)
  }
  let visible=true
  if(window.IntersectionObserver)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting}).observe(canvas)
  let lastState=''
  function loop(now){
    if(stopped)return
    requestAnimationFrame(loop)
    if(!visible||body.classList.contains('reader')||document.hidden)return
    const state=[body.className,activeNav(),reduced.matches].join()
    if(!dirty&&((reduced.matches&&state===lastState)||now-lastFrame<(phone.matches?50:32)))return
    dirty=false;lastState=state
    const delta=Math.min(.16,(now-lastFrame)*.001)
    lastFrame=now;time+=delta
    try{animate(delta)}catch(error){fallback();console.warn('Desk renderer stopped',error)}
  }
  canvas.className='world';canvas.setAttribute('aria-hidden','true')
  room.insertBefore(canvas,glass)
  resize();animate(.001)
  if(stopped||gl.isContextLost()){fallback();return null}
  body.classList.add('webgl')
  requestAnimationFrame(loop)
  return render
}

