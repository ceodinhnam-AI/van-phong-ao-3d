
const officeRoomCenters = groups.map((group,index)=>({
  group, x:(index%4-1.5)*5.8, z:index<4?-3.65:3.65
}));
const officeZones = [
  {id:'lobby',name:'Sảnh tiếp khách',x:-8,z:9.2,color:'#397ad3'},
  {id:'break',name:'Góc giải trí',x:0,z:9.2,color:'#cb823a'},
  {id:'cafe',name:'Góc cà phê',x:8,z:9.2,color:'#359978'}
];
const officeDefaultAngle = .58;
const officeCamera = {angle:officeDefaultAngle,zoom:1,view:'all',focus:null,rotate:false,x:0,z:3,scale:1,drag:null};
const officeAnimation = {caseIndex:0,step:0,elapsed:0,lastFrame:null,playing:true,frame:0,completed:0};
const officeStepTime = 5400;
let officeScene;

function office3dPage() {
  return '<section class="office-intro"><div><h1>Văn phòng 3D</h1><p>Theo dõi cách các Agent bàn giao công việc giữa phòng ban, từ Skill đang dùng đến bước phê duyệt.</p></div>'+
    '<div class="office-counts"><span><b>'+groups.length+'</b> phòng ban</span><span><b>'+agents.length+'</b> Agent</span><span><b>'+skills.length+'</b> Skill</span></div></section>'+
    '<div class="office-cases" role="group" aria-label="Kịch bản mô phỏng">'+teamScenarios.map((flow,index)=>
      '<button type="button" data-office-case="'+index+'" style="--case:'+flow.color+'" aria-pressed="false"><span aria-hidden="true">'+flow.icon+'</span>'+flow.name+'</button>').join('')+'</div>'+
    '<div class="office-layout"><section class="office-stage" aria-label="Mô hình không gian làm việc"><div class="office-stage-top"><span><i></i> Mô phỏng 3D</span><div class="office-camera-tools" role="group" aria-label="Điều khiển góc nhìn">'+
    '<button type="button" class="plain" data-office-action="camera">Toàn cảnh</button><button type="button" class="plain" data-office-action="close-up" aria-pressed="false">Theo Agent</button><button type="button" class="plain" data-office-action="rotate" aria-pressed="false">Tự xoay</button>'+
    '<button type="button" class="plain" data-office-action="left" aria-label="Xoay trái">↶</button><button type="button" class="plain" data-office-action="right" aria-label="Xoay phải">↷</button><button type="button" class="plain" data-office-action="out" aria-label="Thu nhỏ">−</button><button type="button" class="plain" data-office-action="in" aria-label="Phóng to">+</button></div></div>'+
    '<div class="office-viewport"><canvas id="office-canvas" aria-label="Khuôn viên NP Media với tám phòng làm việc, sảnh, góc giải trí và góc cà phê"></canvas><p class="office-camera-hint">Kéo để di chuyển · Shift + kéo để xoay · Cuộn để zoom · Nhấp đúp vào phòng để đến gần</p></div>'+
    '<div class="office-stage-bottom"><div class="office-zones" role="group" aria-label="Đi tới khu vực">'+officeZones.map(zone=>'<button type="button" class="plain" data-office-zone="'+zone.id+'" aria-pressed="false" style="--zone:'+zone.color+'">'+zone.name+'</button>').join('')+'</div>'+
    '<div><button type="button" class="plain" data-office-action="prev" aria-label="Bước trước">‹</button><button type="button" class="primary" id="office-play" data-office-action="play">Tạm dừng</button><button type="button" class="plain" data-office-action="next" aria-label="Bước tiếp">›</button></div></div>'+
    '<div class="office-status"><span><i></i> Bàn giao · <b id="office-mode"></b></span><span id="office-completed"></span></div></section>'+
    '<aside class="panel office-brief"><h2 id="office-case-title"></h2><ol id="office-route" aria-label="Các bước bàn giao"></ol><div id="office-detail"></div></aside></div>'+
    '<section class="office-departments"><h2>Phòng ban trong mô hình</h2><div>'+groups.map(group=>
      '<button type="button" data-group="'+group.id+'" style="--room:'+group.color+'"><span aria-hidden="true">'+group.icon+'</span><div><b>'+hqRoomNames[group.id]+'</b><small>'+group.agents.length+' Agent · '+deptSkills(group).length+' Skill</small></div></button>').join('')+
    '</div></section>';
}

function officeFlow() {
  return teamScenarios[officeAnimation.caseIndex];
}

function officeRenderStep() {
  const flow = officeFlow();
  const [id,title,work,output] = flow.steps[officeAnimation.step];
  const skill = skillById.get(id);
  const owner = skill ? skill.agent.name : 'Người duyệt';
  document.querySelector('#office-case-title').textContent = flow.title;
  const route = document.querySelector('#office-route');
  const progress = route.querySelectorAll('[data-office-step]');
  progress.forEach((node,index)=>{
    node.setAttribute('aria-pressed',String(index===officeAnimation.step));
    node.parentElement.dataset.stepStatus=index<officeAnimation.step?'done':index===officeAnimation.step?'current':'next';
  });
  document.querySelector('#office-detail').innerHTML = '<p class="office-owner">'+owner+'</p><h3>'+title+'</h3><p>'+work+'</p><div class="office-handoff"><b>Bàn giao</b><p>'+output+'</p></div>'+
    (skill?'<button type="button" class="plain" data-skill="'+id+'">Xem Skill '+id+'</button>':'');
  document.querySelector('#office-play').textContent = officeAnimation.playing?'Tạm dừng':'Tiếp tục';
  document.querySelector('#office-mode').textContent = officeAnimation.playing?'Tự chạy':'Đang tạm dừng';
  document.querySelector('#office-completed').textContent = 'Đã mô phỏng '+officeAnimation.completed+' lượt phối hợp';
}

function officeRenderRoute() {
  const flow = officeFlow();
  document.querySelectorAll('[data-office-case]').forEach((button,index)=>button.setAttribute('aria-pressed',String(index===officeAnimation.caseIndex)));
  document.querySelector('#office-route').innerHTML = flow.steps.map(([id,title],index)=>{
    const group = skillById.get(id)?.agent.group;
    return '<li style="--step-color:'+(group?.color || '#f3cc73')+'"><button type="button" data-office-step="'+index+'" aria-pressed="false"><i aria-hidden="true">'+
      (group?.icon || '✓')+'</i><span>'+title+'<small>'+(group? hqRoomNames[group.id] : 'Người duyệt')+'</small></span></button></li>';
  }).join('');
  officeRenderStep();
}

function officeJump(step) {
  officeAnimation.step = (step+officeFlow().steps.length)%officeFlow().steps.length;
  officeAnimation.elapsed = 0;
  officeAnimation.lastFrame = null;
  officeRenderStep();
}

function officeAdvance() {
  if (officeAnimation.step < officeFlow().steps.length - 1) {
    officeJump(officeAnimation.step + 1);
    return;
  }
  officeAnimation.caseIndex = (officeAnimation.caseIndex + 1) % teamScenarios.length;
  officeAnimation.completed++;
  officeAnimation.step = 0;
  officeAnimation.elapsed = 0;
  officeRenderRoute();
}

function officeView(view,focus=null) {
  officeCamera.view=view;
  officeCamera.focus=focus;
  officeCamera.zoom=view==='all'?1:1.86;
  if (view==='all') {
    officeCamera.angle=officeDefaultAngle;
    officeCamera.rotate=false;
  }
  document.querySelector('[data-office-action="close-up"]').setAttribute('aria-pressed',String(view==='follow'));
  document.querySelector('[data-office-action="rotate"]').setAttribute('aria-pressed',String(officeCamera.rotate));
  document.querySelectorAll('[data-office-zone]').forEach(button=>button.setAttribute('aria-pressed',String(view===button.dataset.officeZone)));
}

function officeZoom(factor) {
  officeCamera.zoom=Math.min(3,Math.max(.72,officeCamera.zoom*factor));
}

function office3dClick(button) {
  const {officeCase:scenario,officeStep:step,officeAction:action,officeZone:zone,skill,group} = button.dataset;
  if (scenario!==undefined) {
    officeAnimation.caseIndex=Number(scenario);
    officeAnimation.step=0;
    officeAnimation.elapsed=0;
    officeAnimation.lastFrame=null;
    officeRenderRoute();
  }
  if (step!==undefined) {
    officeAnimation.playing=false;
    officeJump(Number(step));
  }
  if (action==='next' || action==='prev') {
    officeAnimation.playing=false;
    officeJump(officeAnimation.step+(action==='next'?1:-1));
  }
  if (action==='play') {
    officeAnimation.playing=!officeAnimation.playing;
    officeAnimation.lastFrame=null;
    officeRenderStep();
  }
  if (action==='left' || action==='right') officeCamera.angle += action==='left'?-.22:.22;
  if (action==='in' || action==='out') officeZoom(action==='in'?1.23:1/1.23);
  if (action==='camera') officeView('all');
  if (action==='close-up') officeView(officeCamera.view==='follow'?'all':'follow');
  if (zone) officeView(zone,officeZones.find(area=>area.id===zone));
  if (action==='rotate') {
    officeCamera.rotate=!officeCamera.rotate;
    button.setAttribute('aria-pressed',String(officeCamera.rotate));
  }
  if ((skill || group) && officeAnimation.playing) {
    officeAnimation.playing=false;
    officeRenderStep();
  }
}

function officeCameraInput(canvas) {
  canvas.addEventListener('pointerdown',event=>{
    if (!event.isPrimary || (event.button!==0 && event.button!==2)) return;
    officeCamera.drag={id:event.pointerId,x:event.clientX,y:event.clientY};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    const drag=officeCamera.drag;
    const transform=officeScene?.transform;
    if (!drag || drag.id!==event.pointerId || !transform) return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if (!dx && !dy) return;
    drag.x=event.clientX;
    drag.y=event.clientY;
    if (event.shiftKey || (event.buttons&2)) {
      officeCamera.angle+=dx*.009;
      return;
    }
    const delta=transform.unproject(transform.w/2+dx,transform.h*.49+dy);
    if (officeCamera.view!=='manual') {
      const zoom=officeCamera.zoom;
      officeView('manual');
      officeCamera.zoom=zoom;
    }
    officeCamera.focus=officePoint(officeCamera.x-(delta.x-transform.x),officeCamera.z-(delta.z-transform.z));
  });
  canvas.addEventListener('lostpointercapture',()=>{officeCamera.drag=null;});
  canvas.addEventListener('contextmenu',event=>event.preventDefault());
  canvas.addEventListener('wheel',event=>{
    if (!event.deltaY) return;
    event.preventDefault();
    officeZoom(event.deltaY<0?1.12:1/1.12);
  },{passive:false});
  canvas.addEventListener('dblclick',event=>{
    const transform=officeScene?.transform;
    if (!transform) return;
    const bounds=canvas.getBoundingClientRect();
    const {x,z}=transform.unproject(event.clientX-bounds.left,event.clientY-bounds.top);
    const room=officeRoomCenters.find(item=>Math.abs(x-item.x)<2.56 && Math.abs(z-item.z)<2.5);
    const area=officeZones.find(item=>Math.abs(x-item.x)<3.85 && Math.abs(z-item.z)<2.2);
    if (room) officeView('room',room);
    else if (area) officeView(area.id,area);
  });
}

function office3dStart() {
  const canvas = document.querySelector('#office-canvas');
  const ctx = canvas.getContext('2d');
  officeAnimation.playing = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  officeAnimation.lastFrame = null;
  officeRenderRoute();
  officeView('all');
  if (!ctx) return;
  officeScene = {canvas,ctx,reducedMotion:!officeAnimation.playing};
  officeCameraInput(canvas);
  const frame = time=>{
    if (!officeScene) return;
    const delta=officeAnimation.lastFrame===null?0:Math.min(100,time-officeAnimation.lastFrame);
    if (officeAnimation.playing && !document.hidden && officeAnimation.lastFrame!==null) {
      officeAnimation.elapsed+=delta;
      if (officeAnimation.elapsed>=officeStepTime) officeAdvance();
    }
    if (officeCamera.rotate && !document.hidden) officeCamera.angle+=delta*.00022;
    officeAnimation.lastFrame=time;
    officeDraw();
    officeAnimation.frame=window.requestAnimationFrame(frame);
  };
  officeAnimation.frame=window.requestAnimationFrame(frame);
}

function office3dStop() {
  if (!officeScene) return;
  window.cancelAnimationFrame(officeAnimation.frame);
  officeCamera.drag=null;
  officeScene=null;
}

function officePoint(x,z) { return {x,z}; }

function officeDraw() {
  const {canvas,ctx}=officeScene;
  const ratio=Math.min(window.devicePixelRatio || 1,2);
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if (!w || !h) return;
  if (canvas.width!==Math.round(w*ratio) || canvas.height!==Math.round(h*ratio)) {
    canvas.width=Math.round(w*ratio);
    canvas.height=Math.round(h*ratio);
  }
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.clearRect(0,0,w,h);

  const flow=officeFlow();
  const elapsed=officeAnimation.elapsed;
  const sceneTime=(officeAnimation.completed*flow.steps.length+officeAnimation.step)*officeStepTime+elapsed;
  const phase=elapsed/officeStepTime;
  const currentStep=flow.steps[officeAnimation.step];
  const nextStep=flow.steps[officeAnimation.step+1];
  const current=skillById.get(currentStep[0])?.agent;
  const next=skillById.get(nextStep?.[0])?.agent;
  const spots=new Map();
  for (const {group,x,z} of officeRoomCenters) {
    group.agents.forEach((agent,index)=>{
      const column=index%3;
      const row=Math.floor(index/3);
      const count=Math.min(3,group.agents.length-row*3);
      spots.set(agent.id,officePoint(x+(column-(count-1)/2)*1.58,z+Math.sign(z)*(row*1.45-.86)));
    });
  }
  const review=officePoint(-8,7.8);
  const start=current?spots.get(current.id):review;
  const receiver=next?spots.get(next.id):review;
  const end=next?officePoint(receiver.x-.37,receiver.z-Math.sign(receiver.z)*.33):receiver;
  const exitX=start.x+.64;
  const entryX=next?receiver.x+.64:0;
  const path=[start,officePoint(exitX,start.z),officePoint(exitX,0),officePoint(entryX,0),
    officePoint(entryX,end.z),end];
  const handingOff=Boolean(nextStep && current!==next);
  const progress=Math.max(0,Math.min(1,(phase-.27)/.57));
  const actor=handingOff?officeTravel(path,progress):start;
  const moving=handingOff && progress>0 && progress<1;

  const sn=Math.sin(officeCamera.angle),cs=Math.cos(officeCamera.angle);
  const totalWidth=26.8*Math.abs(cs)+24.8*Math.abs(sn);
  const totalHeight=(26.8*Math.abs(sn)+24.8*Math.abs(cs))*.68+2;
  const focus=officeCamera.view==='follow'?actor:officeCamera.focus || officePoint(0,3.55);
  const easing=officeCamera.drag || officeScene.reducedMotion?1:.13;
  officeCamera.x+=(focus.x-officeCamera.x)*easing;
  officeCamera.z+=(focus.z-officeCamera.z)*easing;
  officeCamera.scale+=(officeCamera.zoom-officeCamera.scale)*easing;
  const {x:cameraX,z:cameraZ}=officeCamera;
  const zoom=Math.min(w/totalWidth,h/totalHeight)*officeCamera.scale;
  officeScene.transform={w,h,x:cameraX,z:cameraZ,unproject:(screenX,screenY)=>{
    const horizontal=(screenX-w/2)/zoom,depth=(screenY-h*.49)/(zoom*.68);
    return officePoint(cameraX+horizontal*cs+depth*sn,cameraZ-horizontal*sn+depth*cs);
  }};
  const project=(x,y,z)=>{
    const dx=x-cameraX,dz=z-cameraZ;
    const depth=dx*sn+dz*cs;
    return {x:w*.5+(dx*cs-dz*sn)*zoom,y:h*.49+(depth*.68-y)*zoom,depth:depth+y*.60};
  };
  function flat(points,color,stroke) {
    ctx.beginPath();
    points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));
    ctx.closePath();
    if (color) {ctx.fillStyle=color;ctx.fill();}
    if (stroke) {ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}
  }
  function floor(x,z,wide,deep,color,stroke,y=0) {
    flat([project(x-wide/2,y,z-deep/2),project(x+wide/2,y,z-deep/2),
      project(x+wide/2,y,z+deep/2),project(x-wide/2,y,z+deep/2)],color,stroke);
  }
  function line(points,color,width) {
    ctx.beginPath();
    points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));
    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.stroke();
  }
  function oval(x,y,rx,ry,color) {
    ctx.beginPath();
    ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    ctx.fillStyle=color;
    ctx.fill();
  }
  function globe(x,y,z,radius,color,light) {
    const point=project(x,y,z);
    faces.push({depth:point.depth,draw:()=>{
      oval(point.x,point.y,zoom*radius,zoom*radius,color);
      oval(point.x-zoom*radius*.16,point.y-zoom*radius*.17,zoom*radius*.69,zoom*radius*.68,light);
    }});
  }
  const faces=[];
  const shadows=[];
  function box(x,y,z,wide,tall,deep,top,side,edge=side) {
    const a=x-wide/2,b=x+wide/2,c=z-deep/2,d=z+deep/2,t=y+tall;
    const add=(points,color)=>faces.push({depth:points.reduce((sum,p)=>sum+p.depth,0)/4,draw:()=>flat(points,color)});
    add([project(a,t,c),project(b,t,c),project(b,t,d),project(a,t,d)],top);
    const zz=cs>=0?d:c;
    add([project(a,y,zz),project(b,y,zz),project(b,t,zz),project(a,t,zz)],side);
    const xx=sn>=0?b:a;
    add([project(xx,y,c),project(xx,y,d),project(xx,t,d),project(xx,t,c)],edge);
  }
  function shadow(x,z,width,length) {
    shadows.push([
      project(x-width/2,0,z-.12),project(x+width/2,0,z-.12),
      project(x+width/2+length*.82,0,z+length*.62),project(x-width/2+length*.82,0,z+length*.62)
    ]);
  }
  function glass(x,z,width,depth,tint) {
    box(x,0,z,width,.065,depth,'#303548','#272838');
    box(x,.065,z,width,.68,depth,tint+'42',tint+'30','#80a0c03b');
    box(x,.745,z,width,.045,depth,'#3d4558','#242639');
    const alongX=width>depth;
    for (const sign of [-1,1]) {
      box(x+(alongX?width*.49*sign:0),0,z+(alongX?0:depth*.49*sign),
        .085,.79,.085,'#6d7882','#373a50');
    }
  }
  function plant(x,z) {
    shadow(x,z,.36,.6);
    box(x,0,z,.29,.25,.3,'#ead1ab','#bb8666');
    for (const [dx,dz,y] of [[-.14,0,.45],[.12,.08,.43],[0,-.10,.57]]) {
      const leaf=project(x+dx,y,z+dz);
      faces.push({depth:leaf.depth,draw:()=>oval(leaf.x,leaf.y,zoom*.15,zoom*.09,'#299369')});
    }
  }
  function desk(x,z,facing,tint) {
    const dz=z+facing*.58;
    shadow(x,dz,.88,1.1);
    box(x-.4,0,dz,.08,.48,.5,'#e0b477','#664b52');
    box(x+.4,0,dz,.08,.48,.5,'#e0b477','#664b52');
    box(x,.47,dz,1,.095,.62,'#f9f5e9','#a17352','#be9a74');
    box(x,.57,dz+facing*.07,.47,.26,.075,'#d7ebee','#253749');
    box(x,.66,dz-facing*.01,.37,.134,.025,tint+'ca','#bedbd7');
    box(x-.27,.563,dz-facing*.19,.22,.013,.12,'#fff3dc','#b3a089');
    box(x,.12,z,.36,.22,.36,'#62677b','#313b50');
  }
  const skin=['#ffb777','#bd754d','#ffd29e','#d49163'];
  function avatar(spot,tint,seed,walk=false,highlight=false) {
    const {x,z}=spot;
    const stride=walk?Math.sin(elapsed/64+seed)*.14:0;
    const bounce=walk?Math.abs(stride)*.4:Math.sin(elapsed/250+seed)*.015;
    shadow(x,z,.40,1.65);
    const foot=project(x,0,z);
    if (highlight) {
      oval(foot.x,foot.y,zoom*.52,zoom*.27,'#fff3a3c4');
      oval(foot.x,foot.y,zoom*.36,zoom*.19,tint+'9c');
    }
    box(x-.10,0,z+stride,.14,.27,.18,'#4c5a78','#263047');
    box(x+.10,0,z-stride,.14,.27,.18,'#4c5a78','#263047');
    box(x,.25+bounce,z,.37,.31,.27,tint,tint+'e8','#38405a');
    box(x-.23,.31+bounce,z-stride,.12,.20,.12,tint,skin[seed%4]);
    box(x+.23,.31+bounce,z+stride,.12,.20,.12,tint,skin[seed%4]);
    const head=project(x,.79+bounce,z);
    faces.push({depth:head.depth,draw:()=>{
      oval(head.x,head.y,zoom*.23,zoom*.246,['#99512e','#393043','#bd6329','#593841'][seed%4]);
      oval(head.x+zoom*.048,head.y+zoom*.065,zoom*.16,zoom*.15,skin[seed%4]);
      oval(head.x+zoom*.117,head.y+zoom*.04,Math.max(.45,zoom*.028),zoom*.026,'#392a33');
      oval(head.x-zoom*.075,head.y-zoom*.12,zoom*.084,zoom*.037,'#ffd09255');
    }});
  }

  floor(0,3.9,26.1,23.0,'#c7ddcc',null,-.21);
  floor(0,13.85,26.1,3.45,'#434953',null,-.18);
  floor(0,12.14,26.1,.08,'#aebac0',null,-.17);
  for (let x=-11;x<=11;x+=3.6) floor(x,14.13,1.95,.075,'#f3f1e8',null,-.16);
  floor(0,11.73,25.8,1.14,'#f9f3e4',null,-.09);
  floor(12.34,2.45,1.14,18.56,'#f9f3e4',null,-.08);
  floor(0,2.33,23.76,18.36,'#364151',null,-.23);
  floor(0,2.22,23.65,18.17,'#d1dae2','#aebbc5');
  for (let x=-11;x<12;x++) {
    for (let z=-6;z<11;z++) {
      floor(x,z-.04,.989,.989,(x+z)%2===0?'#d5dfe7':'#dee5e8');
    }
  }
  for (const z of [-.98,.98,6.75]) floor(0,z,23.45,.06,'#579be1',null,.012);
  for (const x of [-5.8,0,5.8]) {
    for (const offset of [-.25,.25]) floor(x+offset,0,.055,12.65,'#579be1',null,.013);
  }
  for (const x of [-9.82,-5.89,-1.96,1.96,5.89,9.82]) glass(x,-6.8,3.93,.08,'#5fabb8');
  for (const z of [-5.33,-2.4,.53,3.46,6.39,9.32]) {
    glass(-11.8,z,.08,2.93,'#5fabb8');
    glass(11.8,z,.08,2.93,'#5fabb8');
  }
  for (const {group,x,z} of officeRoomCenters) {
    const facing=Math.sign(z);
    floor(x,z,5.08,4.97,'#adbecd','#8796a6');
    for (let column=-2;column<=2;column++) {
      for (let row=-2;row<=2;row++) {
        floor(x+column,z+row,.985,.985,(column+row)%2===0?'#c4d1dd':'#bac9d6',null,.008);
      }
    }
    floor(x,z+facing*2.35,4.96,.16,group.color,null,.018);
    box(x,0,z+facing*2.48,5.05,.77,.106,'#eef3f7','#e3e9ee','#a9baca');
    box(x,.77,z+facing*2.48,5.09,.068,.13,group.color,'#4b83c8');
    for (const edge of [-2.51,2.51]) {
      glass(x+edge,z,.074,4.96,group.color);
      glass(x+edge*.80,z-facing*2.48,.98,.074,group.color);
    }
    for (const offset of [-1.52,1.52]) plant(x+offset,z+facing*2.01);
    for (const agent of group.agents) {
      const spot=spots.get(agent.id);
      desk(spot.x,spot.z,facing,group.color);
    }
  }
  for (const {id,x,z,color} of officeZones) {
    floor(x,z,7.55,4.25,id==='cafe'?'#faf4e5':'#d9b68a',null,.023);
    for (let column=-7;column<=7;column++) {
      for (let row=-3;row<=3;row++) {
        if ((column+row)%2===0) floor(x+column*.49,z+row*.58,.49,.58,id==='cafe'?'#e5e3d7':'#e2c49a',null,.026);
      }
    }
    floor(x,z-2.08,7.55,.085,color,null,.037);
    plant(x-3.4,z+1.6);
    plant(x+3.35,z-1.5);
  }
  // Sảnh, góc sinh hoạt và quầy cà phê đều được dựng trong cùng hệ tọa độ.
  floor(-8,9.35,3.65,2.1,'#eee5d5',null,.045);
  box(-8,.08,9.98,2.75,.34,.68,'#467fc6','#305b95');
  box(-8,.40,10.19,2.75,.30,.19,'#5294df','#305b95');
  box(-8,.05,9.06,1.25,.34,.57,'#e2af71','#946744');
  box(-10.8,0,8.35,1.18,.43,.61,'#c89bf0','#7451ad');
  box(-5.35,.04,8.46,.79,.54,.39,'#c6a57a','#89624b');
  box(-5.35,.58,8.46,.63,.48,.08,'#589fe4','#293849');
  for (const [x,color,light] of [[-9.75,'#ba6f55','#e99277'],[-6.25,'#bf9145','#f4c66d']]) {
    globe(x,.49,8.95,.43,color,light);
  }
  box(-.92,.2,9.2,1.95,.34,1.14,'#278b68','#76563e');
  for (const x of [-1.65,-.23]) {
    box(x,0,9.23,.14,.27,.71,'#54392b','#6b4835');
    box(x,.54,9.2,.07,.06,1.12,'#cd9f65','#755640');
  }
  for (const [index,color] of ['#f8d564','#f7eee7','#db7e5a'].entries()) {
    globe(-1.42+index*.37,.62,9.07+index*.11,.055,color,'#fff8d0');
  }
  for (let row=0;row<3;row++) {
    for (let col=0;col<6;col++) {
      const color=['#428bd6','#efad4f','#3e9e7d','#ed8368'][(col+row)%4];
      box(1.98+col*.22,row*.20,10.25,.21,.18,.35,color,color);
    }
  }
  box(9.8,0,10.32,2.96,.56,.58,'#e5bd83','#9c7755');
  box(10.45,.56,10.34,.43,.23,.28,'#536371','#344355');
  for (const [x,z] of [[6.3,8.53],[8.45,8.45],[7.65,9.97]]) {
    shadow(x,z,.57,1.13);
    box(x,0,z,.09,.51,.09,'#536477','#384858');
    globe(x,.52,z,.37,'#d1c7ae','#fdf9e9');
    for (const dx of [-.52,.52]) box(x+dx,0,z,.29,.31,.31,'#458b84','#2d5f68');
  }
  for (const [x,z] of [[-9.8,11.73],[-4.4,11.73],[1.6,11.73],[6.8,11.73],[12.26,6.8],[12.26,.28]]) {
    box(x,0,z,.18,.55,.18,'#906f53','#684e43');
    globe(x,.89,z,.42,'#318f68','#59b980');
  }
  for (const x of [-7.9,-1.3,4.6,10.2]) {
    box(x,0,11.73,.065,1.05,.065,'#3d4c58','#36414c');
    box(x,.98,11.87,.08,.08,.38,'#a9bbc9','#425261');
  }
  const jobs=[];
  for (const [offset,label] of [[1,1],[2,2]]) {
    const other=teamScenarios[(officeAnimation.caseIndex+offset)%teamScenarios.length];
    const step=other.steps.find(([id])=>{
      const agent=skillById.get(id)?.agent;
      return agent && agent!==current && agent!==next && !jobs.some(job=>job.agent===agent);
    });
    if (!step) continue;
    const agent=skillById.get(step[0]).agent;
    const spot=spots.get(agent.id);
    const wait=Math.sin(Math.PI*phase)**2;
    const direction=label===1?1:-1;
    jobs.push({agent,label:step[1],spot:officePoint(spot.x+direction*.59*wait,spot.z-Math.sign(spot.z)*.54*wait)});
  }
  for (const agent of agents) {
    const job=jobs.find(item=>item.agent===agent);
    avatar(agent===current?actor:job?.spot || spots.get(agent.id),agent.group.color,
      Number(agent.id),agent===current?moving:Boolean(job),agent===current);
  }
  avatar(current?review:actor,'#e3953d',2,!current && moving,!current);
  const crossover=[officePoint(-9.7,7.21),officePoint(-4.25,7.21),officePoint(-4.25,7.03),
    officePoint(4.24,7.03),officePoint(4.24,9.31),officePoint(4.91,9.31)];
  const walk=(1-Math.cos(sceneTime/2870))/2;
  avatar(officeTravel(crossover,walk),'#3287cb',4,Math.abs(Math.sin(sceneTime/2870))>.12);
  avatar(officePoint(6.82,8.53),'#4f9f6b',3);
  avatar(officePoint(8.97,8.45),'#e77450',7);
  for (const points of shadows) flat(points,'#55507b42');
  if (handingOff) {
    const route=path.map(node=>project(node.x,.025,node.z));
    line(route,'#5d492da6',Math.max(2,zoom*.18));
    ctx.setLineDash([Math.max(4,zoom*.24),Math.max(3,zoom*.16)]);
    line(route,'#fff386',Math.max(1.4,zoom*.118));
    ctx.setLineDash([]);
    const token=project(actor.x,.1,actor.z);
    oval(token.x,token.y,zoom*.25,zoom*.13,'#fbcb39');
  }
  faces.sort((left,right)=>left.depth-right.depth).forEach(face=>face.draw());

  if (w>414 || officeCamera.scale>1.4) {
    for (const {group,x,z} of officeRoomCenters) {
      const point=project(x,1.02,z+Math.sign(z)*2.48);
      ctx.font='700 '+Math.max(8,Math.min(12,zoom*.44))+'px system-ui';
      ctx.textAlign='center';
      const name=hqRoomNames[group.id];
      const width=Math.min(zoom*4.9,ctx.measureText(name).width+12);
      ctx.fillStyle='#f8fbff';
      ctx.fillRect(point.x-width/2,point.y-9,width,14);
      ctx.fillStyle=group.color;
      ctx.fillRect(point.x-width/2,point.y-9,3,14);
      ctx.fillStyle='#223850';
      ctx.fillText(name,point.x,point.y+2,width-5);
    }
    for (const zone of officeZones) {
      const label=project(zone.x,.07,zone.z-1.85);
      ctx.font='750 '+Math.max(8,Math.min(13,zoom*.47))+'px system-ui';
      ctx.textAlign='center';
      ctx.fillStyle='#304b67';
      ctx.fillText(zone.name,label.x,label.y,zoom*6.8);
    }
  }
  const tagBounds=[];
  function tag(spot,title,tint,primary) {
    const anchor=project(spot.x,1.41,spot.z);
    if (anchor.x<0 || anchor.x>w || anchor.y<0 || anchor.y>h) return;
    const font=primary?Math.max(10,Math.min(13,zoom*.48)):10;
    ctx.font=(primary?'800 ':'650 ')+font+'px system-ui';
    const width=Math.min(w*.62,primary?228:146,ctx.measureText(title).width+27);
    const x=Math.min(w-width-7,Math.max(7,anchor.x-width/2));
    let y=Math.max(14,anchor.y-10);
    for (const bounds of tagBounds) {
      if (x<bounds.x+bounds.width && x+width>bounds.x && Math.abs(y-bounds.y)<25) y=bounds.y+26;
    }
    if (y>h-15) return;
    tagBounds.push({x,y,width});
    line([project(spot.x,1.05,spot.z),{x:anchor.x,y}],primary?'#184779':'#fffdf8',1);
    ctx.fillStyle=primary?'#143960':'#fffcf8';
    ctx.fillRect(x+9,y-10,width-18,20);
    oval(x+9,y,9,10,ctx.fillStyle);
    oval(x+width-9,y,9,10,ctx.fillStyle);
    oval(x+12,y,3,3,tint);
    ctx.textAlign='left';
    ctx.fillStyle=primary?'#f8fbff':'#2d435b';
    ctx.fillText(title,x+21,y+font*.34,width-26);
  }
  tag(actor,(moving?'Bàn giao · ':'')+currentStep[1],current?.group.color || '#ffbc54',true);
  for (const {agent,spot,label} of jobs) tag(spot,label,agent.group.color,false);
  if (moving) {
    const pointer=project(actor.x+.42,.58+Math.sin(progress*Math.PI)*.17,actor.z+.65);
    const {x,y}=pointer;
    flat([{x,y},{x:x+2,y:y+15},{x:x+6,y:y+11},{x:x+9,y:y+16},
      {x:x+12,y:y+14},{x:x+9,y:y+9},{x:x+14,y:y+8}],'#1a3452','#ffffff');
  }
}

function officeTravel(points,progress) {
  const distances=points.slice(1).map((point,index)=>Math.hypot(point.x-points[index].x,point.z-points[index].z));
  let remaining=progress*distances.reduce((sum,distance)=>sum+distance,0);
  for(let index=0;index<distances.length;index++) {
    const length=distances[index];
    if(length && remaining<=length) {
      const from=points[index],to=points[index+1],fraction=remaining/length;
      return officePoint(from.x+(to.x-from.x)*fraction,from.z+(to.z-from.z)*fraction);
    }
    remaining-=length;
  }
  return points.at(-1);
}

