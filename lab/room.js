// Three.js 0.180.0. Bundle with esbuild lab/room.js --bundle --format=esm --minify --outfile=lab/world.min.js
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

import {miniatures} from './miniatures.js'
import {waterfront} from './window.js'

export async function start({lab,$,body,phone,reduced,go,boot,zoom,view,text,activeNav}){
  const room=$('.scene'),glass=$('.glass'),tip=$('#objectTip')
  const canvas=document.createElement('canvas')
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'low-power'})
  if(!gl)return null
  const render=new T.WebGLRenderer({canvas,context:gl,antialias:true})
  const load=path=>new T.TextureLoader().loadAsync('lab/'+path+'.webp')
  const [city,walnut]=await Promise.all([load('city'),load('walnut')])
  city.colorSpace=T.SRGBColorSpace
  const stage=new T.Scene(),Z=11,H=9.41,W=16.72,F=-2.29
  stage.background=new T.Color(0x040813)
  const camera=new T.PerspectiveCamera(2*Math.atan(H/(2*Z))*180/Math.PI,W/H,.1,54)
  const PI=Math.PI,half=PI/2,V=(x,y,z)=>new T.Vector3(x,y,z)
  const put=(p,o,x=0,y=0,z=0)=>{p.add(o);o.position.set(x,y,z);return o}
  const group=(p,x,y,z)=>put(p,new T.Group(),x,y,z)
  const mat=(color,metalness=.02,roughness=.43,map=null)=>new T.MeshStandardMaterial({color,roughness,metalness,map})
  const flat=(color,map=null)=>new T.MeshBasicMaterial({color,map,toneMapped:false})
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
    const s=put(p,new T.Sprite(new T.SpriteMaterial({toneMapped:false,map:glow,color,opacity,blending:T.AdditiveBlending,depthWrite:false})),x,y,z)
    s.scale.set(size,size,1);return s
  }
  const pool=(p,x,y,z,w,d,opacity=1,color=0x020009)=>{
    const m=flat(color,glow);m.transparent=true;m.opacity=opacity;m.depthWrite=false
    const o=sheet(p,m,x,y+.004,z,w,d);o.rotation.x=-half;return o
  }
  const black=mat(0x111420,.28,.275), rubber=mat(0x25262d,.07,.52), alloy=mat(0x526173,.76,.27)
  const silver=mat(0xbec4c9,.83,.21),brass=mat(0xea9c55,.79,.25),white=mat(0xe7e7ea,.04,.33)
  const charcoal=mat(0x343441,.15,.34),amber=flat(0xffc26a),aqua=flat(0xb3fdff),ink=flat(0x050a12)
  const point=(p,x,y,z,c,n,d)=>put(p,new T.PointLight(c,n,d,1.8),x,y,z)
  // HDR softboxes give metal a distinct cool window and warm bench reflection.
  render.toneMapping=T.ACESFilmicToneMapping
  render.toneMappingExposure=1.05
  render.shadowMap.enabled=true
  render.shadowMap.type=T.PCFShadowMap
  render.shadowMap.autoUpdate=false
  render.shadowMap.needsUpdate=true
  const studio=new Float32Array(256*128*4)
  for(let j=0;j<128;j++)for(let i=0;i<256;i++){
    const u=i/256,v=j/128
    let light=[.019,.026,.05]
    if(v<.45)light=[.041,.024,.018]
    if(u>.116&&u<.377&&v>.46&&v<.735)light=i%10<2?[.1,.25,.8]:[.32,.71,1.92]
    if(u>.515&&u<.65&&v>.51&&v<.79)light=[2.9,1.45,.7]
    if(u>.728&&u<.84&&v>.75&&v<.805)light=[3.8,4.1,4.9]
    if(u>.89&&u<.916&&v>.42&&v<.7)light=[.36,1.8,5.0]
    if(u>.655&&u<.754&&v>.35&&v<.378)light=[1.1,.65,.32]
    studio.set([...light,1],(256*j+i)*4)
  }
  const environment=new T.DataTexture(studio,256,128,T.RGBAFormat,T.FloatType)
  environment.mapping=T.EquirectangularReflectionMapping
  environment.needsUpdate=true
  if(gl.getExtension('EXT_color_buffer_float')&&gl.getExtension('OES_texture_float_linear')){
    stage.environment=environment
    stage.environmentIntensity=.57
  }
  const skyfill=new T.HemisphereLight(0xb4ceff,0xffad88,.34);stage.add(skyfill)
  const key=put(stage,new T.DirectionalLight(0xf8ded6,1.02),-5,8,5)
  key.castShadow=true
  key.shadow.mapSize.setScalar(phone.matches?1024:2048)
  Object.assign(key.shadow.camera,{left:-10,right:10,bottom:-7,top:7,near:.12,far:28})
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias=.016;key.shadow.bias=-.00019;key.shadow.radius=3
  const rim=put(stage,new T.DirectionalLight(0x6196ff,1.42),8,7,-4)
  const monitorLight=point(stage,.1,-.57,1.37,0x3987ff,10,7)
  const windowLight=point(stage,-6,.3,-1.65,0x2287ff,14,5)
  point(stage,-4.4,.24,3.8,0xffab72,5.8,7)

  // A distant skyline, individual light trails, and rain on a nearer window.
  // Water beads sample the skyline through a small spherical normal.
  const skyline=flat(0x99b8e3,city)
  const skyImage=texture(2400,1350,()=>{})
  const pane={value:1},clock={value:0},frost={value:0}
  skyline.onBeforeCompile=s=>{
    s.uniforms.wet=pane;s.uniforms.seconds=clock;s.uniforms.frost=frost
    s.fragmentShader='uniform float wet,seconds,frost;\n'+s.fragmentShader.replace('#include <map_fragment>', `
      vec2 uv=vMapUv;
      vec2 cells=vec2(93.0,52.0);
      vec2 cell=floor(uv*cells);
      float noise=fract(sin(dot(cell,vec2(31.4,71.7)))*2131.133);
      vec2 d=fract(uv*cells)-vec2(.32+.34*noise,.5+.27*sin(noise*196.+seconds*.24));
      d.y*=.78;
      float radius=.06+.095*noise;
      float drop=wet*step(.47,noise)*(1.-smoothstep(radius*.75,radius,length(d)));
      float crystal=fract(sin(dot(floor(uv*vec2(1500.,900.)),vec2(37.2,19.4)))*1627.2);
      float chill=frost*smoothstep(.35,.461,abs(uv.x-.5)+crystal*.013+sin(uv.y*27.)*.011+sin(uv.y*137.)*.004);
      vec3 behind=texture2D(map,uv+d*.067*drop, .9-drop+chill*2.2).rgb;
      behind=mix(behind,vec3(.78,.9,1.),chill*(.15+.3*crystal));
      diffuseColor.rgb*=behind*(1.+drop*.55);
      diffuseColor.rgb+=vec3(.4,.63,.87)*drop*smoothstep(.4,.85,-d.y/radius)*.49;
    `)
  }
  sheet(stage,skyline,0,2.12,-9,31.6,17.8)
  for(const s of [1,-1])sheet(stage,skyline,31.6*s,2.12,-9,31.6,17.8)
  const street=group(stage,0,-1.30,-8.83)
  const cars=Array.from({length:96},(_,i)=>({pos:rand()*31,speed:(i%2?1:-1)*(.32+rand()*.34)}))
  const traffic=new T.BufferGeometry()
  const carCoords=new T.Float32BufferAttribute(cars.flatMap((o,i)=>[o.pos-15.5,i%2?.04:-.055,0]),3)
  traffic.setAttribute('position',carCoords)
  traffic.setAttribute('color',new T.Float32BufferAttribute(cars.flatMap((o,i)=>i%2?[1,.052,.02]:[1,.85,.59]),3))
  const tailLights=new T.Points(traffic,new T.PointsMaterial({vertexColors:true,map:glow,transparent:true,blending:T.AdditiveBlending,depthWrite:false,size:.19}))
  tailLights.frustumCulled=false;street.add(tailLights)
  const towers=[[-13.1,5.06],[-11.9,3.6],[-10.7,4.44],[12.1,6.19],[11.5,6.19],[14.4,7.21]]
  const lights=towers.map(([x,y])=>halo(stage,x,y,-8.8,.43,0xff3629))
  const count=610,pos=new Float32Array(count*6)
  const drops=Array.from({length:count},()=>[rand()*24-12,rand()*9,.15+rand()**3*3.6])
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage))
  const rainfall=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xabe4ff,transparent:true,opacity:.4,depthWrite:false}))
  rainfall.frustumCulled=false;stage.add(rainfall)
  for(const x of [-11.05,-4.75,4.75,11.05]){
    box(stage,black,x,3,-4.4,.25,12,.41)
    box(stage,alloy,x+.11,3,-4.16,.035,12,.055)
  }
  box(stage,black,0,-1.65,-4.1,70,.36,.67)
  box(stage,alloy,0,-1.48,-3.85,70,.054,.3)
  box(stage,rubber,0,-6.8,-4.18,70,10,.44)
  for(const s of [-1,1]){
    box(stage,charcoal,s*11.95,.5,9,.25,22,27)
    box(stage,black,s*11.72,-1.66,7,.25,.36,22)
  }
  const flecks=new T.BufferGeometry(),flakeCount=400
  const ice=new Float32Array(flakeCount*3)
  flecks.setAttribute('position',new T.BufferAttribute(ice,3))
  const snow=new T.Points(flecks,new T.PointsMaterial({color:0xe2f4ff,map:glow,transparent:true,size:.132,depthWrite:false}))
  snow.frustumCulled=false;stage.add(snow)
  const dustGeo=new T.BufferGeometry(),dustArray=new Float32Array(66*3)
  dustGeo.setAttribute('position',new T.BufferAttribute(dustArray,3))
  const motes=new T.Points(dustGeo,new T.PointsMaterial({color:0xffcf8e,map:glow,transparent:true,size:.041,opacity:.77,depthWrite:false,blending:T.AdditiveBlending}))
  motes.frustumCulled=false;stage.add(motes)
  const weatherLight={
    dawn:[0xffece7,1.82,0xffba89,1.53,0xd2dfff,.63,0xffeddd],
    day:[0xfff5e6,2.33,0xa9deff,1.81,0xddeeff,.93,0xffffff],
    dusk:[0xffbc91,1.27,0xff7135,2.48,0xc7b1fa,.41,0xffecdb],
    night:[0xf8ded6,1.02,0x6196ff,1.42,0xb4ceff,.34,0x99b8e3],
    snow:[0xd7eeff,1.41,0x97b3fa,2.18,0xc9e6ff,.7,0xe6f2ff]
  }
  let climate=''
  function atmosphere(t){
    if(climate!==lab.weather){
      climate=lab.weather
      const night=climate==='night'
      if(!night){
        const c=skyImage.image
        waterfront(c.getContext('2d'),c.width,c.height,climate);skyImage.needsUpdate=true
      }
      skyline.map=night?city:skyImage
      const [kc,ki,rc,ri,hc,hi,sky]=weatherLight[climate]
      skyline.color.set(sky);key.color.set(kc);key.intensity=ki
      rim.color.set(rc);rim.intensity=ri;skyfill.color.set(hc);skyfill.intensity=hi
      street.visible=rainfall.visible=night;lights.forEach(o=>o.visible=night)
      pane.value=night?1:0;snow.visible=climate==='snow';frost.value=snow.visible?1:0
      windowLight.color.set(night?0x2287ff:rc);windowLight.intensity=night?14:18
      monitorLight.intensity=night?11:6
      reflectedOnce=false
    }
    clock.value=t
    if(snow.visible){
      for(let i=0;i<flakeCount;i++){
        const [u,v,s]=drops[i]
        ice.set([u+.26*Math.sin(t*.85+i),7-(v+t*(s*.43+.41))%9,-4.77-.79*s],3*i)
      }
      flecks.attributes.position.needsUpdate=true
    }
    motes.material.opacity=.84*lampLevel
    for(let i=0;i<66;i++){
      const [u,v,s]=drops[i]
      dustArray.set([5.24+u*.16+.19*Math.cos(t*.47+i),2.88-((v+t*.09*s)%3.8),.2+s*.72],3*i)
    }
    dustGeo.attributes.position.needsUpdate=true
  }
  // A rough lacquered surface. Project a low-resolution mirror image onto the actual plane.
  walnut.colorSpace=T.SRGBColorSpace;walnut.anisotropy=4
  const wood=mat(0xe8ab80,.09,.495,walnut)
  wood.bumpMap=walnut;wood.bumpScale=.79;wood.roughnessMap=walnut;wood.roughness=.81
  const table=sheet(stage,wood,0,F,2.5,24,13)
  walnut.repeat.set(1.2,1.215)
  walnut.wrapS=walnut.wrapT=T.MirroredRepeatWrapping
  table.rotation.x=-half
  const mirror=new T.WebGLRenderTarget(phone.matches?384:832,phone.matches?208:448,{
    minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true
  })
  const reflected=camera.clone(),matrix=new T.Matrix4()
  const capture=()=>{
    reflected.position.copy(camera.position)
    reflected.position.y=2*F-camera.position.y
    reflected.setViewOffset(W,H,-camera.position.x,-4.1,W,H)
    reflected.updateMatrixWorld()
    matrix.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse)
    table.visible=false
    render.setRenderTarget(mirror)
    render.render(stage,reflected)
    render.setRenderTarget(null)
    table.visible=true
  }
  wood.customProgramCacheKey=()=>'lacquer'
  wood.onBeforeCompile=shader=>{
    shader.uniforms.uMirror={value:mirror.texture}
    shader.uniforms.uReflection={value:matrix}
    shader.vertexShader='uniform mat4 uReflection; varying vec4 projection;\n'+shader.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\nprojection = uReflection * modelMatrix * vec4(transformed,1.0);')
    shader.fragmentShader='uniform sampler2D uMirror; varying vec4 projection;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 q = projection.xy / projection.w * .5 + .5;
      float grain = texture2D(map,vMapUv).r;
      float grainB = texture2D(map,vMapUv + vec2(.0,.0021)).r;
      q.y += (grain-grainB)*.19;
      q.x += (grain-.16)*.032;
      vec3 shine = texture2D(uMirror, q, 1.5).rgb;
      float inside = 1.0 - smoothstep(.44,.5,max(abs(q.x-.5),abs(q.y-.5)));
      float grazing = pow(1.0-abs(dot(normal,normalize(vViewPosition))),2.0);
      outgoingLight = totalDiffuse * vec3(.98,.83,.78) + totalSpecular * .32 + shine * (.11+.28*grazing) * inside * (.57+grain*2.6);
      #include <opaque_fragment>
    `)
  }
  pool(stage,5.82,F,.45,4.5,4.7,.93)
  pool(stage,-5.7,F,.8,5.05,4.3,.99)
  pool(stage,0,F,-1.2,16,5,1)
  pool(stage,0,F,-.5,12,4.2,.96)
  for(const s of [-1,1]){
    line(stage,black,.052,[[0,F+.2,-.6],[s*2,F+.09,-.6],[s*3.6,F+.08,-1.35],[s*5.5,F+.08,-1.2],[s*6,F+.35,-.6]])
    line(stage,rubber,.031,[[0,F+.18,-.65],[s*2,F+.092,-1.3],[s*4.6,F+.067,-.58],[s*6,F+.06,-1.3],[s*10,F+.08,-.87]])
  }
  for(const [x,y,z,w,d,a] of [[-6,F+.005,1,4,2,.67],[6,F+.005,.6,3,3,.8],[0,F+.003,-.2,6,3,.88]]){
    pool(stage,x,y,z,w,d,a)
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

  box(monitor,alloy,0,-2.22,.005,.4,.016,.02)
  pool(stage,-3.35,F,.5,5.1,4,.29,0x133686)
  pool(stage,3.31,F,.49,4.85,3.9,.26,0x1844b5)
  // Articulated desk lamp, with a lit inner reflector.
  const lamp=group(stage,6.45,3.48,-.32);lamp.name='lamp'
  const bronze=mat(0x78533d,.56,.31)
  for(const z of [-.22,.22]){
    line(lamp,black,.059,[[0,.43,z],[1.65,1.12,z],[2.45,-1,z],[1.9,-5.45,z]])
    line(lamp,bronze,.032,[[0,.55,z],[1.63,1.24,z],[2.58,-1,z],[2.08,-5.45,z]])
    for(const [x,y] of [[1.65,1.12],[2.45,-1],[0,.48]])cyl(lamp,brass,x,y,z,.14,.098,'z')
  }
  const foot=group(lamp,1.99,F-3.48,0)
  pool(foot,0,0,0,3.7,3.1)
  cyl(foot,rubber,0,.053,0,1.02,.106)
  cyl(foot,brass,0,.115,0,1.006,.027)
  cyl(foot,black,0,.184,0,1.005,.13,'y',.89)
  cyl(foot,bronze,0,.26,0,.48,.047)
  cyl(foot,alloy,0,.36,0,.367,.2,'y',.343)
  cyl(foot,brass,-.517,.302,.394,.106,.1)
  cyl(foot,black,-.517,.372,.394,.098,.047)
  box(foot,silver,-.517,.399,.441,.022,.01,.068)
  const shade=group(lamp,0,0,0);shade.rotation.z=-.49;shade.rotation.x=.043
  cyl(shade,bronze,0,.59,0,.31,.56)
  for(let i=0;i<5;i++)cyl(shade,black,0,.51+i*.063,0,.321,.018)
  const profile=[[.97,-.33],[.99,-.3],[.98,-.26],[.955,-.24],[.91,-.112],[.825,.045],[.69,.2],[.545,.31],[.365,.393],[.323,.405],[.02,.41]]
  const peen=texture(384,160,(c,w,h)=>{
    c.fillStyle='#d9c2b0';c.fillRect(0,0,w,h)
    for(let k=0;k<16000;k++){
      c.fillStyle=rand()<.7?'#28180549':'#fff8eeab'
      c.fillRect(rand()*w,rand()*h,.2+rand()**7*3,.72)
    }
  })
  const lampPaint=mat(0x4a3740,.64,.32,peen)
  lampPaint.bumpMap=peen;lampPaint.bumpScale=.009
  mesh(shade,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),64),lampPaint)
  for(const [y,r,s] of [[-.32,.967,.028],[-.241,.95,.012],[.4,.322,.022],[.87,.31,.014]])
    ring(shade,brass,0,y,0,r,s).rotation.x=half
  for(let i=0;i<14;i++){
    const a=i*PI/7
    const rivet=cyl(shade,brass,Math.sin(a)*.948,-.21,Math.cos(a)*.948,.018,.019,'z',.018,6)
    rivet.rotation.set(half,0,-a,'YXZ')
  }
  const lining=flat(0xffbe64,texture(256,256,(c,w,h)=>{
    const paint=c.createRadialGradient(128,128,26,128,128,150)
    paint.addColorStop(0,'#ffffff');paint.addColorStop(.63,'#ffae6c');paint.addColorStop(1,'#713615')
    c.fillStyle=paint;c.fillRect(0,0,w,h)
    for(let k=0;k<6400;k++){c.fillStyle='#ef740a5a';c.fillRect(rand()*w,rand()*h,1,1)}
  })),bulb=flat(0xfff4ad)
  cyl(shade,lining,0,-.312,0,.953,.014)
  orb(shade,bulb,0,-.337,0,.266,.267,.266)
  const flame=halo(shade,-.1,-.47,.69,3.85,0xff882a,.69)
  const bulbAura=halo(shade,0,-.36,.45,1.55,0xffc356,.82)
  const bulbLight=point(shade,0,-.73,0,0xff9c46,20,8)
  const deskLight=point(stage,4.55,-.13,1.05,0xff994b,10,7.5)
  // Curved ventilated console. Both plates use a vertically swept profile.
  const ps=group(stage,6.05,F,.095);ps.name='console'
  ps.rotation.y=-.018;ps.scale.set(.965,.932,.96)
  pool(ps,0,0,0,4.8,4.6);pool(ps,0,.001,0,3.2,3.6)
  cyl(ps,black,0,.09,0,1.025,.18,'y',.95,64).scale.x=.81
  const strip=flat(0x69bdff)
  const curve=(s,v,u)=>s*(.361+.048*(1-v)**4+.174*v**8+.046*Math.sin(u*PI)+.076*Math.sin(PI*v+u*1.9))
  function skin(s,inside){
    const g=new T.BoxGeometry(.043,4.36,2.25,1,50,30)
    const pt=g.attributes.position
    for(let k=0;k<pt.count;k++){
      let x=pt.getX(k),y=pt.getY(k),z=pt.getZ(k),v=y/4.36+.5,u=z/2.25+.5
      const crown=(.28*u-.019*Math.sin(PI*u))*(v**5) - .057*(Math.abs(2*u-1)**18)*v**28+.083*(Math.abs(2*u-1)**16)*(1-v)**24
      if(inside)pt.setXYZ(k,curve(s,v,u)*.726+x*.66,.16+v*4.0+crown*.2,z*.925)
      else pt.setXYZ(k,curve(s,v,u)+x,.14+v*4.35+crown,z)
    }
    g.computeVertexNormals()
    return g
  }
  const plateTex=texture(256,512,(c,w,h)=>{
    c.fillStyle='#fbfbfb';c.fillRect(0,0,w,h)
    for(let i=0;i<27500;i++){
      c.fillStyle=rand()<.5?'#65708e13':'#ffffff4a'
      c.fillRect(rand()*w,rand()*h,1,1)
    }
    c.fillStyle='#676574';c.fillRect(0,h*.344,w,2)
    c.fillStyle='#ffffff';c.fillRect(0,h*.344+2,w,1)
  })
  const plates=mat(0xf8f6f9,.065,.35,plateTex)
  const piano=mat(0x141625,.61,.137)
  const vent=mat(0x15213d,.41,.29)
  box(ps,piano,0,2.17,-.045,.619,4.11,2.11,.125)
  for(const s of [-1,1]){
    mesh(ps,skin(s,false),plates)
    mesh(ps,skin(s,true),piano)
    for(let i=0;i<22;i++)box(ps,alloy,s*.296,4.034,-.97+i*.088,.085,.18,.043,.01)
    const a=Array.from({length:36},(_,i)=>{const v=i/35;return [curve(s,v,1)-s*.060,.16+4.02*v,1.105]})
    line(ps,vent,.043,a)
    line(ps,strip,.014,a.map(([a,b,c])=>[a,b,c+.044]))
    for(let i=0;i<17;i++){
      const [x,y]=a[18+i]
      box(ps,alloy,x-s*.056,y,1.10,.065,.026,.068,.008)
    }
    line(ps,strip,.013,[a[35],[s*.343,4.16,.81],[s*.335,4.156,.12],[s*.327,4.14,-.96]])
  }
  for(const [y,w,h] of [[.68,.042,.26],[1.43,.062,.124],[1.76,.091,.16]]){
    box(ps,silver,0,y,1.021,w,h,.015,.007);box(ps,ink,0,y,1.03,w*.66,h*.82,.014)
  }
  // Light bars glow towards the viewer without bleaching the side panels.
  const psBars=[-1,1].map(s=>{
    const bar=halo(ps,s*.338,3.55,1.22,.65,0x193aff,.77)
    bar.scale.set(.32,2.31,1)
    return bar
  })
  for(let i=0;i<2;i++)box(ps,alloy,0,.32+i*.17,1.03,.027,.112,.032,.012)
  box(ps,strip,0,.23,1.06,.029,.026,.014)
  const psGlow=halo(ps,0,4.16,1.26,1.63,0x1747ff,.46)
  const ledLight=point(ps,-.29,4.05,1.35,0x233cff,1.75,2.8)
  const psFloor=point(ps,.07,.212,1.39,0x063cff,.98,2.3)

  // Clear blue game cases with typeset spines.
  const shelf=group(stage,-5.72,F,.02);shelf.rotation.y=.068
  pool(shelf,0,0,.1,5.5,4.4)
  const plastic=mat(0x1247ae,.26,.153),sleeve=mat(0x0e1d3c,.09,.18)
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
    for(const s of [-1,1]){
      box(item,plastic,s*1.353,.0,.94,.044,.369,.029,.011)
      box(item,silver,s*1.335,0,.954,.011,.367,.012)
      box(item,plastic,0,s*.19,.92,2.7,.025,.074,.008)
      box(item,sleeve,s*1.424,0,.021,.016,.22,1.716,.007)
    }
    box(item,alloy,0,.209,.016,2.73,.011,1.68,.005)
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
    cyl(rover,alloy,s*.413,.797,.39,.049,.074)
    line(rover,s<0?red:brass,.019,[[s*.413,.81,.39],[s*.435,1.062,.35],[s*.18,1.096,.23],[0,.93,.15]])
  }
  box(rover,black,0,.74,-.12,1.31,.093,1.08,.025)
  for(const s of [-1,1]){
    for(const z of [-.56,.56]){
      const wheel=group(rover,s*.877,.345,z)
      pool(rover,s*.877,.001,z,.89,1.11)
      cyl(wheel,rubber,0,0,0,.33,.357,'x')
      for(let i=0;i<22;i++)for(const side of [-1,1]){
        const a=i*PI/11+side*.049
        const tread=box(wheel,rubber,side*.088,.321*Math.sin(a),.321*Math.cos(a),.176,.063,.049)
        tread.rotation.order='XYZ';tread.rotation.x=-a;tread.rotation.z=side*.24
      }
      ring(wheel,charcoal,s*.16,0,0,.258,.035).rotation.y=half
      for(let j=0;j<6;j++){
        const a=j*PI/3
        cyl(wheel,silver,s*.232,.106*Math.cos(a),.106*Math.sin(a),.018,.017,'x',.018,6)
      }
      cyl(wheel,silver,s*.186,0,0,.217,.025,'x')
      cyl(wheel,alloy,s*.209,0,0,.14,.03,'x')
      cyl(wheel,brass,s*.23,0,0,.073,.03,'x',.073,6)
      cyl(rover,silver,s*.596,.746,z,.043,.14,'y',.043,6)
    }
    for(let i=0;i<3;i++)box(rover,brass,s*(.5-i*.09),.51,.71,.035,.088,.048)
    line(rover,s<0?red:rubber,.028,[[s*.61,.77,-.23],[s*.56,1.09,-.36],[0,1.17,-.27],[s*.05,.89,.15]])
    box(rover,amber,s*.596,.635,.75,.114,.055,.03)
  }
  cyl(rover,brass,0,.97,.15,.106,.49)
  cyl(rover,alloy,0,1.096,.15,.232,.19)
  const head=group(rover,0,1.42,.15);head.rotation.y=.44
  box(head,white,0,0,0,1.21,.561,.563,.105)
  box(head,black,0,0,.266,1.097,.457,.118,.07)
  line(head,alloy,.021,[[-.43,.19,-.1],[-.44,.41,-.12],[-.54,.68,-.18]])
  const antenna=flat(0xffc26a)
  orb(head,antenna,-.54,.68,-.18,.051)
  const charge=halo(head,-.54,.68,-.18,.37,0x67ffe0,.01)
  for(const s of [-1,1]){
    cyl(rover,alloy,s*.527,.767,.537,.052,.067,'y',.052,6)
    box(rover,black,s*.527,.803,.537,.072,.009,.012)
    line(rover,s<0?red:alloy,.012,[[s*.386,.72,-.54],[s*.48,.92,-.43],[s*.29,1.021,-.21],[0,.936,.12]])
    for(const z of [-.56,.56]){
      cyl(rover,alloy,s*.739,.334,z,.089,.224,'x')
      ring(rover,brass,s*.69,.334,z,.103,.016).rotation.y=half
      for(let j=0;j<8;j++){
        const u=j*PI/4
        box(rover,alloy,s*1.078,.345+.167*Math.sin(u),z+.167*Math.cos(u),.017,.019,.069).rotation.x=-u
      }
    }
  }
  const nameplate=texture(320,76,(c,w,h)=>{
    c.fillStyle='#273149';c.fillRect(0,0,w,h)
    c.fillStyle='#ffdf9c';c.font='700 42px monospace';c.letterSpacing='5px';c.fillText('WHISPER',20,54)
    for(let k=0;k<5;k++)c.fillRect(258+k*8,13,k%2?2:5,48)
  })
  sheet(rover,flat(0xffffff,nameplate),0,.627,.748,.596,.139)
  for(const s of [-1,1]){
    cyl(head,alloy,s*.601,.005,0,.147,.068,'x')
    cyl(head,brass,s*.641,.005,0,.09,.022,'x')
    for(const t of [-1,1])cyl(head,silver,s*.489,t*.16,.332,.018,.021,'z',.018,6)
  }
  line(rover,black,.038,[[-.27,.77,-.31],[-.53,1.33,-.26],[-.34,1.55,-.27],[0,1.41,-.02]])
  box(rover,alloy,0,.438,.737,.72,.19,.068,.024)
  for(let i=0;i<6;i++)box(rover,black,-.227+i*.094,.438,.777,.048,.105,.014)
  const eyes=[],eyeGlow=[]
  for(const s of [-1,1]){
    cyl(head,alloy,s*.276,0,.336,.202,.069,'z')
    ring(head,silver,s*.276,0,.378,.165,.018)
    cyl(head,ink,s*.276,0,.38,.151,.038,'z')
    ring(head,alloy,s*.276,0,.396,.128,.018)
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
  box(pad,strip,0,.324,.228,.839,.342,.124,.058)
  const touch=new T.BoxGeometry(.804,.347,.098,16,10,1),pv=touch.attributes.position
  for(let n=0;n<pv.count;n++){
    const x=pv.getX(n),y=pv.getY(n)
    pv.setX(n,x*(.954+y*.26));pv.setZ(n,pv.getZ(n)-x*x*.11)
  }
  touch.computeVertexNormals()
  const touchButton=group(pad,0,.347,.271);touchButton.name='game'
  mesh(touchButton,touch,white)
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
    ring(stick,charcoal,0,0,.189,.122,.018)
    ring(stick,alloy,0,0,.039,.172,.009)
    cyl(stick,rubber,0,0,.183,.106,.024,'z')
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
  const book=group(stage,2.941,F+.022,4.072);book.rotation.y=.24;book.name='notebook'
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
    c.font='italic 23px Georgia'
    for(const [j,label] of ['s(t)  =  ( x, y, θ )','A   →   B   →   C','c(t)  ≠  0','Δt = t₂ − t₁'].entries()){
      c.fillText(label,520,70+j*55)
    }
    for(const [j,label] of ['A','B','C'].entries())c.fillText(label,[115,182,335][j],[332,249,122][j])
    c.beginPath();c.setLineDash([9,7])
    c.moveTo(48,170);c.quadraticCurveTo(173,129,408,387);c.stroke()
    c.fillStyle='#947867';c.fillRect(w/2-4,0,8,h)
  })
  const paper=mat(0xffebd2,0,.82,graph)
  for(let i=0;i<6;i++){
    const leaf=new T.PlaneGeometry(2.82,1.76,64,1)
    const v=leaf.attributes.position
    for(let n=0;n<v.count;n++){
      const x=v.getX(n)
      v.setZ(n,.087*Math.pow(1-Math.abs(x)/1.42,2)-.083*Math.exp(-Math.abs(x)*26))
    }
    leaf.computeVertexNormals()
    const page=mesh(book,leaf,i===5?paper:mat(i%2?0xc9ad89:0xf4e2c4),0,.05+i*.013,(i-5)*-.011)
    page.rotation.x=-half
  }
  const pen=group(book,.739,.192,.246);pen.rotation.y=1.14;pen.name='notebook'
  pool(pen,0,-.046,-.01,.29,1.99,.74)
  cyl(pen,black,0,0,0,.051,1.315,'z');cyl(pen,silver,0,0,.67,.054,.1,'z')
  cyl(pen,brass,0,0,-.747,.01,.19,'z',.051)
  box(pen,brass,0,.058,.452,.019,.015,.37,.005)
  for(let j=0;j<3;j++)cyl(pen,silver,0,0,-.56+j*.049,.053,.02,'z')
  // A small two-channel oscilloscope and an attached probe. The knob toggles the rain track.
  const scope=group(stage,-2.876,F+.49,3.93)
  scope.name='scope';scope.rotation.order='YXZ';scope.rotation.y=.31;scope.rotation.x=-.13
  const instrument=mat(0xa09d93,.37,.48),powder=mat(0x383f47,.3,.38)
  const glassGreen=mat(0x103132,.16,.11)
  pool(stage,-3.12,F,3.6,4.41,2.5,1)
  pool(stage,-3.12,F,3.7,3.3,1.67,.98)
  for(const x of [-.76,.76])for(const z of [-.383,.38])cyl(scope,rubber,x,-.446,z,.091,.124)
  box(scope,powder,0,0,0,2.03,.828,1.14,.09)
  for(let i=0;i<13;i++)box(scope,black,0,.416,-.37+i*.048,1.52,.009,.019,.004)
  box(scope,instrument,0,0,.534,2.01,.81,.12,.054)
  box(scope,powder,0,0,.595,1.922,.736,.028,.022)
  box(scope,black,-.354,0,.62,1.084,.671,.09,.067)
  box(scope,glassGreen,-.354,0,.67,1.009,.606,.034,.036)
  let trace,lastSweep=-1
  const raster=texture(432,244,c=>trace=c)
  sheet(scope,flat(0xf8fffd,raster),-.354,0,.689,.967,.565)
  const signal=halo(scope,-.4,0,.714,1.22,0x1ce0db,.125)
  const powerLed=flat(0xf8a440)
  const plot=(t,live)=>{
    const frame=lab.seen?1000+lab.paint:live?Math.floor(t*12):0
    if(lastSweep===frame)return
    lastSweep=frame
    const c=trace
    c.fillStyle='#05191f';c.fillRect(0,0,432,244)
    c.strokeStyle='#164047';c.lineWidth=2;c.beginPath()
    for(let i=0;i<15;i++){c.moveTo(i*31,0);c.lineTo(i*31,244);c.moveTo(0,i*31);c.lineTo(432,i*31)}
    c.stroke()
    if(lab.seen){
      c.drawImage($('#monitorWave'),0,31,432,169)
      c.fillStyle='#82ffda';c.font='bold 23px monospace'
      c.fillText('TX    '+lab.S.packets+'          '+lab.S.time.toFixed(1)+' s',11,27)
      c.fillStyle='#ffb679';c.fillText('RX    '+lab.S.received+'          '+(lab.playing?'RUN':'HOLD'),11,231)
      powerLed.color.set(lab.playing?0x6affda:0xf8a440)
      signal.material.opacity=lab.S.events.some(e=>lab.S.time-e.sent<.18)?.43:.13
      raster.needsUpdate=true
      return
    }
    c.lineWidth=3
    for(let i=0;i<2;i++){
      c.beginPath()
      for(let x=0;x<432;x+=2){
        const a=x*.047-frame*.19
        const y=86+81*i+(i===0?33*Math.sin(a)+7*Math.sin(3*a):19*Math.sin(a*1.37))+(live?Math.sin(a*13.11)*5:0)
        c.lineTo(x,y)
      }
      c.strokeStyle=i?'#ffa357':'#78ffe2';c.shadowColor=c.strokeStyle;c.shadowBlur=8;c.stroke()
    }
    c.shadowBlur=0;c.fillStyle='#a4dad6';c.font='bold 20px monospace'
    c.fillText('CH1    1.0 V        5 ms',10,24)
    c.fillText(live?'AUDIO     RUN':'CH2    0.5 V',10,235)
    raster.needsUpdate=true
    powerLed.color.set(live?0x6affda:0xf8a440)
    signal.material.opacity=live?.29:.11
  }
  const lettering=texture(404,390,(c,w,h)=>{
    c.fillStyle='#363b42';c.fillRect(0,0,w,h)
    c.fillStyle='#e0e5e8';c.font='bold 24px monospace'
    c.fillText(' VOLTS / DIV',7,34);c.fillText('TIME',272,34)
    c.fillText('CH 1',23,224);c.fillText('CH 2',146,224);c.fillText('AUDIO',272,224)
    for(let i=0;i<3;i++){
      c.beginPath()
      for(let k=0;k<20;k++){
        const a=k*.314
        c.moveTo(70+i*127+Math.cos(a)*60,109+Math.sin(a)*60)
        c.lineTo(70+i*127+Math.cos(a)*53,109+Math.sin(a)*53)
      }
      c.strokeStyle='#e7e7d9';c.lineWidth=2;c.stroke()
    }
  })
  sheet(scope,flat(0xc7c7c7,lettering),.553,-.014,.613,.718,.634)
  for(let i=0;i<3;i++){
    const x=.32+i*.225
    cyl(scope,black,x,.131,.63,.091,.047,'z')
    cyl(scope,silver,x,.131,.683,.073,.112,'z')
    cyl(scope,instrument,x,.131,.741,.061,.009,'z')
    box(scope,black,x,.157,.751,.009,.048,.009).rotation.z=i*.8-.85
    cyl(scope,alloy,x,-.163,.65,.072,.102,'z')
    cyl(scope,i===2?powerLed:black,x,-.163,.705,.049,.03,'z')
  }
  for(const s of [-1,1])for(const j of [-1,1])cyl(scope,silver,s*.925,j*.337,.622,.015,.02,'z',.015,6)
  cyl(scope,rubber,.32,-.163,.77,.058,.208,'z')
  line(scope,rubber,.024,[[.32,-.163,.78],[.327,-.212,.943],[.12,-.421,1.03],[-.48,-.606,1.13],[-1.42,-.652,1.24],[-1.87,-.56,.37]])
  line(stage,black,.042,[[-7,F+.05,2.5],[-5.2,F+.08,2.26],[-4.3,F+.08,3.87],[-6,F+.08,4],[-7.2,F+.05,2.62]])
  const reel=group(stage,3.54,F,1.82);reel.name='reel'
  pool(reel,0,0,0,1.34,1.31)
  for(const y of [.045,.412])cyl(reel,brass,0,y,0,.265,.042)
  for(let i=0;i<14;i++)cyl(reel,silver,0,.075+.024*i,0,.212,.021)
  cyl(reel,rubber,0,.434,0,.12,.023)
  // Batch static geometry by material and by picking/animation boundary.
  stage.updateMatrixWorld(true)
  const chunks=new Map()
  stage.traverse(o=>{
    if(!o.isMesh||!o.material.isMeshStandardMaterial||o===table)return
    let parent=o.parent
    while(parent!==stage&&!parent.name&&parent!==head)parent=parent.parent
    const id=parent.id+'-'+o.material.id
    if(!chunks.has(id))chunks.set(id,{parent,meshes:[]})
    chunks.get(id).meshes.push(o)
  })
  for(const {parent,meshes} of chunks.values()){
    if(meshes.length<=1)continue
    const inverse=parent.matrixWorld.clone().invert()
    const gs=meshes.map(m=>{
      const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
      return g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,m.matrixWorld))
    })
    const combined=mergeGeometries(gs,false)
    gs.forEach(g=>g.dispose())
    if(!combined)continue
    mesh(parent,combined,meshes[0].material)
    meshes.forEach(m=>{m.removeFromParent();m.geometry.dispose()})
  }
  stage.traverse(o=>{
    if(!o.material?.isMeshStandardMaterial)return
    o.receiveShadow=true
    if(o!==table)o.castShadow=true
  })
  // The moving objects have their own soft contact shadows.
  for(const g of [pad,head])g.traverse(o=>o.castShadow=false)
  const updateBoard=miniatures({lab,book,box,group,cyl,flat,mat,texture,mesh,pool,sheet,pen,scene:stage,camera,V})
  const tableView=$('#tableView')
  let onBoard=false,arrivedAt=0,trailFrame=-1
  const cleanPage=document.createElement('canvas')
  cleanPage.width=896;cleanPage.height=550
  cleanPage.getContext('2d').drawImage(graph.image,0,0)
  function traceNotebook(){
    if(!lab.seen||lab.paint===trailFrame)return
    trailFrame=lab.paint
    const c=graph.image.getContext('2d')
    c.drawImage(cleanPage,0,0);c.fillStyle='#f0dbba';c.fillRect(19,84,410,403)
    c.drawImage($('#map2D'),27,115,395,274)
    c.fillStyle='#513d45';c.font='italic 27px Georgia'
    c.fillText('t = '+lab.S.time.toFixed(1)+' s     /     '+lab.S.arrived+' of '+lab.S.bots.length,46,451)
    graph.needsUpdate=true
  }
  let reflectedOnce=false,oldLamp=true
  const pointer=new T.Vector2(),ray=new T.Raycaster()
  const labels={
    scope:['Sound','声音'],notebook:['Robot playground','多机器人实验场'],game:["Play Don't Shout!","玩 Don't Shout!"],
    console:['Power on · Research library','开机 · 研究库'],lamp:['Desk lamp','台灯'],reader:['Reading view','阅读模式'],
    pad:['Spin controller','旋转手柄'],robot:['Whisper · Robot lab','Whisper · 实验场'],
    nav0:['About','简介'],nav1:['Research library','研究库'],nav2:['Notes','笔记'],nav3:['Contact','联系']
  }
  let turning=-10,spin=-10,time=0,mx=0,my=0,x=0,y=0,lens=1,prev=0,lastFrame=0,lampLevel=1
  const hit=e=>{
    const b=canvas.getBoundingClientRect()
    pointer.set((e.clientX-b.left)*2/b.width-1,1-(e.clientY-b.top)*2/b.height)
    ray.setFromCamera(pointer,camera)
    const nearest=ray.intersectObjects([ps,lamp,monitor,shelf,pad,book,scope],true)
    for(const {object} of nearest){
      if(object.isSprite||object.material.transparent)continue
      let target=object
      while(target&&!target.name)target=target.parent
      if(target?.name==='reel')return ''
      if(target?.name)return target.name.replace('box','nav')
    }
    return ''
  }
  const clearTip=()=>{tip.hidden=true;canvas.style.cursor=''}
  // Each viewpoint orbits a physical target. Keep the camera clear of the desk and panel.
  const stations=[
    {title:['Camera rover','双目探索车'],at:[-5.73,-.27,.05],distance:4.18,yaw:.25,pitch:.299},
    {title:['Oscilloscope','示波器'],at:[-2.89,-1.82,3.97],distance:2.29,yaw:.54,pitch:.38},
    {title:['Controller','游戏手柄'],at:[0,-1.695,3.92],distance:2.47,yaw:-.34,pitch:.37},
    {title:['Research notebook','研究笔记本'],at:[2.94,-2.13,4.07],distance:3.06,yaw:.36,pitch:1.04},
    {title:['PS5','PS5 主机'],at:[5.96,.21,0],distance:7.72,yaw:-.45,pitch:.13}
  ]
  const background=flat(0xffffff,texture(1280,660,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,h)
    g.addColorStop(0,'#030919');g.addColorStop(.6,'#0a2b66');g.addColorStop(1,'#2660e0')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<60;i++){
      c.lineWidth=i%8?1:3;c.strokeStyle='#65aeff55'
      c.beginPath();c.moveTo(0,420+i*3)
      c.bezierCurveTo(414,820,900,635+i*5,1280,125+i*3);c.stroke()
    }
    c.font='600 72px Arial';c.fillStyle='#dceaff';c.fillText('Zhensheng Xian',88,313)
    c.font='600 21px Arial';c.fillStyle='#94edff';c.fillText('M U L T I - R O B O T   A U T O N O M Y',92,215)
    c.font='89px Arial';c.fillStyle='#c8edff';c.fillText('△   ○',886,248);c.fillText('□   ×',886,371)
  }))
  const face=sheet(monitor,background,0,0,.011,8.41,4.31);face.visible=false
  let station=-1,yaw=0,pitch=0,range=1,drag=null,aim=V(0,0,0)
  const orbit=V(0,0,0),look=V(0,0,0)
  function visit(i){
    const first=station===-1
    station=(i+stations.length)%stations.length
    const s=stations[station]
    yaw=s.yaw;pitch=s.pitch;range=1;dirty=true
    $('#objectName').textContent=text(...s.title)
    $('#previous').setAttribute('aria-label',text('Previous object','上一个物件'))
    $('#next').setAttribute('aria-label',text('Next object','下一个物件'))
    if(first){
      clearTip()
      $('#closer').setAttribute('aria-label',text('Zoom in','放大'))
      $('#further').setAttribute('aria-label',text('Zoom out','缩小'))
      if(body.classList.contains('zoomed'))zoom()
      canvas.style.cursor=''
      body.classList.add('touring')
      $('#inspection').hidden=false;$('#tour').setAttribute('aria-expanded','true')
      $('#next').focus({preventScroll:true})
      face.visible=true;resize()
      aim.set(0,.7,0)
      if(phone.matches)room.scrollIntoView({block:'center'})
    }
    if(station===0)turning=time-2.4
  }
  function leave(focus=true){
    if(station<0)return
    station=-1;dirty=true;drag=null
    camera.rotation.set(0,0,0);face.visible=false
    body.classList.remove('touring');resize()
    $('#inspection').hidden=true;$('#tour').setAttribute('aria-expanded','false')
    if(focus)$('#tour').focus({preventScroll:true})
    if(phone.matches)window.scrollTo(0,0)
  }
  const zoomObject=d=>{range=T.MathUtils.clamp(range+d,.76,1.26);dirty=true}
  $('#closer').onclick=()=>zoomObject(-.1)
  $('#further').onclick=()=>zoomObject(.1)
  $('#tour').onclick=()=>visit(0)
  $('#endTour').onclick=()=>leave()
  $('#previous').onclick=()=>visit(station-1)
  $('#next').onclick=()=>visit(station+1)
  document.querySelector('header').addEventListener('click',()=>leave(false),true)
  window.addEventListener('keydown',e=>{
    if(station<0||e.altKey||e.metaKey||e.ctrlKey)return
    if(e.key==='Escape')leave()
    else if(e.key==='ArrowLeft'||e.key==='ArrowRight')visit(station+(e.key==='ArrowLeft'?-1:1))
    else if(['ArrowUp','ArrowDown','+','-'].includes(e.key)){
      zoomObject(['ArrowUp','+'].includes(e.key)?-.1:.1)
    }else return
    e.preventDefault()
  })
  canvas.addEventListener('pointerdown',e=>{
    if(station<0)return
    canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId}
  })
  canvas.addEventListener('lostpointercapture',()=>{drag=null})
  canvas.addEventListener('pointermove',e=>{
    if(station<0||!drag||drag.id!==e.pointerId)return
    const speed=2.5/canvas.clientWidth
    yaw=T.MathUtils.clamp(drag.yaw+(drag.x-e.clientX)*speed,-.91,.91)
    pitch=T.MathUtils.clamp(drag.pitch+(e.clientY-drag.y)*speed,.044,1.28)
    dirty=true
  })
  canvas.addEventListener('wheel',e=>{
    if(station<0||phone.matches||e.ctrlKey)return
    e.preventDefault()
    zoomObject(Math.sign(e.deltaY)*.055)
  },{passive:false})
  function closeUp(dt,still){
    const ratio=canvas.clientWidth/Math.max(1,canvas.clientHeight)
    const fit=Math.max(1,[.985,1.43,1.41,1.41,.85][station]/ratio)
    const s=stations[station],a=s.distance*range*fit,k=still?1:1-Math.exp(-dt*6.8)
    look.fromArray(s.at)
    orbit.setFromSphericalCoords(a,half-pitch,yaw).add(look)
    orbit.y=Math.max(orbit.y,F+.24)
    if(station===0)orbit.z=Math.max(orbit.z,1.8)
    if(station===4){orbit.x=Math.min(orbit.x,7.85);orbit.z=Math.max(orbit.z,2.5)}
    camera.clearViewOffset()
    camera.aspect=ratio;camera.updateProjectionMatrix()
    camera.position.lerp(orbit,k)
    aim.lerp(look,k)
    camera.lookAt(aim)
  }
  document.addEventListener('pointermove',e=>{
    if(station>=0||lab.active)return clearTip()
    if(phone.matches||e.pointerType==='touch'||!body.classList.contains('webgl'))return
    mx=e.clientX/innerWidth*2-1;my=1-e.clientY/innerHeight*2
    if(e.target!==canvas||body.classList.contains('reader'))return clearTip()
    const id=hit(e)
    canvas.style.cursor=id==='monitor'?'zoom-in':id?'pointer':''
    if(!labels[id]){tip.hidden=true;return}
    tip.textContent=id==='scope'&&(lab.seen||phone.matches)?text('Inspect signal','查看波形'):text(...labels[id]);tip.hidden=false
    tip.style.left=Math.max(12+tip.offsetWidth/2,Math.min(innerWidth-tip.offsetWidth/2-12,e.clientX))+'px'
    tip.style.top=Math.max(65,e.clientY-5)+'px'
  },{passive:true})
  canvas.addEventListener('pointerleave',clearTip)
  canvas.addEventListener('click',e=>{
    if(station>=0||lab.active)return
    const id=hit(e)
    clearTip()
    if(id==='monitor')phone.matches?glass.scrollIntoView({behavior:reduced.matches?'instant':'smooth'}):zoom()
    if(id==='console'){boot();turning=-10}
    if(id==='scope')phone.matches||lab.seen?visit(1):$('#audio').click()
    if(id==='pad')spin=time
    if(id==='game')lab.open(true)
    if(id==='notebook')lab.open(false)
    if(id==='robot'){
      turning=time
      const hash=location.hash
      setTimeout(()=>{if(location.hash===hash&&station<0&&!lab.active&&!body.classList.contains('reader'))lab.open(false)},reduced.matches?0:315)
    }
    if(id==='lamp')$('.lamp').click()
    if(id==='reader')view()
    if(id.startsWith('nav'))go(+id.slice(-1))
  })
  let stopped=false,dirty=true
  const fallback=()=>{
    leave(false);stopped=true;body.classList.remove('webgl');clearTip()
    canvas.remove();lab.redraw();glass.style.removeProperty('--dy');glass.style.removeProperty('--lens')
  }
  canvas.addEventListener('webglcontextlost',fallback)
  const resize=()=>{
    if(body.classList.contains('reader')||stopped)return
    const w=Math.ceil(Math.min(phone.matches?1200:2230,(onBoard?tableView:room).offsetWidth*Math.min(1.7,devicePixelRatio)))
    const aspect=(onBoard||station>=0)&&canvas.clientWidth?canvas.clientHeight/canvas.clientWidth:H/W
    const h=Math.round(w*aspect)
    if(canvas.width!==w||canvas.height!==h)render.setSize(w,h,false)
    dirty=true
  }
  if(window.ResizeObserver){
    const observer=new ResizeObserver(resize);observer.observe(room);observer.observe(tableView)
  }
  addEventListener('resize',resize,{passive:true})
  const ease=(v,n,s)=>v+(n-v)*s
  let lastAttention=performance.now(),celebration=-10,success=-1
  const attention=()=>{lastAttention=performance.now()}
  for(const type of ['pointermove','keydown','pointerdown'])document.addEventListener(type,attention,{passive:true})
  function act(t,still,step){
    const age=time-turning,wake=still?0:Math.max(0,1-age/2.4)
    const night=lab.weather==='night'
    const sleepy=!still&&station<0&&!lab.active&&performance.now()-lastAttention>(night?23000:36000)
    const observing=activeNav()===1||lab.active
    if(lab.celebrate!==success&&!lab.active){
      success=lab.celebrate;celebration=time
    }
    const phase=Math.min(1,(time-celebration)/1.49)
    const happy=still?0:Math.sin(PI*phase)**2
    rover.rotation.y=-.53+(still?0:PI*2*phase*phase*(3-2*phase))
    const recoil=age<.7&&!still?Math.sin(PI*age/.7)**2:0
    rover.position.z=.035-recoil*.121
    rover.position.x=.065*recoil
    const tilt=station===0?.64+yaw*.57:observing?1.48:.75+mx*.53
    head.rotation.y=ease(head.rotation.y,still?.74:tilt+Math.sin(age*6.4)*wake*.57,step)
    head.rotation.x=ease(head.rotation.x,sleepy?.32:still?-.05:-.073-wake*.27-happy*.16-(observing?.102:my*.23)+Math.sin(t*1.51)*.031,step)
    head.rotation.z=ease(head.rotation.z,sleepy?-.13:still?0:Math.sin(t*3.19)*wake*.21+happy*.19,step)
    eyes.forEach((e,i)=>{
      e.scale.y=ease(e.scale.y,sleepy||t%5.21>5.02?.011:.078+wake*.038+happy*.016,step)
      e.scale.x=sleepy?.084:.054
      e.position.x=(i?1:-1)*.276+(still||sleepy?0:mx*.032)
    })
    eyeGlow.forEach(e=>e.material.opacity=sleepy?.02:.34+.62*wake+.41*happy)
    antenna.color.set(sleepy&&night?0x61ffd5:lab.S.complete?0x92ffd2:0xffc26a)
    charge.material.opacity=sleepy&&night?.42+.35*Math.sin(t*2.15):.01
  }
  function animate(delta){
    const still=reduced.matches,zoomed=body.classList.contains('zoomed')
    const paperMode=body.classList.contains('to-paper')||body.classList.contains('from-paper')
    if(onBoard!==lab.active){
      onBoard=lab.active
      if(onBoard){
        clearTip();tableView.append(canvas);arrivedAt=time
        graph.image.getContext('2d').drawImage(cleanPage,0,0);graph.needsUpdate=true
        face.visible=true;canvas.style.cursor=''
      }else{
        room.insertBefore(canvas,glass);camera.up.set(0,1,0);camera.rotation.set(0,0,0)
        face.visible=false;trailFrame=-1;reflectedOnce=false
      }
      resize();lab.redraw()
    }
    if(onBoard||paperMode){
      if(!climate)atmosphere(0)
      pad.visible=!onBoard;reel.visible=!onBoard;padShadow.visible=!onBoard
      camera.clearViewOffset();camera.aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);camera.updateProjectionMatrix()
      updateBoard(delta,still,!still&&(paperMode||time-arrivedAt<.76),paperMode)
      if(station<0)face.visible=true
      render.render(stage,camera);return
    }
    pad.visible=reel.visible=padShadow.visible=true
    updateBoard(delta,still,false)
    if(station<0&&face.visible){camera.up.set(0,1,0);camera.rotation.set(0,0,0);face.visible=false}
    traceNotebook()
    const pan=still||phone.matches||zoomed?0:1
    const t=still?0:time,step=still?1:1-Math.exp(-delta*7)
    x=ease(x,mx*.66*pan,step);y=ease(y,my*.28*pan,step)
    const maxZoom=phone.matches?1.6:Math.min(1.62,innerHeight/(room.offsetWidth*.257)*.772)
    const target=zoomed?maxZoom:1
    lens=ease(lens,target,step)
    if(Math.abs(lens-target)<.0005)lens=target
    const shift=.795*(lens-1)/(maxZoom-1)
    const dy=.795*(lens-1)+shift
    if(station>=0)closeUp(delta,still)
    else{
      camera.position.set(x,.61+y,Z/lens)
      camera.setViewOffset(W,H,-x*lens,camera.position.y*lens-dy,W,H)
    }
    if(shift!==prev||lens!==1){
      glass.style.setProperty('--dy',(shift/4.3*100)+'%')
      glass.style.setProperty('--lens',lens)
      prev=shift
    }
    atmosphere(t)
    for(let i=0;i<cars.length;i++){
      const {pos,speed}=cars[i]
      carCoords.setX(i,((pos+t*speed)%31+31)%31-15.5)
    }
    carCoords.needsUpdate=true
    lights.forEach((l,i)=>l.material.opacity=.2+.73*Math.pow(.5+.5*Math.cos(t*2.1+i*1.7),4))
    for(let i=0;i<count;i++){
      const [u,v,s]=drops[i],h=7-((v+t*s)%9)
      pos.set([u,h,-4.56,u-.006*s,h+s*.051,-4.56],i*6)
    }
    geo.attributes.position.needsUpdate=true
    lampLevel=ease(lampLevel,body.classList.contains('dim')?0:1,step)
    flame.material.opacity=.71*lampLevel;bulbAura.material.opacity=.87*lampLevel
    bulbLight.intensity=15*lampLevel;deskLight.intensity=9*lampLevel
    lining.color.setRGB(.061+.94*lampLevel,.039+.66*lampLevel,.015+.3*lampLevel)
    bulb.color.setRGB(.16+.84*lampLevel,.116+.84*lampLevel,.069+.65*lampLevel)
    plot(t,$('#audio').getAttribute('aria-pressed')==='true')
    const glowLevel=$('.boot').hidden?1:3.3+Math.sin(t*10)
    psGlow.material.opacity=.46*glowLevel
    psFloor.intensity=.91*glowLevel;ledLight.intensity=1.05*glowLevel
    strip.color.setRGB(.033*glowLevel,.182*glowLevel,1)
    psBars.forEach(b=>b.material.opacity=.77*glowLevel)
    const a=still?1:Math.min(1,(time-spin)/2.05),lift=Math.sin(PI*a)**2
    pad.rotation.set(-.28+lift*.33,2*PI*(a*a*(3-2*a)),lift*.072,'YXZ')
    pad.position.set(0,F+.604+lift*.417,3.882+lift*.91)
    padShadow.material.opacity=1-lift*.82
    const n=activeNav()
    keyLights.forEach((l,i)=>l.material.opacity=i===n?.81:.05)
    act(t,still,step)
    if(lab.seen){
      const b=lab.S.bots[0],d=b.dir
      sticks[0].rotation.x=b.done?0:d===13?.19:d===-13?-.19:0
      sticks[0].rotation.y=b.done?0:d===1?.19:d===-1?-.19:0
      strip.color.set(lab.S.complete?0x5affbf:lab.playing?0x56ddff:0xffad5e)
    }
    const lit=!body.classList.contains('dim')
    if(!reflectedOnce||(oldLamp!==lit&&Math.abs(lampLevel-Number(lit))<.02)){
      capture();reflectedOnce=true;oldLamp=lit
    }
    render.render(stage,camera)
  }
  let visible=true
  if(window.IntersectionObserver)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting}).observe(canvas)
  let lastState=''
  function loop(now){
    if(stopped)return
    requestAnimationFrame(loop)
    if((!visible&&!lab.active&&!onBoard)||body.classList.contains('reader')||document.hidden)return
    const state=[body.className,activeNav(),reduced.matches,lab.weather,lab.top,lab.paint,$("#audio").getAttribute("aria-pressed")].join()
    if(!dirty&&((reduced.matches&&state===lastState)||now-lastFrame<(phone.matches?50:32)))return
    dirty=false;lastState=state
    const delta=Math.min(.16,(now-lastFrame)*.001)
    lastFrame=now;time+=delta
    try{animate(delta)}catch(error){fallback();console.warn('Desk renderer stopped',error)}
  }
  canvas.className='world';canvas.setAttribute('aria-hidden','true')
  room.insertBefore(canvas,glass)
  camera.position.set(0,.61,Z)
  resize();animate(.001)
  if(stopped||gl.isContextLost()){fallback();return null}
  body.classList.add('webgl')
  requestAnimationFrame(loop)
  return render
}

