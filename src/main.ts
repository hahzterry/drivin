import {layout} from "./ui"
import './style.css'
import { createView } from './scene'
import { Exam } from './exam'
async function start(){
  await document.fonts.load('900 32px Pretendard')
  document.getElementById("app")!.innerHTML=layout
  const draw=createView(document.querySelector('canvas')!)
  draw(new Exam(),-1)
  document.body.classList.add('ready')
}
start()
