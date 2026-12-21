// 교재의 상태와 분리된 URL별 읽음·저장 상태
window.Daily=(()=>{
 const categories=['Release','CSS','Libraries','Motion','Design','Trends','AI & Tools','Career','Inspiration']
 const now=()=>new Date(Date.now()+9*3600000).toISOString().slice(0,10)
 const escape=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const stamp=t=>new Date(t).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',dateStyle:'medium',timeStyle:'short'})
 const repo='https://github.com/jinjinvary/coding-study/actions/workflows/daily.yml'
 const hosted=location.hostname==="jinjinvary.github.io"
 const local=location.origin==='http://127.0.0.1:5237'
 let db=window.FRONTEND_NEWS, date=now(),cat='전체',state='전체',message='',busy=false,activeDay=now()
 // 통신이 끊겨도 마지막으로 성공한 발행본을 읽는다.
 const valid=data=>Array.isArray(data?.items)&&data.items.length>0&&Number.isFinite(Date.parse(data.updated))&&data.items.every(a=>/^https:[/][/]/.test(a.url)&&/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(a.issue)&&typeof a.published==='string'&&a.ko)
 if(local)try{
  const cached=JSON.parse(localStorage.getItem('motion-daily-history'))
  if(valid(cached)&&Date.parse(cached.updated)>Date.parse(db.updated))db=cached
 }catch{}
 const getState=(k,a)=>get('daily-'+k+'-'+a.url)==='1'
 const dates=()=>[...new Set([now(),...db.items.map(a=>a.issue)])].sort().reverse()
 const ordered=()=>[...db.items].sort((a,b)=>b.issue.localeCompare(a.issue)||Number(b.important)-Number(a.important)||Date.parse(b.published)-Date.parse(a.published))
 function mini(){
  const holder=document.querySelector('#headlines')
  if(!holder)return
  const all=ordered(),latest=all[0]?.issue
  const today=all.filter(a=>a.issue===now())
  const list=(today.length?today:all.filter(a=>a.issue===latest)).slice(0,3)
  holder.innerHTML='<div class="row"><h2>Frontend Daily</h2><a href="#daily">뉴스 전체 보기 →</a></div><div class="daily-meta">'+(today.length?'오늘의 주요 뉴스 · '+now():'오늘 발행된 소식이 없습니다. 최근 발행일 '+(latest||''))+'</div>'+list.map(a=>'<a href="#daily/'+db.items.indexOf(a)+'"><span class="daily-tag">'+escape(a.category)+'</span><b>'+escape(a.ko)+'</b><span class="daily-time">'+escape(a.source)+' ↗</span></a>').join('')
 }
 function card(a){
  const id=db.items.indexOf(a),read=getState('read',a),saved=getState('saved',a)
  return '<section class="box daily-news" id="item-'+id+'" data-read="'+(read?'yes':'no')+'"><div class="row"><div><span class="daily-tag">'+escape(a.category)+'</span> '+(a.important?'<span class="daily-alert">★ 중요</span>':'')+'</div><div class="daily-meta">'+(read?'읽음':'● 읽지 않음')+' · '+escape(a.source)+'</div></div><h3><a href="'+escape(a.url)+'" target="_blank" rel="noopener noreferrer" data-go="'+id+'">'+escape(a.ko)+' ↗</a></h3><div class="daily-meta" lang="en">'+escape(a.title)+'</div><div class="daily-meta">원문 게시 '+escape(a.published.slice(0,10))+' UTC　·　수록 '+escape(a.issue)+' KST</div><p>'+escape(a.summary)+'</p><p class="daily-reason"><b>학습 관점</b>　'+escape(a.why)+'</p><div class="row"><span class="daily-meta">'+(a.method==='auto'?'자동 요약 · 원문 대조 권장':'편집 요약')+'</span><div class="tabs"><button data-readbtn="'+id+'" aria-pressed="'+read+'">'+(read?'읽지 않음으로':'읽음 표시')+'</button><button data-save="'+id+'" aria-pressed="'+saved+'" class="'+(saved?'on':'')+'">'+(saved?'★ 저장됨':'☆ 북마크')+'</button></div></div></section>'
 }
 function draw(){
  const list=document.querySelector('#newsList')
  if(!list)return
  const selected=ordered().filter(a=>(date==='all'||a.issue===date)&&(cat==='전체'||a.category===cat)&&(state==='전체'||(state==='북마크'?getState('saved',a):state==='중요'?a.important:state==='읽음'?getState('read',a):!getState('read',a))))
  list.innerHTML='<div class="row"><b>'+(date===now()?'오늘의 뉴스':date==='all'?'전체 기록':date)+' · '+selected.length+'건</b><span class="daily-meta">최근 발행 순</span></div>'+ (selected.map(card).join('')||'<div class="note">조건에 맞는 새 소식이 없습니다. <button id="showAll">전체 기록 보기</button></div>')
  document.querySelectorAll('[data-cat]').forEach(b=>{b.classList.toggle('on',b.dataset.cat===cat);b.setAttribute('aria-pressed',b.dataset.cat===cat)})
 }
 function render(anchor){
  if(!document.querySelector("#daily")&&anchor===undefined){date=now();cat=state="전체"}
  if(anchor!==undefined&&db.items[anchor]){date=db.items[anchor].issue;cat=state='전체'}
  const nav=courses.map((c,i)=>'<a href="#'+(i+1)+'">0'+(i+1)+'　'+c.en+'</a>').join('')
  document.querySelector('main').innerHTML='<div class="layout daily-page"><aside><small>모션 노트</small><a class="on" href="#daily">Frontend Daily</a>'+nav+'<a href="#terms">용어 사전</a></aside><article id="daily"><small>DAILY BRIEF　 /　 07:00 KST</small><h1>Frontend Daily</h1><div class="daily-time">마지막 업데이트 '+stamp(db.updated)+' KST</div><div class="daily-controls"><select aria-label="발행일" id="issue"><option value="all">모든 날짜</option>'+dates().map(d=>'<option value="'+d+'">'+d+(d===now()?' · 오늘':'')+'</option>').join('')+'</select><select aria-label="뉴스 상태" id="newsState">'+['전체','중요','읽지 않음','읽음','북마크'].map(k=>'<option>'+k+'</option>').join('')+'</select><button id="reloadNews">새로고침</button><a class="daily-meta" href="'+repo+'" target="_blank" rel="noopener">수동 수집 ↗</a></div><div class="daily-filters">'+['전체',...categories].map(k=>'<button data-cat="'+escape(k)+'">'+escape(k)+'</button>').join('')+'</div><p class="daily-note" role="status" id="dailyStatus"></p><div id="newsList"></div><details><summary>수집 기준과 업데이트 방법</summary>최근 72시간의 공식 릴리스와 전문 매체 글에서 주제 적합도와 최신성을 기준으로 최대 8건을 고릅니다. 상위 3건에 별을 표시합니다. 학습 관점은 편집 제안이며 전망은 원문 작성자의 견해입니다. 첫 호에는 지난 14일의 소식이 포함됩니다. 자동 요약은 Qwen3-4B-Instruct-2507를 사용합니다. 수동 수집은 GitHub의 Run workflow로 실행하세요. 완료 후 새로고침을 누르세요.</details><a href="#home">← 학습 과정</a></article></div>'
  const container=document.querySelector('#daily')
  const issue=container.querySelector('#issue'),mode=container.querySelector('#newsState')
  issue.value=date;mode.value=state
  issue.onchange=()=>{date=issue.value;draw()}
  mode.onchange=()=>{state=mode.value;if(state==='북마크')issue.value=date='all';draw()}
  container.onclick=e=>{
   const b=e.target.closest('button,a');if(!b)return
   const d=b.dataset
   if(d.cat){cat=d.cat;draw()}
   if(b.id==='showAll'){date='all';state=cat='전체';render()}
   if(b.id==='reloadNews')refresh(true)
   if(d.go!=null){save('daily-read-'+db.items[d.go].url,'1');setTimeout(draw,0)}
   if(d.save!=null||d.readbtn!=null){
    const a=db.items[d.save??d.readbtn],k=d.save!=null?'saved':'read'
    save('daily-'+k+'-'+a.url,getState(k,a)?'0':'1');draw()
   }
  }
  draw();status()
  if(anchor!==undefined)document.getElementById('item-'+Number(anchor))?.scrollIntoView()
 }
 function status(){
  const el=document.querySelector('#dailyStatus')
  if(el)el.textContent=message||(location.protocol==='file:'?'저장된 발행본입니다. 최신 개인 저장소와 연결하려면 Frontend-Daily.cmd로 여세요.':'')
 }
 async function refresh(manual=false){
  if(busy)return
  busy=true;message='업데이트 확인 중…';status()
  try{
   let data
   if(location.protocol==='file:'){
    await new Promise((ok,no)=>{const script=document.createElement('script');script.src='daily/news.js?t='+Date.now();script.onload=ok;script.onerror=no;document.head.append(script)})
    data=window.FRONTEND_NEWS
   }else{
    const response=await fetch(local?'daily/latest':'daily/news.json',{cache:'no-store',headers:{'X-Motion-Notes':'daily'},signal:AbortSignal.timeout(52000)})
    if(!response.ok)throw Error()
    data=await response.json()
   }
   if(!valid(data))throw Error()
   if(local&&Date.parse(data.updated)>=Date.parse(db.updated)){
    try{localStorage.setItem('motion-daily-history',JSON.stringify(data))}catch{}
   }
   const changed=Date.parse(data.updated)>Date.parse(db.updated)
   if(changed){db=data;mini();if(document.querySelector('#daily'))render()}
   message=location.protocol==='file:'?'로컬 파일을 다시 읽었습니다. 원격 동기화는 Frontend-Daily.cmd로 실행하세요.':changed?'새 발행분을 불러왔습니다.':manual?'최신 발행분을 확인했습니다.':''
  }catch{message='연결에 실패해 기존 발행분을 유지합니다. Git 인증이나 네트워크를 확인하세요.'}
  finally{busy=false;status()}
 }
 function check(){if(now()!==activeDay){if(date===activeDay)date=now();activeDay=now();mini();if(document.querySelector('#daily'))render()}if(local||hosted)refresh()}
 if(local||hosted){setTimeout(check,0);setInterval(check,15*60*1000);window.addEventListener('focus',check)}
 return {mini,render}
})()
