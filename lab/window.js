// A procedural riverside town. Stable layout across all four daylight palettes.
export function waterfront(c,w,h,mode){
  const snow=mode==='snow',morning=mode==='dawn',sunset=mode==='dusk';
  const [sky,middle,haze,water,shade,light]={
    day:['#478dd2','#91c9ef','#ffe8c2','#6096b0','#59738e','#fff9df'],
    dawn:['#788cc7','#f6bfac','#fff2c5','#b2a1b2','#796b87','#fff1be'],
    dusk:['#343976','#db645e','#ffbc66','#9e5164','#3b344f','#ffd388'],
    snow:['#506889','#98afc8','#e2ecf9','#526b90','#475f84','#e2eaff']
  }[mode];
  let seed=206;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const fill=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const ramp=(a,b,colors)=>{
    const g=c.createLinearGradient(0,a,0,b);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
  };
  const rect=(color,x,y,w,h)=>fill(color,Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));
  const path=(color,...pts)=>{
    c.fillStyle=color;c.beginPath();pts.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fill();
  };
  const skyEnd=h*.57,bank=h*.66;
  fill(ramp(45,skyEnd,[sky,middle,haze]),0,0,w,h);
  const glow=(x,y,r,col)=>{
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
    fill(g,x-r,y-r,2*r,2*r);
  };
  const sun=morning?w*.87:w*.146,sy=sunset?h*.379:morning?h*.34:h*.105;
  if(!snow){
    glow(sun,sy,h*.31,light+'d5');glow(sun,sy,h*.14,light+'e9');
    c.fillStyle='#fffbdc';c.beginPath();c.arc(sun,sy,h*.035,0,Math.PI*2);c.fill();
  }
  for(let i=0;i<135;i++){
    const x=rand()*w,y=rand()*skyEnd,len=50+rand()*320;
    c.globalAlpha=rand()*.096;
    for(let j=0;j<7;j++){
      c.fillStyle=j===0?light:haze;c.beginPath();
      c.ellipse(x+rand()*len,y+rand()*25,len*(.17+rand()*.42),rand()*16,0,0,Math.PI*2);c.fill();
    }
  }
  c.globalAlpha=1;
  for(let layer=0;layer<4;layer++){
    c.globalAlpha=.19+layer*.10;
    c.fillStyle=shade;c.beginPath();c.moveTo(0,bank);
    for(let x=0;x<w+6;x+=6)c.lineTo(x,skyEnd-59+layer*37+46*Math.sin(x/149+layer)+31*Math.sin(x/78)+rand()*12);
    c.lineTo(w,bank);c.fill();
  }
  c.globalAlpha=1;
  const roof=snow?'#e3edf7':sunset?'#632c3a':'#985841';
  const wall=['#d99366','#d7b497','#ffd796','#b87251','#d0a07d','#e4d5be'];
  function house(x,y,width,height,tower=false){
    const tone=wall[Math.floor(rand()*wall.length)];
    const side=width*.26,lit=x<sun?side:width-side;
    rect(tone,x,y,width,height);rect(shade,x+lit,y,width-lit,height);
    rect(shade+'7f',x,y,lit,height);
    if(sunset||snow)rect(shade+'6c',x,y,width,height);
    const wt=width*.021;
    rect(roof,x-4,y-7,width+8,9);
    rect('#2d273c9b',x-1,y+2,width+2,4);
    path(roof,[x-4,y-6],[x+side,y-(tower?width*.87:19)],[x+width*.74,y-(tower?width*.87:19)],[x+width+4,y-6]);
    if(tower){
      rect(shade,x+width*.47,y-width*1.23,4,width*.48);
      rect(light,x+width*.49,y-width*1.23,2,width*.48);
      rect(shade,x-4,y+width*.79,width+8,10);
      rect(light,x-6,y+width*.79,width+8,3);
      rect(shade,x-4,y+width*1.62,width+8,7);
    }else{
      rect(tone,x+side,y-35,10,22);rect(roof,x+side-2,y-36,14,4);
    }
    for(let j=12;j<height-23;j+=33){
      const n=tower?2:Math.floor(width/24);
      for(let i=0;i<n;i++){
        const u=x+(i+.46)*width/n-4;
        const bright=rand()<(snow||sunset?.37:.034);
        rect(bright?'#ffcf78':'#212538bd',u,y+j,10,18);
        rect('#2218287e',u-4,y+j+1,3,17);rect('#2218287e',u+11,y+j+1,3,17);
        rect(light+'99',u-2,y+j+17,14,2);
        rect(shade+'8f',u+4,y+j,1,17);
        if(bright)glow(u+5,y+j+10,18,'#ffa04758');
      }
    }
    rect(shade+'8e',x,y+height-15,width,15);
  }
  for(let x=-10;x<w;){
    const width=rand()*103+40,height=146+rand()*166;
    house(x,bank-height-36,width,height);
    x+=width;
  }
  for(const [x,b] of [[.22,.35],[.874,.29],[.77,.395]]){
    house(w*x,h*b,75,bank-h*b,true);
  }
  for(let x=-20;x<w;){
    const width=rand()*136+65,height=102+rand()*109;
    house(x,bank-height,width,height);
    x+=width;
    if(rand()<.4){
      for(let j=0;j<3;j++){
        const a=x+rand()*74,b=rand()*86+81;
        c.beginPath();c.ellipse(a,bank-b,10+rand()*14,b,0,0,Math.PI*2);c.fillStyle=sunset||snow?'#34334d':'#354e47';c.fill();
      }
    }
  }
  fill(ramp(360,bank,['#ffffff00',haze+(morning?'97':'29')]),0,335,w,bank-330);
  rect(shade,0,bank-31,w,34);rect(light,0,bank-32,w,4);
  fill(water,0,bank,w,h-bank);
  c.save();c.translate(0,bank*2);c.scale(1,-1);c.globalAlpha=.46;
  c.drawImage(c.canvas,0,0,w,bank,0,0,w,bank);c.restore();
  for(let i=0;i<9200;i++){
    const x=rand()*w,y=bank+rand()*(h-bank);
    c.globalAlpha=rand()*.62;rect(Math.abs(sun-x)<rand()*131||rand()<.13?light:water,x,y,rand()*51,rand()*2);
  }
  c.globalAlpha=1;
  if(snow)for(let i=0;i<2700;i++){
    const a=rand()*w,b=rand()*h;c.fillStyle='#f1f7ff96';c.beginPath();c.arc(a,b,rand()*2,0,Math.PI*2);c.fill();
  }
  for(let i=0;i<42000;i++)fill(rand()>.5?'#3219230b':'#faf9e60c',rand()*w,rand()*h,1.5,1.5);
}
