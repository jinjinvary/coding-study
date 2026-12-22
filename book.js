const $=s=>document.querySelector(s)
const main=$('main')
const get=k=>{try{return localStorage.getItem('motion-v1-'+k)}catch{return null}}
const save=(k,v)=>{try{localStorage.setItem('motion-v1-'+k,v)}catch{}}
const done=n=>get(n)==='yes'
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
document.documentElement.classList.toggle('dark',get('theme')==='dark')
$('#theme').onclick=()=>save('theme',document.documentElement.classList.toggle('dark')?'dark':'light')
function art(i){
 const shapes=[
 Array.from({length:15},(_,k)=>{
 const x=40+k%5*65,y=36+Math.floor(k/5)*53
 return '<g transform="translate('+x+' '+y+')"><path d="M-27 0 Q0 -37 27 0 Q0 37 -27 0Z" fill="#fffff2" stroke="currentColor" stroke-width="2"/><circle cx="'+(180-x)*.05+'" cy="'+(90-y)*.065+'" r="12"/><circle cx="4" cy="-5" r="3" fill="white"/></g>'}).join(''),
 '<g fill="none" stroke="currentColor"><circle cx="158" cy="89" r="73" stroke-dasharray="4 5"/><circle cx="158" cy="89" r="51"/><path d="M50 89h240M158 7v166" opacity=".4"/></g><circle cx="182" cy="77" r="37"/><path d="M170 89l24 -24m-22 0h22v22" stroke="white" fill="none" stroke-width="3"/><path d="M217 34l10 41 8-14 16-4z" stroke="currentColor" stroke-width="2" fill="white"/>',
 '<path d="M15 137h295M31 149V28m-7 7 7-7 7 7" stroke="currentColor" fill="none"/>'+[0,1,2,3].map((n)=>'<g transform="translate('+(48+n*68)+' '+(78-n*14)+')"><rect width="58" height="'+(48+n*14)+'" rx="5" fill="'+(n===2?'#fcffe8':'currentColor')+'"/><text x="8" y="23" font-family="monospace" fill="'+(n===2?'currentColor':'white')+'">0'+(n+1)+'</text></g>').join('')+'<path d="M84 155h160l-9 -6m9 6-9 6" stroke="currentColor" fill="none"/>']
 return '<svg aria-hidden="true" viewBox="0 0 340 180" style="background:'+courses[i].color+';color:#173731;fill:currentColor">'+shapes[i]+'</svg>'
}
function home(){
 const count=courses.filter((_,i)=>done(i+1)).length
 main.innerHTML='<div class="home"><div class="hero"><div><small>INTERACTIVE WEB　 /　 STUDY 01—03</small><h1>좌표로 배우는 웹 인터랙션</h1><p class="lead">포인터를 움직이고 스크롤하며, 숫자가 움직임으로 바뀌는 과정을 따라가세요.</p></div><div class="meter"><b>'+Math.round(count/3*100)+'%</b>학습 완료　'+count+' / 3<progress max="3" value="'+count+'"></progress></div></div><section id="headlines" class="daily-mini"></section><div class="row"><b>권장 학습 순서　01 → 02 → 03</b><a href="examples/measure.html">포인터와 스크롤 측정 실습 ↗</a><a href="#terms">핵심 용어 보기 ↗</a></div><br><div class="grid">'+courses.map((c,i)=>'<a class="card" href="#'+(i+1)+'">'+art(i)+'<div><small>CH. 0'+(i+1)+'　 /　'+c.level+'</small><h3>'+c.title+'</h3><p>'+c.goal+'</p><b>'+(done(i+1)?'✓ 복습하기':c.steps.length+'단계 학습하기')+'　→</b></div></a>').join('')+'</div><hr><b>첫 실험　·　숫자와 움직임 연결하기</b><p>입력을 300에 두고 400을 넘어 보세요. 그 다음 보간 계수를 낮춰 목표와 현재 위치의 차이를 살펴보세요.</p>'+math()+'</div>'
}
function math(){return '<iframe title="정규화와 보간" src="math.html" height="390"></iframe><button onclick="this.previousElementSibling.src=this.previousElementSibling.src">수치 초기화</button>'}
const terms={'뷰포트':'현재 보이는 문서 영역입니다. iframe 안에서는 그 프레임 자체가 기준입니다.','정규화':'(값−최솟값)/(최댓값−최솟값)으로 기준 범위를 0~1에 대응시킵니다. 범위 밖 값은 따로 제한해야 합니다.','매핑':'출력 최솟값 + 진행률 × 출력 폭입니다. 0.75를 −20~20에 대응시키면 10입니다.','clamp':'Math.min(1, Math.max(0, p))로 과도한 입력을 잘라 냅니다.','lerp':'현재 + (목표−현재) × 계수입니다. 0에서 10까지 0.2씩 반복하면 2, 3.6, 4.88입니다.','rAF':'requestAnimationFrame은 그리기 전 콜백을 한 번 예약합니다. 보간이 필요하면 다음 프레임도 요청합니다.','트윈':'시작값과 끝값 사이를 시간에 따라 채웁니다. ease는 진행 속도의 분포를 정합니다.','pin':'스크롤 구간 동안 장면을 고정합니다. pinSpacing이 다음 콘텐츠를 위한 여백을 남깁니다.','scrub':'애니메이션의 재생 위치를 스크롤에 연결합니다. 숫자 1은 약 1초 동안 따라잡도록 합니다.','containerAnimation':'가로 이동을 만드는 부모 트윈을 자식의 진입 판정 기준으로 사용합니다.'}
function glossary(){
 main.innerHTML='<div class="home"><h1>핵심 용어 사전</h1><a href="examples/measure.html">포인터와 스크롤 측정 실습 ↗</a><dl>'+Object.entries(terms).map(([t,v],i)=>'<dt>'+t+'</dt><dd>'+v+' <a href="#'+(i<4?1:i<7?2:3)+'">관련 장 →</a></dd>').join('')+'</dl>'+math()+'</div>'
}
const topics=['원본 읽기','수식과 좌표','단계별 실험','구현 코드','실무 적용','응용 문제']
const fields=['origin','math','lab','code','tips','quiz']
function diagram(n){
 const content=n===3?'<g stroke="currentColor" fill="none"><rect x="24" y="38" width="512" height="56"/><path d="M152 38v56m128 0V38m128 0v56M152 115h384m-10-6 10 6-10 6"/></g><rect x="24" y="38" width="128" height="56" fill="#49ae97" opacity=".45"/><text x="30" y="26">보이는 폭 1000</text><text x="210" y="72">전체 너비 4000 px</text><text x="237" y="139">이동 거리 3000 px</text>':
 '<rect x="28" y="19" width="300" height="124" fill="none" stroke="currentColor" stroke-dasharray="5 4"/><path d="M178 81h90v'+(n===1?44:-44)+'" stroke="currentColor" stroke-dasharray="4 4" fill="none"/><path d="M178 81L268 '+(n===1?125:37)+'" stroke="#e66a35" stroke-width="3"/><circle cx="178" cy="81" r="5"/><circle cx="268" cy="'+(n===1?125:37)+'" r="6" fill="#e66a35"/><text x="44" y="76">C (200,'+(n===1?'140':'300')+')</text><text x="353" y="60">P (260,'+(n===1?'220':'270')+')</text><text x="353" y="96">Δ (+60, '+(n===1?'+80':'−30')+')</text>'
 return '<figure><svg viewBox="0 0 560 160" fill="currentColor" style="font:16px system-ui">'+content+'</svg><figcaption>'+(n===3?'한 화면을 남겨 두어야 마지막 장이 꽉 찹니다.':'C는 중심, P는 포인터입니다. 도식은 방향을 보여 줍니다.')+'</figcaption></figure>'
}
const detailsByChapter=[
'<p>버튼 선택은 --fx를 바꾸고 --n을 초기화합니다. 벽 클릭은 좌표를 저장하고 --n을 증가시킵니다. 0, 1, 2, 3회에 대응하는 --par는 0, 1, 2, 1입니다. 동일 모션의 이름을 교대로 바꾸면 반복 클릭에도 다시 시작합니다. 색상은 여섯 단계, 깜박임은 520ms, 확대는 1500ms, 눈 굴리기는 1600ms입니다.</p><p>설치는 <code>npm install @reactivecss/core@0.10.0</code> 후 dist의 브라우저 번들을 defer로 연결합니다. 실습에는 이미 포함되어 있습니다. <a href="https://reactivecss.com/docs/">공식 문서</a> · <a href="https://www.npmjs.com/package/@reactivecss/core/v/0.10.0">배포 설명서</a></p>',
'<div class="note">바깥 → [ pad → ( dot ) → pad ] → 바깥<br>외곽 진입 1회　·　자식 경계마다 out　·　외곽 이탈 1회</div><p>프레임 단위 계수는 120Hz에서 60Hz보다 더 자주 적용됩니다. 시간 기준으로 바꾸려면 a = 1 − exp(−dt / 80)을 써 보세요. dt는 이전 프레임과의 간격(ms)입니다. 80을 키우면 반응이 느려집니다. CSS와 GSAP을 같은 transform에 동시에 적용하면 지연이 중첩됩니다.</p><a href="https://gsap.com/docs/v3/GSAP/gsap.quickTo%28%29/">quickTo 공식 문서</a>',
'<p>패널의 원래 왼쪽이 2000, 부모 x가 −1250, 화면 폭이 1000이면 현재 left는 750입니다. q = clamp(1 − 750/1000) = 0.25입니다. 원본 범위로 계산한 자식 x는 250 − 500×0.25 = 125입니다. 순수 평행이동이라면 최종 위치는 2000 − 1250 + 125 = 875입니다. 부모는 계속 왼쪽으로 움직이고 자식도 독립적으로 변해 속도 차이가 생깁니다.</p><p>원본의 scrub:1은 스크롤을 뒤따르고 실습의 true는 즉시 연결됩니다. 바깥 view를 trigger와 pin으로 지정하고 내부 track만 움직입니다. start는 top top, end는 시작에서 이동 거리만큼입니다. pinSpacing을 끄면 다음 섹션이 겹칠 수 있습니다. refresh 때 함수형 x와 end를 다시 평가하고 invalidateOnRefresh로 기존 트윈의 측정값을 버립니다.</p><details><summary>크기와 스크롤 속성 비교</summary><p>scrollWidth/Height는 가려진 부분까지 포함한 콘텐츠 크기입니다. clientWidth/Height는 패딩을 포함하고 테두리와 스크롤바를 제외합니다. offsetWidth/Height는 테두리와 스크롤바까지 포함한 레이아웃 크기입니다. rect는 변형 후 화면 위치와 크기를 줍니다.</p><p>innerWidth/Height는 창 안쪽 크기라 스크롤바도 포함할 수 있습니다. 문서는 scrollY, 내부 박스는 scrollTop으로 읽습니다. 전체 세로 범위는 scrollHeight − clientHeight입니다. sticky는 부모 안에서만 붙고 fixed는 보통 뷰포트에 붙습니다.</p></details><a href="https://gsap.com/docs/v3/Plugins/ScrollTrigger/">ScrollTrigger 공식 문서</a>'
]
function chapter(n){
 const c=courses[n-1]
 const toc=topics.map((t,i)=>'<a href="#'+n+'/'+fields[i]+'">'+t+'</a>').join('')
 const links='<a href="#daily">Frontend Daily ↗</a>'+courses.map((x,i)=>'<a class="'+(n===i+1?'on':'')+'" href="#'+(i+1)+'">0'+(i+1)+'　'+x.en+'</a>'+(n===i+1?toc:'')).join('')
 main.innerHTML='<div class="layout"><aside><small>COURSE INDEX</small>'+links+'<b><a href="#terms">핵심 용어 ↗</a></b></aside><article><details class="mobile"><summary>전체 목차</summary>'+links+'</details><small>CHAPTER 0'+n+'　 /　'+c.en+'</small><h1>'+c.title+'</h1><p class="lead">'+c.goal+'</p><div class="note">'+c.flow+'</div><h2 id="origin">01　원본 읽기</h2><a target="_blank" rel="noopener" href="https://codepen.io/'+c.link+'">원본 Pen ↗</a>　<a href="https://blog.codepen.io/documentation/licensing/">공개 Pen의 MIT 정책 ↗</a><p>'+c.origin+'</p><h2 id="math">02　수식과 좌표</h2>'+diagram(n)+'<p>'+c.math+'</p><p>'+c.extra+'</p><h3>'+c.concept+'</h3><p>'+c.deep+'</p>'+detailsByChapter[n-1]+'<details><summary>정규화 · 매핑 · 보간 실험 열기</summary>'+math()+'</details><h2 id="lab">03　단계별 실험</h2><p>번호를 눌러 단계를 바꾸세요. 아래는 새로 작성한 학습용 구현입니다.</p><div class="steps">'+c.steps.map((_,i)=>'<button>'+(i+1)+'</button>').join('')+'</div><div id="stepText"></div><div class="row"><div class="tabs" id="variants"></div><button id="reset">실습 초기화</button></div><iframe id="demo" title="장별 실습"></iframe><div class="row"><a id="expand" target="_blank">별도 창에서 열기 ↗</a><button id="nextStep">다음 단계 →</button></div><h2 id="code">04　구현 코드</h2><p>학습용 파일의 코드입니다. HTML은 일부 반복 마크업을 줄였습니다. 강조 행은 좌표 변환과 애니메이션 연결부입니다. JS 탭은 실험 단계에 따라 분기합니다.</p><div class="row"><div class="tabs" id="files"></div><button id="copy">복사</button></div><pre class="code"></pre><h2 id="tips">05　실무 적용</h2><p>'+c.perf+'</p><p>React에서는 CSS Modules의 클래스와 ref로 컴포넌트 범위를 정합니다. useEffect가 등록한 이벤트는 AbortController로 해제하고, useGSAP 안에서 만든 트윈과 ScrollTrigger는 컨텍스트가 언마운트 때 되돌립니다. 나중에 이벤트에서 새 트윈을 만든다면 contextSafe로 감싸세요. 매 프레임 state를 갱신하지 않아도 ref로 DOM에 전달할 수 있습니다.</p><h2 id="quiz">06　응용 문제</h2>'+c.quiz.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+'<div class="row foot"><a href="#'+(n-1||'home')+'">← 이전</a><button class="action" id="complete"></button><a href="#'+(n===3?'home':n+1)+'">'+(n===3?'학습 과정':'다음 장')+' →</a></div></article><nav><small>이 장의 목차</small>'+toc+'</nav></div>'
 const complete=()=>$('#complete').textContent=done(n)?'✓ 완료됨 · 취소':'학습 완료 체크'
 complete()
 $('#complete').onclick=()=>{save(n,done(n)?'no':'yes');complete()}
 let selected,source
 const demo=$('#demo')
 function load(path){
   demo.src=path;$('#expand').href=path
   demo.height=path.startsWith('mag')?735:480
 }
 function step(i){
   selected=i
   const [t,body,s]=c.steps[i-1].split('|')
   $('#stepText').innerHTML='<h3>'+i+'　'+t+'</h3><p>'+body+'</p><p><code>'+esc(s)+'</code></p>'
   document.querySelectorAll('.steps button').forEach((b,k)=>b.classList.toggle('on',k===i-1))
   document.querySelectorAll('#variants button').forEach(b=>b.classList.remove('on'));$('#nextStep').textContent=i===c.steps.length?'처음 단계로':'다음 단계 →'
   load(n===1?(i===7?'vanilla/index.html':'examples/0'+i+'.html'):(n===2&&i===12||n===3&&i===11)?'preview/index.html?'+n:(n===2?'mag':'scroll')+'.html?'+i)
 }
 document.querySelectorAll('.steps button').forEach((b,k)=>b.onclick=()=>step(k+1))
 $('#nextStep').onclick=()=>step(selected%c.steps.length+1)
 $('#reset').onclick=()=>load($('#expand').getAttribute('href'))
 const paths=n===1?{'Vanilla':'vanilla/index.html','Reactive CSS':'reactive/index.html','GSAP':'gsap/index.html'}:n===2?{'Vanilla':'mag.html?10','GSAP':'mag.html?11'}:{'Vanilla':'scroll.html?8','GSAP':'scroll.html?10'}
 paths.React='preview/index.html?'+n
 for(const [title,path] of Object.entries(paths)){
   const b=document.createElement('button');b.textContent=title;b.onclick=()=>{
     step(title==='React'?[7,12,11][n-1]:title==='GSAP'?[7,11,10][n-1]:[7,10,8][n-1]);load(path);b.classList.add('on')
     $('#stepText').innerHTML='<h3>'+title+' · 완성 예제</h3><p>'+c.goal+'</p>'
     const tab=Array.from(document.querySelectorAll('#files button')).find(el=>el.textContent===(title==='Vanilla'?'JavaScript':title))
     tab?.click()
   };$('#variants').append(b)
 }
 step(1)
 for(const [label,text] of Object.entries(sources[n-1])){
   const b=document.createElement('button');b.textContent=label
   b.onclick=()=>{
     source=text
     document.querySelectorAll('#files button').forEach(el=>el.classList.toggle('on',el===b))
     $('.code').innerHTML=text.split('\n').map((l,i)=>'<span class="'+(/clientX|reach|quickTo|containerAnimation|travel|progress|translateX|dx =|scrollWidth|useGSAP|pointermove/.test(l)?'hit':'')+'"><em>'+(i+1)+'</em>'+esc(l).replace(/(\/\/.*$|'[^']*'|"[^"]*"|\b(?:const|let|function|return|if|else|import|from|export|true|false|class|transform|position|display)\b)/g,m=>m.startsWith('//')||/^['"]/.test(m)?'<i>'+m+'</i>':'<b>'+m+'</b>')+'</span>').join('')
     $('.code').scrollTop=0
   }
   $('#files').append(b)
 }
 $('#files button:nth-child(3)').click()
 $('#copy').onclick=async e=>{
   const b=e.currentTarget
   try{await navigator.clipboard.writeText(source);b.textContent='복사 완료'}
   catch{const t=document.createElement('textarea');t.value=source;document.body.append(t);t.select();b.textContent=document.execCommand('copy')?'복사 완료':'직접 선택하세요';t.remove()}
   setTimeout(()=>b.textContent='복사',1700)
 }
}
let current
function route(){
 const [id,anchor]=location.hash.slice(1).split('/')
 if(id==='daily'){current=id;Daily.render(anchor);if(!anchor)scrollTo(0,0);return}
 if(current!==id){current=id;if(['1','2','3'].includes(id))chapter(+id);else if(id==='terms')glossary();else {home();Daily.mini()}}
 if(anchor)document.getElementById(anchor)?.scrollIntoView()
 else scrollTo(0,0)
}
window.onhashchange=route
route()
