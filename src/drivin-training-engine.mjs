// Original DRIVIN training arenas. Metric simulation units; UI uses MPH/feet.
export const MPH = 2.236936292;
const PI = Math.PI;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const wrapAngle = a => Math.atan2(Math.sin(a), Math.cos(a));
const rect = (x1,y1,x2,y2) => ({x1,y1,x2,y2});
const box = (x,y,w=1.8,l=4.4,yaw=0) => ({x,y,w,l,yaw});
const lane = (x,y1,y2) => ({x1:x,y1,x2:x,y2,color:'#f5f3ed',dash:true});
const line = (x1,y1,x2,y2,color='#f5f3ed',dash=false) => ({x1,y1,x2,y2,color,dash});

export const COURSES = [
  {
    id:'basic', name:'Basic Vehicle Control', level:'Beginner', time:150,
    subtitle:'Smooth starts, steering, controlled stops.',
    objectives:['Drive to the first stop line','Hold a full stop for 2 seconds','Continue and stop in the finish area'],
    spawn:{x:0,y:24,yaw:0}, roads:[rect(-4,-29,4,29)],
    marks:[line(-4,5,4,5),line(-4,-19,4,-19),line(-3,-29,-3,29),line(3,-29,3,29)],
    signs:[{x:3.6,y:6,text:'STOP ZONE'},{x:3.6,y:-19,text:'FINISH'}],
    obstacles:[], speedLimit:15, overview:{x:0,y:0,w:14,h:64}
  },
  {
    id:'reverse', name:'Reverse Parking', level:'Beginner', time:180,
    subtitle:'Align, reverse, stop inside the marked bay.',
    objectives:['Align beside the parking bay','Shift to Reverse while stopped','Reverse completely into the bay and stop'],
    spawn:{x:0,y:5,yaw:0}, roads:[rect(-15,-18,15,18)],
    marks:[line(6,-7.0,14,-7.0),line(6,-3.0,14,-3.0),line(14,-7,14,-3),line(6,-7,6,-3,'#ffb800',true)],
    signs:[{x:13,y:-8,text:'REVERSE BAY'}], obstacles:[box(10,-10,1.9,4.5,-PI/2),box(10,0,1.9,4.5,-PI/2)],
    bay:rect(6,-7,14,-3), targetYaw:-PI/2, speedLimit:10, overview:{x:0,y:0,w:35,h:40}
  },
  {
    id:'parallel', name:'Parallel Parking', level:'Intermediate', time:180,
    subtitle:'Park between two vehicles without contact.',
    objectives:['Position beside the front parked car','Reverse into the gap','Finish parallel, inside the bay, at a full stop'],
    spawn:{x:0,y:-8.8,yaw:0}, roads:[rect(-4,-22,6.4,22)],
    marks:[lane(-1,-22,22),line(6.0,-22,6.0,22,'#e4ded2'),line(2.4,-6.4,2.4,0.4,'#ffb800',true),line(2.4,-6.4,6,-6.4),line(2.4,0.4,6,0.4)],
    signs:[{x:6.3,y:3,text:'PARKING'}],
    obstacles:[box(4.5,-9,1.9,4.5),box(4.5,3.0,1.9,4.5)],
    bay:rect(2.4,-6.4,6,0.4), targetYaw:0, speedLimit:10, overview:{x:1,y:-3,w:17,h:34}
  },
  {
    id:'intersection', name:'Four-Way Stop', level:'Intermediate', time:150,
    subtitle:'Stop first, check crossing traffic, proceed when clear.',
    objectives:['Make a full stop behind the stop line','Wait for crossing traffic to clear','Cross the intersection without a collision'],
    spawn:{x:1.7,y:21,yaw:0},
    roads:[rect(-3.8,-28,3.8,28),rect(-27,-3.8,27,3.8)],
    marks:[lane(0,-28,-4),lane(0,4,28),line(0,4.6,3.8,4.6),line(-3.8,-4.6,0,-4.6),line(-4.6,0,-4.6,3.8),line(4.6,-3.8,4.6,0)],
    signs:[{x:4.1,y:5.2,text:'STOP',yaw:0},{x:-4.4,y:-5.2,text:'STOP',yaw:PI},{x:-5.2,y:4.1,text:'STOP',yaw:-PI/2},{x:5.2,y:-4.1,text:'STOP',yaw:PI/2}],
    obstacles:[],speedLimit:15, overview:{x:0,y:0,w:58,h:62}
  },
  {
    id:'threepoint', name:'Three-Point Turn', level:'Intermediate', time:150,
    subtitle:'Reverse direction on a narrow training road.',
    objectives:['Enter the turning area','Perform a forward–reverse–forward maneuver','Exit facing the opposite direction'],
    spawn:{x:-1.5,y:18,yaw:0}, roads:[rect(-4.6,-18,4.6,24)],
    marks:[line(-4.3,-18,-4.3,24),line(4.3,-18,4.3,24),line(-4.6,7,4.6,7),line(-4.6,-8,4.6,-8)],
    signs:[{x:4.8,y:7,text:'TURN ZONE'}], obstacles:[], speedLimit:10, overview:{x:0,y:3,w:16,h:48}
  },
  {
    id:'merge', name:'Highway Merging', level:'Advanced', time:120,
    subtitle:'Signal, build speed and merge into a traffic gap.',
    objectives:['Build speed on the simulated low-speed practice ramp','Signal left and merge into the right-hand lane','Continue in the lane beyond the merge zone'],
    spawn:{x:7,y:39,yaw:0}, roads:[rect(-6,-65,5,49),rect(5,-12,10,49)],
    marks:[lane(-2,-65,49),line(2,-65,2,49,'#f5f3ed',true),line(-6,-65,-6,49,'#ffb800'),line(5,-65,5,-12),line(5,-12,5,22,'#f5f3ed',true),line(5,22,5,49),line(10,-12,10,49),line(5,-12,10,-12,'#ffb800')],
    signs:[{x:10.3,y:30,text:'MERGE LEFT'},{x:5.4,y:-20,text:'TRAINING LANE'}],
    obstacles:[],speedLimit:40, overview:{x:2,y:-8,w:25,h:116}
  },
  {id:'full',name:'Full Driving Challenge',level:'Exam mode',subtitle:'Original nine-stage scored simulator.',objectives:['Complete the original driving course','Review your score and deductions']}
];


export function createRun(id) {
  const course=COURSES.find(c=>c.id===id && c.spawn);
  if (!course) throw Error('Unknown training course: '+id);
  return {course, car:{...course.spawn,v:0,steer:0,gear:'D',signal:0},time:0,phase:0,hold:0,
    score:100,events:[],done:false,passed:false,reason:'',peakMPH:0,
    reversed:false,signaled:false,mergeEntered:false,touching:false,fast:false,reverseCount:0};
}
export function corners(b) {
  const s=Math.sin(b.yaw||0),c=Math.cos(b.yaw||0);
  const w=(b.w||1.8)/2,l=(b.l||4.4)/2;
  return [[-w,-l],[w,-l],[w,l],[-w,l]].map(([x,y])=>({x:b.x+x*c-y*s,y:b.y+x*s+y*c}));
}
function overlaps(a,b) {
  const p=corners(a), q=corners(b);
  for(const r of [p,q]) for(let i=0;i<2;i++){
    const dx=r[(i+1)%4].x-r[i].x,dy=r[(i+1)%4].y-r[i].y;
    const axis={x:-dy,y:dx};
    const A=p.map(v=>v.x*axis.x+v.y*axis.y),B=q.map(v=>v.x*axis.x+v.y*axis.y);
    if(Math.max(...A)<=Math.min(...B)||Math.max(...B)<=Math.min(...A)) return false;
  }
  return true;
}
const inRect=(p,r)=>p.x>=r.x1&&p.x<=r.x2&&p.y>=r.y1&&p.y<=r.y2;
const inRoad=(c,roads)=>corners(c).every(p=>roads.some(r=>inRect(p,r)));
const inBay=(c,r)=>corners(c).every(p=>inRect(p,r));
export function traffic(run) {
  const t=run.time;
  if(run.course.id==='intersection'){
    // Crossing traffic periodically stops at its own line, then proceeds.
    const phase=t%13;
    if(phase<2) return [box(-10.3,1.7,1.8,4.4,PI/2)];
    if(phase<3.5) return [box(-7,1.7,1.8,4.4,PI/2)];
    if(phase<10.2) return [box(-7+(phase-3.5)*5.3,1.7,1.8,4.4,PI/2)];
    return [];
  }
  if(run.course.id==='merge') return [
    box(.0,48-((t*13+12)%112),1.9,4.6,0),
    box(3.6,48-((t*12+58)%112),1.9,4.6,0),
    box(-4,48-((t*15+86)%112),1.9,4.6,0)
  ];
  return [];
}
function event(r,label,points){
  r.score=clamp(r.score-points,0,100);
  r.events.push({at:r.time,label,points});
}
function end(r,reason,success=false){
  r.done=true;r.passed=success&&r.score>=80;r.reason=reason;r.car.v=0;
}
export function commandRun(r,key){
  if(r.done) return;
  if(['P','R','D'].includes(key)){
    if(Math.abs(r.car.v)>.1){event(r,'Stop before shifting gears',5);return;}
    r.car.gear=key;
    if(key==='R') r.reverseCount++;
  } else if(key==='left'||key==='right'){
    const s=key==='left'?-1:1;
    r.car.signal=r.car.signal===s?0:s;
  }
}
export function stepRun(r,input,dt=1/60,advance){
  if(r.done)return;
  dt=clamp(dt,0,1/30);
  r.time+=dt;
  const c=r.car, cfg=r.course;
  const gas=clamp(Number(input.gas)||0,0,1);
  const brake=clamp(Number(input.brake)||0,0,1);
  const steer=clamp(Number(input.steer)||0,-1,1);
  if(advance){advance(r,{gas,brake,steer},dt);}else{
  c.steer += (steer*.59-c.steer)*Math.min(1,dt*7);
  const sign=c.gear==='R'?-1:c.gear==='D'?1:0;
  const cap=cfg.id==='merge'?18:7;
  if(brake>0||!sign){
    c.v=Math.sign(c.v)*Math.max(0,Math.abs(c.v)-(brake*8+(!sign?7:0))*dt);
  }else{
    c.v+=sign*gas*(cfg.id==='merge'?3.1:2.5)*dt;
    c.v-=Math.sign(c.v)*Math.min(Math.abs(c.v),(.42+.025*c.v*c.v)*dt);
    c.v=clamp(c.v,-3.3,cap);
  }
  c.yaw=wrapAngle(c.yaw+(c.v/2.65)*Math.tan(c.steer)*dt);
  c.x+=Math.sin(c.yaw)*c.v*dt;c.y-=Math.cos(c.yaw)*c.v*dt;
  }
  const speed=Math.abs(c.v)*MPH;
  r.peakMPH=Math.max(r.peakMPH,speed);
  if(c.v<-.25)r.reversed=true;
  if(speed>cfg.speedLimit+.5&&!r.fast){event(r,'Training speed exceeded',5);r.fast=true;}
  if(speed<cfg.speedLimit-.3)r.fast=false;
  if(!inRoad(c,cfg.roads)){
    if(!r.touching){event(r,'Road boundary crossed',15);r.touching=true;}
    end(r,'Vehicle left the training area. Retry and maintain lane position.');return;
  }
  r.touching=false;
  if([...cfg.obstacles,...traffic(r)].some(o=>overlaps(c,o))){
    event(r,'Vehicle contact',25);end(r,'Collision detected. Retry and maintain clearance.');return;
  }
  if(r.time>cfg.time){end(r,'Time expired. Try again at a controlled pace.');return;}
  const stopped=Math.abs(c.v)<.12;
  const stopHold=cond=>{r.hold=cond?r.hold+dt:0;return r.hold;};
  switch(cfg.id){
    case 'basic':
      if(r.phase===0){
        if(stopHold(stopped&&c.y>=7.2&&c.y<=10.5)>=2){r.phase=1;r.hold=0;}
        if(c.y<7.19){event(r,'Required stop missed',20);end(r,'Stop before the marked line.');}
      }else if(stopHold(stopped&&c.y<=-19&&c.y>=-25)>=1){end(r,'Both controlled stops completed.',true);}
      break;
    case 'reverse':
    case 'parallel': {
      if(r.reversed)r.phase=1;
      const aligned=Math.abs(wrapAngle(c.yaw-cfg.targetYaw))<.22;
      if(stopHold(r.reversed&&stopped&&aligned&&inBay(c,cfg.bay))>=1.2) end(r,'Parking maneuver completed without contact.',true);
      break;
    }
    case 'intersection': {
      const front=Math.min(...corners(c).map(p=>p.y));
      if(r.phase===0){
        if(stopHold(stopped&&front>=4.6&&front<=7.5)>=1.5){r.phase=1;r.hold=0;}
        if(front<4.6){event(r,'Failed to stop before the stop line',25);end(r,'A complete stop at the line is required.');}
      } else if(r.phase===1&&front<3.8){
        if(traffic(r).some(o=>o.x>-13&&o.x<8)){event(r,'Entered before crossing traffic cleared',25);end(r,'Wait for crossing traffic to clear.');}
        else r.phase=2;
      }else if(r.phase===2&&c.y<-15)end(r,'Intersection crossed safely.',true);
      break;
    }
    case 'threepoint':
      if(r.phase===0&&c.y<7&&c.y>-8)r.phase=1;
      if(r.phase===1&&c.v<-.25&&c.y<7&&c.y>-8)r.phase=2;
      if(r.phase===2&&c.v>.5&&c.y>8&&Math.abs(wrapAngle(c.yaw-PI))<.4)end(r,'Direction reversed using forward and reverse.',true);
      break;
    case 'merge':
      if(c.signal===-1&&c.x>5)r.signaled=true;
      if(r.phase===0&&speed>=22)r.phase=1;
      if(!r.mergeEntered&&c.x<4.1){
        r.mergeEntered=true;
        if(!r.signaled)event(r,'Left signal not used before merging',10);
        if(speed<18)event(r,'Merged below training speed target',10);
        r.phase=2;
      }
      if(c.y<-32&&c.x>=2.9&&c.x<=4.1&&c.v>8&&r.mergeEntered){
        if(r.peakMPH<22){event(r,'Acceleration target not reached',15);}
        end(r,'Merge completed in the training lane.',true);
      }
      break;
  }
  if(r.score<80&&!r.done)end(r,'Training score fell below 80. Review deductions and retry.');
}
export function instruction(r){
  if(r.done)return r.reason;
  switch(r.course.id){
    case 'basic':return r.phase===0?'Stop before the first white line. Hold for 2 seconds.':'Continue to the finish zone and stop.';
    case 'reverse':return r.phase===0?'Align the vehicle, stop, then select Reverse.':'Reverse into the amber-marked bay. Stop fully inside.';
    case 'parallel':return r.phase===0?'Stop beside the front car and select Reverse.':'Reverse into the gap. Straighten and stop within the lines.';
    case 'intersection':return r.phase===0?'Stop before the white line for 1.5 seconds.':r.phase===1?'Check both directions. Wait for crossing traffic to clear.':'Continue through the intersection.';
    case 'threepoint':return r.phase===0?'Enter the marked turning zone.':r.phase===1?'Stop and reverse to change your heading.':'Select Drive and exit facing the opposite direction.';
    case 'merge':return r.phase===0?'Build speed on the ramp; prepare to signal left.':r.phase===1?'Signal left and merge through a clear gap.':'Hold the right-hand training lane past the finish.';
    default:return '';
  }
}
