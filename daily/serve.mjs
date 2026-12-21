// 개인 PC의 Git 인증만 사용한다. 브라우저에는 기사 데이터만 반환한다.
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {execFile,spawn} from 'node:child_process'
import {promisify} from 'node:util'
import {resolve,extname,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../',import.meta.url))
const run=promisify(execFile)
const git=(...args)=>run('git',args,{cwd:root,timeout:25000,maxBuffer:32*1024*1024,env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'Never'}})
const port=5237
let busy,last=0,cache
async function sync(){
 const origin=(await git('remote','get-url','origin')).stdout.trim()
 if(origin!=='https://github.com/jinjinvary/coding-study.git')throw Error('원격 주소 확인 필요')
 await git('fetch','--quiet','--no-tags','origin','refs/heads/main:refs/remotes/origin/main')
 const {stdout}=await git('show','origin/main:daily/news.json')
 const db=JSON.parse(stdout)
 if(!db.items?.length||!Date.parse(db.updated))throw Error('뉴스 파일 오류')
 last=Date.now()
 return cache=stdout
}
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.md':'text/plain','.txt':'text/plain'}
const server=createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Cross-Origin-Resource-Policy','same-origin')
 res.setHeader('X-Content-Type-Options','nosniff')
 const stop=code=>{res.writeHead(code);res.end()}
 if(req.method!=='GET'||req.headers.host!=='127.0.0.1:'+port)return stop(403)
 try{
  const url=new URL(req.url,'http://127.0.0.1:'+port)
  if(url.pathname==='/daily/latest'){
   if(req.headers['x-motion-notes']!=='daily')return stop(403)
   if(Date.now()-last>15000)busy??=sync().finally(()=>busy=null)
   const data=busy?await busy:cache
   res.setHeader('Content-Type','application/json; charset=utf-8');return res.end(data)
  }
  const path=decodeURIComponent(url.pathname)
  const file=resolve(root,'.'+path+(path.endsWith('/')?'index.html':''))
  if(!file.startsWith(root)||file.slice(root.length).split(sep).some(x=>x.startsWith('.')||x==='node_modules')||!mime[extname(file)])return stop(404)
  const data=await readFile(file)
  res.setHeader('Content-Type',mime[extname(file)]+'; charset=utf-8');res.end(data)
 }catch(e){if(req.url.startsWith('/daily/latest')){console.warn('동기화 실패',e.code);return stop(503)}stop(404)}
})
function openBrowser(){
 const url='http://127.0.0.1:'+port+'/#daily'
 console.log(url)
 if(process.argv.includes('--open')&&process.platform==='win32'){
  spawn('explorer.exe',[url],{stdio:'ignore',windowsHide:true}).unref()
 }
}
server.on('error',e=>{if(e.code==='EADDRINUSE'&&process.argv.includes('--open'))openBrowser();else throw e})
server.listen(port,'127.0.0.1',openBrowser)
