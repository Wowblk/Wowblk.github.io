// Notebook coordinates use meters. One meter on the page is 0.183 desk units.
import * as T from 'three'
export function miniatures({lab,book,box,group,cyl,flat,mat,texture,mesh,pool,sheet,pen,scene,camera,V}){
  const S=lab.S,unit=.183;
  const root=group(book,0,.211,0);
  root.scale.setScalar(unit);
  const cover=mat(0x223245,.36,.42),edge=mat(0xc59557,.78,.28),stone=mat(0x374e65,.27,.37);
  const dark=mat(0x172334,.23,.48),tire=mat(0x161923,.04,.81),ivory=mat(0xfff1dc,.03,.33);
  const lamp=flat(0xa6ffff),gold=mat(0xfaaa29,.45,.25),lemon=flat(0xffed86);
  const paperTexture=new T.CanvasTexture(document.querySelector('#map2D'));
  paperTexture.colorSpace=T.SRGBColorSpace;paperTexture.anisotropy=2;paperTexture.generateMipmaps=false;paperTexture.minFilter=T.LinearFilter;
  const paper=flat(0xfffcf4,paperTexture);
  box(root,cover,0,-.196,0,13.5,.33,9.5,.13);
  box(root,edge,0,-.075,0,13.37,.079,9.37,.034);
  box(root,ivory,0,-.046,0,13.22,.083,9.22,.03);
  sheet(root,paper,0,.001,0,13,9).rotation.x=-Math.PI/2;
  const blocks=[],robots=[],tokens=[];
  const place=(o,k)=>{o.position.x=S.X(k)-6;o.position.z=S.Y(k)-4};
  // Instanced fixtures keep draw calls independent of the obstacle and fleet counts.
  const batches=new Map(),proto=group(new T.Group(),0,0,0);
  const fixtures=[];
  function assemble(host,build){
    const parts=group(proto,0,0,0);
    build(parts);parts.updateMatrixWorld(true);
    parts.traverse(o=>{
      if(!o.isMesh)return;
      const p=o.geometry.parameters;
      const key=o.material.id+'-'+o.geometry.type+'-'+JSON.stringify(p);
      if(!batches.has(key))batches.set(key,{geometry:o.geometry,material:o.material,list:[]});
      const batch=batches.get(key);
      if(batch.geometry!==o.geometry)o.geometry.dispose();
      batch.list.push({host,local:o.matrixWorld.clone()});
    });
    parts.removeFromParent();
  }
  for(let i=0;i<18;i++){
    const g=group(root,0,0,0);blocks.push(g);
    assemble(g,p=>{
      box(p,cover,0,.15,0,.87,.3,.87,.046);
      box(p,stone,0,.35,0,.81,.22,.81,.039);
      box(p,cover,0,.459,0,.62,.017,.62,.008);
      for(let n=-1;n<=1;n++)box(p,edge,n*.16,.48,0,.069,.022,.36).rotation.y=-.36;
      for(const s of [-1,1])box(p,edge,0,.24,s*.438,.52,.045,.018);
    });
  }
  for(let i=0;i<2;i++){
    const g=group(root,0,0,0);tokens.push(g);
    assemble(g,p=>{
      box(p,gold,0,.18,0,.42,.28,.58,.055);
      box(p,dark,0,.19,-.316,.22,.19,.065);
      box(p,lemon,0,.334,0,.079,.03,.29);
      box(p,lemon,0,.334,0,.28,.031,.08);
    });
  }
  // Wheels rotate about the axle. Opposite pairs of feet share a trot phase.
  for(let i=0;i<8;i++){
    const pivot=group(root,0,0,0),chassis=group(pivot,0,0,0),legs=[];
    const paint=mat(['#ff8a2b','#18adbd','#ac8bea','#43bd86','#e95366','#528cea','#dfa345','#cc62aa'][i],.08,.26);
    const dog=i%2===1;
    const number=texture(96,96,c=>{
      c.fillStyle='#111f33';c.fillRect(0,0,96,96);
      c.fillStyle='white';c.font='bold 78px Arial';c.textAlign='center';c.fillText(i+1,48,76);
    });
    const tag=sheet(pivot,flat(0xffffff,number),0,dog?.545:.45,-.056,.235,.235);
    tag.rotation.x=-Math.PI/2;
    const shade=pool(pivot,0,.002,.04,1.26,1.1,.86,0x170d0a);
    robots.push({pivot,chassis,legs,tag,shade,dog});
    assemble(chassis,p=>{
      box(p,dark,0,dog?.315:.2,0,dog?.36:.53,.16,.63,.046);
      box(p,paint,0,dog?.412:.318,0,dog?.39:.58,.245,.626,.061);
      box(p,ivory,0,dog?.49:.373,.257,dog?.36:.47,.18,.23,.046);
      box(p,dark,0,dog?.50:.372,.367,dog?.32:.422,.13,.07,.026);
      for(const s of [-1,1]){
        box(p,lamp,s*.086,dog?.51:.381,.407,.05,.06,.024,.01);
        box(p,ivory,s*(dog?.189:.286),dog?.459:.338,-.12,.018,.078,.22);
      }
    });
    for(const side of [-1,1])for(const end of [-1,1]){
      const leg=group(pivot,side*(dog?.239:.318),dog?.32:.147,end*.207);
      legs.push({leg,sign:side*end});
      assemble(leg,p=>{
        if(dog){
          cyl(p,dark,0,0,0,.083,.139,'x',.083,12);
          box(p,ivory,0,-.089,-.042,.105,.23,.092,.023).rotation.x=.46;
          box(p,paint,0,-.214,-.029,.096,.18,.077,.015).rotation.x=-.52;
          box(p,dark,0,-.28,.014,.135,.081,.135,.02);
        }else{
          cyl(p,tire,0,0,0,.14,.15,'x',.14,16);
          cyl(p,ivory,.081*side,0,0,.084,.025,'x',.084,12);
          cyl(p,paint,.1*side,0,0,.047,.023,'x',.047,8);
          for(let j=0;j<4;j++)box(p,dark,0,0,0,.156,.285,.039).rotation.x=j*.7854;
        }
      });
    }
  }
  for(const batch of batches.values()){
    const inst=new T.InstancedMesh(batch.geometry,batch.material,batch.list.length);
    root.add(inst);inst.frustumCulled=false;
    fixtures.push({...batch,inst});
  }
  const inverse=new T.Matrix4(),m=new T.Matrix4();
  function stamp(){
    root.updateWorldMatrix(true,true);inverse.copy(root.matrixWorld).invert();
    for(const {inst,list} of fixtures){
      let j=0;
      for(const {host,local} of list){
        if(!host.visible)continue;
        m.multiplyMatrices(inverse,host.matrixWorld).multiply(local);inst.setMatrixAt(j++,m);
      }
      inst.count=j;inst.instanceMatrix.needsUpdate=true;
    }
  }
  const deskTarget=V(0,0,0),cam=V(0,0,0);
  let tilt=.84,fresh=true,paint=-1;
  function update(dt,still,opening,asPaper=false){
    if(!lab.active&&!asPaper){root.visible=false;fresh=true;pen.visible=true;return}
    const k=still?1:1-Math.exp(-dt*8.5);
    pen.visible=asPaper;root.visible=!asPaper;
    const ratio=camera.aspect,angle=lab.top?1.569:.86;
    if(fresh){tilt=angle;fresh=false}
    tilt+=(angle-tilt)*k;
    const dist=(asPaper?2.13:lab.top?Math.max(2.36,3.27/ratio):Math.max(2.46,3.30/ratio+.413));
    deskTarget.set(0,.225,asPaper?0:.173*Math.cos(tilt));book.localToWorld(deskTarget);
    cam.set(0,Math.sin(tilt),Math.cos(tilt)).applyQuaternion(book.quaternion).multiplyScalar(dist).add(deskTarget);
    camera.position.lerp(cam,opening?k:1);
    camera.up.set(-Math.sin(.24),0,-Math.cos(.24));camera.lookAt(deskTarget);
    if(asPaper)return;
    if(paint!==lab.paint){paint=lab.paint;paperTexture.needsUpdate=true}
    const blocksList=[...S.blocks],batteryList=[...S.tokens];
    blocks.forEach((g,i)=>{
      g.visible=i<blocksList.length;if(g.visible)place(g,blocksList[i]);
    });
    tokens.forEach((g,i)=>{
      g.visible=i<batteryList.length;
      if(g.visible){place(g,batteryList[i]);g.rotation.y=still?0:.14*Math.sin(S.time*4)}
    });
    robots.forEach(({pivot,chassis,legs,tag,dog},i)=>{
      const b=S.bots[i];pivot.visible=!!b;
      if(!b){
        chassis.visible=false;legs.forEach(({leg})=>leg.visible=false);return;
      }
      pivot.position.set(b.x-6,0,b.y-4);
      const yaw=b.dir===1?Math.PI/2:b.dir===-1?-Math.PI/2:b.dir===-13?Math.PI:0;
      const a=yaw-pivot.rotation.y;
      pivot.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*(still||!S.time?1:Math.min(1,dt*19));
      tag.rotation.z=-pivot.rotation.y;
      const moving=b.to!==b.at&&!b.done,step=(b.trail.length-1+S.phase/S.step)*Math.PI*2;
      chassis.visible=true;
      const bob=!still&&dog&&moving?.018*Math.sin(step*2):0;
      chassis.position.y=bob;tag.position.y=(dog?.545:.45)+bob;
      legs.forEach(({leg,sign})=>{
        leg.visible=true;
        leg.rotation.x=dog?(moving?sign*.58*Math.sin(step):0):step;
        if(dog)leg.position.y=.32+(moving?.052*Math.max(0,Math.cos(step)*sign):0);
      });
    });
    stamp();
  }
  root.visible=false;
  return update;
}
