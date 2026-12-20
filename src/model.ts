import * as T from 'three'
import { box,cylinder,group,mesh,paint,plane,shadowMaterial,sign,type Surface } from './art'
import { wheelbase } from './car'

const rubber='#152034', black='#0a1120', silver='#c2d2df'
type Section=[number,number,number,number,number]
// Rings around the body, specified as [height, half-width, nose, tail, corner radius].
function shell(p:T.Group,mat:Surface,rings:Section[]){
  const pos:number[]=[], index:number[]=[]
  for(const [y,w,f,b,r] of rings){
    for(const [x,z] of [[-w+r,f],[w-r,f],[w-r*.25,f+r*.23],[w,f+r],
      [w,b-r],[w-r*.25,b-r*.23],[w-r,b],[-w+r,b],[-w+r*.25,b-r*.23],[-w,b-r],[-w,f+r],[-w+r*.25,f+r*.23]]){
      pos.push(x,y,z)
    }
  }
  for(let j=0;j<rings.length-1;j++) for(let i=0;i<12;i++){
    const a=12*j+i,b=12*j+(i+1)%12
    index.push(a,a+12,b,b,a+12,b+12)
  }
  const top=(rings.length-1)*12
  for(let i=1;i<11;i++) index.push(top,top+i+1,top+i)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setIndex(index);geo.computeVertexNormals()
  mesh(p,geo,mat)
}
export function makeCar(scene:T.Scene,envMap:T.Texture) {
  const car=group(scene)
  const paintwork=new T.MeshStandardMaterial({color:'#ffb40b',metalness:.23,roughness:.29,envMap,envMapIntensity:.6})
  const glass=new T.MeshStandardMaterial({color:'#071728',roughness:.075,metalness:.21,envMap,envMapIntensity:1.65})
  const trim=new T.MeshStandardMaterial({color:'#252e38',metalness:.48,roughness:.38,envMap})
  const white=new T.MeshBasicMaterial({color:'#fffee6'})
  const flash=new T.MeshBasicMaterial(), brake=new T.MeshBasicMaterial()
  const indicators=[flash,flash.clone()]
  const shade=shadowMaterial(.92)
  plane(car,shade,0,.035,-1.3,3.35,6.8,true)
  plane(car,shade,0,.038,-1.3,2.65,5.8,true)
  shell(car,trim,[[.14,.81,-3.39,.78,.28],[.26,.90,-3.51,.91,.26]])
  shell(car,paintwork,[
    [.23,.882,-3.495,.886,.27],[.29,.906,-3.52,.92,.25],[.42,.91,-3.52,.91,.24],
    [.64,.91,-3.47,.9,.23],[.77,.895,-3.42,.88,.24],[.825,.88,-3.31,.84,.26],
    [.922,.826,-2.32,.69,.26],[.95,.811,-2.24,.58,.28]
  ])
  shell(car,glass,[
    [.908,.836,-2.35,.56,.21],[.974,.825,-2.24,.47,.23],
    [1.381,.696,-1.611,-.13,.16],[1.425,.667,-1.515,-.24,.15]
  ])
  shell(car,paintwork,[
    [1.393,.696,-1.59,-.152,.15],[1.447,.653,-1.525,-.23,.16],
    [1.48,.555,-1.38,-.38,.18]
  ])
  const wheels:T.Group[]=[]
  const training=sign('연습운전','#ffca22','#132237',4)
  for(const i of [-1,1]){
    const side=group(car)
    side.scale.x=i
    for(const z of [-wheelbase,0]){
      cylinder(side,black,.891,.335,z,.389,.052,.389,36).rotation.z=Math.PI/2
      const arch=mesh(side,new T.TorusGeometry(.38,.022,6,32,Math.PI),paintwork,.92,.335,z)
      arch.rotation.y=Math.PI/2
      const hub=group(side,.824,.333,z)
      wheels.push(hub)
      cylinder(hub,'#101620',0,0,0,.33,.213,.33,40).rotation.z=Math.PI/2
      mesh(hub,new T.TorusGeometry(.29,.044,10,40),'#171c25',.074,0,0).rotation.y=Math.PI/2
      cylinder(hub,'#2d3441',.11,0,0,.221,.02,.221,40).rotation.z=Math.PI/2
      mesh(hub,new T.TorusGeometry(.214,.014,6,36),silver,.123,0,0).rotation.y=Math.PI/2
      for(let k=0;k<10;k++){
        const spoke=group(hub)
        spoke.rotation.x=k*Math.PI/5
        box(spoke,k%2?silver:'#798b9e',.126,.126,.013,.024,.164,.036,.009).rotation.x=.2
      }
      cylinder(hub,rubber,.14,0,0,.065,.03,.065,16).rotation.z=Math.PI/2
      plane(side,shade,.765,.031,z,.8,.85,true)
    }
    box(side,trim,.911,.225,-1.325,.057,.082,1.94,.018)
    // Pillars, rubber window seals, door gaps and mirrors.
    for(const [z,ang,w,c] of [[-1.134,.04,.12,trim]] as const){
      const post=group(side,.763,1.18,z)
      post.rotation.z=.286
      box(post,c,0,0,0,.057,.505/Math.cos(ang),w,.025).rotation.x=ang
    }
    for(const [a,b,r] of [[new T.Vector3(.784,.914,-2.286),new T.Vector3(.621,1.409,-1.521),.052],[new T.Vector3(.771,.917,.423),new T.Vector3(.635,1.39,-.246),.091]] as const){
      const mid=a.clone().lerp(b,.5)
      const bar=cylinder(side,paintwork,mid.x,mid.y,mid.z,r,b.distanceTo(a),r*.8)
      bar.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize())
    }
    box(side,trim,.838,.938,-.902,.034,.033,2.37,.012)
    for(const z of [-2.18,-1.13,-.25]){
      box(side,'#925718',.906,.56,z,.009,.545,.009)
      box(side,'#9c6416',.882,.859,z,.009,.154,.009).rotation.z=.49
    }
    for(const z of [-1.31,-.415]){
      box(side,'#af7219',.891,.814,z,.031,.053,.205,.025)
      box(side,paintwork,.905,.826,z,.04,.039,.185,.018)
    }
    box(side,trim,.886,1.002,-1.996,.22,.075,.09,.03)
    box(side,trim,1.002,1.04,-2,.234,.14,.147,.06)
    box(side,paintwork,1.008,1.067,-2.024,.226,.093,.14,.042)
    box(side,indicators[(i+1)/2],1.016,1.038,-2.093,.166,.014,.015)
    const text=plane(car,sign('연습운전','transparent','#1b2b3c',3.7),.924*i,.587,-1.337,.94,.27)
    text.rotation.y=i*Math.PI/2
    for(let j=0;j<3;j++){
      box(side,black,.914,.354,-1.92+j*.153,.009,.122,.088).rotation.x=.5
    }
    box(side,black,.916,.354,-.986,.016,.122,1.014)
    // LED headlamps and side intakes.
    const lamp=group(side,.585,.676,-3.434)
    lamp.rotation.y=-.224
    lamp.rotation.z=.09
    box(lamp,trim,0,0,0,.465,.151,.12,.053)
    box(lamp,'#859aac',0,.006,-.056,.386,.095,.037,.018)
    for(const x of [-.089,.034,.134]) box(lamp,white,x,.005,-.078,.078,.057,.025,.012)
    box(lamp,white,.003,.06,-.072,.398,.016,.014)
    box(lamp,indicators[(i+1)/2],.208,0,-.044,.025,.085,.025)
    const vent=group(side,.652,.36,-3.504)
    vent.rotation.y=-.21
    box(vent,trim,0,0,0,.211,.155,.10,.037)
    box(vent,white,0,-.013,-.055,.127,.024,.012)
    box(side,brake,.598,.726,.871,.465,.135,.078,.036).rotation.y=.19
    box(side,'#950f1a',.651,.312,.906,.18,.046,.038,.012)
  }
  box(car,trim,0,.647,-3.482,.851,.151,.061,.022)
  box(car,silver,0,.716,-3.518,.805,.013,.012)
  box(car,black,0,.376,-3.508,1,.237,.075,.037)
  for(let i=0;i<4;i++)box(car,'#323e48',0,.30+i*.05,-3.551,.897,.011,.014)
  for(const i of [-1,1]){
    const z=i<0?-3.578:.954
    box(car,trim,0,.474,z,.561,.162,.036,.012)
    plane(car,sign('00 연 1234','#eef2e9','#172638',4),0,.474,z+i*.021,.534,.137).rotation.y=i<0?Math.PI:0
    plane(car,training,0,1.626,-.92+i*.106,.788,.213).rotation.y=i<0?Math.PI:0
  }
  box(car,black,0,1.5,-.92,.839,.05,.258,.023)
  box(car,'#f7a915',0,1.625,-.92,.824,.248,.21,.033)
  box(car,trim,0,.69,.909,.871,.063,.042)
  return {car,wheels,brake,indicators}
}
