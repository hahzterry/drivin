import {test} from 'node:test'
import assert from 'node:assert/strict'
import {COURSES,createRun,stepRun,commandRun,traffic,MPH} from '../src/drivin-training-engine.mjs'
const empty={gas:0,brake:1,steer:0}
const stationary=()=>{}
function hold(run,seconds){for(let t=0;t<seconds*60;t++)stepRun(run,empty,1/60,stationary)}
test('six new arenas plus original full exam card',()=>{
  assert.equal(COURSES.filter(c=>c.spawn).length,6)
  assert.equal(COURSES.filter(c=>c.id==='full').length,1)
  assert.equal(new Set(COURSES.map(c=>c.id)).size,7)
})
test('all new courses spawn without collision or road departure',()=>{
  for(const c of COURSES.filter(c=>c.spawn)){
    const r=createRun(c.id)
    stepRun(r,empty,1/60)
    assert.equal(r.done,false,c.id)
  }
})
test('basic course requires two complete stops',()=>{
  const r=createRun('basic')
  r.car.y=8.7;hold(r,2.1);assert.equal(r.phase,1)
  r.car.y=-22;hold(r,1.1);assert.equal(r.passed,true);assert.equal(r.score,100)
})
test('crossing first stop line without holding a stop fails',()=>{
  const r=createRun('basic');r.car.y=6.8;hold(r,.1);assert.equal(r.done,true);assert.equal(r.passed,false)
})
for(const [id,pose] of [['reverse',{x:10,y:-5,yaw:-Math.PI/2}],['parallel',{x:4.4,y:-3,yaw:0}]]){
  test(id+' requires prior reverse motion and entire vehicle in aligned bay',()=>{
    const r=createRun(id)
    Object.assign(r.car,pose)
    hold(r,1.5);assert.equal(r.done,false)
    r.reversed=true;hold(r,1.5);assert.equal(r.passed,true)
    const outside=createRun(id);outside.reversed=true;Object.assign(outside.car,pose,{x:pose.x-2})
    hold(outside,1.5);assert.equal(outside.passed,false)
  })
}
test('parked car collision fails',()=>{
  const r=createRun('parallel'); Object.assign(r.car,{x:4.5,y:-9});hold(r,.1)
  assert.equal(r.done,true);assert.equal(r.passed,false);assert.match(r.reason,/Collision/)
})
test('four-way stop rejects running stop line',()=>{
  const r=createRun('intersection');r.car.y=5;hold(r,.1);assert.equal(r.done,true)
  assert.match(r.reason,/stop/)
})
test('four-way stop allows crossing only after full stop and clear traffic',()=>{
  const r=createRun('intersection');r.car.y=7.3;hold(r,1.7)
  assert.equal(r.phase,1)
  r.time=11;r.car.y=5.5;hold(r,.05);assert.equal(r.phase,2)
  r.car.y=-17;hold(r,.05);assert.equal(r.passed,true)
  assert.equal(traffic(r).length,0)
})
test('three-point turn must reverse within the turning zone',()=>{
  const r=createRun('threepoint');r.car.y=0;hold(r,.1);assert.equal(r.phase,1)
  r.car.v=-.5;hold(r,.1);assert.equal(r.phase,2)
  Object.assign(r.car,{y:10,yaw:Math.PI,v:1});hold(r,.1);assert.equal(r.passed,true)
})
test('merge requires the correct lane and prior merge event',()=>{
  const r=createRun('merge');r.time=7; r.car.signal=-1; r.car.v=10; r.car.y=10
  hold(r,.05);assert.equal(r.phase,1);assert.ok(r.signaled)
  Object.assign(r.car,{x:3.6,y:-3});hold(r,.05);assert.equal(r.phase,2)
  Object.assign(r.car,{x:3.6,y:-34,v:12});hold(r,.05)
  assert.equal(r.passed,true)
  assert.ok(r.peakMPH>22)
})
test('gear changes while moving are rejected and deduct points',()=>{
  const r=createRun('basic');r.car.v=2;commandRun(r,'R');assert.equal(r.car.gear,'D');assert.equal(r.score,95)
})
test('timeout ends a run',()=>{const r=createRun('basic');r.time=151;hold(r,.02);assert.equal(r.done,true)})
