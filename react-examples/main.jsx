import React,{useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {useGSAP} from '@gsap/react'
import bind from 'classnames/bind'
import s from './Lab.module.css'
import {Wall} from './Wall.jsx'
const cx=bind.bind(s)
gsap.registerPlugin(useGSAP,ScrollTrigger)

export function Magnet(){
  const area=useRef(null),button=useRef(null),commands=useRef(null)
  useGSAP(()=>{
    const opts={duration:.35,ease:'power2.out'}
    commands.current=['x','y'].map(k=>gsap.quickTo(button.current,k,opts))
  },{scope:area})
  useEffect(()=>{
    // 움직임은 ref로 전달하고 다시 렌더링하지 않는다.
    const node=area.current
    const send=(x,y)=>{commands.current[0](x);commands.current[1](y)}
    function follow(e){
      if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
      const r=node.getBoundingClientRect()
      send((e.clientX-r.left-r.width/2)*.45,(e.clientY-r.top-r.height/2)*.45)
    }
    const reset=()=>send(0,0)
    const controller=new AbortController()
    for(const type of ['pointerenter','pointerdown','pointermove','pointerleave','pointercancel'])
      node.addEventListener(type,['pointerleave','pointercancel'].includes(type)?reset:follow,{signal:controller.signal})
    return ()=>controller.abort()
  },[])
  return <div className={cx('center')}><div ref={area} className={cx('sensor')}>
    <button ref={button} className={cx('button')}>MOVE</button></div></div>
}
export function Timeline(){
  const view=useRef(null),track=useRef(null)
  useGSAP(()=>{
    const rail=track.current, frame=view.current
    const distance=()=>rail.scrollWidth-frame.clientWidth
    // 부모 트윈 자체를 자식의 기준 시간으로 쓴다.
    const travel=gsap.to(rail,{x:()=>-distance(),ease:'none',
      scrollTrigger:{trigger:frame,pin:true,start:'top top',end:()=>'+='+distance(),
        scrub:true,invalidateOnRefresh:true}})
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      for(const panel of rail.children)
        gsap.fromTo(panel.firstElementChild,{x:()=>frame.clientWidth*.15},{
          x:()=>-frame.clientWidth*.15,ease:'none',
          scrollTrigger:{containerAnimation:travel,trigger:panel,start:'left right',
            end:'left left',scrub:true,invalidateOnRefresh:true}})
  },{scope:view})
  return <div ref={view} className={cx('view')}><div ref={track} className={cx('track')}>
    {['Origin','Orbit','Shift','Land'].map((name,i)=>
      <section key={name} className={cx('panel',{alt:i%2})}><b>{name}</b></section>)}
  </div></div>
}
const Page=[Wall,Magnet,Timeline][Number(location.search.slice(1))-1]||Wall
createRoot(document.getElementById('root')).render(<React.StrictMode><Page/></React.StrictMode>)
