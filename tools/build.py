"""把 src/ 和你自己准备的素材包拼成一个单文件网页。

  python -X utf8 tools/build.py --check             只算规则版本，不需要素材
  python -X utf8 tools/build.py --pack 素材目录      输出 out/index.html

仓库里没有素材。素材目录要有哪些文件、各是什么格式，见 docs/素材包格式.md。
"""
import argparse,base64,hashlib,json,os,re,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def rd(*p):
    with open(os.path.join(R,*p),encoding='utf-8') as f:return f.read()
S=lambda f:rd('src',f)
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
# 规则文件：次序以 src/_load.js 为准。所有玩家的规则版本一样才能进同一间房
RULES=S('_load.js').split("SRC_FILES||'")[1].split("'")[0].split()
VIEW='''
gl model ship foley music15 music6 stage miniature terrain settlements jyart cities jyclimb jylens jysky
jylift jygauge jyterrain jyactors jygiant6 jyui jyjournal jyarena3 jychest5 jyvault5 jylive regionview6 gates6
regionui6 ingress6 sublevel underground fx battleart strike atmos13 place ui talk hud ftkart ask formation15
play tile town watch16 purse16 ftkui label link net field expedition emote16data emote16 radio atlasui9
armorart13 treasure10 guide10 trail11 practice11 archive15 screen15 sweep16 crowd16 save16 desk15 hall15
field15 workshopTable workshopEditor workshopPlay workshop main
'''.split()
CSS='''
style style3 style4 style5 underground expedition table10 parlor10 guide10 treasure10 trail11 desk15 field15
arrival15 panels15 hall15 screen15 emote16 sweep16 save16 watch16 purse16 jieyuan jy2 jy3 jy4 jy5 jyliuer
region6 courtyard6 ingress6 jygiant6 memory6 workshop
'''.split()
DATA=('terra','jieyuan','jieyuan2','jieyuan3','jieyuan5')
D={k:json.loads(rd('data',k+'.json')) for k in DATA}
strip=lambda s:re.sub(r"\nif\(typeof module.*","",s)
def versions():
    core=''.join(S(f+'.js') for f in RULES if f!='workshopRules')
    build=hashlib.md5((core+''.join(J(D[k]) for k in DATA)).encode()).hexdigest()[:10]
    shop=hashlib.sha256((''.join(S(f+'.js') for f in RULES)+''.join(rd('data',k+'.json') for k in DATA)).encode()).hexdigest()[:16]
    return build,shop
# 素材包里的文件 → 代码里的占位
APP={'/*VAULT5*/""':'vault5.txt','/*SPACES6*/{}':'spaces6.txt','/*RIG15*/{}':'rig15.txt','/*SFX_BANK*/{}':'sfx.txt','/*TRACKS151*/[]':'tracks.txt','/*SCORE6*/[]':'score6.txt','/*BENCH_PARTS*/{}':'bench.txt'}
PAGE={'PAK2':'pack2.json','BGM151':'bgm.html','PIXI':'pixi.js','THREE':'three.js','SPINE':'spine2d.js'}
def main():
    a=argparse.ArgumentParser();a.add_argument('--pack');a.add_argument('--check',action='store_true');a.add_argument('--party',default='api/');a.add_argument('-o',default=os.path.join(R,'out','index.html'));a=a.parse_args()
    build,shop=versions();print('规则版本',build,'· 工坊规则',shop)
    if a.check:return
    if not a.pack:sys.exit('要用 --pack 指定素材目录；仓库不带素材，见 docs/素材包格式.md')
    need=['pack.json','logos.json',*APP.values(),*PAGE.values()];miss=[f for f in need if not os.path.isfile(os.path.join(a.pack,f))]
    if miss:sys.exit('素材目录里缺：'+'、'.join(miss))
    def P(f):
        with open(os.path.join(a.pack,f),encoding='utf-8') as h:return h.read()
    def put(s,mark,v):
        assert s.count(mark)==1,(mark,s.count(mark));return s.replace(mark,v)
    app='(()=>{const BUILD='+J(build)+',PARTY='+J(a.party)+',TERRA='+J(D['terra'])+',TERRA_JIEYUAN='+J(D['jieyuan'])+''.join(',JY_DATA%s='%n+J(D['jieyuan'+n]) for n in '235')+',LOGOS='+J(json.loads(P('logos.json')))+';'+''.join(strip(S(f+'.js')) for f in RULES)+''.join(S(f+'.js') for f in VIEW)+'})();'
    for m,f in APP.items():app=put(app,m,P(f))
    app=put(app,"/*WORKSHOP_BUILD*/''",J(shop));assert '</script' not in app
    css=''.join(S(f+'.css') for f in CSS)
    for k in ('M8','M4','MI9'):
        with open(os.path.join(R,'assets','fonts',k.lower()+'.woff2'),'rb') as f:css=css.replace('url(%s)'%k,'url(data:font/woff2;base64,'+base64.b64encode(f.read()).decode()+')')
    h=S('index.html')
    for k,v in dict(INTRO151=S('arrival15.html'),ARRIVAL151=S('arrival15.js'),CSS=css,PACK=P('pack.json'),**{k:P(f) for k,f in PAGE.items()},APP=app).items():h=put(h,'/*'+k+'*/',v)
    os.makedirs(os.path.dirname(os.path.abspath(a.o)),exist_ok=True)
    with open(a.o,'w',encoding='utf-8',newline='\n') as f:f.write(h)
    print('写好了',a.o,round(len(h.encode())/1e6,1),'MB',hashlib.sha256(h.encode()).hexdigest()[:16])
if __name__=='__main__':main()
