import React, {useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import cn from 'classnames/bind'
import {gsap} from 'gsap'
import {useGSAP} from '@gsap/react'
import s from './Wall.module.css'
gsap.registerPlugin(useGSAP)

function mount(root, mode) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const group = [...root.children].map(eye => {
    const iris = eye.querySelector('[data-iris]')
    const ball = iris.firstElementChild
    // 각 축의 트윈을 한 번만 준비한다.
    const xTo = gsap.quickTo(iris,'x',{duration:.17,ease:'power2.out'})
    const yTo = gsap.quickTo(iris,'y',{duration:.17,ease:'power2.out'})
    const move = (x,y) => { xTo(x); yTo(y) }
    return { eye, iris, ball, move }
  })
  let point, frame, palette = 0
  function measure() {
    // 위치가 바뀌지 않는 바깥 상자를 먼저 모두 측정한다.
    for (const item of group) {
      const r = item.eye.getBoundingClientRect()
      item.x = r.left + r.width / 2
      item.y = r.top + r.height / 2
      item.travel = r.width * .16
    }
    queue()
  }
  function draw() {
    frame = 0
    const radius = Math.min(innerWidth, innerHeight) / 4
    for (const item of group) {
      const dx = point && !reduce.matches ? point.clientX - item.x : 0
      const dy = point && !reduce.matches ? point.clientY - item.y : 0
      const reach = Math.max(Math.hypot(dx, dy), radius, 1)
      item.move(dx / reach * item.travel, dy / reach * item.travel)
    }
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  function follow(e) { point = e; queue() }
  function reset() { point = null; queue() }
  function ripple(e) {
    const effect = mode()
    if (!effect) palette = (palette + 1) % 6
    for (const {eye,x,y,ball} of group) {
      const delay = reduce.matches ? 0 : Math.hypot(e.clientX-x,e.clientY-y)/1.7
      const target = effect === 1 ? eye.firstElementChild : ball
      // 중간에 다시 클릭하면 이전 파동을 교체한다.
      target.getAnimations().forEach(a => a.cancel())
      if (!effect) {
        ball.style.transition = 'background-color 520ms ease '+delay+'ms'
        ball.style.setProperty('--ink', ['#51b4ba','#ee9041','#97c84e','#9473ed','#e24d91','#68a6ff'][palette])
      } else if (!reduce.matches) {
        const peak = ['', 'scaleY(.05)', 'scale(1.52)', 'translateY(-65%)'][effect]
        target.animate([{transform:'none'},{transform:peak},{transform:'none'}],
          {duration:[0,520,1500,1600][effect],delay,easing:'ease-in-out'})
      }
    }
  }
  const controller = new AbortController()
  const options = {signal:controller.signal}
  for (const type of ['pointerenter','pointerdown','pointermove']) root.addEventListener(type,follow,options)
  for (const type of ['pointerleave','pointercancel']) root.addEventListener(type,reset,options)
  root.addEventListener('click',ripple,options)
  window.addEventListener('resize',measure,options)
  window.addEventListener('scroll',measure,options)
  reduce.addEventListener('change',reset,options)
  measure()
  return () => {
    controller.abort()
    cancelAnimationFrame(frame)
    root.getAnimations({subtree:true}).forEach(a=>a.cancel())
  }
}
export function Wall(){
  const root = useRef(null)
  const selected = useRef(0)
  const [mode,setMode] = useState(0)
  // 마운트 시 트윈을 생성하고 mount의 정리 함수를 반환한다.
  useGSAP(()=>mount(root.current,()=>selected.current),{scope:root})
  return <section style={{position:'relative'}}>
    <main ref={root} className={s.wall}>
      {Array.from({length:30},(_,i)=>
        <div key={i} className={s.eye} style={{left:(8+i%6*16.6+Math.floor(i/6)%2*3)+'%',top:(10+Math.floor(i/6)*17)+'%'}}>
          <div className={s.lid}><div className={s.orbit}>
            <div data-iris className={s.iris}><div className={s.ball}/></div>
          </div></div>
        </div>)}
    </main>
    <nav className={s.controls}>{['색상','깜박임','확대','눈 굴리기'].map((label,i)=>
      <button key={label} className={cn(s.choice,mode===i&&s.active)}
        aria-pressed={mode===i} onClick={()=>{selected.current=i;setMode(i)}}>{label}</button>)}</nav>
  </section>
}

