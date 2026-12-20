import * as T from 'three'
import { bake, box, cylinder, group, mesh, paint, plane, sign, shadowMaterial } from './art'
import { bay,halfWidth,height,hill,length,marks as m,offset,road } from './course'
import { texture } from './landscape'

export function track(scene:T.Scene){
  const detail=group(scene)
  const asphalt=new T.MeshLambertMaterial({map:texture([85,92,99],48)})
  const white='#fffcdf',yellow='#ffb721',blue='#146ba9',silver='#bec9cc'
  const face=(x:number,z:number,w:number,l:number)=>{
    const mat=asphalt.clone()
    mat.map=asphalt.map!.clone()
    mat.map.repeat.set(w/5,l/5)
    plane(scene,mat,x,.005,z,w,l,true)
  }
  face(68,-144,8,4.74)
  face(59,-190,8,35)
  face(63,-189,32,8)
  // Build continuous ribbons over the actual elevation profile.
  const ribbon=(mat:string|T.Material,side:number,a:number,b:number,y:number)=>{
    const v:number[]=[],uv:number[]=[],idx:number[]=[]
    const n=Math.ceil(length*2)
    for(let i=0;i<=n;i++){
      const d=i*length/n,p=road(d)
      const gap=side!==0&&((side===1&&Math.abs(d-m.pivot+4.5)<bay.width+.18)||
        (d>m.stop&&d<m.west+3))
      for(const lateral of side?[side*(halfWidth(d)+a),side*(halfWidth(d)+b)]:[-halfWidth(d)-.3,halfWidth(d)+.3]){
        const q=offset(p,0,lateral)
        v.push(q.x,height(q)+y,q.z); uv.push(lateral/5,d/5)
      }
      const j=2*i
      if(i<n&&!gap) idx.push(j,j+1,j+2,j+2,j+1,j+3)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(idx);geo.computeVertexNormals()
    const q=mesh(scene,geo,mat)
    q.material.side=T.DoubleSide
    q.castShadow=false
  }
  ribbon(asphalt,0,0,0,.017)
  const local=(d:number,x=0)=>{
    const p=road(d),q=offset(p,0,x)
    const o=group(detail,q.x,height(q)+.027,q.z)
    o.rotation.order='YXZ'
    o.rotation.y=-p.yaw
    o.rotation.x=Math.atan(height(offset(p,.5))-height(offset(p,-.5)))
    return o
  }
  for(const side of [-1,1]){
    ribbon(side<0?yellow:white,side,-.07,.07,.04)
    for(let i=0;i<Math.floor(length);i++){
      const d=i+.5
      if((side===1&&Math.abs(d-m.pivot+4.5)<bay.width+.65)||(d>m.stop&&d<m.west+3))continue
      const p=road(d)
      const delta=halfWidth(d+.5)-halfWidth(d-.5)
      const base=local(d,side*(halfWidth(d)+.23))
      base.rotation.y-=Math.atan(delta*side)
      box(base,Math.floor(i/2)%2===1?'#f4f0d8':'#455267',0,.061,0,.275,.174,Math.hypot(1,delta)*(1+side*(road(d+.5).yaw-p.yaw)*6)+.017)
      if(d>=hill.base&&d<=hill.end){
        box(base,'#909e9d',side*.18,-1,0,.32,2.18,1.08)
        box(base,silver,side*.1,.717,0,.098,.228,1.031)
        if(i%2===0) box(base,'#7f9399',0,.405,0,.093,.81,.12)
      }
    }
  }
  const arrow=new T.MeshBasicMaterial({map:paint(128,256,g=>{
    g.fillStyle='#fffcea';g.beginPath()
    for(const [x,y] of [[64,0],[128,115],[83,94],[83,253],[45,253],[45,94],[0,115]])g.lineTo(x,y)
    g.fill()
  }),transparent:true,depthWrite:false})
  for(let d=12;d<length-30;d+=17){
    if(d>m.park&&d<m.exit||d>m.stop-8&&d<m.west||d>26&&d<40) continue
    plane(local(d),arrow,0,.03,0,1.06,3.14,true)
  }
  const marking=(d:number,label:string,color='#fffceb')=>{
    const g=local(d)
    plane(g,sign(label,'transparent',color,2),0,.036,0,2.5,3.4,true)
  }
  const bar=(d:number,c:string,w=5.53)=>box(local(d),c,0,.027,0,w,.02,.35)
  marking(8,'출 발');bar(5,white)
  for(const d of [hill.stop,hill.limit]) bar(d,white)
  marking(36,'정 지')
  for(const d of [m.accel,m.decel]){
    bar(d,yellow)
    marking(d-2,d===m.accel?'가 속':'감 속','#ffdc42')
  }
  bar(m.finish,white);marking(m.finish-3,'종 료')
  const lot=group(detail,bay.x,0,bay.z)
  for(const s of [-1,1]){
    box(lot,white,9.4,.035,s*bay.width,7.23,.02,.145)
    box(lot,'#50576a',9.4,.103,s*(bay.width+.21),7.61,.202,.22)
  }
  box(lot,white,bay.depth,.037,0,.13,.03,4.6)
  box(lot,yellow,bay.line,.043,0,.235,.017,4.4)
  for(let i=0;i<5;i++) box(lot,i%2?yellow:'#343a42',13.22,.19,i-.0-2,.29,.38,1)
  plane(lot,sign('P','transparent','#fff',1),9,.03,0,2,2,true).rotation.z=Math.PI/2
  const guide=local(m.pivot)
  box(guide,'#40dbde',0,.025,0,3.3,.01,.12)
  plane(guide,sign('후진 시작','transparent','#64ffff'),0,.037,-1.1,3.25,1.3,true)
  for(let d=0;d<11;d+=.48) {
    const a=Math.min(Math.PI/2,d/4.5)
    const x=4.5*(1-Math.cos(a))+Math.max(0,d-Math.PI*2.25)
    const dash=box(lot,'#43c3cf',x,.042,4.5*Math.sin(a)-4.5,.073,.018,.26)
    dash.rotation.y=a
  }
  bar(m.stop,white)
  for(let i=-3;i<=3;i++) box(detail,white,59+i*.796,.044,-175,.455,.02,2.15)
  for(let i=0;i<7;i++) box(detail,white,66+i*1.84,.028,-189,1,.03,.125)
  for(let i=0;i<6;i++) box(detail,white,59,.03,-196-i*1.84,.125,.03,1)
  const mast=group(detail,59,0,-184)
  cylinder(mast,'#6a7276',5,3,0,.111,6)
  box(mast,'#6a7276',1.6,5.84,0,7,.149,.153)
  box(mast,'#192632',0,5.17,0,3.89,1.21,.33,.122)
  const lamps=['#ff2726','#ffbc06','#2fff99'].map((color,i)=>{
    const x=(i-1)*1.20
    cylinder(mast,'#0b1120',x,5.14,.211,.466,.276,.466,24).rotation.x=Math.PI/2
    const mat=new T.MeshBasicMaterial({color})
    cylinder(scene,mat,59+x,5.14,-183.63,.39,.041,.39,24).rotation.x=Math.PI/2
    return mat
  })
  const board=(d:number,name:string,bg=blue,side=1)=>{
    const g=local(d,side*(halfWidth(d)+1.67))
    cylinder(g,silver,0,1,0,.05,2)
    box(g,white,0,2.1,0,2.51,.947,.102,.044)
    plane(g,sign(name,bg,'#fff'),0,2.1,.058,2.395,.835)
  }
  board(23,'경사로 ↑')
  board(m.right-3,'우회전 →');board(m.left-3,'← 좌회전',blue,-1)
  board(m.park,'직각 주차');board(m.stop-1,'← 좌회전',blue,-1)
  board(m.accel,'가속 시작','#168062');board(m.decel,'가속 종료','#b74c23')
  board(m.finish,'종료')
  const limit=new T.MeshBasicMaterial({map:paint(256,256,g=>{
    g.fillStyle='#ed3428';g.beginPath();g.arc(128,128,126,0,2*Math.PI);g.fill()
    g.fillStyle='white';g.beginPath();g.arc(128,128,101,0,2*Math.PI);g.fill()
    g.font='900 132px Pretendard';g.fillStyle='#132136';g.textAlign='center';g.fillText('20',128,174)
  }),transparent:true})
  for(const d of [14,77,m.west+5,m.decel+10]){
    const g=local(d,3.6)
    cylinder(g,silver,0,1,0,.052,2)
    plane(g,limit,0,2.18,0,1.08,1.08)
  }
  for(let d=7;d<length;d+=29){
    if(d>m.park-4&&d<m.west)continue
    const g=local(d,-4.4)
    cylinder(g,'#708594',0,3.37,0,.102,6.74,.064)
    box(g,'#708594',.674,6.68,0,1.473,.093,.096).rotation.z=.17
    box(g,white,1.51,6.78,0,.772,.118,.346)
  }
  const shade=shadowMaterial(.66)
  for(const d of [2,5,8,11,14,17,20,72,75,m.park,m.exit,m.accel,m.decel,m.finish]){
    for(const s of [-1,1]){
      const g=local(d,s*(halfWidth(d)+.67))
      plane(g,shade,0,.006,0,1.3,1.34,true)
      box(g,'#272f39',0,.052,0,.49,.114,.49,.031)
      cylinder(g,'#ff5315',0,.436,0,.208,.692,.043)
      cylinder(g,'#fff9ed',0,.481,0,.147,.159,.109)
    }
  }
  bake(detail)
  return (status:string)=>lamps.forEach((q,i)=>q.color.set(['red','yellow','green'][i]===status?['#ff2626','#ffd039','#25ff8a'][i]:'#38434c'))
}
