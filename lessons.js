const courses=[
{
title:'눈동자의 시선 추적',en:'The Watching Wall',level:'중급',color:'#c4e6cf',
goal:'하나의 포인터를 바라보는 30개의 눈으로 방향 벡터와 거리 제한을 익힙니다.',
link:'editor/Maseone/pen/01a2030d-1c3d-7e52-b9f3-72616213c0c5',
origin:'Paul의 화면에는 붉은 눈 무늬와 네 가지 효과 선택기가 있습니다. HTML에서 SVG symbol을 재사용하고 클리핑 경로가 홍채를 눈 안에 가둡니다. CSS가 타일을 배치하고 .ir의 translate를 정합니다. script.js에는 주석만 있습니다. jsDelivr의 @reactivecss/core 0.10.0이 CSS 선언을 읽습니다. 패턴 WebP와 Gochi Hand는 장식입니다.',
flow:'pointerenter → 추적 활성화 → mouse(x/y) → 눈별 중심 빼기 → 길이 제한 → translate',
math:'눈 중심이 (200,140), 포인터가 (260,220)이면 차이는 (60,80), 빗변은 100입니다. 800×600 화면에서 25vmin은 150px입니다. max(100,150)으로 두 성분을 나누고 15px을 곱하면 (6,8)입니다. 두 배 먼 (120,160)은 200으로 나눠 (9,12)가 됩니다. 이동 길이가 15에 도달한 뒤에는 방향만 변합니다.',
extra:'거리만 분모로 쓰면 중앙에서 0/0이 되고 조금만 움직여도 끝까지 갑니다. 반대로 고정 반경만 쓰면 멀리서 눈 밖으로 나갑니다. 클릭에는 원래 거리를 씁니다. 340px ÷ 1.7px/ms = 200ms 뒤에 재생됩니다. 이 계산으로 포트폴리오 썸네일을 클릭 지점부터 펼칠 수 있습니다.',
concept:'표준 CSS와 Reactive CSS',
deep:'원본은 타일 번호와 눈의 비율을 더해 타일 폭을 곱합니다. 타일 폭 480px에서 두 번째 타일의 25% 지점은 (1+0.25)×480=600px입니다. 실습은 고정된 눈의 사각형을 측정해 같은 기준점을 얻습니다. CSS의 var, calc, hypot, @property는 브라우저가 처리합니다. state, mouse, :on, set, :when은 별도 런타임이 해석합니다. 상태가 바뀌면 자식의 CSS 변수가 새 값을 상속합니다.',
perf:'실습은 배경을 단순화하고 외곽 위치를 일괄 측정합니다. 한 프레임에 마지막 포인터만 사용합니다. 홍채 자체를 측정하면 이전 이동이 다음 계산에 섞입니다. React에서는 선택 모드만 state에 두고 포인터는 클로저에 보관합니다.',
steps:['화면 좌표|화면 왼쪽 위로 이동해 두 값이 작아지는지 보세요.|e.clientX, e.clientY','원점 변경|눈 중심을 가로질러 부호가 바뀌는 지점을 찾습니다.|dx = e.clientX - rect.left - rect.width / 2','거리 제한|멀리 이동할수록 방향 벡터 길이가 1에 접근합니다.|reach = Math.max(Math.hypot(dx,dy), radius)','이동 한도|방향에 32px을 곱합니다. 오른쪽 끝에서 거리를 확인하세요.|x = dx / reach * 32','보간과 복귀|프레임을 벗어나면 180ms 동안 중앙으로 돌아옵니다.|transition: transform 180ms ease-out','클릭 파동|맨 왼쪽 점과 중앙을 차례로 클릭해 전파 순서를 비교하세요.|delay = distance / 1.7','전체 벽|효과를 고르고 벽을 클릭하세요. 다른 구현은 아래에서 전환합니다.|move(dx / reach * travel, dy / reach * travel)'],
quiz:[['각 축을 따로 ±1로 잘라도 될까요?','(1,1)의 길이는 √2입니다. 대각선에서 한도를 넘으므로 두 축을 같은 분모로 나눕니다.'],['속도를 3.4로 바꾸면 510px 떨어진 눈은 언제 움직일까요?','510 ÷ 3.4 = 150ms입니다. 속도가 두 배면 대기 시간은 절반입니다.']]
},
{
title:'자석처럼 움직이는 버튼',en:'Magnetic Button',level:'기초 → 중급',color:'#ffccaa',
goal:'포인터와 버튼 사이의 거리를 측정하고 움직임의 강도와 반응 속도를 따로 조절합니다.',
link:'GreenSock/pen/yLOmYgV',
origin:'GreenSock의 원본에는 정상적인 원형 감지 영역과 비대칭인 붉은 사각 영역이 나란히 비교됩니다. HTML의 .magnetic-wrap 안에서 .js-magnetic-area가 이벤트를 받고 .js-magnetic-content가 움직입니다. SCSS는 4rem 원 주변으로 감지 영역을 3rem씩 넓혀 위에 놓습니다. 두 번째 예제는 왼쪽만 5rem 넓히고 오른쪽은 0이라 중심이 어긋납니다. 사각형 자체보다 이 비대칭이 문제입니다. 외부 JS는 cdnjs의 GSAP 3.5.1입니다.',
flow:'mousemove → parallaxIt → 감지 영역 rect → 중심 차이 × movement → gsap.to → mouseleave에서 복귀',
math:'left=100, top=240, 폭=200, 높이=120일 때 중심은 (200,300)입니다. client=(260,270)이면 내부 (160,30), 중심 차이는 (+60,−30)입니다. 오른쪽과 아래가 양수입니다. 방향을 버린 직선거리는 √(60²+30²)≈67.08px입니다. 강도 0.4는 (+24,−12)px, 1은 (+60,−30)px, −0.4는 반대 방향입니다.',
extra:'원본은 pageY에서 rect.top과 반높이, scrollTop을 뺍니다. 400px 내렸다면 670−240−60−400=−30입니다. 보정을 빠뜨리면 +370입니다. 원본의 pageX 쪽에는 scrollX 보정이 없어 가로로 80px 스크롤하면 80px 오차가 납니다. client 좌표와 rect를 함께 쓰면 두 축 모두 보정 항이 사라집니다.',
concept:'누가 이벤트를 받는가',
deep:'바깥 → 점선 → 안쪽 원 → 점선 → 바깥 순으로 이동해 이벤트 기록을 보세요. mouseenter와 pointerenter는 외곽 진입 때, mouseleave와 pointerleave는 자손까지 완전히 벗어날 때 발생합니다. mouseout은 자식 경계를 지날 때도 발생하고 버블링합니다. mousemove는 마우스 중심이며 pointermove는 펜과 터치까지 다룹니다. target은 실제로 맞은 원 또는 배경, currentTarget은 핸들러를 등록한 pad입니다. offset은 대상 패딩 경계 기준이라 원을 지날 때 튑니다. screen은 전체 디스플레이 기준이므로 DOM 측정에 쓰지 않습니다.',
perf:'메뉴나 연락 버튼의 시각적 피드백으로 응용할 수 있습니다. 원본은 이벤트마다 0.6초 power1 트윈을 만들고 이탈하면 power3로 위치와 scale을 복원합니다. 실습 GSAP은 quickTo를 두 개 준비해 목표만 갱신합니다. CSS transition은 간단한 상태 전환에, rAF는 직접 감쇠를 설계할 때 적합합니다. 움직인 버튼 중심을 재면 목표 60에서 이전 이동 24를 다시 빼 버립니다. 외곽을 고정하고 자식만 움직이세요. 실제 링크라면 클릭 영역은 고정하고 장식만 이동합니다.',
steps:['포인터 좌표|프레임 안에서 움직이세요. 아래로 내려 pageY가 더 커지는지 보세요.|e.clientY + scrollY === e.pageY','영역 측정|감지 폭을 조절하고 left와 width를 비교하세요.|r = area.getBoundingClientRect()','내부 좌표|왼쪽 위를 0으로 바꿉니다. 원을 통과할 때 offset도 살펴보세요.|u = e.clientX - r.left','중심점|폭을 바꿔도 중앙 정렬된 중심이 유지되는지 확인하세요.|cx = r.left + r.width / 2','방향과 거리|왼쪽 위로 이동하세요. 두 성분은 음수지만 길이는 양수입니다.|d = Math.hypot(dx,dy)','이동|강도 1로 포인터를 따라갑니다. 이 단계에서는 이탈해도 남습니다.|tx = dx','강도|0, 0.5, −0.5를 비교하세요. 음수는 밀어냅니다.|tx = dx * strength','복귀|점선 밖으로 나가면 목표가 0으로 바뀝니다.|area.onpointerleave = reset','CSS 전환|지속 시간을 1초로 늘리고 급히 방향을 바꿔 보세요.|transition: transform .4s ease-out','프레임 보간|계수를 0.03과 0.5로 비교합니다. 작은 값일수록 오래 걸립니다.|x += (tx - x) * alpha','GSAP|지속 시간과 easing을 바꾸고 포인터를 멈춰 보세요.|xTo = gsap.quickTo(face,"x",opts)','React|점선 위에서 이동하세요. 아래 React 탭에서 ref와 구독 해제를 찾아보세요.|useEffect(() => { /* 등록 후 정리 반환 */ }, [])'],
quiz:[['폭 320인 센서에서 가로 이동을 최대 24px로 제한하려면?','가로 반폭 160에 곱할 강도는 24/160=0.15입니다. 모든 방향에서 같은 한도가 필요하면 1장의 벡터 제한을 사용합니다.'],['자식 위에서 갑자기 복귀한다면?','mouseout이 자식 경계에서도 발생하는지 확인합니다. 고정 부모에 pointerleave를 등록하고 pointercancel도 처리합니다.']]
},
{
title:'세로 스크롤과 가로 패럴랙스',en:'Horizontal Timeline',level:'심화',color:'#c6cbff',
goal:'세로 스크롤을 가로 이동으로 바꾸고, 각 패널의 진입 시점에 맞춰 제목을 움직입니다.',
link:'GreenSock/pen/oNyGxwJ',
origin:'GreenSock의 미리보기는 Our History에서 시작해 1977년 등 연혁을 보여 줍니다. HTML은 가로 트랙 .scrollContainer 아래 섹션, 캡션, figure를 배치합니다. SCSS의 flex와 nowrap이 한 줄을 유지하며 figure의 overflow:hidden이 140% 너비 이미지를 자릅니다. 외부 설정은 gsap-latest-beta.min.js와 GreenSock의 연결 Pen 7ba936b34824fefdccfe2c6d9f0b740b.js입니다. 베타 URL은 고정 버전을 보장하지 않습니다. 코드가 ScrollToPlugin과 ScrollTrigger를 등록하지만 가로 이동에는 ScrollTrigger를 사용합니다.',
flow:'세로 scrollY → 부모 ScrollTrigger 진행률 → 트랙 x → 패널 왼쪽 경계 → 자식 진행률 → 제목 x',
math:'폭 1000px짜리 네 장은 scrollWidth가 4000px입니다. 마지막 장이 보이려면 왼쪽으로 3000px만 이동해야 합니다. 4000px을 전부 이동하면 마지막 화면이 비어 버립니다. 원본은 가로 이동 3000px에 세로 구간 4000px을 씁니다. 세로 1px당 평균 0.75px을 이동합니다. 실습은 두 거리를 3000px로 맞춥니다.',
extra:'실습 시작 100, 끝 3100, 현재 1300이라면 p=(1300−100)/(3100−100)=0.4, x=−3000×0.4=−1200px입니다. clamp로 시작 전은 0, 종료 후는 1로 제한합니다. 역방향에서는 p가 자연스럽게 줄어듭니다. 누적 휠 값을 쓰지 않아 키보드, 터치, 스크롤바 점프에도 대응합니다.',
concept:'containerAnimation은 무엇을 참조할까?',
deep:'브라우저가 바꾸는 값은 여전히 scrollY입니다. transform으로 그림만 옮겨 scrollLeft는 그대로입니다. 일반 세로 트리거는 고정된 패널의 top에서 가로 진입 시점을 읽을 수 없습니다. 자식 ScrollTrigger의 containerAnimation에 부모의 가로 이동 트윈 자체를 넘기면 부모 재생 위치를 가로 스크롤 기준처럼 사용합니다. left right는 패널 왼쪽이 화면 오른쪽에 닿을 때, left left는 같은 경계가 화면 왼쪽에 닿을 때입니다.',
perf:'연혁이나 제품 소개에서 이미지 위 캡션에 쓸 수 있습니다. 원본은 .parallax 텍스트 자체를 트리거로 삼아 +250px에서 −250px까지 움직입니다. 같은 요소를 움직이면 경계 보정이 필요합니다. 교재는 패널을 기준으로 삼고 제목만 이동합니다. 부모 ease는 none이어야 하고 containerAnimation을 사용하는 자식에는 pin과 snap을 걸 수 없습니다. 부모가 고정을 담당합니다. 이미지나 글꼴 로딩으로 폭이 변하면 완료 후 ScrollTrigger.refresh()를 호출합니다.',
steps:['세로 위치|안쪽 화면을 스크롤해 상단 숫자를 확인합니다. 아직 화면은 고정되지 않습니다.|window.scrollY','시작과 끝|상단 여백 100px과 전체 이동 거리를 더합니다.|end = start + travel','진행률|구간을 왕복하며 막대가 양방향으로 변하는지 봅니다.|p = clamp((scrollY - start) / (end - start))','진행률을 위치로|제목만 110px 이동합니다. 고정 전이라 곧 사라집니다.|x = p * 110','화면 고정|같은 이동을 끝까지 관찰합니다. 부모 높이가 고정 기간을 만듭니다.|position: sticky; top: 0','가로 이동|세로로 내리면 장면이 왼쪽으로 이동합니다.|x = -travel * p','패널 진입|두 번째 장의 왼쪽이 화면 중앙이면 진입률 50%입니다.|q = clamp(1 - left / width)','개별 이동|패널과 제목 사이의 상대 거리를 살펴보세요.|localX = (.5 - q) * width * .3','ScrollTrigger|부모만 pin하고 scrub으로 연결합니다. 제목은 가운데에 있습니다.|end: () => "+=" + distance()','containerAnimation|부모 트윈을 참조하면 각 제목이 따로 이동합니다.|containerAnimation: parent','React|화면 안에서 스크롤하세요. React 탭의 Timeline을 읽습니다.|useGSAP(setup, {scope:view})','반응형 측정|창 폭을 바꿔 이동 거리와 마지막 패널 정렬을 다시 확인하세요.|invalidateOnRefresh: true'],
quiz:[['트랙 3600px, 클리핑 영역 900px, 진행률 75%라면?','이동 한도는 2700px입니다. translateX는 −2025px입니다. 내부 카드라면 innerWidth 대신 실제 카드의 clientWidth를 씁니다.'],['패널은 움직이는데 제목이 처음부터 재생된다면?','부모 트윈을 containerAnimation에 넘겼는지, left right 순서인지, 트리거가 제목과 분리됐는지 확인합니다. 첫 패널은 이미 왼쪽에 있어 시작할 때 진입이 끝난 상태입니다.']]
}]
