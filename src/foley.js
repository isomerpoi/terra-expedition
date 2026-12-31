/* 短音效的冲击、摩擦、衰减共用游戏原来的声道上限与静音控制。仅在首次使用时生成。 */
function detailBuffer13(ctx,id){
 const rate=ctx.sampleRate;
 const specs={
  step:[.191,.31],snow:[.21,.24],sand:[.224,.23],wake:[.41,.24],clear:[.625,.16],
  catch:[.245,.27],shatter:[.43,.29],metal:[.395,.30],clasp:[.224,.28],
  latch:[.31,.28],jam:[.396,.31],relay:[.355,.25],recoil:[.459,.32],seal:[.334,.20],
  snap:[.232,.21],stone:[.255,.32],glass:[.40,.23]
 };
 if(!specs[id])return;
 const [length,peak]=specs[id],buffer=ctx.createBuffer(1,Math.ceil(length*rate),rate),b=buffer.getChannelData(0);
 let seed=3907;
 for(const ch of id)seed=Math.imul(seed,16777619)^ch.charCodeAt(0);
 const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return seed/2147483648};
 // 短时带通噪声模拟摩擦与水花，谐振频率只用于材质，不读取背景音乐。
 function rough(start,life,lo,hi,amp,rise=.003){
  let low=0,high=0;
  const l=1-Math.exp(-6.283*lo/rate),h=1-Math.exp(-6.283*hi/rate);
  for(let i=Math.floor(start*rate),j=0;i<b.length&&j<life*rate;i++,j++){
   const t=j/rate,n=noise(),z=t/life;
   low+=l*(n-low);high+=h*(n-high);
   b[i]+=amp*(high-low)*Math.min(1,t/rise)*(1-z)**2*(.8+.2*Math.cos(39*t+3*z))
  }
 }
 function ring(start,freq,decay,amp,sweep=0){
  let phase=0;
  for(let i=Math.floor(start*rate),j=0;i<b.length&&j<decay*rate*8;i++,j++){
   const t=j/rate;
   phase+=6.283185*(freq+sweep*Math.exp(-t*79))/rate;
   b[i]+=Math.sin(phase)*amp*Math.exp(-t/decay)*Math.min(1,t/.0018)
  }
 }
 function tap(t,p=1,v=1){
  rough(t,.044,570,7400,.71*v);ring(t,792*p,.013,.41*v,190);ring(t,2240*p,.019,.16*v,41)
 }
 function thud(t,v=1){ring(t,86,.03,.44*v,99);rough(t,.168,50,505,2.4*v)}
 if(['step','snow','sand'].includes(id)){
  const boot=id==='step';
  thud(0,boot?1:.54);rough(.008,.151,320,boot?1540:4820,boot?.66:.849,.013);
  rough(.059,.133,188,id==='sand'?6200:2460,.52,.011);
  if(id==='snow')for(let j=0;j<6;j++)rough(.014+.017*j,.021,1750,6100,.22)
 }else if(id==='wake'){
  rough(0,.397,141,2221,1.5,.026);rough(.048,.267,1320,5730,.384,.035);
  for(let i=0;i<6;i++)ring(.027*i,401+132*noise(),.023,.086,-179)
 }else if(id==='clear'){
  rough(0,.621,135,955,1.54,.158);rough(.064,.535,551,4832,.261,.117)
 }else if(id==='catch'||id==='metal'){
  thud(0,1.13);tap(.002,.67);ring(0,385,.057,.48,-65);ring(.006,947,.08,.251,-22);
  ring(.012,1832,.042,.112);if(id==='metal'){tap(.038,.87,.34);ring(.031,262,.08,.273)}
 }else if(id==='shatter'||id==='glass'){
  rough(0,.14,801,7058,.784);
  if(id==='shatter')thud(0,1.26);
  for(let i=0;i<9;i++){
   const at=i*.013+.002*i*i;
   ring(at,2181+noise()*1449,.024+.016*noise(),.309/(1+i*.317),131)
  }
 }else if(id==='clasp'||id==='latch'||id==='snap'){
  tap(0,1.16,.73);tap(.05,.67);thud(.055,.526);
  if(id==='latch'){rough(.072,.172,170,2212,.44);tap(.14,.43,.67);thud(.152,.95)}
  if(id==='snap'){ring(.029,260,.05,.568,347);rough(.039,.16,42,1960,.707)}
 }else if(id==='seal'){
  rough(0,.23,66,2208,.84,.019);tap(.048,1.12,.52);ring(.054,1201,.047,.18);ring(.052,2675,.052,.146)
 }else if(id==='relay'){
  for(const t of [0,.047,.109])tap(t,.95-.72*t,.7+t);
  thud(.102,.65);ring(.129,584,.061,.18,-66)
 }else if(id==='stone'){
  thud(.001,1.32);rough(0,.15,188,2680,.675);
  for(let j=0;j<5;j++)tap(.07+j*.026,.29+.086*noise(),.19)
 }else{
  thud(0,1.3);rough(0,.32,130,2145,.78);ring(.011,117,.075,.368,219);
  if(id==='recoil')for(let j=0;j<7;j++)rough(.037+j*.031,.035,580,6210,.4);
  tap(.164,.41,.66)
 }
 let mx=1e-5,mean=0;
 for(let j=0;j<b.length;j++){
  mean+=(b[j]-mean)*.002;
  b[j]=(b[j]-mean)*Math.min(1,(b.length-j-1)/(.018*rate));mx=Math.max(mx,Math.abs(b[j]))
 }
 for(let j=0;j<b.length;j++)b[j]*=peak/mx;
 return buffer
}


/* 同一套打击声和混音供游戏与离线试听页使用。所有音频在打包时嵌入。 */
function createFieldSound(aud,decode){
  const kit=/*SFX_BANK*/{};
  const kinds=["blade","shield","staff","heavy","lance","rapier","bow","gun","ice","drone","tide","bell","horn","score","song","card","claw","shot","orb","wave","slam","beast"];
  const weapon=Object.fromEntries(kinds.map((k,i)=>[k,i]));
  const enemyRows=[["slime","源石虫","claw",1,"enemy_1007_slime"],["snslime","冰爆源石虫","claw",4,"enemy_1067_snslime"],["gopro","猎狗pro","claw",0,"enemy_1000_gopro_2"],["xdsnow","雪孩子","orb",3,"enemy_10138_xdsnow"],["xdpeng","拥霜羽兽","claw",0,"enemy_10141_xdpeng_2"],["frostd","寒霜","orb",2,"enemy_1042_frostd"],["icebrk","雪怪小队破冰者","slam",2,"enemy_1069_icebrk_2"],["smsha","陷落雪祀","orb",4,"enemy_2050_smsha"],["smgia","纠缠藤蔓","claw",1,"enemy_2052_smgia"],["smgrd","“邪魔的利刃”","claw",2,"enemy_2048_smgrd"],["xdelk","乌顶巨角卢鲁","slam",1,"enemy_10144_xdelk_2"],["deer","“萨米的意志”","slam",4,"enemy_2054_smdeer"],["bslime","高能源石虫","claw",4,"enemy_1021_bslime"],["mhslim","灼热源石虫","claw",4,"enemy_1305_mhslim"],["duhond","深池侦察犬","claw",0,"enemy_1165_duhond"],["lysyta","Dor-1号失败品","claw",2,"enemy_1251_lysyta"],["sfji","沉沙","claw",3,"enemy_1207_sfji"],["sfden","清明","orb",4,"enemy_1209_sfden"],["ymkilr","山海众头目","claw",0,"enemy_1299_ymkilr"],["agent","步兵","claw",0,"enemy_1046_agent"],["emppnt","帝国炮火先兆者","shot",2,"enemy_1112_emppnt"],["zomsbr","宿主士兵","claw",0,"enemy_1043_zomsbr"],["mlasrt","无胄盟清扫小队","shot",0,"enemy_1183_mlasrt"],["dusbr","深池侦察兵","claw",0,"enemy_1166_dusbr"],["dumage","深池暗影术师","orb",0,"enemy_1168_dumage"],["dushld","深池重甲卫士","claw",2,"enemy_1170_dushld"],["sgkill","家族灭迹人","claw",0,"enemy_1283_sgkill"],["demon","萨卡兹大剑手","slam",0,"enemy_1010_demon"],["dlancer","萨卡兹穿刺手","claw",0,"enemy_1072_dlancer"],["liprr","老练囚犯","claw",0,"enemy_1116_liprr_2"],["dssbr","底海滑动者","orb",5,"enemy_1148_dssbr"],["dsubrl","深溟巢涌者","claw",5,"enemy_1234_dsubrl"],["mncrer","新手祭司学徒","orb",0,"enemy_10156_mncrer"],["hlbird","“萨科塔之翼”","orb",2,"enemy_10083_hlbird"],["hvyslr","码头水手","claw",0,"enemy_1160_hvyslr"],["divman","潜水员","claw",2,"enemy_1158_divman"],["rkmbst","异质裂兽·α","claw",4,"enemy_10127_rkmbst_2"],["skulsr","碎骨","shot",2,"enemy_1500_skulsr"],["crowns","弑君者","claw",0,"enemy_1502_crowns"],["dekght","腐败骑士","slam",2,"enemy_1513_dekght"],["duphlx","深池方阵指挥官","claw",2,"enemy_1169_duphlx_2"],["wolf","扎罗，“狼之主”","claw",0,"enemy_1535_wlfmster"],["demonk","萨卡兹百夫长","slam",2,"enemy_1501_demonk"],["mdgint","泥岩巨像","slam",3,"enemy_1092_mdgint"],["lypa","测试用动力装甲","slam",2,"enemy_1254_lypa_2"],["lily","盐风主教昆图斯","orb",5,"enemy_1521_dslily"],["horse","伊利昂的木驮兽","slam",1,"enemy_10159_mntrjn"],["lslime","“庞贝”","orb",4,"enemy_1050_lslime"],["dsbasi","单核掠食者","claw",5,"enemy_1433_dsbasi"],["syufo","掠海漂移体","orb",5,"enemy_2025_syufo"],["cultp","枯朽萃聚使徒","orb",4,"enemy_1321_wdarft"],["beast","孽罪奇美拉","wave",4,"enemy_1425_lrcmra"],["krak","异光体孽生者","slam",5,"enemy_1439_dslntf_2"],["krat","洋流触肢","claw",5,"enemy_1438_dspred"],["mousek","“鼠王”","slam",0,"enemy_1509_mousek"],["mdrock","泥岩","slam",3,"enemy_1511_mdrock"],["csphtm","卢西恩，“猩红血钻”","claw",0,"enemy_2016_csphtm"],["xi","“自在”","orb",4,"enemy_1517_xi"],["sythef","流泪小子","claw",5,"enemy_2034_sythef"],["reid","“复仇者”","claw",0,"enemy_1539_reid"],["axetro","“遗弃者”","slam",0,"enemy_2005_axetro"],["dekght2","凋零骑士","slam",2,"enemy_1513_dekght_2"],["vtlionk","阿利斯泰尔，帝国余晖","slam",2,"enemy_1559_vtlionk"],["csdcr","绯红歌伶","orb",0,"enemy_2010_csdcr"],["dspred","复核洋流使者","orb",5,"enemy_1438_dspred"]];
  const enemies=Object.fromEntries(enemyRows.map(([k,n,w,m,id])=>[k,{k,n,w,m,id}]));
  const byId=new Map(Object.values(enemies).map(e=>[e.id,e]));
  const special=Object.fromEntries([["burn","灼燃"],["bleed","流血"],["chill","寒冷"],["frz","冻结"],["stun","晕眩"],["vul","脆弱"],["sun","破甲"],["weak","虚弱"],["taunt","嘲讽"],["shock","感电"],["conf","混乱"],["blind","致盲"],["wet","潮湿"],["ent","缠绕"],["mark","死亡印记"],["block","格挡"],["break","破盾"],["dodge","闪避"],["miss","未命中"],["exec","处决"],["revive","复苏"],["guard","护盾"],["heal","治疗"],["cheer","鼓舞"],["calm","理智"],["fumble","大失败"],["broke","武器碎裂"],["boss","首领登场"],["charge","首领蓄力"],["rage","首领狂暴"],["fall","首领倒下"]]);
  const sourceOf=u=>u?.foe&&(enemies[u.k]||byId.get(u.d?.id||u.a?.id));
  const latest=new Map();
  const ui=new Set(['click','confirm','pick','drop','error','buy','sell','equip','itemMerge',
    'bondUp','ready','start','settlementTeam','settlementFail','broadcast','danger','yourTurn',
    'joinRoom','disconnect','emote','leak','win','lose']);
  const previous=new Map(), voices=new Set(), pending=new Map();
  const limit=14;
  let lastHit=-1, lastSwing=-1, version=0, warmed;
  // 选相邻的另一个变体。局内战术随机数完全不参与。
  const choose=id=>{
    const prev=previous.get(id);
    const value=prev===undefined ? (Math.random()*3|0) : (prev+1+(Math.random()*2|0))%3;
    previous.set(id,value);
    return '@'+id+value;
  };
  const material=u=>sourceOf(u)?.m??(u?.m?.d?.sub==='guard'?2:0);
  const S={
    ctx:null,buf:Object.create(null),on:true,level23:1,cur:null,want:null,
    material,enemies,special,kinds,
    get voiceCount(){return voices.size},
    get bankSize(){return Object.keys(kit).length},
    has:k=>Object.hasOwn(weapon,k),
    boot(){
      if(this.ctx){
        if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
        this.score15?.start();
        return;
      }
      try{
        const c=this.ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
        const bus=()=>c.createGain();
        this.m=bus();
        this.m.gain.value=this.on?this.level23:0;
        this.effect=bus();
        this.panel=bus();
        this.music=bus();
        for(const b of [this.effect,this.panel,this.music])b.connect(this.m);
        const limiter=c.createDynamicsCompressor();
        limiter.threshold.value=-5;
        limiter.knee.value=4;
        limiter.ratio.value=17;
        limiter.attack.value=.002;
        limiter.release.value=.108;
        const safe=bus();
        safe.gain.value=.935;
        this.m.connect(limiter).connect(safe).connect(c.destination);
        if(this.want)this.bgm(this.want);
        this.prepare(['b0','b1','b2','xguard','xheal','xblock','xbreak','xdodge']);
      }catch(_){this.ctx=null}
    },
    async get(k){
      if(this.buf[k])return this.buf[k];
      if(pending.has(k))return pending.get(k);
      const src=k&&k[0]==='@'?kit[k.slice(1)]:aud[k];
      if(!src||!this.ctx)return;
      const p=(async()=>{
        try{
          const b=await this.ctx.decodeAudioData(decode(src).buffer);
          this.buf[k]=b;
          return b;
        }catch(_){return null}
      })();
      pending.set(k,p);
      try{return await p}finally{pending.delete(k)}
    },
    // 进战斗时只预解码当前队伍可能用到的层。试听页可单独请求某一组。
    prepare(ids){
      if(!this.ctx)return Promise.resolve();
      const keys=[];
      for(const id of new Set(ids))for(let j=0;j<3;j++){
        const k=id+j;
        if(kit[k]&&!this.buf['@'+k])keys.push('@'+k);
      }
      let i=0;
      const next=async()=>{while(i<keys.length)await this.get(keys[i++])};
      return Promise.all([next(),next(),next()]);
    },
    ready(k,mat,h){
      const w=weapon[k];
      return this.prepare(['a'+w,'i'+w+mat,'b'+h,'t'+w+h]);
    },
    prime(arms,foes,party){
      if(!this.ctx)return;
      const id=[],sources=foes.map(sourceOf).filter(Boolean);
      const include=(k,mats)=>{
        if(!this.has(k))return;
        const w=weapon[k];id.push('a'+w);
        for(const m of mats)id.push('i'+w+m);
        for(let j=0;j<3;j++)id.push('t'+w+j);
      };
      for(const u of [...foes,...party])id.push('d'+material(u));
      for(const k of arms)include(k,foes.map(material));
      for(const s of sources){
        id.push('e'+s.k);
        include(s.w,party.map(material));
      }
      if(foes.some(o=>o.d?.heavy||o.d?.boss||o.d?.sg||o.d?.big||o.d?.elite))
        include('slam',party.map(material));
      if(sources.some(o=>o.w==='claw'))include('wave',party.map(material));
      if(foes.some(o=>o.d?.sg||o.d?.boss||o.d?.big))id.push('xboss','xcharge','xrage','xfall');
      return this.prepare(id);
    },
    warm(){
      if(!this.ctx)return;
      if(!warmed){
        const keys=Object.keys(kit).sort((a,b)=>a[0].localeCompare(b[0]));
        let index=0;
        const load=async()=>{
          while(index<keys.length)await this.get('@'+keys[index++]);
        };
        warmed=Promise.all([load(),load(),load()]);
      }
      return warmed;
    },
    // 旧的音效调用也走总线。语音辅助提示走面板通道，不会被战斗让音压低。
    // 出击、胜负和结算音效响起时，背景音乐先让一让。
    play(k,v=1,rate=1){
      this.score15?.dip?.(k);
      return this.layer(k,v*.55,rate,0,ui.has(k)?4:2,ui.has(k)?this.panel:this.effect);
    },
    layer(k,v,rate,at,priority,bus){
      const c=this.ctx;
      if(!c||!this.on||!k||v<=0)return;
      const token=version;
      const start=b=>{
        if(!b||!S.on||token!==version)return;
        const now=c.currentTime,t=Math.max(now,at||0);
        if(voices.size>=limit){
          let lowest=null;
          for(const a of voices)if(!lowest||a.priority<lowest.priority)lowest=a;
          if(lowest.priority>priority)return;
          lowest.g.gain.cancelScheduledValues(now);
          lowest.g.gain.setTargetAtTime(0,now,.0018);
          lowest.s.stop(now+.007);
          voices.delete(lowest);
        }
        const s=c.createBufferSource(),g=c.createGain();
        s.buffer=b;
        s.playbackRate.value=rate;
        g.gain.value=v;
        s.connect(g).connect(bus);
        const record={s,g,priority};
        voices.add(record);
        s.onended=()=>{voices.delete(record);s.disconnect();g.disconnect()};
        s.start(t);
      };
      if(this.buf[k])return start(this.buf[k]);
      return this.get(k).then(start);
    },
    async bgm(k){
      if(this.score15)return this.score15.set(k);
      this.want=k;
      if(!this.ctx||this.cur?.k===k)return;
      const b=await this.get(k);
      if(!b||this.want!==k||this.cur?.k===k)return;
      const c=this.ctx,t=c.currentTime;
      if(this.cur){
        this.cur.g.gain.cancelScheduledValues(t);
        this.cur.g.gain.setValueAtTime(this.cur.g.gain.value,t);
        this.cur.g.gain.linearRampToValueAtTime(0,t+1);
        this.cur.s.stop(t+1.1);
      }
      const s=c.createBufferSource(),g=c.createGain();
      s.buffer=b;s.loop=true;
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(.26,t+1.4);
      s.connect(g).connect(this.music);s.start();
      this.cur={k,s,g};
    },
    mute(v){
      this.on=!v;
      this.score15?.mute(v);
      if(!this.m)return;
      this.m.gain.value=v?0:this.level23;
      if(v){
        version++;
        for(const a of voices)a.s.stop();
        voices.clear();
        lastHit=lastSwing=-1;latest.clear();
        const now=this.ctx.currentTime;
        this.music.gain.cancelScheduledValues(now);
        this.music.gain.setValueAtTime(1,now);
      }
    },
    cue(prefix,level,rate,at,priority){
      const key=choose(prefix);
      this.layer(key,level*(.96+Math.random()*.075),
        rate*(.965+Math.random()*.069),at,priority,this.effect);
    },
    effectCue(id,speed=1,level=1,rate=1){
      if(!this.on||!this.ctx||speed>4||!special[id])return;
      const now=this.ctx.currentTime;
      if(now-(latest.get(id)??-1)<.059)return;
      latest.set(id,now);
      const boss=['charge','rage','fall','boss'].includes(id);
      const v=boss?.53:['block','break','guard','exec','broke','revive'].includes(id)?.465:.344;
      this.cue('x'+id,v*level,rate*(1+.064*(speed-1)),now,boss?4:3);
    },
    detail13(id,speed=1,level=1,seed=0){
      if(!this.on||!this.ctx||speed>4)return;
      const key='detail/'+id,now=this.ctx.currentTime;
      const field=['wake','step','snow','sand'].includes(id);
      if(now-(latest.get(key)??-1)<(id==='clear'?.49:field?.077:.12))return;
      if(!this.buf[key]){
        const sound=detailBuffer13(this.ctx,id);
        if(!sound)return;
        this.buf[key]=sound
      }
      latest.set(key,now);
      const n=(previous.get(key)||0)+1;previous.set(key,n);
      const rate=(1+.04*(speed-1))*(1+.034*Math.sin(n*3.84+seed*2.12));
      this.layer(key,Math.min(1,level)*(speed>2?.76:1),rate,now,field||id==='clear'?1:3,this.effect)
    },
    voice(u,kind,at=0,speed=1){
      const s=sourceOf(u);
      if(!s||!this.on||!this.ctx||speed>2.5&&kind!=='die'||speed>4)return;
      const [level,pitch]=kind==='die'?[.436,.623]:kind==='hurt'?[.243,.856]:[.314,1.117];
      this.cue('e'+s.k,level,pitch*(1+.05*(speed-1)),at||this.ctx.currentTime,kind==='die'?3:2);
    },
    down(u,speed=1){
      if(!this.on||!this.ctx||speed>4)return;
      this.voice(u,'die',0,speed);
      this.cue('d'+material(u),.493,.734+.068*(speed-1),this.ctx.currentTime+.013,3);
      if(u.foe&&(u.d?.boss||u.d?.sg||u.d?.big))this.effectCue('fall',speed);
    },
    swing(k,speed=1,quick=false,from=null){
      if(!this.on||!this.ctx||!this.has(k)||speed>4)return;
      const now=this.ctx.currentTime;
      if(now-lastSwing<.0399)return;
      lastSwing=now;
      if(!quick)this.voice(from,'attack',now,speed);
      this.cue('a'+weapon[k],quick?.22:.40,1+.076*(speed-1)+(quick?.12:0),now,2);
    },
    hit(k,mat,weight=0,speed=1,quick=false,wide=false,when=0,target=null){
      if(!this.on||!this.ctx||!this.has(k)||speed>4)return;
      const now=this.ctx.currentTime,at=Math.max(now,when,lastHit+.0401);
      // 过密时丢弃积压的次击，避免停止连击后还在补播。
      if(at-Math.max(now,when)>.081)return;
      const chain=at-lastHit<.116;
      lastHit=at;
      const w=weapon[k],factor=(quick?.71:wide?.82:1)*(chain?.77:1);
      const rate=(1+.065*(speed-1))*(weight===0?1.05:weight===1?.955:.929);
      this.cue('i'+w+mat,[.61,.694,.746][weight]*factor,rate,at,4);
      if(!chain&&!quick)this.voice(target,'hurt',at+.012,speed);
      if(speed<3||(!chain&&!quick)){
        this.cue('b'+weight,[.20,.331,.396][weight]*factor,1+.09*(speed-1),at+.003,3);
      }
      if(speed<2.5&&!chain&&(!quick||weight===2)){
        this.cue('t'+w+weight,[.23,.289,.327][weight]*factor,rate,at+.029/speed,1);
      }
      if(weight&&!chain&&!quick&&!wide){
        if(mat===2||k==='shield')this.detail13('metal',speed,.54);
        else if(mat===4||k==='ice')this.detail13('glass',speed,.63);
        else if(k==='heavy'||k==='slam'||weight===2)this.detail13('stone',speed,.54);
      }
      if(weight&&!chain&&!quick){
        const g=this.music.gain;
        const current=g.value;
        g.cancelScheduledValues(at);
        g.setValueAtTime(current,at);
        g.linearRampToValueAtTime(weight===2?.43:.62,at+.017);
        g.setTargetAtTime(1,at+.086/speed,.094/speed);
      }
    }
  };
  return S;
}
