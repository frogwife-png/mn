import re,os,shutil,subprocess,glob,sys
S='/tmp/s/site'; os.makedirs(S+'/img',exist_ok=True)
js=''.join(open(f,encoding='utf-8').read() for f in sorted(glob.glob(S+'/js/*.js')) if not f.endswith('dims.js'))
names={os.path.basename(f)[:-5] for f in glob.glob('/tmp/s/img/*.webp')}
used={n for n in names if re.search(r"['\"]"+re.escape(n)+r"['\"]",js)}|{f's61_{i}' for i in range(1,7)}
miss=set(re.findall(r"['\"](s\d\d_\w+)['\"]",js))-names
for f in glob.glob(S+'/img/*'): os.remove(f)
for n in used: shutil.copy(f'/tmp/s/img/{n}.webp',S+'/img/')
print('images',len(used),'missing',miss,'unused',sorted(names-used), sum(os.path.getsize(f) for f in glob.glob(S+'/img/*'))//1024,'KB')
from PIL import Image
import json
open(S+'/js/dims.js','w').write('/* 사진 크기(가로, 세로). 화면이 밀리지 않도록 미리 자리를 잡는다 */\nvar DIM = '+json.dumps({n:Image.open(f'{S}/img/{n}.webp').size for n in sorted(used)})+';\n')
txt=''.join(sorted(set(js+open(S+'/index.html',encoding='utf-8').read()+'‹›←→↑↓')))
open('/tmp/s/chars.txt','w').write(txt)
subprocess.run(['pyftsubset','/tmp/f/pp/package/dist/public/variable/PretendardVariable.ttf','--text-file=/tmp/s/chars.txt','--flavor=woff2','--layout-features=*','--output-file='+S+'/css/pretendard.woff2'],check=True)
print('font',os.path.getsize(S+'/css/pretendard.woff2')//1024,'KB')
