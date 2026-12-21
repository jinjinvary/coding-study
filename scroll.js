const stage=Number(location.search.slice(1))||8
const host=document.querySelector('main')
const view=document.querySelector('#window')
const track=document.querySelector('#track')
const panels=[...track.children]
const clamp=n=>Math.max(0,Math.min(1,n))
const width=()=>view.getBoundingClientRect().width
const distance=()=>Math.max(0,track.scrollWidth-view.clientWidth)
let start,end,frame,travel,points
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
function report(p,x){
  const left=points[1]+x
  const rows=['scrollY '+Math.round(scrollY)+' px',
    '시작 '+start.toFixed(0)+'  끝 '+end.toFixed(0)+'  이동 '+travel,
    (100*p).toFixed(1)+'%   translateX('+x.toFixed(1)+'px)',
    '02 왼쪽 '+left.toFixed(0)+'  진입률 '+(clamp(1-left/width())*100).toFixed(1)+'%']
  document.querySelector('output').textContent=rows.slice(0,stage<7?Math.min(stage,3):4).join('\n')
  document.querySelector('progress').value=stage>=3?p:0
}
if(stage<9){
  // 트랙 너비를 재고 고정 영역 아래에 세로 이동할 공간을 남긴다.
  function measure(){
    travel=distance()
    points=panels.map((_,i)=>i*width())
    start=host.getBoundingClientRect().top+scrollY
    end=start+travel
    host.style.height=travel+view.clientHeight+'px'
    draw()
  }
  function draw(){
    frame=0
    const p=clamp((scrollY-start)/Math.max(1,end-start))
    const x=stage>=6?-travel*p:0
    track.style.transform='translateX('+x+'px)'
    if(stage===4||stage===5) panels[0].firstElementChild.style.transform='translateX('+p*110+'px)'
    if(stage>=8&&!calm)panels.forEach((panel,i)=>{
      //  기준 상자는 그대로 두고 안쪽 제목만 움직인다.
      const q=clamp(1-(points[i]+x)/width())
      panel.firstElementChild.style.transform='translateX('+((.5-q)*width()*.3)+'px)'
    })
    report(p,x)
  }
  if(stage>=5)Object.assign(view.style,{position:'sticky',top:'0'})
  addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(draw)},{passive:true})
  addEventListener('resize',measure)
  measure()
}else{
  gsap.registerPlugin(ScrollTrigger)
  function sync(st){
    start=st.start;end=st.end;travel=st.end-st.start
    points=panels.map((_,i)=>i*width())
    report(st.progress,Number(gsap.getProperty(track,'x')))
  }
  const parent=gsap.to(track,{
    x:()=>-distance(), ease:'none',
    scrollTrigger:{trigger:view,start:'top top',end:()=>'+='+distance(),
      scrub:true,pin:true,invalidateOnRefresh:true,onUpdate:sync,onRefresh:sync}
  })
  if(stage>=10&&!calm)panels.forEach(panel=>{
    gsap.fromTo(panel.firstElementChild,{x:()=>width()*.15},{
      x:()=>-width()*.15,ease:'none',
      scrollTrigger:{trigger:panel,containerAnimation:parent,
        start:'left right',end:'left left',scrub:true,invalidateOnRefresh:true}
    })
  })
  ScrollTrigger.refresh()
}
