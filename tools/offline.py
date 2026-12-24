import re,base64,glob,os,json
S='/tmp/s/site/'; r=lambda p:open(S+p,encoding='utf-8').read()
b=lambda p:base64.b64encode(open(S+p,'rb').read()).decode()
h=r('index.html')
css=r('css/style.css').replace('url(pretendard.woff2)','url(data:font/woff2;base64,'+b('css/pretendard.woff2')+')')
h=h.replace('<link rel="stylesheet" href="css/style.css">','<style>'+css+'</style>')
inl='window.INL='+json.dumps({os.path.basename(f)[:-5]:'data:image/webp;base64,'+b('img/'+os.path.basename(f)) for f in sorted(glob.glob(S+'img/*.webp'))})+';'
h=h.replace('<script>window.IMG','<script>'+inl+'</script>\n<script>window.IMG',1)
h=re.sub(r'<script src="(js/[\w-]+\.js)"></script>',lambda m:'<script>'+r(m[1]).replace('</script','<\\/script')+'</script>',h)
tx=''.join('<script type="text/plain" id="tx-%s">%s</script>\n'%(os.path.basename(f)[:-3],open(f,encoding='utf-8').read()) for f in sorted(glob.glob(S+'js/tx/*.js')))
i=h.index('<script>window.INL'); h=h[:i]+tx+h[i:]
assert 'src="js' not in h and 'href="css' not in h
o='/mnt/project-files/웹버전/'; os.makedirs(o,exist_ok=True)
f=o+'칭기스칸국립박물관_디지털콘텐츠_구성안_오프라인.html'; open(f,'w',encoding='utf-8').write(h); open('/tmp/s/off.html','w',encoding='utf-8').write(h); print(os.path.getsize(f)//1024,'KB')
