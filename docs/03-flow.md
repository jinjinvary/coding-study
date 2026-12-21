# 03 · 입력에서 렌더링까지
두 경로를 분리해 디버깅한다. 시선이 움직이지만 클릭이 안 되면 두 번째 경로만 검사한다.

~~~
원본 .pupils:on(pointerenter|pointerdown) → --hot = 1
mouse(x/y) → --mx/my → .eye의 --cx/cy와 차이
→ .ir의 --reach → --gx/gy → translate → 브라우저가 그림

실습 follow → point 갱신 → queue → 다음 프레임 draw
→ measure에서 저장한 중심을 뺌 → reach → item.move → transform

원본 .fx0~3:on(click) → --fx 선택, --n 초기화
→ .pupils:on(click) → --clx/cly 저장, --n 증가
→ .eye의 --dl + --par → 스타일 쿼리 → A/B 키프레임
실습 buttons → mode → ripple → delay → transition 또는 animate
~~~

## 같은 목표, 세 가지 책임 분배
|관점|A · reactive|B · vanilla|C · gsap|
|---|---|---|---|
|입력|mouse와 :on|DOM 이벤트|B와 동일|
|중심|vw, vh로 선언|rect 캐시|B와 동일|
|출력|translate|style.transform|quickTo 두 축|
|반복 클릭|키프레임 이름 교대|Web Animations API|B와 동일|
|길이|제어 JS 0줄, CSS에 상태와 6개 키프레임|mount 한 함수와 버튼 연결|B의 한 줄 출력을 트윈 준비 포함 세 줄로 교체|
|읽기·유지|상태와 스타일이 가깝지만 상속 추적 필요|수식에 중단점을 놓기 쉬움|보간 설정을 분리하기 쉬움|
|확장·비용|타일 규칙 재사용, 런타임과 스타일 계산|직접 캐시 관리, 즉시 반응|타임라인 확장 가능, 눈마다 두 트윈|

C의 클릭은 비교 변수를 줄이기 위해 B와 공유한다. 구현별 FPS 우열은 측정하지 않았다. 실습 A도 JS 런타임이 필요하다.

## 부드러움의 두 종류
03의 정규화는 공간상의 크기를 바꾼다. 05의 보간은 시간에 따라 목표까지 가는 과정을 바꾼다. 직접 구현한다면 매 프레임 current += (target-current)*0.2를 반복한다. 0에서 10으로 갈 때 2 → 3.6 → 4.88이다. 한 번만 호출하면 2에서 멈춘다. 오차가 0.01 미만일 때 종료하고, 주사율 차이를 줄이려면 계수로 1-Math.exp(-dt/80)을 사용한다. dt 단위는 ms다.

[quickTo](https://gsap.com/docs/v3/GSAP/gsap.quickTo%28%29/)는 기존 트윈의 목표를 바꾼다. C의 duration을 0.17에서 0.5로 바꾸면 더 늦게 따라온다. 직접 보간한 수치를 곧바로 쓰려면 const writeX = gsap.quickSetter(iris,'x','px')로 준비하고 writeX(6)을 호출한다. 같은 축에 CSS transition까지 겹치면 지연 원인을 찾기 어렵다.
