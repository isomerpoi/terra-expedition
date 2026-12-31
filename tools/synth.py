"""离线制作全部武器、敌军与状态的击打声。所有激励均由振荡、噪声及衰减共振产生。
用法：python -X utf8 tools/synth.py 素材      → 素材/sfx/impact.json，约一分钟
需要 numpy 和带 libmp3lame 的 ffmpeg。
"""
from pathlib import Path
import base64, json, subprocess, sys, tempfile
import numpy as np

RATE = 44100
KIT = {}
BASE = Path(sys.argv[1] if len(sys.argv) > 1 else '素材').resolve() / 'sfx'

class Sound:
    def __init__(self, duration, seed):
        self.rng = np.random.default_rng(seed)
        self.t = np.arange(round(RATE*duration))/RATE
        self.wave = np.zeros_like(self.t)

    def pick(self, lo, hi):
        return float(self.rng.uniform(lo, hi))

    def shape(self, start, att, decay):
        u = np.maximum(0, self.t-start)
        return np.minimum(1, u/max(att, .0001))**1.6 * np.exp(-np.maximum(0,u-att)/decay)

    def oscillator(self, start, vol, hz, decay, bend=0, slide=.023, att=.0008):
        u = np.maximum(0,self.t-start)
        phase = 2*np.pi*(hz*u + bend*slide*(1-np.exp(-u/slide)))
        self.wave += vol*self.shape(start,att,decay)*np.sin(phase)

    def noise(self, start, vol, low, high, decay, att=.0006, texture=0):
        n=len(self.t)
        freq=np.fft.rfftfreq(n, 1/RATE)
        amp=(1-np.exp(-(freq/low)**4))*np.exp(-(freq/high)**4)
        y=np.fft.irfft(np.fft.rfft(self.rng.normal(size=n))*amp,n=n)
        y/=np.std(y)+1.e-9
        if texture:
            phase=np.interp(self.t,np.arange(0,self.t[-1]+.016,.008),
                            self.rng.uniform(.15,1.8,len(np.arange(0,self.t[-1]+.016,.008))))
            y*=1-texture+texture*phase
        self.wave+=self.shape(start,att,decay)*y*vol

    def modes(self, at, gain, freqs, length, tension=1):
        f=tension*self.pick(.97,1.04)
        for j,h in enumerate(freqs):
            self.oscillator(at+self.pick(0,.0019),gain/(1+j*.45), f*h*self.pick(.992,1.008),
                            length*self.pick(.75,1.18)/(1+j*.14), h*.022,.007)

    def grains(self, at, count, span, vol, lo, hi, length):
        for j in range(count):
            t=at+self.pick(0,span)
            amp=vol*self.pick(.45,1.1)*(1-.68*(t-at)/span)
            hz=self.pick(lo,hi)
            self.oscillator(t,amp,hz,self.pick(.46,1.35)*length,hz*self.pick(.2,.85),.002,.00024)

    def export(self,name,level,dir):
        # 只消除直流和最末端的截断，保留第一毫秒的击打瞬态。
        x = self.wave.copy()
        x -= float(x.mean())
        x *= np.clip((self.t[-1]-self.t)/.024,0,1)
        y = np.tanh(1.46*x/(np.max(abs(x))+.00001))
        z = (y*level*32767/max(abs(y))).astype('<i2')
        path=Path(dir)/(name+'.mp3')
        # 前三个样品沿用更高采样率。短时高频瞬态优先于远处的散射尾音。
        close=name.startswith(('i','a')) and len(name)<=(4 if name[0]=='i' else 3) and name[1] in '012'
        rate,bps=(44100,'96k') if close else (24000,'48k' if name[0] in 'et' else '56k')
        subprocess.run(['ffmpeg','-nostdin','-v','error','-f','s16le','-ar',str(RATE),
            '-ac','1','-i','pipe:0','-ar',str(rate),'-codec:a','libmp3lame','-b:a',bps,'-map_metadata','-1',
            '-write_xing','1',str(path)],input=z.tobytes(),check=True)
        KIT[name]=base64.b64encode(path.read_bytes()).decode('ascii')


# 兵器序号和 src/foley.js 共用。各组频率为不等比的短暂共振，不使用音乐采样。
WEAPONS=["blade","shield","staff","heavy","lance","rapier","bow","gun","ice","drone","tide","bell","horn","score","song","card","claw","shot","orb","wave","slam","beast"]
STATES=["burn","bleed","chill","frz","stun","vul","sun","weak","taunt","shock","conf","blind","wet","ent","mark","block","break","dodge","miss","exec","revive","guard","heal","cheer","calm","fumble","broke","boss","charge","rage","fall"]
ENEMIES=[["slime","claw",1],["snslime","claw",4],["gopro","claw",0],["xdsnow","orb",3],["xdpeng","claw",0],["frostd","orb",2],["icebrk","slam",2],["smsha","orb",4],["smgia","claw",1],["smgrd","claw",2],["xdelk","slam",1],["deer","slam",4],["bslime","claw",4],["mhslim","claw",4],["duhond","claw",0],["lysyta","claw",2],["sfji","claw",3],["sfden","orb",4],["ymkilr","claw",0],["agent","claw",0],["emppnt","shot",2],["zomsbr","claw",0],["mlasrt","shot",0],["dusbr","claw",0],["dumage","orb",0],["dushld","claw",2],["sgkill","claw",0],["demon","slam",0],["dlancer","claw",0],["liprr","claw",0],["dssbr","orb",5],["dsubrl","claw",5],["mncrer","orb",0],["hlbird","orb",2],["hvyslr","claw",0],["divman","claw",2],["rkmbst","claw",4],["skulsr","shot",2],["crowns","claw",0],["dekght","slam",2],["duphlx","claw",2],["wolf","claw",0],["demonk","slam",2],["mdgint","slam",3],["lypa","slam",2],["lily","orb",5],["horse","slam",1],["lslime","orb",4],["dsbasi","claw",5],["syufo","orb",5],["cultp","orb",4],["beast","wave",4],["krak","slam",5],["krat","claw",5],["mousek","slam",0],["mdrock","slam",3],["csphtm","claw",0],["xi","orb",4],["sythef","claw",5],["reid","claw",0],["axetro","slam",0],["dekght2","slam",2],["vtlionk","slam",2],["csdcr","orb",0],["dspred","orb",5]]
# 每种兵器的固有音、板振子和瞬态高频，手工设定，单位 Hz
PROFILES=[
 (1561,3372,4383),(352,866,2156),(127,527,2172),
 (123,354,847),(541,1463,4019),(1601,3028,5612),(221,1067,2710),
 (191,858,3113),(1697,3531,6802),(837,2632,5071),(362,968,1822),
 (951,2213,4859),(187,441,1187),(693,1348,4001),(449,1264,2803),
 (752,1539,3265),(383,1222,3971),(264,558,2501),(521,1358,2224),
 (113,438,1371),(93,266,857),(341,859,3587)
]

def signature(s,k,scale,mode):
    """出手、接触、回响共用一组材质共振，三段有不同包络。"""
    freq=PROFILES[k]
    r=s.pick(.939,1.061)
    a,b,c=freq
    hot=mode=='hit'
    fade=mode=='tail'
    t=.00025 if hot else .006
    length=.028 if hot else .073 if fade else .051
    v=scale
    s.modes(t,.51*v,freq,length,r)
    name=WEAPONS[k]
    if name in ('heavy','slam','wave'):
        f=62 if k==20 else 81 if k==3 else 101
        s.oscillator(t,1.19*v,f*r,length*1.32,371 if not fade else 76,.021,.001 if hot else .031)
        s.noise(t,.8*v,83,809,length*.76,.002 if hot else .083,.47)
        if name=='wave':
            s.noise(.032,.565*v,486,2517,.054,.023,.78)
        elif not hot:
            s.grains(.026,13,.105,.314*v,156,929,.007)
    if name in ('lance','rapier'):
        s.noise(.001,.522*v,1019,8124,.021 if hot else .039,.001 if hot else .052,.52)
        s.oscillator(.007,.574*v,a*r,length,c*.42,.036,.002 if hot else .027)
        if name=='lance':
            s.modes(.013,.539*v,[255,656,932,1524],length*.69,r)
        else:
            s.grains(.018,6,.069,.25*v,1384,6282,.013)
    if name=='bow':
        # 弓弦离扣，再是箭杆短促振动
        s.modes(t,.47*v,[164,427,1172,2976],.028,r)
        s.oscillator(t,.986*v,221*r,.042,182,.016)
        s.noise(.002,.382*v,849,5722,.018)
        s.noise(.023,.529*v,287,2125,.028,.026,.24)
    if name in ('gun','shot'):
        # 不同的机械闭锁与枪口冲击
        s.noise(.0001,1.282*v,786,8228,.009)
        s.oscillator(0,1.48*v,a*.57,.025,418,.005)
        s.noise(.003,.844*v,107,1321,.048,.001,.5)
        gap=s.pick(.019,.034) if k==7 else s.pick(.038,.057)
        s.modes(gap,.716*v,[460,1330,3288],.014,r)
        s.noise(gap,.461*v,873,5839,.012)
    if name in ('ice','bell'):
        s.modes(t,.381*v,[a*.664,c*.806,b*1.46],length*1.38,r)
        if k==8:
            s.grains(.002,23,.105,.648*v,1448,7676,.009)
            s.noise(.022,.325*v,590,8629,.037,.009,.82)
        else:
            s.oscillator(t,.51*v,746*r,length*1.6,482,.005)
            s.noise(t,.398*v,442,5534,.007)
    if name in ('drone','orb'):
        s.oscillator(t,.784*v,a*r,.041,1041 if k==9 else -271,.013)
        s.noise(.003,.421*v,667,3674,.026,.013,.64)
        for i in range(2 if k==18 else 4):
            s.noise(.008+i*.019,.519*v,513,8056,.006)
            s.oscillator(.009+i*.019,.399*v,b*r,.006,-b*.45,.008)
    if name in ('tide','song'):
        s.noise(.003,.597*v,171,3183,.052,.017,.697)
        for j in range(12):
            f=s.pick(169,1718)
            s.oscillator(s.pick(.004,.114),s.pick(.22,.48)*v,f,.013,-f*.69,.009,.003)
        if k==14:
            s.modes(.017,.438*v,[319,899,1270,2386],.064,r)
            s.noise(.022,.221*v,1501,3128,.048,.036,.21)
    if name in ('horn','score'):
        s.noise(.003,.346*v,232,1907,.046,.043,.42)
        s.modes(t,.441*v,[a*.95,b*.75,c*1.39],length,r)
        if k==12:
            s.oscillator(.001,1.034*v,145*r,.063,201,.018)
            s.noise(.009,.421*v,153,500,.038)
        else:
            s.oscillator(t,.712*v,593*r,.063,859,.005)
            s.noise(.001,.5*v,1738,4839,.009)
    if name=='card':
        for i in range(3):
            u=.026*i
            s.noise(u,.72*v,622,6857,.009,.001,.512)
            s.modes(u+.002,.59*v,[447,1181,2133],.009,r)
        s.noise(.028,.52*v,916,7034,.024,.034,.34)
    if name in ('claw','beast'):
        s.noise(.002,.383*v,133,1136,.057,.009,.483)
        for i in range(3):
            u=.002+i*(.019 if k==16 else .027)
            s.noise(u,.677*v,341,4399,.023,.003,.694)
            s.oscillator(u,.65*v,a*r,.024,b,.012)
        if k==21:s.grains(.012,13,.099,.41*v,997,6718,.013)

def cue(name,variant):
    i=STATES.index(name)
    strong=name in ('boss','charge','rage','fall','revive')
    s=Sound(.699 if strong else .344,32681+i*31+variant)
    r=s.pick(.911,1.076)
    # 这组提示由冲击、离散小碎片、滑频和短时滤波噪声构成。
    if name in ('burn','chill','frz','bleed','wet','ent'):
        w={'burn':2,'chill':8,'frz':8,'bleed':16,'wet':10,'ent':6}[name]
        if w==2:
            s.noise(0,.721,122,1059,.063,.014,.476)
            s.grains(.007,31,.209,.55,789,6331,.005)
        else:
            signature(s,w,.66,'tail')
        if name=='frz':
            s.modes(.051,.94,[336,652,1667,2304,4168],.065,r)
            s.grains(.034,19,.130,.375,619,4417,.012)
        if name=='ent':s.grains(.028,25,.138,.48,193,1013,.009)
    elif name in ('shock','vul','sun','break','broke','block'):
        mats={'shock':9,'vul':18,'sun':4,'break':8,'broke':3,'block':5}
        signature(s,mats[name],.67,'hit')
        if name=='shock':
            for j in range(8):
                start=.002+j*.017*s.pick(.83,1.13)
                s.noise(start,.531,841,6133,.004)
                s.oscillator(start,.438,1319*r,.009,841,.002)
        elif name=='block':
            s.modes(0,.964,[404,793,2167,3650],.064,r)
            s.noise(.004,.67,332,5221,.011)
        else:
            s.grains(.008,14+i%9,.167,.511,261+i*14,4021+i*23,.013)
            s.modes(.035,.741,[531,1074,2640],.03,1.22 if name=='break' else .723)
    elif name in ('boss','charge','rage','fall'):
        f=[61,148,91,46][i-27]*r
        s.noise(0,.48,65,789,.134,.048,.5)
        s.oscillator(.001,.99,f,.212,216 if name!='charge' else -104,.165,.024)
        s.modes(.026,.668,[f*1.71,f*2.49,f*4.14,f*9.31],.168,r)
        s.noise(.06,.279,581,2351,.163,.096,.81)
        if name=='charge':
            s.oscillator(0,.52,927*r,.119,-826,.21,.292)
            s.noise(.089,.455,649,3698,.116,.271,.29)
        elif name=='rage':
            s.noise(.031,.844,95,3539,.166,.044,.83)
            s.grains(.064,29,.389,.74,267,1881,.011)
        elif name=='fall':
            s.grains(.098,51,.386,.721,46,1607,.017)
            s.oscillator(.198,.79,42,.108,182,.025)
    elif name in ('heal','calm','guard','cheer','revive'):
        f={'heal':871,'calm':623,'guard':344,'cheer':493,'revive':443}[name]
        s.noise(.007,.38,441,2409,.066,.055,.296)
        s.modes(.018,.616,[f,f*1.74,f*2.88],.105 if strong else .058,r)
        s.oscillator(.003,.806,f*r,.087,-f*.52,.043,.013)
        s.grains(.041,18,.3 if strong else .159,.326,1373,4503,.009)
        if name=='guard':s.modes(0,.984,[176,417,829,1596],.029,r)
        if name=='revive':s.noise(.089,.382,257,4571,.092,.109,.69)
    elif name in ('dodge','miss','blind','weak'):
        f={'dodge':2325,'miss':948,'blind':1584,'weak':409}[name]
        s.noise(0,.712,111,f,.04,.054,.218)
        s.noise(.021,.314,612,4138,.039,.042,.37)
        s.oscillator(.023,.412,173*r,.07,f*.62,.039,.023)
    elif name=='exec':
        signature(s,5,.83,'hit')
        s.noise(.018,.582,126,772,.063)
        s.oscillator(.003,1.34,76,.079,294,.009)
    else:
        f={'stun':906,'taunt':238,'mark':166,'conf':1354,'fumble':116}[name]
        s.modes(.002,.83,[f,f*1.69,f*2.54,2799],.067,r)
        s.noise(.004,.41,187,3487,.041,.004,.56)
        s.oscillator(.023,.732,f*.66,.066,f*.7,.033)
        if name in ('stun','conf','mark'):s.grains(.03,8,.143,.487,411,2249,.012)
    return s

def enemy(j,v):
    key,style,mat=ENEMIES[j]
    s=Sound(.166+(j%5)*.021,54812+j*131+v)
    cat=WEAPONS.index(style)
    f=[220,673,464,128,835,364][mat]*(.727+(j*23%61)*.014)
    r=s.pick(.963,1.051)
    s.modes(.0004,.91,[f,f*(1.31+(j%12)*.083),f*2.386,PROFILES[cat][2]*.78],.027,r)
    s.noise(.001,.46,183+17*(j%11),1373+365*(j%9),.029,.001,.63)
    s.oscillator(.004,.678,f*r,.043,f*(.64+(j%8)*.102)*(-1 if j%2 else 1),.013)
    if j%3==2:s.grains(.013,4+j%8,.078,.373,273,2247,.008)
    return s

def swing(weapon, variant):
    if weapon>=3:
        s=Sound(.30,1307+weapon*201+variant)
        signature(s,weapon,1,'swing')
        return s
    s=Sound([.32,.34,.46][weapon], 1307+weapon*201+variant)
    r=s.pick(.91,1.1)
    if weapon==0:
        # 拔刀簧片和掠风的两个波峰
        s.noise(.001,.32,1170,8500,.018)
        s.modes(.001,.24,[1625,2960,4664,7341],.047,r)
        s.noise(.008,.55,221,1020*r,.046,.069,.26)
        s.noise(.034,.31,970,6300*r,.026,.054,.41)
        s.oscillator(.019,.201,205*r,.037,1100,.036,.046)
        s.oscillator(.04,.128,932*r,.041,1157,.045,.033)
    elif weapon==1:
        # 盾具上膛，双扣间的距离随变体略有变化
        d=s.pick(.056,.077)
        for at,f in [(0,1.27),(d,.76)]:
            s.modes(at,.49,[342,643,1237,2013,3492],.043,r*f)
            s.noise(at,.43,494,5044,.012)
            s.oscillator(at,.77,121*r,.027,171,.010)
        s.noise(.032,.57,65,461,.047,.062,.38)
    else:
        # 燃料阀咔哒声、喷气和点燃
        s.modes(0,.37,[438,848,1139],.018,r)
        s.noise(.001,.57,1190,5507,.011)
        s.noise(.011,.262,1397,8911,.057,.073,.46)
        s.noise(.018,.683,109,818*r,.076,.109,.66)
        s.oscillator(.083,.737,82*r,.064,221,.033,.017)
        s.grains(.081,21,.201,.187,766,4268,.0042)
    return s

def impact(weapon, material, variant):
    s=Sound(([.265,.34,.5,.32,.48,.431] if weapon<3 else [.208,.24,.36,.239,.32,.283])[material], 5203+material*37+variant+weapon*881)
    r=s.pick(.93,1.06)*([1.07,.84,.97][weapon] if weapon<3 else 1)
    # 冲击的最前沿决定兵器，随后几十毫秒由接触材质回答。
    if weapon==0:
        s.noise(0,.47,770,6900,.01)
        s.noise(.004,.218,271,2450,.024,.003,.54)
        s.modes(0,.193,[1560,3726,5341],.042,r)
    elif weapon==1:
        s.oscillator(0,1.13,97*r,.031,257,.011)
        s.modes(.0007,.48,[281,510,808,1373],.055,r)
        s.noise(.001,.40,70,2800,.014)
    elif weapon==2:
        s.noise(0,.62,241,3027,.019,.00051,.58)
        s.noise(.008,.43,90,690,.069,.006,.76)
        s.grains(.009,24,.159,.23,400,5030,.0035)
    else:
        signature(s,weapon,.89,'hit')
    if material==0:  # 血肉，抑制共鸣
        s.oscillator(.002,1.31,107*r,.022,158,.008)
        s.noise(.003,.78,106,985,.024,.0015,.461)
        s.noise(.012,.246,910,3440,.031,.001,.86)
        s.grains(.004,11,.064,.42,239,1130,.009)
    if material==1:  # 甲壳的多段脆裂
        s.modes(.002,.76,[538,1093,1597,2851],.018,r)
        for j in range(4):
            a=s.pick(.006,.088)
            s.noise(a,.38,1021,5656,.004)
            s.oscillator(a,.77,s.pick(573,1146)*r,.013,374,.003)
        s.grains(.009,16,.111,.42,1195,3430,.01)
    if material==2:  # 不等比的板振动，避免形成乐音
        s.modes(0,.613,[491,1353,2048,3161,4617,6187],.085,r)
        s.modes(.003,.452,[295,773,1877,3563,4724],.061,r)
        s.noise(.005,.298,1691,8770,.022)
        s.oscillator(.002,.32,2731*r,.105,34,.031)
    if material==3:  # 短而厚的岩裂和落石
        s.noise(0,.874,197,810,.026,.00041,.54)
        s.noise(.004,.617,476,3769,.014,.001,.48)
        s.modes(.001,.78,[197,324,790,987],.022,r)
        s.grains(.029,27,.149,.53,176,1170,.011)
    if material==4:  # 晶体的短促散射
        s.modes(0,.612,[651,1716,2573,4164,5984],.061,r)
        s.modes(.027,.352,[1237,2821,3887,6703],.071,r)
        s.grains(.011,30,.195,.39,1303,5844,.017)
        s.noise(.009,.233,1175,7242,.031)
    if material==5:  # 空腔气泡由低向高扫频
        s.noise(.002,.589,181,1866,.049,.004,.76)
        s.noise(.003,.346,1290,6507,.045,.011,.79)
        for i in range(23):
            h=s.pick(359,1864)
            s.oscillator(s.pick(.009,.139),s.pick(.167,.408),h,.017,-h*.65,.008,.002)
    return s

def bass(weight,variant):
    s=Sound([.23,.355,.455][weight],391+weight*7+variant)
    r=s.pick(.945,1.065)
    f=[96,65,55][weight]*r
    # 两个泛音在小扬声器上仍能还原打击的分量。
    length=[.042,.071,.095][weight]
    s.oscillator(0,.94,f,length,[112,189,251][weight],.017,.002)
    s.oscillator(.001,.343,f*2.01,length*.84,185,.013,.002)
    s.oscillator(.004,.171,f*3.18,length*.47,59,.014)
    s.noise(0,.241,71,395,.024)
    if weight==2:
        s.noise(.035,.225,42,296,.043,.007)
        s.oscillator(.042,.34,83,.036,59,.016)
    return s

def tail(weapon,weight,variant):
    s=Sound(.414+weight*.15 if weapon<3 else .317+weight*.084,201+weight*7+variant+weapon*911)
    r=s.pick(.938,1.048)
    f=1+weight*.46
    if weapon==0:
        s.modes(.002,.168,[1112,2417,4622,6195],.064*f,r)
        s.noise(0,.24,318,2704,.046*f,.034,.59)
        s.oscillator(.009,.109,1423*r,.069*f,200,.068,.016)
    if weapon==1:
        s.modes(.002,.28,[207,456,826,1730,3431],.066*f,r)
        s.noise(.003,.17,68,600,.062*f,.016,.51)
        s.modes(.06,.15,[271,530,1257],.044*f,r)
    if weapon==2:
        s.noise(0,.29,117,761,.087*f,.017,.67)
        s.noise(.006,.123,1360,7456,.064*f,.021,.57)
        s.grains(.017,30,.242*f,.24,750,4833,.0043)
    if weapon>=3:
        signature(s,weapon,.74,'tail')
        s.noise(.008,.253,67,782,.057*f,.034,.428)
    if weight==2:
        s.grains(.013,21,.281,.144,907,3997,.012)
        s.noise(.021,.161,336,2337,.057,.037,.65)
    return s

def render():
    BASE.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=BASE) as tmp:
        for i in range(3):
            for w in range(3):
                bass(w,i).export(f'b{w}{i}',.88,tmp)
            for m in range(6):
                s=impact([16,6,7,20,8,10][m],m,i)
                s.oscillator(.021,.718,61+7*m,.076,126,.036)
                s.export(f'd{m}{i}',.84,tmp)
            for name in STATES:
                cue(name,i).export(f'x{name}{i}',.83,tmp)
            for j,(key,*_) in enumerate(ENEMIES):
                enemy(j,i).export(f'e{key}{i}',.77,tmp)
        for w in range(len(WEAPONS)):
            for i in range(3):
                swing(w,i).export(f'a{w}{i}',.84,tmp)
                for m in range(6):
                    impact(w,m,i).export(f'i{w}{m}{i}',.923,tmp)
                for h in range(3):
                    tail(w,h,i).export(f't{w}{h}{i}',.77,tmp)
    assert len(KIT)==975 and len(set(KIT.values()))==975
    (BASE/'impact.json').write_text(json.dumps(KIT,separators=(',',':')),encoding='utf-8')
    print(len(KIT),'单声道 MP3',sum(map(len,KIT.values())),'字节（含编码）')

if __name__=='__main__':
    render()
