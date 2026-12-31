"""泰拉远征联机服务：只用 Python 自带的库。
它不懂游戏规则，只做四件事：管房间；把每个人的选择按先后排成一本流水账发给大家；有人掉线、走开、想太久的时候，替他记一条“让电脑选”；全队歇着的时候把进度留在盘上，最多 14 天，谁的位置还是谁的。
用法：python terra_party.py [端口] [--page 网页文件] [--data 存档目录] [--host 地址]
"""
import argparse,asyncio,json,os,re,secrets,socket,time,urllib.parse
ap=argparse.ArgumentParser(); ap.add_argument('port',nargs='?',type=int,default=47630); ap.add_argument('--host',default='0.0.0.0'); ap.add_argument('--page'); ap.add_argument('--data',default=os.path.join(os.path.dirname(os.path.abspath(__file__)),'rooms')); ap.add_argument('--rooms',type=int,default=300); ap.add_argument('--fast',type=float,default=1,help='测试用：所有等待时间除以它'); A=ap.parse_args()
os.makedirs(A.data,exist_ok=True)
KEEP=14*86400; REST=1200   # 存档留多久；没人在线多久以后从内存里收起来（盘上还在，回来时再读）
ABC='23456789ABCDEFGHJKMNPQRSTUVWXYZ'; CODE=re.compile(r'[2-9A-Z]{5}'); ROOMS={}; HITS={}; MAXROOM=A.rooms; MAXLOG=60000; BODY=8192; PAY=2048
now=time.time; J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
class Bad(Exception): pass
class Slow(Bad): pass
def nick(s): s=re.sub(r'[\x00-\x1f\x7f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>&"\']','',str(s or '')).strip()[:8]; return s or '博士'
def num(v,a,b,d):
    try: return max(a,min(b,int(v)))
    except (TypeError,ValueError): return d
class Seat:
    def __init__(s,nk,k,lk=''): s.lk=lk; s.nick,s.k,s.token,s.ready,s.left,s.subs,s.seen=nk,k,secrets.token_urlsafe(18),False,False,set(),now(); s.v,s.out=0,False   # v：网页会不会存档休息（2 起会）；out：自己点的离开，再进来就算回来了
    @property
    def on(s): return bool(s.subs)
class Room:
    def __init__(r,code,ver): r.code,r.ver,r.seats,r.host,r.hard,r.pub,r.state,r.cfg,r.log,r.exp,r.need,r.hs,r.t0,r.last,r.un=code,ver,[None]*6,0,1,True,'lobby',None,[],0,None,{},now(),now(),[]; r.hold,r.hby,r.vt=None,-1,{}; r.fill=True   # fill：开局时空位要不要补电脑。hold：'save' 大家同意存档休息；'away' 人都走了。vt：谁同意了（歇还是接着打，看现在歇没歇着）
    def who(r,token):
        for i,s in enumerate(r.seats):
            if s and token and secrets.compare_digest(s.token,str(token)): return i,s
        raise Bad('这个房间里没有你的位置了')
    def view(r): return dict(code=r.code,state=r.state,host=r.host,hard=r.hard,pub=r.pub,fill=r.fill,cfg=r.cfg,hold=r.hold,hby=r.hby,vote=r.yes(),want=r.want(),seats=[s and dict(nick=s.nick,k=s.k,lk=s.lk,ready=s.ready,on=s.on,left=s.left) for s in r.seats])
    def cast(r,ev,d,only=None):
        m=f'event: {ev}\ndata: {d if isinstance(d,str) else J(d)}\n\n'.encode()
        for i,s in enumerate(r.seats):
            if s and (only is None or only==i):
                for q in list(s.subs):
                    try: q.put_nowait(m)
                    except asyncio.QueueFull: s.subs.discard(q)
    def room(r): r.cast('room',r.view()); r.last=now()
    def add(r,e):
        l=J(e); r.log.append(l); r.cast('log',f'[[{len(r.log)-1},{l}]]'); r.last=now()
        try:
            with open(os.path.join(A.data,r.code+'.jsonl'),'a',encoding='utf-8') as f: f.write(l+'\n')
        except OSError: pass
    def answer(r,by,v): n=r.exp; r.exp+=1; r.need=None; r.hs={k:h for k,h in r.hs.items() if k>=n-6}; r.add(dict(n=n,by=by,v=v))
    @property
    def full(r): return all(s.on for s in r.seats if s and not s.left)   # 没放弃的人都在线
    # 投票：在线的人里有一半同意就算数（3 人要 2 个，2 人、1 人只要 1 个）。刚断线十几秒内的人还算在线，免得网络一抖票数就变
    def here(r): return [i for i,s in enumerate(r.seats) if s and not s.left and (s.on or not r.hold and now()-s.seen<15/A.fast)]
    def want(r): return max(1,(len(r.here())+1)//2)
    def yes(r): h=r.here(); return [i for i in r.vt if i in h]
    def old(r): return any(s and s.on and not s.left and s.v<2 for s in r.seats)   # 有人的网页还不认识歇着
    def tally(r):
        v=r.yes()
        if len(v)<r.want() or not r.hold and r.old(): return False
        if r.hold: r.go()
        else: r.pause('save',v[0])
        return True
    # 歇着的时候不催、不替人选；接着打时，正在等的那一问重新给足时间
    def pause(r,why,by=-1):
        if r.state=='play' and not r.hold: r.hold,r.hby,r.vt=why,by,{}; r.head(); r.room()
    def go(r):
        if not r.hold: return
        r.hold,r.hby,r.vt=None,-1,{}; r.head(); r.room(); q=r.need
        if q: q['end']=now()+q['t']; r.cast('wait',dict(n=q['n'],seat=q['seat'],left=round(q['t'],1)))
    def head(r):
        try:
            with open(os.path.join(A.data,r.code+'.json'),'w',encoding='utf-8') as f: f.write(J(dict(code=r.code,ver=r.ver,cfg=r.cfg,host=r.host,hard=r.hard,pub=r.pub,seats=[s and dict(nick=s.nick,k=s.k,lk=s.lk,token=s.token,left=s.left) for s in r.seats],t0=r.t0,hold=r.hold,hby=r.hby,hs=r.hs)))
        except OSError: pass
    def wipe(r):
        for x in ('.json','.jsonl'):
            try: os.remove(os.path.join(A.data,r.code+x))
            except OSError: pass
def age(c): return now()-max((os.path.getmtime(p) for p in (os.path.join(A.data,c+x) for x in ('.json','.jsonl')) if os.path.exists(p)),default=0)
def read(c):
    """从盘上读一局；没有或者读不了就给 None"""
    p=os.path.join(A.data,c+'.json')
    if not CODE.fullmatch(c) or not os.path.exists(p): return None
    try:
        with open(p,encoding='utf-8') as f: d=json.load(f)
        r=Room(d['code'],d['ver']); r.cfg,r.host,r.hard,r.state,r.t0=d['cfg'],d['host'],d['hard'],'play',d['t0']; r.pub=bool(d.get('pub',False))   # 老存档没记公开还是私下，按私下算
        for i,s in enumerate(d['seats']):
            if s: r.seats[i]=Seat(s['nick'],s['k'],s.get('lk','')); r.seats[i].token,r.seats[i].left=s['token'],s['left']; r.seats[i].seen=now()
        if os.path.exists(p[:-5]+'.jsonl'):
            with open(p[:-5]+'.jsonl',encoding='utf-8') as f:
                for l in f:
                    try: e=json.loads(l); r.log.append(J(e)); r.exp+='n' in e
                    except ValueError: break
        t=age(c); r.last=now()-t; r.hold=d['hold'] if 'hold' in d else 'away' if t>180 else None; r.hby=num(d.get('hby'),-1,5,-1); r.hs={int(k):h for k,h in (d.get('hs') or {}).items()}
        if r.hold:
            for x in r.seats:
                if x: x.seen=0   # 歇着的局读回来：都算走开很久了
        return r
    except (OSError,ValueError,KeyError,TypeError) as e: print('存档读不了',c,e); return None
def codes(): return [f[:-5] for f in os.listdir(A.data) if re.fullmatch(r'[2-9A-Z]{5}\.json',f)]
def purge():
    for c in codes():
        if c not in ROOMS and age(c)>KEEP:
            for x in ('.json','.jsonl'):
                try: os.remove(os.path.join(A.data,c+x))
                except OSError: pass
def load():   # 开服务时只接最近一小时动过的，更早的等人回来再读
    purge()
    for c in codes():
        if age(c)<3600:
            r=read(c)
            if r: ROOMS[c]=r; r.last=now()
def lan():
    """这台电脑在局域网里的地址；只查本机的网卡，不发东西出去。代理、虚拟机的网卡（多是 172 开头）排最后"""
    try: l=socket.gethostbyname_ex(socket.gethostname())[2]
    except OSError: return ''
    l=[i for i in l if not i.startswith(('127.','169.254.','198.18.','198.19.'))]
    return min(l,key=lambda i:(0 if i.startswith('192.168.') else 1 if i.startswith('10.') else 3 if i.startswith('172.') else 2),default='')
def limit(ip,cost,cap=1800):   # 开房、加入单独一本账（cap=600），日常操作一本账：同一个网络里好几队人也不会互相卡
    ip=(ip,cap)
    if A.fast>1: return   # 测试时不限
    t=now(); a,b=HITS.get(ip,(cap,t)); a=min(cap,a+(t-b)*cap/60)-cost; HITS[ip]=(a,t)
    if a<0: raise Slow('点得太快了，歇一下')
def get(d):
    c=str(d.get('code','')).upper(); r=ROOMS.get(c)
    if not r and d.get('token') and CODE.fullmatch(c):   # 歇着的局在盘上：拿得出自己的位置才读回来
        r=read(c)
        if r: r.who(d['token']); r=ROOMS.setdefault(c,r); r.last=now()
    if not r: raise Bad('没有这个房间，可能已经散了')
    return r
KEY=re.compile(r'[a-z][a-z0-9]{1,11}$')
UK=re.compile(r'[a-z][a-z0-9_]{1,15}$')   # 见闻录和规则模块的名字，可以带下划线
LK=re.compile(r'char_\d{1,4}_[a-z0-9]{1,24}')   # 换的样子；合不合适由网页自己判断，这里只挡乱写的
def lk(v): v=str(v or ''); return v if LK.fullmatch(v) else ''
def taken(r,k,me=None): return any(s and i!=me and s.k==k for i,s in enumerate(r.seats))
def kk(v):
    v=str(v or '')
    if not KEY.match(v): raise Bad('没有这位干员')
    return v
# ---------- 每个动作 ----------
def do_new(d,ip):
    limit(ip,20,600)
    if d.get('size')!=6: raise Bad('请刷新到支持六人房的版本')
    if len(ROOMS)>=MAXROOM: raise Bad('房间开满了，过一会儿再来')
    while True:
        c='I'+''.join(secrets.choice(ABC) for _ in range(4))
        if c not in ROOMS and not os.path.exists(os.path.join(A.data,c+'.json')): break
    r=Room(c,str(d.get('ver',''))[:40]); s=Seat(nick(d.get('nick')),kk(d.get('k')),lk(d.get('lk'))); s.ready=True; r.seats[0]=s; r.pub=bool(d.get('pub',True)); r.hard=num(d.get('hard'),0,2,1); ROOMS[c]=r
    return dict(code=c,token=s.token,seat=0)
def do_join(d,ip):
    limit(ip,6,600); r=get(d)
    if r.ver!=str(d.get('ver',''))[:40]: raise Bad('你们的游戏版本不一样，都刷新到最新版再试')
    if r.state!='lobby': raise Bad('这一局已经开始了')
    i=next((i for i,s in enumerate(r.seats) if not s),None)
    if i is None: raise Bad('房间满了')
    k=kk(d.get('k')); w=lk(d.get('lk'))
    if taken(r,k):
        w=''
        k=next((x for x in d.get('alt') or [] if isinstance(x,str) and KEY.match(x) and not taken(r,x)),None)
        if not k: raise Bad('这位干员已经有人选了，换一位再进')
    r.seats[i]=Seat(nick(d.get('nick')),k,w); r.room(); return dict(code=r.code,token=r.seats[i].token,seat=i)
def do_set(d,ip):
    r=get(d); i,s=r.who(d.get('token'))
    if r.state!='lobby': raise Bad('已经开始了')
    if 'k' in d:
        k=kk(d['k'])
        if taken(r,k,i): raise Bad('这位干员已经有人选了')
        s.k=k; s.lk=lk(d.get('lk'))
    if 'nick' in d: s.nick=nick(d['nick'])
    if 'ready' in d: s.ready=bool(d['ready']) or i==r.host
    if i==r.host:
        if 'hard' in d: r.hard=num(d['hard'],0,2,1)
        if 'pub' in d: r.pub=bool(d['pub'])
        if 'fill' in d: r.fill=bool(d['fill'])
        if 'kick' in d:
            n=num(d['kick'],0,5,i)
            if n!=i and r.seats[n]: r.cast('gone',dict(why='房主把你请出了房间'),n); r.seats[n]=None
    r.room(); return dict(ok=1)
def do_start(d,ip):
    r=get(d); i,s=r.who(d.get('token'))
    if i!=r.host: raise Bad('只有房主能开始')
    if r.state!='lobby': raise Bad('已经开始了')
    if not all(s is None or s.ready for s in r.seats): raise Bad('还有人没准备好')
    fill=[k for k in d.get('fill') or [] if isinstance(k,str) and KEY.match(k) and not taken(r,k)]; team=[]
    # 不补电脑：真人往前靠拢，几个人就几个人出发，不足三人才补到三人（战场最少按三人编队）
    live=[s for s in r.seats if s]; line=r.seats if r.fill else (live+[None]*3)[:max(3,len(live))]
    for s in line: team.append(s.k if s else fill.pop(0) if fill else None)
    if None in team or len(set(team))!=len(line): raise Bad('电脑队友没选好，再点一次')
    if not r.fill:
        boss=r.seats[r.host]; r.seats=live+[None]*(len(r.seats)-len(live)); r.host=r.seats.index(boss)
        for j in range(len(live)): r.cast('seat',dict(seat=j),j)   # 先告诉每个人新的席位号，再开局
    lst=lambda k,n:[u for u in (d.get(k) if isinstance(d.get(k),list) else []) if isinstance(u,str) and UK.match(u)][:n]
    un,off=lst('un',80),lst('off',80)   # un：房主解锁了什么；off：房主停用了哪些规则模块
    if 'six29' not in un: un.append('six29')
    r.cfg=dict(seed=secrets.randbelow(10**9),team=team,looks=[s.lk or None if s else None for s in line],hum=[i for i,s in enumerate(r.seats) if s],hard=r.hard,un=un,off=off); r.state='play'; r.t0=now(); r.head(); r.room(); return dict(ok=1)
def do_need(d,ip):
    r=get(d); i,s=r.who(d.get('token')); n=num(d.get('n'),0,10**7,-1); h=num(d.get('h'),0,2**32,0); bad=0
    if n in r.hs and r.hs[n]!=h: bad=1
    r.hs.setdefault(n,h)
    if r.state=='play' and n==r.exp and not r.need: t=num(d.get('t'),20,240,60)/A.fast; r.need=dict(n=n,seat=num(d.get('seat'),0,5,0),end=now()+t,t=t); r.cast('wait',dict(n=n,seat=r.need['seat'],left=round(t,1)))
    return dict(ok=1,bad=bad)
def do_act(d,ip):
    r=get(d); i,s=r.who(d.get('token')); n=num(d.get('n'),0,10**7,-1); v=d.get('v')
    if r.state!='play' or n!=r.exp: return dict(ok=0)
    if not r.need: return dict(ok=0,again=1)   # 服务刚重启过，或者提问还没到
    if r.need['seat']!=i: return dict(ok=0)
    if len(J(v))>PAY: raise Bad('太长了')
    r.answer(i,v); return dict(ok=1)
def do_op(d,ip):
    limit(ip,.5); r=get(d); i,s=r.who(d.get('token')); o=d.get('o')
    if r.state!='play' or not isinstance(o,dict) or len(J(o))>400 or len(r.log)>MAXLOG: raise Bad('不行')
    r.add(dict(op=o,by=i)); return dict(ok=1)
def do_say(d,ip):
    limit(ip,4); r=get(d); i,s=r.who(d.get('token')); r.cast('say',dict(by=i,i=num(d.get('i'),-1,40,0),c=num(d.get('c'),0,10**6,None) if d.get('c') is not None else None)); return dict(ok=1)
def do_leave(d,ip):
    r=get(d); i,s=r.who(d.get('token'))
    if r.state=='lobby':
        r.seats[i]=None; l=[j for j,s in enumerate(r.seats) if s]
        if not l: ROOMS.pop(r.code,None); return dict(ok=1)
        if r.host==i: r.host=l[0]; r.seats[l[0]].ready=True
    else:
        s.left=True; r.head()
        if all(s is None or s.left for s in r.seats): ROOMS.pop(r.code,None); r.wipe(); return dict(ok=1)
        if r.hold=='away' and r.full: r.go()
    r.room(); return dict(ok=1)
def do_still(d,ip):
    limit(ip,2); r=get(d); i,s=r.who(d.get('token'))
    if r.state=='done': raise Bad('这一局已经打完了')
    return dict(ok=1,seat=i,state=r.state)
def do_hold(d,ip):   # 存档休息（on=1）/ 接着打（on=0）：投一票，no=1 是撤回。lack：还差几个人
    limit(ip,2); r=get(d); i,s=r.who(d.get('token')); on=bool(d.get('on'))
    if r.state!='play': raise Bad('这一局已经打完了')
    if d.get('out'): s.out=bool(r.hold); return dict(ok=1)
    if on==bool(r.hold): return dict(ok=1,lack=0)   # 已经是这样了
    if d.get('no'): r.vt.pop(i,None); r.room(); return dict(ok=1,lack=0)
    if on and r.old(): raise Bad('有队友的页面还是旧版，请他刷新页面后再存档')
    r.vt[i]=now()
    if r.tally(): return dict(ok=1,lack=0)
    r.room(); return dict(ok=1,lack=r.want()-len(r.yes()))
def do_peek(d,ip):   # 大厅里列自己的联机存档：只有拿得出位置的人看得到
    limit(ip,2); o=[]
    for x in (d.get('l') if isinstance(d.get('l'),list) else [])[:12]:
        c=str(x.get('code','')).upper() if isinstance(x,dict) else ''; r=ROOMS.get(c) or read(c)
        try: i,_=r.who(x.get('token')) if r else (-1,0)
        except Bad: i=-1
        o.append(None if i<0 or r.state=='done' else dict(code=c,state=r.state,seat=i,hold=r.hold,ago=0 if any(s and s.on for s in r.seats) else int(max(0,now()-r.last)),seats=[s and dict(nick=s.nick,k=s.k,lk=s.lk,on=s.on,left=s.left) for s in r.seats],team=r.cfg['team'] if r.cfg else [s.k for s in r.seats if s],hard=r.hard))
    return dict(l=o,keep=KEEP//86400)
def do_over(d,ip): r=get(d); r.who(d.get('token')); r.state='done'; r.last=now(); r.wipe(); return dict(ok=1)   # 打完了，存档就不用留了
# 在玩人数：开着游戏页面的人（单人、联机、大厅都算）每 40 秒报个到，100 秒没消息就不算了。只记在内存里，不存盘
HERE={}; HID=re.compile(r'[0-9a-z]{12,32}'); HTTL=100
def count():
    t=now()
    for k in [k for k,(_,b) in HERE.items() if t-b>HTTL]: HERE.pop(k,None)
    return len(HERE)
def do_here(d,ip):
    k=str(d.get('id') or '')
    if not HID.fullmatch(k): raise Bad('不行')
    if d.get('bye'): HERE.pop(k,None)
    elif k in HERE or len(HERE)<20000 and sum(a==ip for a,_ in HERE.values())<60: HERE[k]=(ip,now())   # 同一个网络最多算 60 人，防乱刷
    return dict(n=count())
POST=dict(here=do_here,new=do_new,join=do_join,set=do_set,start=do_start,need=do_need,act=do_act,op=do_op,say=do_say,leave=do_leave,over=do_over,still=do_still,hold=do_hold,peek=do_peek)
def rooms(): return [dict(code=r.code,host=r.seats[r.host].nick,n=sum(bool(s) for s in r.seats),hard=r.hard,ver=r.ver,ks=[s.k for s in r.seats if s]) for r in reversed(list(ROOMS.values())) if r.pub and r.state=='lobby' and any(s is None for s in r.seats) and r.seats[r.host] and r.seats[r.host].on][:60]
# 正在打的公开小队：大厅里只给看，不能加入，所以不给房间码
def live():
    t=now(); return [dict(who=[dict(nick=s.nick,k=s.k) for s in r.seats if s and not s.left],hard=r.hard,t=int(max(0,t-r.t0)//60)) for r in reversed(list(ROOMS.values())) if r.pub and r.state=='play' and not r.hold and any(s and s.on and not s.left for s in r.seats)][:30]
async def tick():
    """每半秒看一眼：等的人走了、掉线了、想太久了，就替他记一条让电脑选；没人的房间收掉"""
    k=0
    while True:
        await asyncio.sleep(.5/min(A.fast,10)); t=now(); k+=1
        for r in list(ROOMS.values()):
          try:
            if r.vt:   # 提议存档 60 秒没凑够就作废；走开的人那一票也不算了
                h=r.here(); out=[i for i,a in r.vt.items() if i not in h or not r.hold and t-a>60/A.fast]
                for i in out: del r.vt[i]
                if not (r.vt and r.tally()) and out: r.room()
            q=r.need
            if r.state=='play' and q and not r.hold:
                s=r.seats[q['seat']]
                if s is None or s.left or t>q['end'] or not s.on and t-s.seen>25/A.fast: r.answer(-1,dict(auto=1))
            if k%20: continue
            if any(s and s.on for s in r.seats): r.last=t
            if r.state=='lobby':   # 还没开始就掉线的人，过一会儿把位置让出来
                out=[i for i,s in enumerate(r.seats) if s and not s.on and t-s.seen>40/A.fast]; rest=[i for i,s in enumerate(r.seats) if s and i not in out]
                if out and rest:
                    for i in out: r.seats[i]=None
                    if r.host in out: r.host=rest[0]; r.seats[r.host].ready=True
                    r.room()
            idle=t-r.last
            if r.state=='play':
                if idle>REST/A.fast: r.hold=r.hold or 'away'; r.head(); ROOMS.pop(r.code,None)   # 收起来，盘上留着
            elif idle>(90 if r.state=='lobby' else 600): ROOMS.pop(r.code,None); r.cast('gone',dict(why='房间散了')); r.wipe()
          except Exception as e: print('房间出错',r.code,repr(e),flush=True)
        if k%7200==0: purge()
        if k%240==0:
            for ip in [i for i,(a,b) in HITS.items() if t-b>300]: HITS.pop(ip,None)
HEAD='Access-Control-Allow-Origin: *\r\nX-Content-Type-Options: nosniff\r\n'
def reply(w,code,body,ct='application/json; charset=utf-8',extra=''): w.write(f'HTTP/1.1 {code}\r\nContent-Type: {ct}\r\nContent-Length: {len(body)}\r\nCache-Control: no-store\r\n{HEAD}{extra}Connection: close\r\n\r\n'.encode()+body)
async def stream(rd,w,q):
    r=get(q); i,s=r.who(q.get('token')); Q=asyncio.Queue(4000)
    if len(s.subs)>=4: raise Bad('同一个位置开了太多窗口')
    w.write(f'HTTP/1.1 200 OK\r\nContent-Type: text/event-stream; charset=utf-8\r\nCache-Control: no-store\r\nX-Accel-Buffering: no\r\n{HEAD}Connection: close\r\n\r\n'.encode())
    w.write(f'event: seat\ndata: {J(dict(seat=i))}\n\n'.encode())   # 断线期间席位可能靠拢过
    off=1e9 if s.out else 0 if s.on else now()-s.seen; s.out=False; s.subs.add(Q); back=s.left; s.left=False; s.v=num(q.get('v'),0,99,0); f=num(q.get('from'),0,len(r.log),0)
    # 歇着的局：人到齐就接着打；断网几秒又连上，不算“回来了”。旧网页不认识歇着，直接接着打
    if r.hold and (s.v<2 or r.full and (r.hold=='away' or off>15/A.fast)): r.go()
    else: r.room()
    for a in range(f,len(r.log),200): w.write(('event: log\ndata: ['+','.join(f'[{k},{r.log[k]}]' for k in range(a,min(a+200,len(r.log))))+']\n\n').encode())
    if r.need: w.write(f"event: wait\ndata: {J(dict(n=r.need['n'],seat=r.need['seat'],left=round(max(0,r.need['end']-now()),1)))}\n\n".encode())
    if back: r.head()
    g=asyncio.ensure_future(rd.read(1))   # 对面一关就能知道，不用等下次发东西
    try:
        await w.drain()
        while True:
            x=asyncio.ensure_future(Q.get()); await asyncio.wait({x,g},timeout=15,return_when=asyncio.FIRST_COMPLETED)
            if g.done(): x.cancel(); break
            if x.done(): m=x.result()
            else: x.cancel(); m=b': .\n\n'
            w.write(m); await asyncio.wait_for(w.drain(),20)
            if m.startswith(b'event: gone'): break
    finally:
        g.cancel(); s.subs.discard(Q); s.seen=now()
        if ROOMS.get(r.code) is r:
            r.room()
            if not any(x and x.on for x in r.seats): r.last=now(); r.pause('away')
def nope(c): raise ValueError(c)
async def serve(rd,w):
    try:
        h=(await asyncio.wait_for(rd.readuntil(b'\r\n\r\n'),15)).decode('latin1'); m,u,_=h.split('\r\n',1)[0].split(' ',2); hd={k.strip().lower():v.strip() for k,v in (l.split(':',1) for l in h.split('\r\n')[1:] if ':' in l)}
        ip=w.get_extra_info('peername')[0]
        if ip in ('127.0.0.1','::1') and hd.get('x-real-ip'): ip=hd['x-real-ip']
        p=urllib.parse.urlsplit(u); path=p.path.rstrip('/').rsplit('/',1)[-1]
        try:
            if m=='OPTIONS': reply(w,'204 No Content',b'',extra='Access-Control-Allow-Methods: GET, POST\r\nAccess-Control-Allow-Headers: content-type\r\nAccess-Control-Max-Age: 86400\r\n')
            elif m=='GET' and path=='stream': limit(ip,4); await stream(rd,w,dict(urllib.parse.parse_qsl(p.query))); return
            elif m=='GET' and path=='rooms': limit(ip,1); reply(w,'200 OK',J(dict(rooms=rooms(),live=live(),n=count())).encode())
            elif m=='GET' and path=='here': limit(ip,.4); reply(w,'200 OK',J(dict(n=count())).encode())
            elif m=='GET' and path=='ping': reply(w,'200 OK',J(dict(ok=1,terra=1,**(dict(lan=lan()) if A.page and ip=='127.0.0.1' else {}))).encode())
            elif m=='GET' and path=='status' and ip=='127.0.0.1' and 'x-real-ip' not in hd: reply(w,'200 OK',J(dict(here=count(),rooms=len(ROOMS),lobby=sum(r.state=='lobby' for r in ROOMS.values()),playing=sum(r.state=='play' and not r.hold and any(s and s.on for s in r.seats) for r in ROOMS.values()),saved=len(codes()),online=sum(bool(s and s.on) for r in ROOMS.values() for s in r.seats))).encode())
            elif m=='GET' and path in ('','index.html') and A.page:
                b=open(A.page,'rb').read(); reply(w,'200 OK',b,'text/html; charset=utf-8')
            elif m=='POST' and path in POST:
                n=num(hd.get('content-length'),0,10**9,0)
                if n>BODY: raise Bad('太长了')
                d=json.loads(await asyncio.wait_for(rd.readexactly(n),15) or b'{}',parse_constant=nope); J(d).encode()
                if not isinstance(d,dict): raise Bad('不行')
                limit(ip,.4); reply(w,'200 OK',J(POST[path](d,ip)).encode())
            else: reply(w,'404 Not Found',b'{"err":"no"}')
        except Bad as e: reply(w,'200 OK',J(dict(err=str(e),slow=int(isinstance(e,Slow)))).encode())
        except (ValueError,KeyError,TypeError,AttributeError,RecursionError): reply(w,'400 Bad Request',b'{"err":"bad"}')
        await w.drain()
    except (OSError,asyncio.TimeoutError,asyncio.IncompleteReadError,asyncio.LimitOverrunError,ValueError): pass
    finally:
        try: w.close()
        except OSError: pass
async def main():
    load(); s=await asyncio.start_server(serve,A.host,A.port); print(f'联机服务开好了，端口 {A.port}，接着 {len(ROOMS)} 个没打完的房间',flush=True); t=asyncio.create_task(tick())
    async with s: await s.serve_forever()
if __name__=='__main__':
    try: asyncio.run(main())
    except KeyboardInterrupt: pass
