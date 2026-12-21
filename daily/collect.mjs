import fs from 'node:fs'
import {XMLParser} from 'fast-xml-parser'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''))
const sources=read('daily/sources.json')
export const day=t=>new Date(+new Date(t)+32400000).toISOString().slice(0,10)
const xml=new XMLParser({ignoreAttributes:false,parseTagValue:false,processEntities:false})
const plain=t=>String(t??'').replace(/<[^>]+>/g,' ').replace(/&(?:amp|#38);/g,'&').replace(/&(?:#8217|apos);/g,"'").replace(/&quot;/g,'"').replace(/&(?:#8211|#8212);/g,'–').replace(/&[^; ]{1,12};/g,' ').replace(/\s+/g,' ').trim()
export function canonical(link){
 const u=new URL(link)
 if(u.protocol!=='https:'||u.username||u.password)throw Error('HTTPS 주소 필요')
 for(const k of [...u.searchParams.keys()])if(/^(utm_|ref$|fbclid|gclid)/i.test(k))u.searchParams.delete(k)
 u.hash=''
 return u.href.replace(/\/$/,'')
}
const key=x=>x.title.toLowerCase().replace(/[^a-z0-9가-힣]/g,'')
async function request(url,github){
 for(let i=0;i<2;i++){
  try{
   const headers={'User-Agent':'MotionNotes-Daily'}
   if(github&&process.env.GITHUB_TOKEN)headers.Authorization='Bearer '+process.env.GITHUB_TOKEN
   const res=await fetch(url,{headers,signal:AbortSignal.timeout(15000)})
   if(!res.ok){
    if([403,429].includes(res.status))throw Error('제한 '+res.status+' 재시도 시각 '+(res.headers.get('x-ratelimit-reset')||res.headers.get('retry-after')||'다음 실행'))
    throw Error('HTTP '+res.status)
   }
   const s=await res.text()
   if(s.length>8000000)throw Error('크기 제한')
   return s
  }catch(e){if(i||e.message.startsWith('제한'))throw e;await new Promise(r=>setTimeout(r,1200))}
 }
}
export function parse(src,raw){
 if(src.repo)return [JSON.parse(raw)].flat().filter(r=>!r.draft&&!r.prerelease&&!/alpha|beta|canary|nightly|preview|[.-]rc[.-]?\d/i.test(r.tag_name)).map(r=>({
 title:r.name||r.tag_name,url:r.html_url,date:r.published_at,
 desc:(r.body||'').split('\n').filter(l=>/^\s*[-*+] /.test(l)&&!(/dependabot|chore:|full changelog|contributors|bump .* from /i.test(l))).slice(0,3).map(l=>l.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\([^()]*#?\d+[^()]*\)|https?:\S+| by @.*|[*_]/g,'').replace(/^[-+ ]+/,'').trim()).join('. ')
 }))
 if(/<!DOCTYPE|<!ENTITY/i.test(raw))throw Error('지원하지 않는 XML')
 const doc=xml.parse(raw), entries=doc.rss?.channel?.item||doc.feed?.entry
 if(!entries)throw Error('피드 형식 확인')
 return [entries].flat().map(e=>({title:plain(e.title?.['#text']||e.title),date:e.pubDate||e.published||e['dc:date'],url:typeof e.link==='string'?e.link:[e.link].flat().find(l=>!l?.['@_rel']||l['@_rel']==='alternate')?.['@_href'],desc:plain(e.description||e.summary?.['#text']||e.summary||e.content?.['#text']||e.content||e['content:encoded']).slice(0,900)}))
}
function classify(s,t){
 if(s.repo)return s.category
 if(/career|hiring|freelanc|job market|developer survey|interviewing|developer skills/i.test(t))return 'Career'
 if(s.category==='Career')return null
 if(/GSAP|three\.js|webgl|canvas|svg|webgpu|animation|parallax|motion design/i.test(t))return 'Motion'
 if(/\bCSS\b|flexbox|baseline|container quer/i.test(t))return 'CSS'
 if(/typography|typeface|font|design system|\bUX\b|\bUI\b|accessibility/i.test(t))return 'Design'
 if(/\bAI\b|codex|copilot|agentic/i.test(t))return 'AI & Tools'
 return s.category
}
async function load(s,now){
 const raw=await request(s.repo?'https://api.github.com/repos/'+s.repo+(s.name==='Codex'?'/releases/latest':'/releases?per_page=30'):s.url,!!s.repo)
 const rows=[]
 for(const a of parse(s,raw)){
  const date=Date.parse(a.date),age=(now-date)/86400000
  if(!Number.isFinite(age)||age<0||age>14||!a.title||!a.desc||a.desc.length<25)continue
  if(/sponsor|giveaway|black friday|save \d+%|smashing book|partner post|advertorial|promoted|cyber monday/i.test(a.title+' '+a.desc.slice(0,120)))continue
  const category=classify(s,a.title)
  if(!category||/^Updated dependencies/i.test(a.desc)||/newsletter|with chromatic|introducing codrops discover/i.test(a.title))continue
  try{
   const url=canonical(a.url)
   if(new URL(url).hostname.replace(/^www[.]/,'')!==new URL(s.url||'https://github.com').hostname.replace(/^www[.]/,''))continue
   const high=/react|typescript|gsap|css|canvas|svg|design|three\.js|font|webgl/i.test(s.name+' '+a.title)
   rows.push({source:s.name,category,title:a.title,url:a.url,published:new Date(date).toISOString(),excerpt:plain(a.desc).slice(0,850),score:(high?6:0)-age+(s.name==='Vite'&&a.title.startsWith('v')?5:0)})
  }catch{}
 }
 return rows
}
export function choose(list,history,limit=8){
 const seen=new Set(history.flatMap(a=>[canonical(a.url),key(a)])),out=[],counts={}
 for(let pass=0;pass<2;pass++)for(const a of [...list].sort((a,b)=>b.score-a.score)){
  if(out.length>=limit)return out
  if(seen.has(canonical(a.url))||seen.has(key(a))||counts[a.source]||(!pass&&out.some(x=>x.category===a.category)))continue
  out.push(a);counts[a.source]=1;seen.add(canonical(a.url));seen.add(key(a))
 }
 return out
}
export function publish(db){
 const json=JSON.stringify(db,null,2)+'\n'
 for(const [file,s] of [['news.json',json],['news.js','window.FRONTEND_NEWS='+json]]){
  fs.writeFileSync('daily/'+file+'.tmp',s)
  fs.renameSync('daily/'+file+'.tmp','daily/'+file)
 }
}
export async function main(){
 const now=Date.now(),date=day(now)
 const db=fs.existsSync('daily/news.json')?read('daily/news.json'):{items:[]}
 const verify=process.env.VERIFY==='true'
 const today=db.items.filter(a=>a.issue===date)
 let candidates
 if(process.argv.includes('--finish')){
  const batch=read('daily/pending.json')
  if(batch.date!==date)throw Error('한국 날짜 변경. 다시 실행하세요.')
  candidates=batch.candidates
 }else{
 const rows=[],errors=[]
 for(let i=0;i<sources.length;i+=5)await Promise.all(sources.slice(i,i+5).map(async s=>{
  try{const found=await load(s,now);rows.push(...found);console.log(s.name,found.length)}
  catch(e){errors.push(s.name);console.warn('::warning::'+s.name+' '+e.message)}
 }))
 const fresh=rows.filter(a=>now-Date.parse(a.published)<72*3600000)
 candidates=verify?choose(rows,[],4):choose(fresh.filter(a=>!today.some(t=>t.source===a.source)),db.items,Math.max(0,8-today.length))
 console.log({date,candidates:candidates.length,errors})
 if(process.argv.includes('--inspect')){
  fs.writeFileSync('../candidates.json',JSON.stringify(rows,null,2));return
 }
 if(errors.length===sources.length)throw Error('모든 출처 실패. 기존 데이터 보존')
 if(!candidates.length)return
 if(process.argv.includes('--prepare')){
   fs.writeFileSync('daily/pending.json',JSON.stringify({date,candidates}))
   if(process.env.GITHUB_OUTPUT)fs.appendFileSync(process.env.GITHUB_OUTPUT,'ready=yes'+String.fromCharCode(10))
   return
 }
 }
 const curated={}
 const pending=candidates.filter(a=>!curated[a.url])
 if(pending.length&&!process.argv.includes('--manual')){
  const result=spawnSync('python',['daily/translate.py'],{input:JSON.stringify(pending),encoding:'utf8',timeout:600000,env:{...process.env,GITHUB_TOKEN:'',PYTHONUTF8:'1'}})
  if(result.stderr)console.warn(result.stderr.slice(-450))
  if(result.status!==0)throw Error(result.stderr?.slice(-1200)||'번역 실패')
  Object.assign(curated,JSON.parse(result.stdout))
 }
 const items=[]
 for(const a of candidates){
  const item=curated[a.url]
  if(!item||!['ko','summary','why'].every(k=>typeof item[k]==='string'&&/[가-힣]/.test(item[k])))continue
  const {score,excerpt,...metadata}=a
  items.push({...metadata,...item,issue:date,important:today.length+items.length<3})
 }
 if(!items.length)throw Error('검증된 한국어 항목 없음')
 if(verify){console.log('번역 확인',items.map(a=>[a.ko,a.summary]));return}
 publish({updated:new Date().toISOString(),items:[...items,...db.items]})
 console.log('발행',items.length)
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(e=>{console.error(e.message);process.exitCode=1})
