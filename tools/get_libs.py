"""下载打包要用的三个程序库：python -X utf8 tools/get_libs.py 素材      → 素材/lib/

pixi.js 和 three.js 是 MIT。pixi-spine 里带有 Spine 运行时，使用前请自己看一遍它的许可证：
https://esotericsoftware.com/spine-runtimes-license
"""
import hashlib,os,re,sys,urllib.request
N='https://cdn.jsdelivr.net/npm/'
SHA={
 "pixi.js": "9ddba9cd78bc8610a1d445ec939393888be83925c78e40d66d9a17e98450228d",
 "three.js": "95a67dd54ff38194f5328a6298ebb8c5e2a63833b26a491ce1b584cdaf3400d5",
 "spine2d.js": "76f45edf421c8bb408ec1be94338862e069e1e7f57cd20628dc60f6e5d009426"
}
def get(u):
    with urllib.request.urlopen(urllib.request.Request(N+u,headers={'User-Agent':'terra-expedition-build'}),timeout=60) as r:return r.read().decode('utf-8')
def names(s):return [tuple(x.strip().split(' as ')) if ' as ' in x else (x.strip(),x.strip()) for x in s.split(',') if x.strip()]
def ret(s):return ','.join((b if a==b else f'{b}:{a}') for a,b in names(s))
def three():   # 把 three.js 的两个模块文件并成一段普通脚本：window.THREE
    core,mod=get('three@0.180.0/build/three.core.min.js'),get('three@0.180.0/build/three.module.min.js')
    end=r'export\{([^{}]*)\};?\s*$';imp=r'import\{([^{}]*)\}from"\./three\.core\.min\.js";?'
    m=re.search(end,core);core=core[:m.start()]+'return{'+ret(m[1])+'}'
    mod=re.sub(imp,lambda m:'const{'+','.join(a if a==b else f'{a}:{b}' for a,b in names(m[1]))+'}=CORE;',mod)
    mod=re.sub(r'export\{([^{}]*)\}from"\./three\.core\.min\.js";?','',mod)
    m=re.search(end,mod);mod=mod[:m.start()]+'return Object.assign({},CORE,{'+ret(m[1])+'})'
    return 'window.THREE=(()=>{"use strict";const CORE=(()=>{'+core+'})();'+mod+'})();\n'
def main():
    d=os.path.join(sys.argv[1] if len(sys.argv)>1 else '素材','lib');os.makedirs(d,exist_ok=True)
    for n,f in (('pixi.js',lambda:get('pixi.js@7.4.2/dist/pixi.min.js')),('spine2d.js',lambda:get('pixi-spine@4.0.6/dist/pixi-spine.js')),('three.js',three)):
        b=f().replace('</script','<\\/script').encode('utf-8')
        if hashlib.sha256(b).hexdigest()!=SHA[n]:sys.exit(n+' 和预期的不一样，没有保存。重试一次；还不行就是下载源变了')
        with open(os.path.join(d,n),'wb') as h:h.write(b)
        print('好了',os.path.join(d,n),len(b),'字节')
if __name__=='__main__':main()
