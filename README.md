# 모션 노트 · 좌표로 배우는 웹 인터랙션

[모바일과 PC에서 교재 열기](https://jinjinvary.github.io/coding-study/) · [Frontend Daily 바로가기](https://jinjinvary.github.io/coding-study/#daily)

설치나 로그인 없이 접속할 수 있다. 진도와 북마크는 기기와 브라우저별로 따로 저장된다. main 푸시와 Frontend Daily 성공 후 pages.yml이 최신 main의 정적 파일을 배포한다. 온라인 화면은 열 때와 창을 다시 활성화할 때, 15분마다 최신 발행본을 확인한다.

## Frontend Daily · 아침에 여는 방법

Windows에서는 이 폴더의 **Frontend-Daily.cmd**를 두 번 클릭한다. Git과 Node 24가 설치되어 있고 공개 저장소를 읽을 수 있어야 한다. 최초 설치 시에도 열람용 npm 설치는 필요 없다. 다른 환경에서는 저장소 루트에서 npm start 후 [로컬 교재](http://127.0.0.1:5237/#daily)를 연다. 사용이 끝나면 터미널에서 Ctrl+C로 종료할 수 있다.

- 기존 index.html을 직접 열면 디스크에 있는 마지막 발행본을 읽는다. 이 모드에서 새로고침은 디스크만 다시 읽는다. 최신 뉴스를 받으려면 위 실행기를 사용한다. 브라우저는 file 주소와 HTTP 주소의 진도 및 북마크를 별도로 보관한다.
- 로컬 실행기는 127.0.0.1에만 연결한다. 실행 시, 다시 창을 활성화할 때, 열어 둔 상태에서는 15분마다 Git fetch로 origin/main의 daily/news.json만 읽는다. Git 작업 트리를 변경하거나 원격 코드를 실행하지 않는다. 15초 내의 중복 요청은 캐시를 사용한다. 네트워크 오류 시 기존 발행본을 유지한다. 브라우저 저장 공간이 허용되면 마지막 응답도 저장한다.
- 홈에는 오늘의 상위 3건이 나온다. 오늘 발행본이 없으면 이전 발행일을 표시한다. 각 장의 사이드바나 헤더에서 Frontend Daily를 선택한다. 발행일은 한국 날짜이며 원문 게시일은 UTC 기준이다. 원문을 열면 읽음이 표시된다. 북마크 필터는 모든 날짜를 대상으로 한다. 상태는 접속 주소와 브라우저별 localStorage에만 보존한다.
- 화면의 새로고침은 발행된 뉴스를 받는다. 새로운 수집을 직접 시작하려면 [Actions → Frontend Daily](https://github.com/jinjinvary/coding-study/actions/workflows/daily.yml)에서 Run workflow를 열고 main으로 실행한다. 검증 전용 체크를 켜면 최대 네 건의 후보로 발행 없이 요약을 시험한다. 끄면 정상 수집한다. 실행 완료 후 로컬 교재에서 새로고침한다.

### 자동 수집과 유지보수

기본 브랜치 main의 .github/workflows/daily.yml에 UTC 매일 22시(다음 날 한국 07시, Asia/Seoul)를 지정했다. 개인 컴퓨터와 무관하게 GitHub 호스팅 Ubuntu에서 실행된다. [예약 실행 안내](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)에 따라 큐 대기나 작업 시간으로 발행이 늦어질 수 있다. 저장소와 GitHub Pages는 공개 상태다. GitHub에 로그인하고 저장소 Actions를 활성화해야 하며 main으로 봇 푸시가 허용되어야 한다. 별도 유료 API를 사용하지 않지만 Actions 실행 시간과 캐시에는 계정의 한도가 적용된다. 사용량은 GitHub Billing에서 확인한다.

1. daily/sources.json에서 GitHub는 name, repo, category를, RSS/Atom은 name, url, category를 지정한다. HTTPS 및 원문과 피드의 호스트가 일치하는 출처를 사용한다. 필터 카테고리는 daily/feed.js의 목록과 맞춘다.
2. daily/collect.mjs는 출처를 다섯 개씩 병렬 조회하고 15초 제한, 일반 실패 1회 재시도, 403·429 건너뛰기를 적용한다. draft, prerelease, 광고 문구, 날짜 누락, 미래 게시물, 이전에 실은 URL 또는 정규화 제목을 제외한다. 피드 제공자가 게시일을 바꾼 경우나 제목과 주소가 모두 다른 재전재까지 판별할 수는 없다.
3. 최초 편집본은 14일 이내 8건이다. 정기판은 72시간 이내로 제한하고 기술 관심도, 최신성, 분야 다양성을 고려해 하루 최대 8건, 출처당 1건을 고른다. 처음 3건이 중요 뉴스다. 후보가 적으면 5건 미만일 수 있다. 신규 기사가 없으면 저장소와 마지막 업데이트 시간을 유지한다.
4. daily/translate.py는 [Qwen3-4B-Instruct-2507](https://huggingface.co/unsloth/Qwen3-4B-Instruct-2507-GGUF)의 체크섬을 확인한 양자화 모델을 CPU에서 실행한다. 공개 피드 소개문이나 릴리스 노트의 일부만 입력한다. 첫 실행은 모델 다운로드와 네이티브 빌드에 시간이 든다. API 키가 필요 없다. 한국어, 문장 수, 숫자 일치 검사를 적용하되 사실성을 보장하지는 않는다. 자동 요약은 링크에서 원문을 대조한다. 학습 관점은 실습 제안이다.
5. 요약 실패 시 발행을 건너뛰고 과거 기록을 유지한다. 임시 후보는 Git에서 제외한다. daily/news.json과 파일 열기용 daily/news.js만 봇이 커밋한다. 작업별 출처 수와 오류는 Actions 로그에 남는다. GitHub 기본 토큰은 필요한 단계의 환경변수로만 전달된다. 사용자 토큰, .env, 개인 키를 올리지 않는다.
6. 수집기 개발 시 저장소 루트에서 npm ci --ignore-scripts 후 npm test를 실행한다. node daily/collect.mjs --prepare는 후보가 있으면 무시되는 daily/pending.json을 만든다. 요약을 포함한 전체 검증은 위 검증 전용 Actions를 권장한다. 봇이 새 커밋을 만든 후 코드를 편집할 때는 로컬 변경을 확인하고 git pull --ff-only로 먼저 동기화한다.

### 검증 범위

실제 소스 22개를 조회했고 초기 8건을 편집했다. 자동 테스트는 예약 시각, 날짜, 데이터 사본 일치, 제외 필드, URL과 제목 중복, 발행 개수, 초안·사전 배포, RSS·Atom 처리를 점검한다. React Vite 빌드 성공. 브라우저에서 홈 3건, 전체 8건, CSS 필터, 원격 새로고침, 375px 폭, 새로고침 후 읽음과 북마크 상태를 확인했다. 기존 교재 iframe을 여는 과정의 MutationObserver 오류는 기존 검증 기록과 동일하게 관찰됐다. 첫 예약 시각의 실제 실행과 봇 커밋은 수동 검증과 별개로 Actions 기록에서 확인한다.


## 학습 순서
1. 홈의 정규화 실험에서 입력을 400 이상으로 올린 뒤, 계수를 0.02로 낮춰 목표와 현재 위치를 비교한다.
2. index.html#1 에서 눈의 시선과 클릭 지연을 구분한다. docs와 exercises에는 기존 상세 해설과 문제가 있다. 이전 자료의 경로 react는 이번 패키지에서 react-examples로 바뀌었다.
3. index.html#2 에서 점선 안을 움직이고 프레임 안을 조금 내린 뒤 pageY와 clientY를 비교한다. 이때 프레임에 포인터를 놓고 휠을 사용한다. 앞 단계에서는 관찰을 위해 일부 동작을 보류한다. 8단계부터 복귀하고 9~11단계는 보간 방법을 비교한다.
4. index.html#3 에서 안쪽 화면만 스크롤한다. 1~4단계는 고정 이전이라 장면이 사라져도 정상이다. 5~8은 직접 계산, 9는 부모 ScrollTrigger, 10은 자식까지 적용한다. 11은 React, 12는 창 크기 변화 실험이다. 별도 창으로 열면 크기 조정이 편하다.
5. 각 장 마지막의 문제를 먼저 풀고 정답을 펼친다. 학습 완료는 장별 수동 체크다. 테마와 진도는 같은 브라우저 및 출처의 localStorage에 저장한다.

## 파일 안내
- index.html, book.css, book.js, lessons.js는 해시 주소로 이동하는 정적 교재다. sources.js는 파일 열기로도 코드를 읽게 만든 표시용 사본이다. 실습 소스를 수정할 때 탭의 사본도 갱신한다.
- examples, vanilla, reactive, gsap은 첫 장의 실습이다. reactive의 HTML 안 style이 실행본이다.
- mag.html?10과 mag.js는 자석 버튼 실험이다. ?11은 GSAP 모드다. scroll.html?8과 scroll.js는 직접 계산, ?10은 containerAnimation이다. ? 뒤에 단계 번호를 넣는다. math.html은 독립 수치 실험이다. 공통 스타일은 lab.css에 있다.
- 코드 탭은 학습용 구현이다. JS 및 GSAP을 비교하기 위해 분기 일부를 발췌했다. 실제 실행은 해당 HTML과 연결된 파일을 기준으로 한다. React는 CSS Modules와 함께 실행한다.
- preview는 설치 없이 열 수 있는 React 번들이다. react-examples는 편집 가능한 Vite 프로젝트다. Node 22.12 이상 권장.

~~~sh
cd react-examples
npm ci
npm run dev
~~~

표시된 서버 주소 뒤에 /?1, /?2, /?3을 붙여 장을 고른다. npm run build -- --base=./ 로 Vite 빌드를 확인한다. preview를 갱신하려면 react-examples에서 다음을 실행한다.

~~~sh
npx esbuild main.jsx --bundle --minify --outfile=../preview/app.js
~~~

## 출처와 사용 조건
- [Paul · The Watching Wall](https://codepen.io/editor/Maseone/pen/01a2030d-1c3d-7e52-b9f3-72616213c0c5)
- [GreenSock · Magnetic Button](https://codepen.io/GreenSock/pen/yLOmYgV)
- [GreenSock · Horizontal Timeline](https://codepen.io/GreenSock/pen/oNyGxwJ)
- [CodePen 공개 Pen 라이선스 안내](https://blog.codepen.io/documentation/licensing/)는 공개 Pen 코드에 MIT를 적용한다. 개별 다운로드의 저작권 고지는 별도로 대조하지 않았다. 교재는 새로 작성한 예제를 제공하며 외부 이미지·폰트는 재배포하지 않는다. 외부 패키지에는 각각 해당 사용 조건이 적용된다.
- [Reactive CSS 0.10.0](https://www.npmjs.com/package/@reactivecss/core/v/0.10.0)은 MIT이며 vendor 안에 고지가 있다. [GSAP 및 ScrollTrigger 3.15.1](https://gsap.com/standard-license/)과 @gsap/react는 GSAP 조건을 따른다. 원본 2장의 3.5.1과 3장의 베타 링크를 학습본에서 공통 버전으로 교체했다.
- 버튼은 실제 링크 동작 없이 이동을 시연한다. 타임라인은 원본의 연혁 이미지 대신 구별하기 쉬운 네 패널을 쓴다. 원본 3장의 별도 연결 Pen 내부 버전은 확인되지 않았다. ScrollToPlugin은 원본에서 등록하지만 학습용 구현에는 필요하지 않다.

## 확인 결과와 남은 범위
- 세 Pen의 원본 소스와 미리보기 구조를 확인했다. 첫 장의 iframe 클릭은 도구 제약이 있어 코드 분석에 근거했다. 두 추가 Pen의 렌더링 내용과 설정을 확인했으며 원본 모션 전체를 프레임 단위로 비교하지 않았다.
- React Vite 빌드 성공. 별도 React 번들 세 화면이 열렸고 Timeline에서 세로 스크롤 후 첫 패널이 왼쪽으로 움직였다. 반복 마운트 메모리 측정은 하지 않았다.
- 개발 서버에서 두 추가 장의 비React 단계 URL을 순회했다. 중심 (632.4,143)에 포인터 (700,108), 강도 0.45일 때 목표 (30.4,−15.8)px을 확인했다. 정적 서버에서 GSAP 버튼 이동도 확인했다.
- 정적 서버에서 scrollY 720, 시작 100, 끝 3894일 때 두 스크롤 구현 모두 16.3%, x −620px을 표시했다. 각 실습은 독립 문서에서 실행하며 overscroll-behavior로 스크롤 전파를 제한한다. 모든 기기에서 전파를 계측하지 않았다.
- 개발 서버에서 복사 완료 표시와 새로고침 뒤 체크 유지를 확인하고 테스트 체크를 해제했다. 390×844 브라우저에서 홈과 세 장의 문서 폭이 화면 이내였다. 실제 터치 기기는 미검증이다.
- 실습에서 홈으로 이동할 때 출처가 표시되지 않은 MutationObserver.observe 오류가 기록됐다. 버튼과 스크롤 단독 테스트에서는 나타나지 않았다. 초기화 스크립트를 defer로 바꾼 뒤 홈과 수치 실험은 표시됐으나 전체 단계 버튼 재검사가 시간 초과되어 오류 해소를 확정하지 못했다. 로컬 파일과 GitHub Pages 전체 회귀 검증은 남았다.
- 향후 실제 터치 기기에서 화면 회전과 동작 줄이기 전환을 점검하고 프레임별 성능을 측정할 수 있다. 모션 감소 설정에서는 완성본의 시선 이동이나 추가 패럴랙스가 생략될 수 있다. 수치 교육용 움직임과 기본 가로 탐색은 유지한다.

