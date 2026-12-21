const el = id => document.getElementById(id)
const area=el('pad'), face=el('dot'), method=el('method')
const num=id=>Number(el(id).value)
const fmt=(...v)=>v.map(n=>n.toFixed(1)).join(', ')
const stage=Number(location.search.slice(1))||10
method.selectedIndex=stage<9?0:stage===9?1:stage===10?2:3
let tx=0,ty=0,x=0,y=0,frame,moveX,moveY,last
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
// 매 프레임 남은 차이의 일부만 더하고 목표에 도착하면 멈춘다.
function tick(){
  frame=0
  const a=num('alpha')
  x+=(tx-x)*a
  y+=(ty-y)*a
  if(Math.hypot(tx-x,ty-y)>.05) frame=requestAnimationFrame(tick)
  else {x=tx;y=ty}
  face.style.transform='translate('+x+'px,'+y+'px)'
}
function paint(){
  if(reduced.matches){tx=ty=0}
  if(method.value==='GSAP'){if(!moveX)return;moveX(tx);moveY(ty)}
  else if(method.value==='lerp'){if(!frame) frame=requestAnimationFrame(tick)}
  else face.style.transform='translate('+tx+'px,'+ty+'px)'
}
function point(e){
  last=e
  // 움직이지 않는 외곽과 포인터를 같은 뷰포트 기준으로 읽는다.
  const r=area.getBoundingClientRect()
  const u=e.clientX-r.left, v=e.clientY-r.top
  const cx=r.left+r.width/2,cy=r.top+r.height/2
  const dx=e.clientX-cx,dy=e.clientY-cy
  const strength=stage<6?0:stage===6?1:num('power')
  tx=dx*strength; ty=dy*strength
  const rows=['client '+fmt(e.clientX,e.clientY)+'  page '+fmt(e.clientX+scrollX,e.clientY+scrollY),
    'left,top '+fmt(r.left,r.top)+'  크기 '+fmt(r.width,r.height),
    '내부 '+fmt(u,v)+'  offset '+fmt(e.offsetX,e.offsetY),
    '중심 '+fmt(cx,cy)+'  화면 '+fmt(e.screenX,e.screenY),
    'Δ '+fmt(dx,dy)+'  거리 '+fmt(Math.hypot(dx,dy)),
    '목표 Δ × '+strength+' = '+fmt(tx,ty)+' px',
    'pageY − top 오차 = '+scrollY.toFixed(1)+' px']
  el('info').textContent=rows.slice(0,stage).join('\n')
  for(const [tag,k,l] of [['line','x2','y2'],['circle','cx','cy']]){
    const node=document.querySelector(tag)
    node.setAttribute(k,u);node.setAttribute(l,v)
  }
  paint()
}
function setup(){
  if(method.value==='GSAP'&&!window.gsap){
    // 기본 실습은 라이브러리 없이 실행하고 GSAP을 선택할 때만 읽는다.
    if(!el('gsap-script')){
      const lib=document.createElement('script')
      lib.id='gsap-script';lib.src='vendor/gsap.min.js'
      lib.onload=setup;document.head.append(lib)
    }
    return
  }
  cancelAnimationFrame(frame);frame=0
  face.style.transition='none'
  if(window.gsap){gsap.killTweensOf(face);gsap.set(face,{clearProps:'transform'})}
  x=y=0
  area.style.width='min(94%,'+num('size')+'px)'
  document.querySelectorAll('input').forEach(i=>i.previousElementSibling.textContent=i.value)
  if(method.value==='CSS')face.style.transition='transform '+num('duration')+'s '+el('ease').value
  if(method.value==='GSAP'){
    const opts={duration:num('duration'),ease:['power2.out','none','power2.in'][el('ease').selectedIndex]}
    moveX=gsap.quickTo(face,'x',opts)
    moveY=gsap.quickTo(face,'y',opts)
  }
  if(last)point(last);else paint()
}
function home(){
  if(stage<8)return
  last=null;tx=ty=0;paint()
  el('info').textContent='영역 이탈 · 목표 (0, 0)\n다시 점선 안으로 이동하세요.'
  for(const node of document.querySelectorAll('line,circle'))
    for(const key of node.tagName==='line'?['x2','y2']:['cx','cy'])node.setAttribute(key,'50%')
}
for(const type of ['pointermove','pointerdown','pointerenter'])area.addEventListener(type,point)
for(const type of ['pointerleave','pointercancel'])area.addEventListener(type,home)
for(const type of ['mouseenter','mousemove','mouseout','mouseleave','pointerenter','pointerleave','pointermove']){
  area.addEventListener(type,e=>{
    const row=type+' · target '+e.target.id+' → currentTarget '+e.currentTarget.id
    const log=el('events')
    if(!log.textContent.startsWith(row)&&(!type.endsWith('move')||!log.textContent.split('\n').slice(0,2).includes(row)))log.textContent=[row,...log.textContent.split('\n')].slice(0,5).join('\n')
  })
}
document.querySelector('aside').oninput=setup
window.onscroll=()=>{if(last)point(last)}
setup()
