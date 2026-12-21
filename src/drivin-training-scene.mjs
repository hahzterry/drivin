import * as T from 'three'
import { makeCar } from './model'
import { sky } from './landscape'
import { traffic } from './drivin-training-engine.mjs'

const AMBER=0xffb800
const mat=(color,roughness=.9)=>new T.MeshStandardMaterial({color,roughness})
function mesh(g,m,x,y,z,parent){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o
}
function flatRect(scene,r,m,Y=.012){
  const o=mesh(new T.PlaneGeometry(r.x2-r.x1,r.y2-r.y1),m,(r.x1+r.x2)/2,Y,(r.y1+r.y2)/2,scene)
  o.rotation.x=-Math.PI/2;return o
}
function marking(scene,l){
  const dx=l.x2-l.x1,dz=l.y2-l.y1,d=Math.hypot(dx,dz)
  if(d<.01)return
  const m=new T.MeshBasicMaterial({color:l.color})
  const segment=(a,b)=>{
    const mid=(a+b)/2, length=b-a, x=l.x1+dx/d*mid,z=l.y1+dz/d*mid
    const o=mesh(new T.BoxGeometry(.13,.015,length),m,x,.035,z,scene)
    o.rotation.y=Math.atan2(dx,dz)
  }
  if(l.dash){for(let i=0;i<d;i+=3)segment(i,Math.min(i+1.5,d))}
  else segment(0,d)
}
function sign(scene,s){
  mesh(new T.CylinderGeometry(.055,.055,2.35,8),mat(0x888c90),s.x,1.17,s.y,scene)
  const c=document.createElement('canvas');c.width=512;c.height=s.text==='STOP'?512:240
  const ctx=c.getContext('2d');const stop=s.text==='STOP'
  ctx.fillStyle=stop?'#b91c1c':'#f5f3ed';
  ctx.strokeStyle=stop?'#fff':'#111820';ctx.lineWidth=14
  if(stop){
    ctx.beginPath();[[165,12],[347,12],[500,165],[500,347],[347,500],[165,500],[12,347],[12,165]].forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();ctx.stroke()
  }else{ctx.fillRect(0,0,512,240);ctx.strokeRect(12,12,488,216)}
  ctx.fillStyle=stop?'#fff':'#111820';ctx.font=stop?'900 112px Arial':'900 48px Arial';ctx.textAlign='center';ctx.textBaseline='middle'
  const words=s.text.split(' '),lines=words.length>1?[words.slice(0,Math.ceil(words.length/2)).join(' '),words.slice(Math.ceil(words.length/2)).join(' ')]:words
  lines.forEach((v,i)=>ctx.fillText(v,256,c.height/2+(i-(lines.length-1)/2)*58,460))
  const t=new T.CanvasTexture(c)
  if(T.SRGBColorSpace)t.colorSpace=T.SRGBColorSpace
  const board=mesh(new T.PlaneGeometry(stop?1.1:1.8,stop?1.1:.84),new T.MeshBasicMaterial({map:t,side:T.DoubleSide,transparent:stop,alphaTest:stop?.4:0}),s.x,2.25,s.y,scene)
  board.rotation.y=s.yaw||0
}
/** Simplified, original traffic vehicle models, sized to assessment hitboxes. */
function trafficCar(scene,color,w=1.8,l=4.4){
  const g=new T.Group();scene.add(g)
  let body=mesh(new T.BoxGeometry(w,.66,l),mat(color,.45),0,.62,0,g)
  body.castShadow=true
  mesh(new T.BoxGeometry(w*.81,.63,l*.51),mat(0x25323a,.25),0,1.20,.05,g)
  mesh(new T.BoxGeometry(w*.81,.13,l*.50),mat(color,.4),0,1.53,.05,g)
  for(const x of [-w*.46,w*.46]) for(const z of [-l*.31,l*.31]){
    const wheel=mesh(new T.CylinderGeometry(.30,.30,.22,12),mat(0x1a1a1c),x,.31,z,g)
    wheel.rotation.z=Math.PI/2
  }
  for(const x of [-w*.33,w*.33]){
    mesh(new T.BoxGeometry(.38,.15,.06),mat(0xeeeecc),x,.75,-l/2-.015,g)
    mesh(new T.BoxGeometry(.38,.15,.06),mat(0xaa1a1a),x,.75,l/2+.015,g)
  }
  return g
}
export function makeTrainingView(canvas,run){
  const coarse=matchMedia('(pointer: coarse)').matches
  const renderer=new T.WebGLRenderer({canvas,antialias:!coarse,alpha:false,powerPreference:'high-performance'})
  renderer.shadowMap.enabled=!coarse
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,coarse?1.25:1.7))
  const scene=new T.Scene()
  scene.background=new T.Color('#b5cddd')
  scene.add(new T.HemisphereLight('#fffaf2','#818d73',1.9))
  const sun=new T.DirectionalLight('#fff2dd',2.2)
  sun.position.set(-28,55,24);sun.castShadow=!coarse
  sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{near:1,far:140,left:-45,right:45,top:45,bottom:-45})
  scene.add(sun,sun.target)
  const env=sky(scene)
  const asphalt=mat(0x353c44)
  const ground=flatRect(scene,{x1:-125,y1:-145,x2:125,y2:125},mat(0x637859),0)
  ground.receiveShadow=true
  run.course.roads.forEach(r=>{flatRect(scene,r,asphalt).receiveShadow=true})
  run.course.marks.forEach(l=>marking(scene,l))
  run.course.signs.forEach(s=>sign(scene,s))
  // Clearly distinguish the assessed parking zone, without adding barriers.
  if(run.course.bay){
    const b=run.course.bay, area=new T.MeshBasicMaterial({color:AMBER,transparent:true,opacity:.15,depthWrite:false})
    flatRect(scene,b,area,.028)
  }
  run.course.obstacles.forEach((b,i)=>{
    const g=trafficCar(scene,[0x7d8993,0x8f2837][i%2],b.w,b.l)
    g.position.set(b.x,0,b.y);g.rotation.y=-b.yaw
  })
  const pool=Array.from({length:4},(_,i)=>trafficCar(scene,[0x647ca1,0xc0c8cf,0x342f32,0x953c32][i]))
  const {car,wheels,brake,indicators}=makeCar(scene,env)
  const camera=new T.PerspectiveCamera(55,1,.08,300)
  const top=new T.OrthographicCamera(-10,10,10,-10,.1,220)
  const look=new T.Vector3()
  let width=0,height=0
  function render(view){
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight)
    if(w!==width||h!==height){width=w;height=h;renderer.setSize(w,h,false)}
    const c=run.car,v=run.vehicle,aspect=w/h
    car.visible=view!==0
    if(v){
      car.position.set(v.x,0,v.z);car.rotation.set(0,-v.yaw,0,'YXZ')
      wheels.forEach((wheel,i)=>wheel.rotation.set(v.roll,i%2?0:v.steer*(i>1?-1:1),0,'YXZ'))
      indicators.forEach((m,i)=>m.color.set(c.signal===i*2-1&&run.time%1<.55?'#ffb800':'#bd6c20'))
      brake.color.set(v.brake>.1?'#ff2339':'#bb1625')
    }
    const dynamic=traffic(run)
    pool.forEach((g,i)=>{
      const p=dynamic[i];g.visible=!!p
      if(p){g.position.set(p.x,0,p.y);g.rotation.y=-p.yaw}
    })
    sun.target.position.set(c.x,0,c.y);sun.position.set(c.x-28,55,c.y+24)
    if(view===2){
      const parking=['reverse','parallel','threepoint'].includes(run.course.id)
      const size=parking?14:19
      top.left=-size*aspect;top.right=size*aspect;top.top=size;top.bottom=-size
      top.position.set(c.x,55,c.y);top.rotation.set(-Math.PI/2,0,0);top.updateProjectionMatrix()
      renderer.render(scene,top)
    }else{
      const driver=view===0,yaw=c.yaw
      const behind=driver?-.25:8.0
      camera.position.set(c.x-Math.sin(yaw)*behind,driver?1.27:4.3,c.y+Math.cos(yaw)*behind)
      look.set(c.x+Math.sin(yaw)*8,driver?1.2:.65,c.y-Math.cos(yaw)*8)
      camera.lookAt(look);camera.aspect=aspect;camera.fov=driver?68:58
      camera.updateProjectionMatrix();renderer.render(scene,camera)
    }
  }
  function dispose(){
    // New scene only. Do not force-dispose shared model assets.
    renderer.dispose()
    renderer.forceContextLoss()
  }
  return {render,dispose}
}
