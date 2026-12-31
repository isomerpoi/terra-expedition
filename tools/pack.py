"""把一个放着普通图片、音频、骨骼的文件夹，打成 tools/build.py 要的素材包。

  python -X utf8 tools/pack.py 素材 --check      只检查还缺什么
  python -X utf8 tools/pack.py 素材 -o pack      检查并打包

要准备哪些文件、放在哪个文件夹，见 docs/素材清单.md。图片可以是 .webp、.png 或 .jpg，后两种需要 Pillow。
"""
import argparse,base64,collections,gzip,hashlib,io,json,os,struct,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
with open(os.path.join(R,'tools','pack-config.json'),encoding='utf-8') as f:C=json.load(f)
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
b64=lambda b:base64.b64encode(b).decode()
KIND={'t':'骨骼贴图','v':'头像','p':'立绘','e':'敌人头像','g':'装备和藏品图标','i':'物品图标','jy':'界园图片','stage15':'大厅背景'}
def main():
    a=argparse.ArgumentParser();a.add_argument('dir');a.add_argument('-o');a.add_argument('--check',action='store_true');a.add_argument('--allow-missing',action='store_true',help='缺了也打包，缺的内容在游戏里会出错或不显示');a=a.parse_args()
    miss=collections.OrderedDict();P=lambda *p:os.path.join(a.dir,*p)
    def lack(kind,p):miss.setdefault(kind,[]).append(p.replace(os.sep,'/'))
    def raw(kind,*p):
        if os.path.isfile(P(*p)):
            if a.check:return b''
            with open(P(*p),'rb') as f:return f.read()
        lack(kind,os.path.join(*p))
    def image(kind,key,lossless=False):
        base=P(*key.split('/'))
        if os.path.isfile(base+'.webp'):
            if a.check:return b''
            with open(base+'.webp','rb') as f:return f.read()
        for e in ('.png','.jpg'):
            if os.path.isfile(base+e):
                if a.check:return b''
                from PIL import Image
                f=io.BytesIO();Image.open(base+e).convert('RGBA').save(f,'WEBP',quality=100 if lossless else 88,method=4,lossless=lossless,exact=lossless);return f.getvalue()
        lack(kind,key+'.webp')
    def bank(c):
        img,sp={},{}
        for k in c['img']:
            pre=k.split('/')[0];d=image(KIND[pre],'img/'+k,pre in 'tgi')
            if d is not None:img[k]=b64(d)
        for k,m in c['spine'].items():
            s,t=raw('骨骼','spine',k+'.skel'),raw('骨骼图集','spine',k+'.atlas')
            if s is not None and t is not None:
                v=dict(m);v['skel']=b64(gzip.compress(s,9,mtime=0));v['atlas']=t.decode('utf-8');sp[k]={x:v[x] for x in c['fields'][k]} if 'fields' in c else v
        return dict(img=img,spine=sp)
    main_=bank(C['main']);aud={}
    for k in C['main']['aud']:
        d=raw('角色音效和界面音效','aud',k+'.mp3')
        if d is not None:aud[k]=b64(d)
    main_.update(aud=aud,snd=C['main']['snd']);ward=bank(C['wardrobe'])
    logos={}
    for k in C['logos']:
        d=image('势力标志','logos/'+k)
        if d:
            w,h=C['logos'][k];logos[k]=[w,h,b64(d)]
    bgm=[];tracks=[dict(t) for t in C['tracks']];score=[dict(t) for t in C['score6']]
    for t in tracks+score:
        d=raw('音乐','music',t['id']+'.mp3')
        if d:
            if 'bytes' in t:t['bytes']=len(d)
            if 'sha256' in t:t['sha256']=hashlib.sha256(d).hexdigest()
            bgm.append('<script type="application/octet-stream" id="bgm15-'+t['id']+'">'+b64(d)+'</script>')
    sfx=raw('打击音效（运行 tools/synth.py 生成）','sfx','impact.json')
    spaces=raw('界园模型','models','spaces6.json');vault=raw('界园模型','models','vault5.bin')
    lib={n:raw('程序库','lib',n) for n in ('pixi.js','three.js','spine2d.js')}
    total=sum(map(len,miss.values()))
    for k,v in miss.items():print(f'缺 {k} {len(v)} 个：'+'、'.join(v[:6])+(' …' if len(v)>6 else ''))
    if total:
        with open('missing.txt','w',encoding='utf-8') as f:f.write('\n'.join(x for v in miss.values() for x in v)+'\n')
        print('一共缺',total,'个，完整名单写在 missing.txt')
    else:print('素材齐了')
    if a.check or not a.o:return
    if total and not a.allow_missing:sys.exit('没有打包。补齐以后再来，或者加 --allow-missing')
    if any(v is None for v in lib.values()):sys.exit('三个程序库一个都不能少')
    os.makedirs(a.o,exist_ok=True)
    def put(n,s):
        with open(os.path.join(a.o,n),'w',encoding='utf-8',newline='') as f:f.write(s)
    put('pack.json',J(main_));put('pack2.json',J(ward));put('logos.json',J(logos));put('bgm.html','\n'.join(bgm))
    put('tracks.txt',J(tracks));put('score6.txt',J(score));put('rig15.txt',J(C['rig15']));put('bench.txt',J(C['bench']))
    put('sfx.txt',(sfx or b'{}').decode('utf-8'));put('spaces6.txt',(spaces or b'{}').decode('utf-8'));put('vault5.txt',J(b64(gzip.compress(vault,9,mtime=0)) if vault else ''))
    for n,b in lib.items():put(n,b.decode('utf-8'))
    print('打好了',a.o)
if __name__=='__main__':main()
