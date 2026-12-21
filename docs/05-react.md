# 05 · React로 옮기고 비용 줄이기
react/main.jsx는 비교를 위해 GSAP판 mount를 같은 파일에 두었다. 아래쪽 Wall부터 읽고 위로 올라간다.

1. document.querySelector('main')은 첫 인스턴스를 찾는다. useRef의 root.current는 이 Wall의 실제 DOM이다. CSS Modules가 .iris 이름을 바꾸므로 data-iris로 자식을 찾는다. classnames는 선택된 버튼에만 s.active를 붙인다.
2. useState는 버튼 표시와 aria-pressed가 바뀔 때만 쓴다. selected.current는 한 번 등록한 핸들러가 최신 모드를 읽게 한다. 두 값은 같은 onClick에서 갱신한다. point는 mount 클로저에 남아 React 렌더를 요청하지 않는다.
3. 일반 구독은 useEffect에서도 등록·반환 정리할 수 있다. useGSAP은 GSAP context에 생성 시점의 트윈을 기록하고 해제 시 되돌린다. quickTo를 훅 실행 중에 만들기 때문에 이후 이벤트에서는 준비된 함수만 호출한다. 나중에 이벤트 안에서 gsap.to를 새로 만들면 contextSafe로 감싸야 한다.
4. 반환 함수는 AbortController로 DOM 및 미디어 구독을 끊고 예약 프레임과 자식의 Web Animations를 취소한다. StrictMode로 개발 시 재설치에 대비한다. Wall을 두 번 배치할 때 각 인스턴스의 ref와 클로저는 독립적이다. 부모만 리사이즈되는 카드로 바꾸면 ResizeObserver를 추가하고 반환 함수에서 disconnect한다.

### 잘못된 측정과 개선
~~~js
// 개선 전 · 매 이벤트에서 읽기와 쓰기를 번갈아 수행
for (const eye of eyes) {
  const x = eye.getBoundingClientRect().left
  eye.style.left = x + 1 + 'px'
}
// 개선 후 · 고정된 외곽을 일괄 측정한 뒤 자식만 변형
const centers = eyes.map(el => el.getBoundingClientRect())
let id = 0
function schedule(){
  if (!id) id = requestAnimationFrame(() => { id = 0; draw() })
}
~~~

left 변경 뒤 다음 측정은 강제 레이아웃을 일으킬 수 있다. mount는 시작·크기 변경·스크롤 때 measure하고 이동 중에는 최신 입력만 보존한다. rAF는 여러 이벤트를 한 번의 그리기로 모으며 자체적으로 보간하지 않는다. 스크롤이 잦은 페이지라면 measure도 프레임당 한 번으로 합친다. 원본은 중심 산술식과 타일 숨김을 사용한다. CSS 변수 상속에 따른 스타일 재계산과 배경색 페인트는 남는다.

transform과 opacity는 합성에 유리할 수 있다. 모든 눈에 will-change를 상시 주면 레이어 메모리가 늘 수 있어 생략했다. 개발자 도구 Performance에서 같은 5초 원운동을 녹화해 Layout, Paint, 긴 프레임을 비교한다.

터치는 호버가 없으므로 누르기와 탭도 시험한다. pan-y로 세로 스크롤을 허용하고 취소 시 복귀한다. 모션 감소 설정에서는 완성본의 추적과 키프레임을 억제한다. 색상은 계속 선택할 수 있다. 학습용 06의 직접 animate와 스크롤 막대는 계산 시연을 유지한다. 키보드로 모드를 고를 수 있으나 벽의 위치 클릭을 대체할 키보드 입력은 추가하지 않았다.
