/* 只观察既有的据点事件，不决定顺序、检定、物价或恢复量。
 * 地图、战斗和地下行进共享一张画布。角色沿用本局外观的二维骨骼动画。 */
const Underground=(()=>{
  const terms=Object.freeze({
    shop:'行商摊位 · 柳儿',camp:'临时补给点',pool:'净化泵站',trap:'警戒机关廊道',door:'封锁闸门',
    chest:'物资储藏间',relay:'联动控制台',vault:'密封物资库',fight:'地下作战区'
  });
  let state=null,art=null,badge=null,x0=0,y0=0,sw=0,sh=0;
  const mini=new Map(),guardians=new Map();
  function roomActors(d){
    if(!d.x.jy){
      const stay=new Set();LiuLive.stall(d,guardians,stay);
      for(const [k,a] of guardians)if(!stay.has(k)){a.kill();guardians.delete(k)}
      return
    }
    if(!G.jy2)return;
    if(d.x.maze5)return Vault5.foes(d,guardians);
    const keep=new Set();
    d.x.rm.forEach((v,i)=>{
      if(typeof v!=='number'||!(d.x.vis&(1<<i))||d.k===i)return;
      const [x,z]=SublevelArt.gardenCenter(i),foes=d.x.fl[v];
      foes.forEach((k,j)=>{
        const id=i+'/'+j;
        keep.add(id);
        if(guardians.has(id))return;
        const a=new Actor(G.enemies[k].id,{x:x+(j-(foes.length-1)/2)*.503,
          y:z+(j%2?.1:-.04),z:.064,k:foes.length>2?.485:.59,face:x<0?1:-1});
        a.denSprite=true;guardians.set(id,a);
        if(jyBrother2(k))a.ready.then(()=>{if(!a.dead)GardenActors.form(a,'A_Idle')})
      })
    });
    for(const [k,a] of guardians)if(!keep.has(k)){a.kill();guardians.delete(k)}
  }
  const current=()=>state?.game===G?state:null;
  const name=r=>terms[r]||ROOM[r]?.n||terms.fight;
  const act=m=>mini.get(m.i);
  const area=()=>scene==='vault'||!!(state&&scene==='arena'&&(map2.fight?.den||state.now6&&map2.fight?.j5?.gate?.region==='now'));
  const stepName=(d,k)=>{
    if(d.x.jy&&k===0&&!d.now6)return 'garden';
    const r=d.x.rm0?.[k]??d.x.rm?.[k];
    if(d.x.maze5&&typeof r==='string')return r;
    if(d.x.jy&&r==='jyTale')return 'jyTale';
    return typeof r==='string'&&terms[r]?r:'fight';
  };
  const code=i=>String(i).padStart(2,'0');
  let board=null;
  const nodeTitle=(x,i)=>i===0?'树洞 · 出口':jyRoomLabel2(x,i);
  function gardenBadges(d){
    if(!board)board=el('<div class="buried-cells"></div>',stage);
    if(d.x.maze5)return Vault5.badges(d,board);
    const {k,x}=d;
    const near=jyAdjacent(x,k),locked=JY_LINKS[k].filter(i=>!near.includes(i));
    board.innerHTML='';
    for(let i=0;i<9;i++){
      const [u,v]=SublevelArt.gardenCenter(i);
      const [px,py]=pr(u,v+.602,.014);
      const vis=x.vis&(1<<i),hot=near.includes(i),old=x.visited&(1<<i),now=k===i;
      const s=vis||now?nodeTitle(x,i):'未探明';
      const z=el(`<button type="button" class="${now?'here':hot?'available':locked.includes(i)?'locked':old?'done':''}" data-room15="${i}" ${hot?'':'disabled'}>${locked.includes(i)?'封 · ':old&&!now?'✓ ':''}${s}</button>`,board);
      z.style.left=px+'px';z.style.top=py+'px';
      z.onclick=()=>{if(current()===d&&scene==='vault'&&box.classList.contains('on'))$(`.jyRoutes15 [data-jy-room="${i}"]`,box)?.click()}
    }
  }
  async function walk({x,from,to,who,via}){
    const d=current();if(!d||d.x!==x)return;
    if(scene!=='vault'||!M3?.on){progress(stepName(d,to),to);return}
    if(x.maze5){
      stopRun(d);d.drop=0;
      await Vault5.walk(d,from,to,who,mini,via);
      if(current()===d){progress(stepName(d,to),to);d.drop=0;dirty=true}
      return
    }
    const [ax,az]=SublevelArt.gardenCenter(from),[bx,bz]=SublevelArt.gardenCenter(to);
    const moving=who.map(o=>mini.get(o.i)).filter(Boolean).map(a=>({a,x:a.x,y:a.y}));
    stopRun(d);d.drop=0;
    for(const {a} of moving){a.move(true);a.face=bx<ax?-1:1}
    if(!StrikeArt.reduce())await tween(550,t=>{
      if(current()!==d)return;
      for(const {a,x,y} of moving){
        a.x=x+(bx-ax)*t;a.y=y+(bz-az)*t;
        a.hop=Math.abs(Math.sin(t*Math.PI*3))*.072
      }
    });
    if(current()!==d)return;
    for(const {a} of moving){a.move(false);a.hop=0}
    progress(stepName(d,to),to);d.drop=0;dirty=true
  }
  function head(){
    const d=current();
    if(!d)return;
    if(!badge){
      badge=el(`<div class="buried-strip"><div class="buried-title"><span></span><div><small></small><strong></strong></div></div><div class="buried-path"></div></div>`,stage);
    }
    const k=d.k,keys=d.x.rm0||d.x.rm;
    if(d.x.maze5&&d.frame5){Vault5.header(d,badge);gardenBadges(d);return}
    if(d.x.jy){
      $('small',badge).textContent=d.x.n;
      $('strong',badge).textContent=k?nodeTitle(d.x,k):'中心 · 月洞门';
      const seen=keys.filter((_,i)=>d.x.visited&(1<<i)).length;
      badge.dataset.room=d.room;
      $('.buried-path',badge).innerHTML='<b>'+code(seen)+'</b><span>/ 09 已探</span><div>'+
        keys.map((_,j)=>'<i class="'+(j===k?'now':d.x.visited&(1<<j)?'past':'')+'"></i>').join('')+'</div>';
      document.body.dataset.sublevel=d.room;
      document.body.style.setProperty('--buried-c','#ffd06e');
      gardenBadges(d);return
    }
    const section=d.room==='fight'?terms.fight:name(d.room);
    $('small',badge).textContent=(d.room==='fight'?'':terms.fight+'　/　')+d.x.n;
    $('strong',badge).textContent=section;
    badge.dataset.room=d.room;
    $('.buried-path',badge).innerHTML='<b>'+code(k+1)+'</b><span>/ '+code(keys.length)+'</span><div>'+
      keys.map((_,j)=>'<i class="'+(j===k?'now':j<k?'past':'')+'"></i>').join('')+'</div>';
    document.body.dataset.sublevel=d.room;
    document.body.style.setProperty('--buried-c',d.room==='pool'||d.room==='relay'?'#66eddf':d.room==='trap'?'#ff744a':'#ffcc61');
  }
  function fit(){
    if(scene!=='vault'||!state)return;
    const portrait=vw<vh*.95;
    const dock=portrait?vw:Math.min(vw*.504,Math.max(436,Math.min(592,vw*.412)));
    const w=portrait?vw:vw-dock,h=portrait?Math.round(vh*.432):vh;
    const css=document.body.style;
    css.setProperty('--buried-width',Math.round(dock)+'px');
    css.setProperty('--buried-height',Math.round(h)+'px');
    css.setProperty('--buried-left',Math.round(w)+'px');
    document.body.classList.toggle('buried-portrait',portrait);
    sw=vw;sh=vh;
    x0=(w-vw)*.5;
    y0=(h-vh)*.5+(portrait?21:25);
    Object.assign(cam,{x:0,y:.28,z:1.083,tilt:1.093,k:Math.min(w/9.694,(h-(portrait?40:65))/5.967)});
    if(state.x.jy)Object.assign(cam,{x:0,y:0,z:.424,tilt:.644,k:Math.min(w/9.08,(h-(portrait?56:92))/7.46)});
    if(state.x.maze5)Vault5.fit(state,w,h,portrait,portrait?21:25);
    basis();if(state.x.jy)head();dirty=true;
  }
  function party(){
    const d=current();
    if(!d)return;
    roomActors(d);
    const team=d.who.filter(o=>!o.dead),alive=new Set(team.map(m=>m.i));
    for(const [i,u] of mini)if(!alive.has(i)){u.kill();mini.delete(i)}
    const marks=d.room==='trap'?[[-3.45,-.92],[-2.23,.23],[-3.28,1.61]]:
      team.length>2?[[-2.882,.12],[-1.901,1.574],[-.847,.391]]:
      team.length===2?[[-2.515,.408],[-1.132,1.118]]:[[-1.754,.567]];
    team.forEach((o,i)=>{
      const [x,z]=marks[i]||[-3.449,1.643];
      let u=mini.get(o.i);
      if(!u){
        u=new Actor(o.d.id,{x,y:z,z:.05,k:.877});
        u.denSprite=true;
        mini.set(o.i,u);
      }
      const across=d.room==='trap'&&d.trap?.past.includes(o.i);
      u.x=across?-x:x;u.y=z;u.z=.051;u.k=.866;
      if(d.x.maze5){u.seat6=o.i;Vault5.crew(d,u,i,team.length)}
      else if(d.x.jy){
        const [cx0,cy0]=SublevelArt.gardenCenter(d.k);
        u.x=cx0+(i-(team.length-1)*.5)*.464;
        u.y=cy0+(i%2===1?.208:.016);u.k=.515;u.z=.036
      }
      u.dx=u.hop=0;
      u.ring.visible=d.room==='trap'&&d.trap?.next===o.i;
      u.ring.tint=0xffda57;
      u.face=across?-1:1;
    });
  }
  // 站位由本次通行队列还原。重新同步时，已通过的人留在格栅右侧。
  function lineup(d,{who,i,m,cleared},passed,fast){
    stopRun(d);
    d.trap={past:who.slice(0,i+Number(passed)).map(o=>o.i),next:passed?null:m.i,cleared:!!cleared,spikes:0};
    if(!fast&&scene==='vault'){party();dirty=true}
  }
  function stopRun(d){
    const r=d.trap?.run;
    if(!r)return;
    const u=r.u;
    if(!u.dead){
      u.move(false);
      if(u.sp)u.sp.tint=0xffffff;
      u.ring.visible=false;u.hop=u.dx=0;
    }
    d.trap.run=null;d.trap.spikes=0;
  }
  function cross(v){
    const d=current();
    if(!d||d.room!=='trap'||scene!=='vault')return;
    lineup(d,v,false,false);
    const u=act(v.m);
    if(!u)return;
    if(d.x.jy){
      u.ring.tint=v.hit?0xff5338:0x63f6cb;
      if(!StrikeArt.reduce())tween(v.ms||384,t=>{if(!u.dead)u.hop=Math.sin(t*Math.PI)*.31});
      return
    }
    d.drop=0;
    const t=d.trap;
    t.past.push(v.m.i);t.next=null;
    t.run={u,x:u.x,y:u.y,start:performance.now(),ms:Math.max(1,v.ms),hit:!!v.hit&&!t.cleared};
    if(!StrikeArt.reduce())u.move(true);
  }
  function runFrame(d,now){
    const t=d.trap,r=t.run,u=r.u;
    const a=Math.max(0,(now-r.start)/r.ms),reduce=StrikeArt.reduce();
    if(a>=1||u.dead){stopRun(d);party();return}
    const fade=TerraParts.fade,impact=a>=.48;
    // 触发时刻与判定音效对齐。格栅中央先弹刺、回缩，受击者后跳再冲过。
    const recoil=r.hit&&impact;
    const b=recoil?fade((a-.61)/.34):fade((a-.48)/.45);
    const x=impact?-r.x*b:r.x*(1-a/.48);
    const y=impact?b:1-fade(a/.42);
    t.spikes=r.hit&&!reduce?fade((a-.408)/.072)*(1-fade((a-.545)/.103)):0;
    u.ring.tint=!impact?0xffda57:r.hit?0xff5338:0x63f6cb;
    if(reduce){u.x=impact?-r.x:r.x;u.y=r.y;u.hop=0;return}
    u.x=x-(recoil?.56*fade((a-.48)/.11)*(1-b):0);
    u.y=.684+(r.y-.684)*y;
    u.z=.051+.105*(1-fade((Math.abs(u.x)-1.1)/.26));
    const arc=(start,len)=>{const f=(a-start)/len;return f>0&&f<1?4*f*(1-f):0};
    u.hop=t.cleared?0:r.hit?.56*arc(.48,.17)+.32*arc(.65,.21):1.03*arc(.264,.465);
    if(u.sp)u.sp.tint=recoil&&a<.6?0xff8272:0xffffff;
  }
  function openRoom(){
    const d=current();
    if(!d||scene==='arena'||!M3?.on)return;
    if(!d.cam){
      d.cam={...cam};camTo.n=(camTo.n||0)+1;
      d.wx=stage.dataset.wx;d.air=air;
      d.drop=performance.now();
    }
    if(!art)art=SublevelArt.make();
    scene='vault';
    document.body.classList.add('buried');
    document.body.classList.remove('buried-battle');
    $('#tip').className='';stage.dataset.wx='';
    air=[.353,0xffd799,0];airA=.26;
    fit();head();party();
    if(!StrikeArt.reduce())d.drop=performance.now();
    dirty=lblD=true;
  }
  function leave(){
    const d=state;
    if(!d)return;
    stopRun(d);
    if(d.x.maze5)Vault5.clear();
    state=null;x0=y0=0;
    badge?.remove();badge=null;board?.remove();board=null;
    for(const u of mini.values())u.kill();
    mini.clear();
    for(const a of guardians.values())a.kill();
    guardians.clear();
    document.body.classList.remove('buried','buried-battle','buried-portrait');
    delete document.body.dataset.sublevel;
    for(const k of ['width','height','left','c'])document.body.style.removeProperty('--buried-'+k);
    if(d.cam){
      if(scene==='vault'){
        scene='map';Object.assign(cam,d.cam);basis();
        stage.dataset.wx=d.wx||'';air=d.air;airA=0;
        onCam(true);
      }else if(scene==='arena'&&map2.cam0)map2.cam0={...d.cam};
    }
    maskD=lblD=dirty=true;
  }
  function enterBattle(){
    if(!current())return;
    document.body.classList.remove('buried');
    document.body.classList.add('buried-battle');
    x0=y0=0;
  }
  function progress(key,index,show=true){
    const d=current();if(!d)return;
    const change=key!==d.room||index!==d.k;
    if(change){
      stopRun(d);d.trap=null;
      d.room=key;d.k=index;d.mark=0;d.drop=performance.now();
    }
    if(!show||scene==='arena')return;
    if(scene!=='vault')openRoom();
    else if(change){if(d.x.maze5)fit();else head();party();dirty=true}
  }
  // 联机追赶只记录位置；重连恢复到当前事件，并且不渲染未来房间。
  // 今昔境仍由 jyFloor6 唯一裁决。房间只读投影，不生成第二份地图或推进任何计数。
  function memory6(d){
    const z=G?.sx?.jy?.gates6?.zones?.now;
    if(!G?.jy6||!z||!M3?.on||scene==='arena')return false;
    const floor=JY_FLOOR6.now,k=z.pos;
    const bare={'残识入口':'pass5','筹谋':'lamp5','易与':'trade5','拾遗':'coin5','重返明灭顶':'jyTale'};
    const rm0=floor.tags.map((name,i)=>z.foes[i]?i+3:bare[name]||'pass5');
    const rm=rm0.map((v,i)=>z.done.includes(i)?null:v);
    const fl=[];for(const [i,o]of Object.entries(z.foes))fl[+i+3]=o.enemies;
    const maze5={n:5,links:rm0.map((_,i)=>jyLinked6('now',i)),goals:[],turns:z.walk,extra:z.visit,fire6:z.fire6,
      fog:rm0.map((v,i)=>i===k||z.done.includes(i)?2:z.seen.includes(i)?1:0)};
    const x={n:'今昔境 · 大狩猎残识',jy:1,pos:k,in:k,walk:z.walk,vis:z.seen.length,visited:z.done.length,rm,rm0,fl,maze5};
    if(state&&!current()?.now6)leave();
    if(!state)state={game:G,mark:0,drop:0,now6:true};
    Object.assign(state,{x,k,who:d.who,room:typeof rm0[k]==='number'?'fight':rm0[k],options6:d.options||[]});
    Vault5.init();openRoom();
    return scene==='vault'
  }
  async function memoryWalk6(d){
    const v=current();if(v?.now6&&v.k===d.from)
      await walk({x:v.x,from:d.from,to:d.to,who:v.who})
  }
  function forFight6(F){
    if(F.j5?.gate?.region==='now'&&!current()?.now6)memory6({who:F.team.map(u=>u.m).filter(Boolean)})
  }
  function observe(n,v,fast=false){
    if(current()?.now6&&(n==='jyLeave6'||n==='jyCross6'&&v.key!=='now'))leave();
    if(n==='denIn'){
      leave();
      const first=v.resume?.k??(v.x.jy?v.x.pos:v.x.rm.findIndex(r=>r!==null));
      state={game:G,x:v.x,who:v.who,k:Math.max(first,0),mark:0,drop:0};
      if(v.x.maze5)Vault5.init();
      state.room=stepName(state,state.k);
      if(v.resume&&state.room==='trap')state.trap={past:v.who.map(o=>o.i),spikes:0,next:null};
      return;
    }
    const d=current();if(!d)return;
    if(['denOut','turn','over','fled','lose'].includes(n)||n==='denDone'&&fast){leave();return}
    if(n==='jyWalk'){if(fast)progress(stepName(d,v.to),v.to,false);return}
    const k=d.x.in??d.k;
    let room='';
    if(n==='enter'&&v.x?.t==='shop')room='shop';
    if(n==='trapStep'||n==='trapYield')room='trap';
    if(n==='relay0'||n==='relayEnd'||n==='room')room=v.r;
    if(n==='pool')room='pool';
    if(n==='camp'&&v.den)room='camp';
    if(n==='battle'&&v.B?.den)room=stepName(d,k);
    if(room)progress(room,k,!fast);
    if(n==='trapYield')lineup(d,{...v,m:v.next},false,fast);
    if(n==='trapStep'&&fast)lineup(d,v,true,true);
    if(n==='room'&&!v.look)d.mark=v.r==='trap'?!v.ok:!!v.ok;
    if(n==='relayEnd')d.mark=!!v.ok;
  }
  function prompt(n,v){
    const d=current();if(!d)return;
    if(n==='plan'||n==='dest'){leave();return}
    const fast=NET?.fast;
    if(n==='trapPass'){
      progress('trap',v.x.in,!fast);
      lineup(d,v,false,fast);
    }
    if(n==='room'||n==='relay')progress(v.r,v.x?.in??d.k,!fast);
    if(n==='town'&&v.x?.t==='shop')progress('shop',d.x.in,!fast);
    if(n==='denNext'){
      if(v.next==='reward9')progress('chest',v.k,!fast);
      else if(d.k!==v.k)progress(stepName(d,v.k),v.k,!fast);
      stopRun(d);
      if(!fast){if(d.x.jy)head();party()}
    }
  }
  function recover(){
    const d=current();if(!d)return;
    // 追赶最后一个决策时，部分行进镜头可能未播放。房间坐标按权威的整备点恢复。
    if(d.x.maze5){
      const k=G.sx.den9?.k??d.x.in??d.x.pos;
      if(Number.isInteger(k)&&d.k!==k)progress(stepName(d,k),k,false)
    }
    d.cam=null;
    openRoom();
  }
  function update(){
    if(scene!=='vault')return;
    if(sw!==vw||sh!==vh)fit();
    if(state?.x.maze5&&NET?.w?.what==='denNext'&&!NET.fast){
      const k=G?.sx?.den9?.k;
      if(Number.isInteger(k)&&(state.k!==k||badge?.dataset.pos5!==String(k))){
        progress(stepName(state,k),k,false);fit();party()
      }
    }
  }
  function draw(now){
    const d=current();if(!d)return;
    const fight=scene==='arena';
    if(!art)art=SublevelArt.make();
    if(!fight&&d.drop&&!d.x.jy){
      const a=StrikeArt.reduce()?1:TerraParts.fade(Math.min(1,(now-d.drop)/384));
      for(const u of mini.values()){
        u.dx=-(1-a)*.417;
        u.hop=.059*Math.sin(a*Math.PI);
      }
      if(a>=1)d.drop=0;
    }
    if(!fight&&d.trap?.run)runFrame(d,now);
    art.draw(fight?'combat':d.room,now,B,fight?0:x0,fight?0:y0,!StrikeArt.reduce(),d.mark,d.trap,d.x.jy?d:null);
  }
  return {name,observe,prompt,walk,area,openRoom,enterBattle,memory6,memoryWalk6,forFight6,leave,update,draw,act,recover,cross,
    expand(change){
       const d=current();if(!d?.x.maze5||scene!=='vault')return false;
       return false
     },get dx(){return x0},get dy(){return y0},get active(){return !!current()},
    get key(){return current()?.room},get art(){return art}};
})();
