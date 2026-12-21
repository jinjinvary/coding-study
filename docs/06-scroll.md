# 06 · 스크롤을 두 번째 입력으로 쓰기
[두 막대 실험](../examples/scroll.html)은 독립 응용이다. 원본과 완성 벽에는 ScrollTrigger가 없다. mount의 scroll은 중심 보정만 한다.

~~~
문서 2000px ┌──── 시작 scrollY=0
            │
            ├──── 현재 화면 위 600
            │     화면 높이 800
            ├──── 현재 화면 아래 1400
            └──── 문서 끝 2000
~~~

문서 끝에 닿을 때 화면 위는 1200이다. scroll 이벤트 → window.scrollY 600 → 600/(2000-800)=0.5 → scaleX(0.5) → 왼쪽부터 절반이 찬다. 문서 전체 높이로 나누면 끝에서도 60%다. 분모를 최소 1로 두고 진행률을 0~1로 제한해 짧은 페이지와 초과 스크롤을 처리한다. 내부 스크롤 박스라면 그 박스의 scrollTop, scrollHeight, clientHeight를 쓴다. clientHeight는 내부 높이이며 offsetHeight는 테두리와 가로 스크롤바까지 포함한다.

특정 구간은 p=clamp((scrollY-start)/(end-start),0,1)이다. 문서 위치는 일반 요소의 rect.top+scrollY로 구한다. top이 300이고 scrollY가 600이면 문서 위치는 900이다. 위치를 재려면 고정되는 자식 대신 바깥 main을 기준으로 잡는다.

실습 main은 250vh, section은 100vh다. sticky는 부모 영역 안에서 top:0에 붙고 fixed는 보통 뷰포트에 계속 붙는다. trigger는 main, top top은 두 상단 일치, bottom bottom은 두 하단 일치다. ScrollTrigger가 경계 측정과 진행률 동기화를 맡는다. scrub:true와 ease:none은 선형 대응이고 scrub:0.5는 따라잡는 시간을 준다. pin으로 고정한다면 같은 대상의 sticky를 제거한다. pinSpacing은 보통 고정 시간에 필요한 공간을 남긴다. false로 끄면 다음 콘텐츠가 겹칠 수 있다. 크기 의존 함수형 트윈 값은 invalidateOnRefresh:true로 새로 읽게 한다. 실습은 비율이 고정되어 필요 없다.

연습으로 막대를 눈에 연결할 때 gx=2*p-1, gy=0을 넣어 보자. 시작·중간·끝이 각각 왼쪽·중앙·오른쪽이 된다. 포인터와 함께 쓴다면 어느 쪽이 최종 transform을 쓰는지 한 곳에서 결정한다.
