"""공식 소스의 발췌문만 로컬 CPU로 번역한다. 외부 생성 API는 사용하지 않는다."""
import json, re, sys, os
os.environ['HF_HUB_DISABLE_TELEMETRY']='1'
import torch
from transformers import MarianMTModel, MarianTokenizer
repo='Helsinki-NLP/opus-mt-tc-big-en-ko'
rev='ae8606b7b29a495f31ce679cee2007f536a3a5ce'
tokenizer=MarianTokenizer.from_pretrained(repo, revision=rev)
model=MarianMTModel.from_pretrained(repo,revision=rev,use_safetensors=True)
model.eval()
torch.set_num_threads(2)
tips={
 'CSS':'지원 브라우저를 확인하고 지원하지 않는 환경에서도 레이아웃이 유지되는지 실험해 보세요.',
 'Release':'프로젝트의 설치 버전과 비교하고 업그레이드 전후의 빌드와 테스트 결과를 확인하세요.',
 'Libraries':'기존 구현과 필요한 코드량, 번들 크기, 타입 추론을 비교해 보세요.',
 'Motion':'같은 효과를 터치 입력과 동작 줄이기 설정에서도 사용할 수 있는지 확인해 보세요.',
 'Design':'작은 화면과 키보드 탐색에서도 같은 정보 위계가 유지되는지 살펴보세요.',
 'AI & Tools':'같은 개발 과제로 결과와 검토 시간을 비교한 뒤 도구 적용 여부를 정하세요.',
 'Career':'개별 관점과 조사 결과를 구분하고 실제 채용 공고의 요구 역량과 비교하세요.',
 'Trends':'자료의 조사 범위와 사례의 조건을 먼저 확인한 뒤 내 프로젝트에 적용해 보세요.',
 'Inspiration':'대표 장면 하나를 선택해 입력, 계산, 화면 변화의 세 단계로 분해해 보세요.'}
def translate(s):
    s=re.sub(r'\s+',' ',s).strip()
    batch=tokenizer(s,return_tensors='pt',truncation=True,max_length=220)
    with torch.inference_mode():
        result=model.generate(**batch,max_new_tokens=140,num_beams=2,no_repeat_ngram_size=4)
    ko=tokenizer.decode(result[0],skip_special_tokens=True).strip()
    if not re.search('[가-힣]',ko) or len(ko)<5:return ''
    if set(re.findall(r'\d+(?:\.\d+)+',ko))-set(re.findall(r'\d+(?:\.\d+)+',s)):return ''
    return ko
out={}
for a in json.load(sys.stdin):
    release=a['url'].startswith('https://github.com/')
    title=a['source']+' '+a['title']+' 업데이트' if release else translate(a['title'])
    text=re.split(r'originally handwritten|The post |Read more|Subscribe to|Join our newsletter',a['excerpt'],flags=re.I)[0]
    parts=[p.strip(' .') for p in re.split(r'(?<=[.!?])\s+',text) if len(p)>18][:2]
    if not title or not parts:continue
    sentences=[]
    for p in parts:
        ko=translate(p)
        if ko and ko not in sentences:sentences.append(ko)
    if not sentences:continue
    if len(sentences)==1:
        sentences.insert(0,a['source']+'에서 '+(a['title']+' 버전의 변경 사항을 공개했습니다' if release else '‘'+title+'’ 주제를 다뤘습니다'))
    out[a['url']]=dict(ko=title,summary=' '.join(x.rstrip('.!?')+'.' for x in sentences),why=tips[a['category']],method='auto')
json.dump(out,sys.stdout,ensure_ascii=False)
