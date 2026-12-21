import './drivin-courses.css'
import { COURSES, createRun, commandRun, stepRun, instruction, MPH } from './drivin-training-engine.mjs'
import { initializeVehicle, advanceVehicle } from './drivin-training-vehicle.mjs'
import { makeTrainingView } from './drivin-training-scene.mjs'

const $=(id)=>document.getElementById(id)
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const keyMap={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'gas',ArrowUp:'gas',KeyS:'brake',ArrowDown:'brake',Space:'brake'}
const gears={KeyP:'P',KeyR:'R',Digit1:'D',Numpad1:'D',KeyQ:'left',KeyE:'right'}
const clock=t=>{const s=Math.max(0,Math.ceil(t));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function readBest(id){try{return JSON.parse(localStorage.getItem('drivin.courseBest.v1')||'{}')[id]||null}catch{return null}}
function storeBest(run){
  if(!run.passed)return;
  try{
    const key='drivin.courseBest.v1', all=JSON.parse(localStorage.getItem(key)||'{}'), old=all[run.course.id]
    if(!old||run.score>old.score||(run.score===old.score&&run.time<old.time))all[run.course.id]={score:run.score,time:Math.round(run.time)}
    localStorage.setItem(key,JSON.stringify(all))
  }catch{}
}
const thumbnails={
  basic:'<path d="M36 81V8m48 73V8M60 42V8" stroke="#fff" stroke-width="2"/><path d="M36 52H84" stroke="#ffb800" stroke-width="3"/><rect x="52" y="64" width="16" height="26" rx="3" fill="#ffb800"/>',
  reverse:'<path d="M55 18H108V42H55M55 50H108V74H55" stroke="#fff" fill="none" stroke-width="2"/><rect x="70" y="25" width="28" height="12" rx="2" fill="#94a3b8"/><rect x="12" y="41" width="25" height="14" rx="2" fill="#ffb800"/><path d="M38 48Q50 68 67 61" fill="none" stroke="#ffb800" stroke-width="2" stroke-dasharray="4 4"/>',
  parallel:'<path d="M17 80V8M101 80V8M59 80V8" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/><rect x="77" y="7" width="15" height="25" rx="3" fill="#94a3b8"/><rect x="77" y="61" width="15" height="25" rx="3" fill="#94a3b8"/><rect x="43" y="16" width="15" height="25" rx="3" fill="#ffb800"/><path d="M51 44Q55 55 77 47" fill="none" stroke="#ffb800" stroke-width="2" stroke-dasharray="4 4"/>',
  intersection:'<path d="M45 0V29H0M75 0V29H120M45 90V61H0M75 90V61H120" fill="none" stroke="#fff" stroke-width="2"/><path d="M60 65H75" stroke="#ffb800" stroke-width="3"/><rect x="63" y="70" width="11" height="18" rx="2" fill="#ffb800"/><rect x="13" y="45" width="20" height="10" rx="2" fill="#94a3b8"/><path d="M33 50H52" stroke="#fff" stroke-width="2" stroke-dasharray="4 3"/>',
  threepoint:'<path d="M28 0V90M92 0V90" stroke="#fff" stroke-width="2"/><rect x="38" y="63" width="14" height="24" rx="3" fill="#ffb800"/><path d="M45 62Q45 27 82 30L65 55Q67 68 74 73" fill="none" stroke="#ffb800" stroke-width="2" stroke-dasharray="4 3"/>',
  merge:'<path d="M18 0V90M50 0V90M75 0V32L105 90" stroke="#fff" fill="none" stroke-width="2"/><path d="M34 0V90" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 5"/><rect x="55" y="12" width="12" height="20" rx="2" fill="#94a3b8"/><path d="M95 74Q86 42 61 43" stroke="#ffb800" fill="none" stroke-width="2" stroke-dasharray="4 4"/><rect x="87" y="69" width="13" height="21" rx="2" fill="#ffb800"/>',
  full:'<path d="M25 77V18Q25 8 35 8H88Q100 8 100 20V75Q100 82 90 82H34Q25 82 25 77Z" stroke="#fff" stroke-width="3" fill="none"/><path d="M25 77V18Q25 8 35 8H65" stroke="#ffb800" stroke-width="3" fill="none"/><rect x="18" y="51" width="14" height="24" fill="#ffb800" rx="3"/>'
}
function thumbnail(id){return '<svg viewBox="0 0 120 90" aria-hidden="true" fill="none">'+thumbnails[id]+'</svg>'}
let installed=false
function install(){
  if(installed||!$('free')||!$('exam'))return
  installed=true
  const free=$('free'),exam=$('exam')
  const originalFreeHTML=free.innerHTML
  const originalFreeLabel=free.getAttribute('aria-label')
  let bypass=false, run=null, graphics=null, frame=0, paused=false, last=0, lag=0, view=1, saved=false
  let lastInstruction='', lastEventCount=-1
  const keys=new Set(), touches=new Map()
  const dialog=document.createElement('dialog'); dialog.id='drivin-training-dialog';dialog.className='dc-dialog'
  dialog.setAttribute('aria-label','DRIVIN training courses')
  document.body.append(dialog)
  free.innerHTML='<span class="dc-course-icon" aria-hidden="true">▦</span> CHOOSE COURSE'
  free.setAttribute('aria-label','Choose a driving practice course')
  function clearInputs(){
    keys.clear();touches.clear()
    dialog.querySelectorAll('.dc-pressed').forEach(e=>e.classList.remove('dc-pressed'))
    lag=0;last=0
  }
  function cleanup(){
    cancelAnimationFrame(frame);frame=0
    clearInputs()
    graphics?.dispose();graphics=null;run=null;paused=false
  }
  function close(){
    cleanup()
    if(dialog.open)dialog.close()
    free.focus({preventScroll:true})
  }
  function original(mode){
    cleanup();dialog.close()
    if(mode==='full')exam.click()
    else {
      bypass=true
      try{free.click()}finally{bypass=false}
    }
  }
  function menu(){
    cleanup()
    dialog.className='dc-dialog dc-menu'
    const cards=COURSES.map(c=>{
      const best=readBest(c.id)
      return '<button type="button" class="dc-card" data-course="'+c.id+'"><div class="dc-thumb">'+thumbnail(c.id)+'</div><div class="dc-card-copy"><span class="dc-difficulty">'+esc(c.level)+'</span><strong>'+esc(c.name)+'</strong><span>'+esc(c.subtitle)+'</span><ul>'+c.objectives.map(o=>'<li>'+esc(o)+'</li>').join('')+'</ul>'+(best?'<span class="dc-best">Best: '+best.score+'/100 · '+clock(best.time)+'</span>':'')+'<span class="dc-card-play">'+(c.id==='full'?'START FULL TEST':'START COURSE')+' ›</span></div></button>'
    }).join('')
    dialog.innerHTML='<div class="dc-menu-content"><header class="dc-header"><div class="dc-wordmark">DRIVIN<span>.COURSES</span></div><button type="button" class="dc-outline" id="dc-close">✕ Close</button></header><h1 class="dc-menu-title">CHOOSE YOUR COURSE.</h1><p class="dc-intro">Build one skill at a time in a virtual training environment.</p><div class="dc-card-grid">'+cards+'</div><div class="dc-footer"><button type="button" class="dc-outline" id="dc-original-free">Original Free Drive</button><p>Independent practice only. Not an official DMV road test or proof of real-world driving competency.</p></div></div>'
    $('dc-close').onclick=close
    $('dc-original-free').onclick=()=>original('free')
    dialog.querySelectorAll('[data-course]').forEach(b=>b.onclick=()=>b.dataset.course==='full'?original('full'):startCourse(b.dataset.course))
    if(!dialog.open)dialog.showModal()
  }
  function stateOverlay(heading,body,actions){
    $('dc-overlay').hidden=false
    $('dc-overlay').innerHTML='<section class="dc-overlay-card"><h2>'+esc(heading)+'</h2>'+body+'<div class="dc-overlay-actions">'+actions+'</div></section>'
  }
  function startCourse(id){
    cleanup()
    run=createRun(id)
    initializeVehicle(run)
    view=['reverse','parallel','threepoint'].includes(id)?2:1
    saved=false;lastInstruction='';lastEventCount=-1
    dialog.className='dc-dialog dc-game'
    dialog.innerHTML='<div class="dc-playfield"><canvas id="dc-world" aria-label="Interactive 3D training arena"></canvas><header class="dc-game-header"><div class="dc-wordmark">DRIVIN<span>.COURSES</span></div><div class="dc-nav"><button type="button" class="dc-outline" id="dc-camera" aria-label="Change camera">View</button><button type="button" class="dc-outline" id="dc-pause">Pause</button><button type="button" class="dc-outline" id="dc-back">Courses</button></div></header><div class="dc-task"><span class="dc-level">'+esc(run.course.level)+'</span><h2>'+esc(run.course.name)+'</h2><p id="dc-instruction" aria-live="polite"></p></div><div class="dc-stats"><div><span>SCORE</span><strong id="dc-score">100</strong></div><div><span>TIME</span><strong id="dc-time">0:00</strong></div></div><div id="dc-event" class="dc-event" aria-live="polite"></div><div class="dc-dashboard"><div class="dc-gear-controls" aria-label="Transmission"><button type="button" data-gear="P">P</button><button type="button" data-gear="R">R</button><button type="button" data-gear="D">D</button></div><div class="dc-meter"><strong id="dc-speed">0</strong><small>MPH</small><span id="dc-gear">D</span></div><div class="dc-signal-controls"><button type="button" data-gear="left" aria-label="Left signal">◀</button><button type="button" data-gear="right" aria-label="Right signal">▶</button></div></div><div class="dc-pedals"><button type="button" data-pedal="left" aria-label="Steer left">←</button><button type="button" data-pedal="right" aria-label="Steer right">→</button><button type="button" data-pedal="brake">BRAKE</button><button type="button" data-pedal="gas">GAS</button></div><div class="dc-key-help">W / S · Gas / brake · A / D · Steer · R / 1 · Gear · Q / E · Signal · C · Camera</div><div id="dc-overlay" class="dc-overlay" hidden></div></div>'
    if(!dialog.open)dialog.showModal()
    $('dc-back').onclick=menu
    $('dc-camera').onclick=cycleCamera
    $('dc-pause').onclick=togglePause
    dialog.querySelectorAll('[data-gear]').forEach(b=>b.onclick=()=>{if(!paused&&run&&!run.done)commandRun(run,b.dataset.gear);updateHUD()})
    dialog.querySelectorAll('[data-pedal]').forEach(b=>{
      b.onpointerdown=e=>{
        if(paused||run?.done||e.pointerType==='mouse'&&e.button!==0)return
        e.preventDefault();touches.set(e.pointerId,b.dataset.pedal);b.classList.add('dc-pressed')
        try{b.setPointerCapture(e.pointerId)}catch{}
      }
      const release=e=>{touches.delete(e.pointerId);if(![...touches.values()].includes(b.dataset.pedal))b.classList.remove('dc-pressed')}
      b.onpointerup=release;b.onpointercancel=release;b.onlostpointercapture=release
      b.oncontextmenu=e=>e.preventDefault()
    })
    try{
      graphics=makeTrainingView($('dc-world'),run)
      updateHUD()
      graphics.render(view)
      frame=requestAnimationFrame(loop)
    }catch(err){
      console.error('[DRIVIN] New course renderer failed',err)
      stateOverlay('Unable to load course','<p>Check that Three.js, the vehicle model and WebGL are available. Your original simulator is unchanged.</p>','<button id="dc-return" class="dc-gold">Return to courses</button>')
      $('dc-return').onclick=menu
    }
  }
  function cycleCamera(){view=(view+1)%3;graphics?.render(view);$('dc-camera').textContent=['Cockpit','Chase','Overhead'][view]}
  function updateHUD(){
    if(!run)return
    const tip=instruction(run)
    if(tip!==lastInstruction){$('dc-instruction').textContent=tip;lastInstruction=tip}
    $('dc-score').textContent=run.score
    $('dc-time').textContent=clock(run.course.time-run.time)
    $('dc-speed').textContent=Math.round(Math.abs(run.car.v)*MPH)
    $('dc-gear').textContent=run.car.gear
    $('dc-speed').classList.toggle('dc-speed-warning',Math.abs(run.car.v)*MPH>run.course.speedLimit)
    dialog.querySelectorAll('[data-gear]').forEach(b=>{
      const k=b.dataset.gear,active=k===run.car.gear||(k==='left'&&run.car.signal===-1)||(k==='right'&&run.car.signal===1)
      b.classList.toggle('dc-active',active);b.setAttribute('aria-pressed',String(active))
    })
    if(run.events.length!==lastEventCount){
      lastEventCount=run.events.length
      const e=run.events.at(-1)
      $('dc-event').textContent=e?e.label+' · −'+e.points+' pts':''
    }
  }
  function loop(now){
    if(!run||!graphics||!dialog.open)return
    frame=requestAnimationFrame(loop)
    if(paused||run.done||document.hidden){last=0;lag=0;return}
    if(last)lag+=Math.min(.15,(now-last)/1000)
    last=now
    const active=k=>keys.has(k)||[...touches.values()].includes(k)
    const input={steer:Number(active('right'))-Number(active('left')),gas:Number(active('gas')),brake:Number(active('brake'))}
    while(lag>=1/60&&!run.done){stepRun(run,input,1/60,advanceVehicle);lag-=1/60}
    updateHUD()
    graphics.render(view)
    if(run.done&&!saved){
      saved=true;clearInputs();storeBest(run)
      const label=run.passed?'COURSE PASSED':'COURSE ENDED'
      const history=run.events.length?'<ul>'+run.events.map(e=>'<li>'+esc(e.label)+' <strong>−'+e.points+'</strong></li>').join('')+'</ul>':'<p>No deductions recorded.</p>'
      stateOverlay(label,'<div class="dc-result-score">'+run.score+'<small>/100</small></div><p>'+esc(run.reason)+'</p>'+history+'<p class="dc-note">Practice score only. Not a DMV certification.</p>','<button class="dc-outline" id="dc-result-menu">Courses</button><button class="dc-gold" id="dc-retry">Try again</button>')
      $('dc-result-menu').onclick=menu; $('dc-retry').onclick=()=>startCourse(run.course.id)
      window.dispatchEvent(new CustomEvent('drivin:training-completed',{detail:{course:run.course.id,score:run.score,passed:run.passed,time:Math.round(run.time),events:run.events.map(e=>({...e}))}}))
    }
  }
  function togglePause(){
    if(!run||run.done||!graphics)return
    paused=!paused;clearInputs()
    if(paused){
      stateOverlay('PAUSED','<p>Use W/S for pedals, A/D for steering, R/1 for gears, Q/E for signals and C to change camera. Touch controls are available below the dashboard.</p>','<button class="dc-outline" id="dc-pause-menu">Courses</button><button class="dc-gold" id="dc-resume">Resume</button>')
      $('dc-pause-menu').onclick=menu;$('dc-resume').onclick=togglePause
    }else $('dc-overlay').hidden=true
  }
  free.addEventListener('click',e=>{
    if(bypass)return
    e.preventDefault();e.stopImmediatePropagation();menu()
  },true)
  dialog.addEventListener('cancel',e=>{e.preventDefault();if(run){if(run.done)menu();else togglePause()}else close()})
  dialog.addEventListener('close',cleanup)
  window.addEventListener('keydown',e=>{
    if(!dialog.open)return
    if(!run)return
    const handled=e.code in keyMap||e.code in gears||['Escape','KeyC'].includes(e.code)
    if(!handled)return
    e.preventDefault();e.stopImmediatePropagation()
    if(e.code==='Escape'&&!e.repeat){if(run.done)menu();else togglePause();return}
    if(paused||run.done)return
    if(e.code in keyMap)keys.add(keyMap[e.code])
    if(!e.repeat&&e.code in gears){commandRun(run,gears[e.code]);updateHUD()}
    if(!e.repeat&&e.code==='KeyC')cycleCamera()
  },true)
  window.addEventListener('keyup',e=>{
    if(e.code in keyMap)keys.delete(keyMap[e.code])
    if(dialog.open&&run)e.stopImmediatePropagation()
  },true)
  window.addEventListener('pointerup',e=>{touches.delete(e.pointerId)})
  window.addEventListener('pointercancel',e=>{touches.delete(e.pointerId)})
  window.addEventListener('blur',()=>{clearInputs();if(run&&!paused&&!run.done)togglePause()})
  document.addEventListener('visibilitychange',()=>{clearInputs();if(document.hidden&&run&&!paused&&!run.done)togglePause()})
}
// Primary integration point; also works with the original ready class.
window.addEventListener('drivin:ready',install,{once:true})
if(document.body?.classList.contains('ready'))install()
else {
  const ready=new MutationObserver(()=>{
    if(document.body?.classList.contains('ready')){install();ready.disconnect()}
  })
  if(document.body)ready.observe(document.body,{attributes:true,attributeFilter:['class']})
}
