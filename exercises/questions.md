# 단계별 실험

## [01 · 화면 좌표](../examples/01.html)

pointermove에서 현재 위치를 읽는다. 예상 결과는 다음과 같다. 왼쪽 위에 가까울수록 두 값이 작아진다.

추가 코드

~~~js
// 뷰포트 원점에서 잰 CSS 픽셀
  show('화면',e.clientX,e.clientY)
~~~

pageY로 바꾸면 언제 달라질까?

## [02 · 중심으로 원점 이동](../examples/02.html)

고정된 눈의 중앙을 빼서 방향을 얻는다. 예상 결과는 다음과 같다. 왼쪽 위에서 두 값이 음수다.

추가 코드

~~~js
const r=eye.getBoundingClientRect()
  const dx=e.clientX-r.left-r.width/2
  const dy=e.clientY-r.top-r.height/2
  show('중심 차이',dx,dy)
~~~

너비의 절반을 빼지 않으면?

## [03 · 거리와 정규화](../examples/03.html)

hypot으로 두 축에 같은 분모를 만든다. 예상 결과는 다음과 같다. 멀리 갈수록 벡터 길이가 1에 수렴하고 이후 고정된다.

추가 코드

~~~js
const d=Math.hypot(dx,dy)
  const reach=Math.max(d,Math.min(innerWidth,innerHeight)*.25)
  const gx=dx/reach, gy=dy/reach
  show('거리 · 방향',d,gx,gy)
~~~

0.25를 0.5로 바꿔 보자.

## [04 · 시선 이동](../examples/04.html)

무단위 방향에 이동 한도 32px을 곱한다. 예상 결과는 다음과 같다. 홍채가 포인터를 향해 최대 32px 움직인다.

추가 코드

~~~js
// 측정은 부모, 변형은 자식에 적용한다.
  dot.style.transform='translate('+gx*32+'px,'+gy*32+'px)'
~~~

두 부호를 뒤집으면?

## [05 · 보간과 복귀](../examples/05.html)

CSS가 이전 위치에서 새 위치까지 보간하도록 한다. 예상 결과는 다음과 같다. 창을 벗어나면 180ms 동안 중앙으로 돌아온다.

추가 코드

~~~js
dot.style.transition='transform 180ms ease-out'
document.documentElement.onpointerleave=()=>dot.style.transform='translate(0,0)'
~~~

180ms를 800ms로 바꾸면?

## [06 · 클릭 파동](../examples/06.html)

클릭 순간의 거리로 각 점의 대기 시간을 결정한다. 예상 결과는 다음과 같다. 클릭 지점 가까운 점부터 순서대로 작아진다.

새 독립 실험

~~~js
// 포인터 추적과 별개로 클릭 위치를 한 번만 읽는다.
document.onclick=e=>{
  for(const p of document.querySelectorAll('i')){
    const r=p.getBoundingClientRect()
    const d=Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)
    p.animate([{scale:'1'},{scale:'0.1'},{scale:'1'}],{duration:520,delay:d/1.7})
  }
}
~~~

속도를 3.4로 바꿔 보자.

## 07 · 통합
[Vanilla](../vanilla/index.html)에서 30개 중심을 캐시하고 두 입력을 합친다. 모드를 고른 뒤 벽을 누르면 해당 효과가 퍼진다. draw와 ripple의 거리 계산을 하나로 합치면 왜 문제가 될까?
