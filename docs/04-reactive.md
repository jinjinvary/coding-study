# 04 · Reactive CSS 0.10.0
[공식 패키지](https://www.npmjs.com/package/@reactivecss/core/v/0.10.0)의 배포 README와 원본 선언을 대조했다. [문서](https://reactivecss.com/docs/)와 [저장소](https://github.com/troshkinpavel/reactivecss)도 참고할 수 있다. 이 버전은 실험 단계다. 별도 앱 코드 없이 이벤트, 상태, 조건을 스타일과 함께 표현하려는 JavaScript 런타임이다.

~~~html
<script defer src="https://cdn.jsdelivr.net/npm/@reactivecss/core@0.10.0/dist/reactive-css.min.js"></script>
~~~

또는 npm install @reactivecss/core@0.10.0 후 dist/reactive-css.min.js를 복사한다. 실습은 vendor를 쓴다. 브라우저가 이해하는 calc, hypot, var, @property, @container와 라이브러리가 해석하는 다음 선언을 구분한다.

~~~css
@layer reactive {
  .wall { --hot: state(0); --mx: mouse(x); }
  .wall:on(pointerenter|pointerdown) { --hot: set(1); }
  .wall:on(pointerleave) { --hot: set(0); }
}
~~~

런타임이 스타일시트를 읽고 상태 소유자와 이벤트를 연결한다. mouse(x)는 계속 변하는 좌표이고 event(client-x)는 클릭 핸들러에서 그 순간 읽는 값이다. set으로 상태를 갱신하면 자식이 상속한 값을 var로 읽고 브라우저가 표현식을 다시 계산한다. :when은 조건에 맞는 버튼 표시나 색상 모드에서만 실행할 동작을 고른다. 런타임 없이 열면 기본 그림은 남아도 state(0)이 숫자로 치환되지 않는다.

### 왜 같은 키프레임이 두 벌일까?
--n이 0,1,2,3,4일 때 sign(n) × (1 + mod(n-1,2))는 0,1,2,1,2다. 0은 대기다. 스타일 쿼리가 --fx와 --par를 동시에 검사해 같은 모션이라도 이름을 바꾼다. 같은 animation-name을 다시 지정하는 것만으로는 재생이 다시 시작되지 않을 수 있다. 등록된 --par는 계산된 숫자로 비교한다. 색상은 기존 pal이 0~4이면 clamp 부분이 1이라 1씩 증가하고 5이면 0이 되어 처음으로 돌아간다. JS의 (palette+1)%6과 같다.

### 장애를 재현하는 법
실습에서 script 연결을 잠시 지우고 body의 --fx 계산값과 버튼 강조를 살핀다. 연결을 복구하고 확대를 선택해 벽을 두 번 누른다. --fx는 2, --n은 2, 애니메이션 이름은 dilate2여야 한다. 원본은 외부 CSS를 쓴다. 로컬 테스트에서 외부 파일 방식은 초기 상태가 그대로 남아 실행본은 style 태그로 준비했다. 원인은 확정하지 않았다.
