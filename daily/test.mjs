import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {day,choose,canonical,parse} from './collect.mjs'
import YAML from 'yaml'
const read=p=>readFileSync(p,'utf8')
const db=JSON.parse(read('daily/news.json'))
test('한국 날짜와 예약',()=>{
 const config=YAML.parse(read('.github/workflows/daily.yml'))
 assert.equal(config.on.schedule[0].cron,'0 22 * * *')
 assert.equal(day('2026-12-20T22:00:00Z'),'2026-12-21')
 assert.equal(new Date('2026-12-20T22:00:00Z').toLocaleString('en-GB',{timeZone:'Asia/Seoul',hour:'2-digit'}),'07')
})
test('기사와 로컬 사본 일치',()=>{
 assert.deepEqual(JSON.parse(read('daily/news.js').split('window.FRONTEND_NEWS=')[1]),db)
 const urls=new Set()
 for(const a of db.items){
  assert.ok(!urls.has(canonical(a.url)));urls.add(canonical(a.url))
  assert.ok(day(a.published)<=a.issue)
  for(const k of ['ko','summary','why'])assert.match(a[k],/[가-힣]/)
  assert.ok(a.title&&a.source&&a.category)
 }
})
test('주소와 제목 중복 제거, 빈 결과와 위험 주소',()=>{
 const a=db.items[0]
 assert.equal(canonical(a.url+'?utm_campaign=t#item'),a.url)
 assert.equal(choose([a,{...a,url:'https://example.org/2'}],[a]).length,0)
 assert.equal(choose([],db.items).length,0)
 assert.equal(choose([a,a],[]).length,1)
 assert.throws(()=>canonical('javascript:alert(1)'))
})
test('릴리스 초안, 사전 배포 제외',()=>{
 assert.equal(parse({repo:'test'},JSON.stringify([{draft:true},{prerelease:true},{tag_name:'x-beta.1'}])).length,0)
})
