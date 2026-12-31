/* 创意工坊。只在玩家主动从主桌进入之后，读取独立草稿、工坊局及同源服务。 */
const Workshop=(()=>{
 const R=WorkshopRules,build=/*WORKSHOP_BUILD*/'',P='terra-workshop-1/',E=esc;
 const unpack=(k,v)=>k==='cells'&&Array.isArray(v)&&Array.isArray(v[0])?v.map(([b,l,p,nat,road,hide,foes,name,size,asset,altar,ref,blocked,cut,blank])=>({b,l,p,nat,road:!!road,hide:!!hide,foes:foes||[],name,size,asset,altar,ref,blocked:!!blocked,cut:!!cut,blank:!!blank})):v;
 const pack=(k,v)=>k==='cells'&&Array.isArray(v)&&v[0]?.b?v.map(q=>{const a=[q.b,q.l,q.p,q.nat,+q.road,+q.hide];if(q.foes?.length||q.name||q.size||q.asset||q.altar||q.ref!=null||q.cut||q.blank)a.push(q.foes,q.name,q.size,q.asset,q.altar,q.ref,+!!q.blocked,+!!q.cut);if(q.blank)a.push(1);return a}):v;
 const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(P+k),unpack)??d}catch{return d}};
 const id=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),v=>v.toString(16).padStart(2,'0')).join('');
 const picture=k=>url('stage15/'+k);
 const disabled=v=>v?'disabled':'';
 const b=(k,s,c='',a='')=>`<button type="button" data-wa="${E(k)}" class="${c}" ${a}>${s}</button>`;
 const input=(k,s,v,n=32,m='')=>`<label>${s}${m==='area'?`<textarea maxlength="${n}" data-bind="${k}">${E(v??'')}</textarea>`:`<input data-bind="${k}" value="${E(v??'')}" ${m==='number'?`type="number" min="1" max="${n}"`:`maxlength="${n}"`}>`}</label>`;
 const select=(k,s,obj,v)=>`<label>${s}<select data-bind="${k}">${Object.entries(obj).map(([a,n])=>`<option value="${E(a)}" ${String(v)===a?'selected':''}>${E(n)}</option>`).join('')}</select></label>`;
 const glyph={
  grass:'M4 18h16M12 18 6 7m6 11L17 5m-4 13 7-7',forest:'M5 18h14l-4-6h2L12 3 7 12h2zM12 18v4',rock:'M3 17l3-8 7-5 6 5 2 9H4zM6 9l7 3 6-3m-6 3v6',
  snow:'M12 2v20M4 7l16 10M4 17 20 7M9 4l3 3 3-3M9 20l3-3 3 3',sand:'M2 17h20L16 8l-5 6-4-4zM4 5h7',mt:'M2 19h20L13 4 8 13l-2-2zM9 11l3 1 2-2 3 1',
  water:'M3 9q3-4 6 0t6 0 6 0M3 16q3-4 6 0t6 0 6 0',camp:'M2 19h20L10 3m4 0L2 19m6 0 4-6 4 6',
  town:'M3 20V9h6v11m0-16h7v16m0-10h5v10H3m9-12v6',tower:'M8 21 12 5l4 16M9 16h6M5 4q-4 4 0 8M19 4q4 4 0 8',
  cache:'M3 7h18v13H3zM3 12h18M9 10h6v4H9z',gate:'M3 20V5h4v4h10V5h4v15H3zm6 0v-6h6v6',bridge:'M2 17q10-19 20 0M2 17h20M8 11v6m8-6v6',
  event:'M4 3h16v18H4zM9 9a3 3 0 1 1 4 3l-1 2m0 2v1',foe:'M4 5l4 3h8l4-3v10l-8 5-8-5zm3 6 3 2m7-2-3 2',elite:'M12 3 3 12l9 9 9-9zM8 11l4 4 4-4',boss:'M3 7l5 3 4-6 4 6 5-3-2 10H5zM5 20h14',
  stop:'M12 3v18M4 6h13l3 3-3 3H4z',start:'M6 21V3l14 6-14 6',end:'M5 21V3h15l-4 5 4 5H5',
  up:'M4 13l8-8 8 8M4 20l8-8 8 8',down:'M4 4l8 8 8-8M4 11l8 8 8-8',road:'M4 21l5-18m6 0 5 18m-8-2v-5m0-3V7',unroad:'M4 21l5-18m6 0 5 18M3 4l18 16',
  show:'M2 12Q12-2 22 12 12 26 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',hide:'M3 3l18 18M2 12Q12-2 22 12 12 26 2 12z',chapter:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5'
 };
 const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${glyph[k]||glyph.chapter}"/></svg>`;
 function open({mount,home,direct}){
  let root,tab=0,table3,timer,dial,cleanup,who=get('device',''),samples=[R.campaign('terra'),R.campaign('jieyuan'),...R.samples()],online=false,featured=[],mine=[],serial=0;
  const safe=fn=>(...a)=>{try{Promise.resolve(fn(...a)).catch(warn)}catch(e){warn(e)}};
  const warn=e=>{console.warn('创意工坊',e);announce(e.message||'暂时无法操作')};
  function announce(s){const wrap=dial||root;$('.ws-toast',wrap)?.remove();const x=document.createElement('div');x.className='ws-toast';x.setAttribute('role','status');x.textContent=s;wrap.append(x);clearTimeout(timer);timer=setTimeout(()=>x.remove(),3350)}
  function put(k,x){try{localStorage.setItem(P+k,JSON.stringify(x,pack));return true}catch{announce('本机空间不足，请导出作品留存');return false}}
  const forget=k=>localStorage.removeItem(P+k);
  if(!who){who=id();put('device',who)}
  const save=r=>{r.time=Date.now();return put('draft/'+r.id,r)};
  function drafts(){
   const out=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith(P+'draft/')){const d=get(k.slice(P.length));if(d?.doc)out.push(d)}}
   return out.sort((a,b)=>b.time-a.time)
  }
  async function send(op,d={}){
   if(!/^https?:$/.test(location.protocol))throw Error('请通过工坊预览服务进入，离线可制图与试跑');
   let a;
   try{const f=await fetch(new URL('workshop',location.href),{method:'POST',headers:{'Content-Type':'application/json','X-Atelier':who},body:JSON.stringify({...d,op,build}),signal:AbortSignal.timeout(11000)});a=await f.json()}catch{throw Error('未连接工坊服务，请检查预览服务后重试')}
   if(a.err)throw Error(a.err);if(a.build&&a.build!==build)throw Error('工坊规则已更新，请重新载入');return a
  }
  function closeDialog(){if(dial){dial.close();dial.remove();dial=null}}
  function dialog(title,body,action=closeDialog,change,ok='完成'){
   const h=dial||document.createElement('dialog'),same=h.dataset.title===title,scroll=same?$('.ws-body',h).scrollTop:0;
   dial=h;h.dataset.title=title;h.className='ws-dia';h.setAttribute('aria-label',title);
   h.innerHTML=`<header><strong>${E(title)}</strong>${b('cancel','×','square','aria-label="关闭"')}</header><div class="ws-body">${body}</div>${ok?`<footer>${b('ok',ok,'yellow')}</footer>`:''}`;
   h.oncancel=e=>{e.preventDefault();closeDialog()};
   h.onclick=safe(async e=>{e.stopPropagation();const a=e.target.closest('button[data-wa]');if(!a||a.disabled)return;if(a.dataset.wa==='cancel')return closeDialog();sfx('click');a.disabled=true;try{await action(a.dataset.wa)}finally{a.disabled=false}});
   h.oninput=safe(e=>{if(e.target.dataset.bind&&e.target.tagName!=='SELECT')change?.(e.target.dataset.bind,e.target.value,false)});
   h.onchange=safe(e=>{if(e.target.tagName==='SELECT')change?.(e.target.dataset.bind,e.target.value,true)});
   if(!h.open){root.appendChild(h);h.showModal()}
   $('.ws-body',h).scrollTop=scroll
  }
  function release(){serial++;closeDialog();cleanup?.();cleanup=null;table3?.dispose();table3=null}
  function show(name){
   release();root=mount('atelier','');root.classList.add('ws-'+name);
   if(name==='editor')root.style.setProperty('--rostrum','url("'+picture('rostrum')+'")');
   root.style.setProperty('--workshop','url("'+picture('workshop')+'")');root.style.setProperty('--director','url("'+picture('director')+'")');
   return root
  }
  function listen(action,key,dispose){
   cleanup=dispose;
   root.onclick=safe(async e=>{if(dial)return;const a=e.target.closest('button[data-wa]');if(!a||a.disabled||a.dataset.wait)return;sfx('click');a.dataset.wait='1';try{await action(a.dataset.wa)}finally{delete a.dataset.wait}});
   root.onkeydown=safe(e=>{if(dial||e.target.matches('input,textarea,select'))return;if(e.key==='Escape'){e.preventDefault();return action('back')}key?.(e)})
  }
  function table(r,g){table3?.dispose();table3=WorkshopTable.make(r,g);return table3}
  const lens=()=>`<nav class="ws-lens">${[['zoomIn','＋','放大'],['zoomOut','−','缩小'],['rotate','⟳','旋转'],['center','⌖','复位']].map(([k,l,t])=>b(k,l,'square',`title="${t}" aria-label="${t}"`)).join('')}</nav>`;
  function camera(t,k){switch(k){case 'zoomIn':t.scale(1.2);break;case 'zoomOut':t.scale(.82);break;case 'rotate':t.rotate();break;case 'center':t.home();break;default:return false}return true}
  function download(doc){
   const a=document.createElement('a');a.download=(doc.title||'远征')+'.terra.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(doc)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
  }
  function help(){
   dialog('工坊手册',`<h3>01　制图与试跑</h3><p>先选素材，再点地图。地貌可连刷，地标和敌人也能拖到地格上。铺路时依次点起点和落点。选「移动」平移，滚轮或双指缩放。点地图查看地格，多选后可复制一片区域。</p><h3>02　叙事</h3><p>在空地放奇遇卡，为选项指定检定、成败结果和后续事件。任务可以串起线索与事件，章节可以跨地图。「试跑」始终从草稿副本开始。</p><h3>03　组队与带团</h3><p>房间可选三人或六人。干员各自掷步，附近队友可以支援。空缺席位默认由 AI 补齐，六人房也可以选「不补 AI」，来几人就几人出发。四人以上的队伍，点干员卡右侧的「队友」翻页查看另外几席，亮点表示另一页有队员正在行动。预设带团按剧本触发，允许团长临场插入事件。自由主持由团长出牌。六人房最多六名队员，独立团长另占一席，团长也可以兼任队员。</p><h3>04　分享</h3><p>本机草稿可导出。分享码锁定版本，更新不会改变已开的房间。公开申请仅在通过审核后展示。作者身份、收藏与重连凭据保存在当前浏览器，请妥善保管。工坊房间在最后一次行动后保留 14 天。</p>`)
  }
  function template(fn){
   let type='random',d={w:36,h:26,seed:Math.floor(Math.random()*999999)+1};
   function paint(){dialog('新建沙盘',`<h4>生成底图</h4><div class="ws-grid">${Object.entries(R.themes).map(([k,v])=>b('theme:'+k,icon(k)+'<span>'+v+'</span>',k===type?'tile on':'tile')).join('')}</div><h4>远征范围</h4><div class="ws-row">${[[12,9],[36,26],[60,60],[100,80],[83,126]].map(([w,h])=>b('size:'+w+'x'+h,w+'×'+h,w===d.w&&h===d.h?'on':'')).join('')}</div><div class="ws-size">${input('w','宽 · 列',d.w,512,'number')}${input('h','高 · 行',d.h,512,'number')}${input('seed','种子',d.seed,2147483646,'number')}</div><p>尺寸独立可调。每幕最多 32768 格，开始制图后仍可向四周扩边。</p>`,key=>{
    const [k,v]=key.split(':');if(k==='ok'){
     if(!Object.values(d).every(Number.isInteger)||d.seed<1||d.seed>2147483646)throw Error('尺寸和种子请填正整数');
     const a=R.template(type,d.w,d.seed,d.h);closeDialog();fn(a);return
    }
    if(k==='theme')type=v;else [d.w,d.h]=v.split('x').map(Number);paint()
   },(k,v)=>d[k]=Number(v),'生成并编辑')}paint()
  }
  const pin=x=>x.id+'.'+x.rev,states={pending:'待审核',public:'已公开',code:'仅分享码',hidden:'已撤下',rejected:'未通过'},levels=['初探','远征','绝境'];
  function share(x){
   const code=typeof x==='string'?x:pin(x);
   dialog(code.startsWith('R')?'邀请队友':'分享作品',`<p>在同一个工坊服务中，点「输入代码」并粘贴。</p><input class="ws-code" value="${E(code)}" readonly>`,async()=>{
    try{await navigator.clipboard.writeText(code);closeDialog();announce('已复制 '+code)}catch{const a=$('.ws-code',dial);a.focus();a.select();if(document.execCommand('copy')){closeDialog();announce('已复制')}else announce('请选择上方代码复制')}
   },null,'复制代码')
  }
  function publish(record){
   const doc=R.verify(record.doc);let scope='code';
   dialog(record.remote?'发布新版本':'分享作品',`<h3>${E(doc.title)}</h3><p>${doc.chapters.length} 幕 · ${E(doc.author)} · ${doc.copy?'开放署名改编':'禁止改编'}</p>${select('scope','作品可见性',{code:'仅分享码',apply:'申请公开'},scope)}<p>申请公开后先生成分享码，审核通过后才出现在公开区。每次更新生成新版本，旧房间保留原版本。</p>`,async()=>{
    const a=await send('publish',{doc,id:record.remote,public:scope==='apply'});
    record.remote=a.id;record.rev=a.rev;save(record);share(a)
   },(_,v)=>scope=v,'生成分享码')
  }
  const edit=r=>workshopEditor(ctx,r);
  function create(doc){const r={id:id().slice(0,16),doc};save(r);edit(r)}
  function preview(r){return workshopPlay(ctx,{record:r,doc:r.doc,trial:true})}
  function stash(code,title){put('rooms',[{code,title},...get('rooms',[]).filter(o=>o.code!==code)].slice(0,12))}
  function enter(r){stash(r.code,r.title);return workshopPlay(ctx,{room:r})}
  function leave(code){put('rooms',get('rooms',[]).filter(o=>o.code!==code));gallery(3)}
  const nick=()=>get('nick','制图员'),ops=()=>Object.fromEntries(Object.entries(OPS).map(([k,v])=>[k,v.cn+' · '+v.job]));
  async function invite(code){
   const a=code.trim().toUpperCase().split('.');
   if(/^R[A-F0-9]{8}$/.test(a[0]))return enter(await send('join',{code:a[0],nick:nick()}));
   const w=await send('get',{id:a[0],rev:Number(a[1])||undefined});
   const recent=get('recent',[]);put('recent',[{...w,doc:undefined},...recent.filter(y=>pin(y)!==pin(w))].slice(0,16));
   gallery(4,w)
  }
  function redeem(){
   let code='',n=nick();
   dialog('输入代码',input('code','作品分享码 / 房间码',code,32)+input('nick','房间昵称',n,12),async()=>{put('nick',n);await invite(code)},(k,v)=>{if(k==='code')code=v;else n=v},'打开')
  }
  async function launch(x,mode='solo',dual=false,k=R.units[0],limit=3,fill=true){
   const doc=x.doc,net=x.rev&&x.id?.startsWith('W');
   if(mode==='solo'&&(!net||x.mine||x.copy))return workshopPlay(ctx,{doc,team:[k,...R.units.filter(y=>y!==k)].slice(0,3)});
   let r=await send('create',{...(net?{id:x.id,rev:x.rev}:{doc}),mode,limit,fill,dual,nick:nick(),k});
   if(mode==='solo')return workshopPlay(ctx,{room:r,onlineSolo:true});
   return enter(r)
  }
  function group(x,hostsOnly=false){
   let mode=x.doc.official?'guided':'coop',limit=3,fill=true,dual=false,n=nick(),unit=R.units[0];
   function paint(){
    const dm=['guided','free'].includes(mode),official=x.doc.official;
    const desc=mode==='coop'?'每人操控一名干员。':mode==='guided'?'按剧本推进，团长可以插入奇遇、旁白与检定。':official?'保留地图和遭遇，由团长掌握主线推进时机。':'跳过自动事件与预设任务，由团长决定出牌节奏。';
    const sizes=[3,6].map(v=>b('size:'+v,(v===6?'六人房':'三人房'),limit===v?'on':'','aria-pressed="'+(v===limit)+'"')).join('');
    const seats=dm&&!dual?'独立团长 ＋ 1–'+limit+' 名队员':'最多 '+limit+' 名队员';
    dialog('组建远征队',`<div class="ws-hero ws-room-art ${dm?'host':''}"><strong>${E(x.doc.title)}</strong></div>
     <div class="ws-row ws-size4">${sizes}${b('joinRoom','输入房间码','dark')}</div>
     <div class="ws-row ws-modes4">${(hostsOnly?['guided','free']:['coop','guided','free']).map(k=>b(k,R.modes[k],mode===k?'on':'')).join('')}</div>
     <p class="ws-count4"><b>${seats}</b>　${desc}</p>
     ${limit===6?select('fill','空缺席位',{yes:'由 AI 补满六人',no:'不补 AI · 来几人就几人出发（不足三人补到三人）'},fill?'yes':'no'):''}
     ${dm?select('dm','主持方式',{alone:'独立团长 ＋ 1–'+limit+' 名队员',dual:'房主兼任团长 · 占一个队员席'},dual?'dual':'alone'):''}
     <div class="ws-room-fields">${input('name','昵称',n,12)}${official?select('hard','战役难度',levels,x.doc.hard):''}</div>
     ${!dm||dual?select('unit','出战干员',ops(),unit):''}`,key=>{
      if(key==='joinRoom'){put('nick',n);closeDialog();return redeem()}
      if(key==='size:3'||key==='size:6'){limit=Number(key.slice(-1));paint();return}
      if(key!=='ok'){mode=key;paint();return}
      put('nick',n);return launch(x,mode,dm&&dual,unit,limit,limit!==6||fill)
     },(k,v)=>{if(k==='dm'){dual=v==='dual';paint()}else if(k==='fill')fill=v==='yes';else if(k==='unit')unit=v;else if(k==='hard')x.doc.hard=Number(v);else n=v},limit===6?'创建六人房':'创建房间')
   }paint()
  }
  function manage(x){
   const canEdit=x.draft,remote=x.id?.startsWith('W'),editable=x.mine||x.doc.copy;
   dialog('作品选项',`<h3>${E(x.doc.title)}</h3>${x.doc.source?`<p>改编自 ${E(x.doc.source)}</p>`:''}
    ${canEdit?b('publish','分享 / 申请公开','block purple'):''}${remote?b('share','查看分享码','block'):''}
    ${x.doc.official?b('copy','复制到我的草稿 · 基于官方底图改编','yellow block'):canEdit||editable?b('copy','复制到我的草稿','block')+b('export','导出作品文件','block'):''}
    ${canEdit?b('remove','删除草稿','block warn'):remote?x.mine?b('revoke','撤下当前版本','block warn'):b('flag','举报作品','block warn'):''}`,k=>{
    if(k==='publish')return publish(x.draft);
    if(k==='share')return share(x);
    if(k==='copy'){if(x.doc.official)return create(R.paper(x.doc.official));const d=R.clone(x.doc);d.title=d.title.slice(0,31)+' · 副本';if(remote&&!x.mine)d.source=pin(x);return create(d)}
    if(k==='export'){download(x.doc);closeDialog();return}
    if(k==='flag'){let reason='';return dialog('举报作品',input('reason','举报原因',reason,240,'area'),async()=>{await send('report',{id:x.id,rev:x.rev,reason});closeDialog();announce('已提交审核')},(_,v)=>reason=v,'提交')}
    if(k==='remove'||k==='revoke')return dialog(k==='remove'?'删除本机草稿':'撤下此版本','<p>确认处理「'+E(x.doc.title)+'」？已有的房间不受影响。</p>',async()=>{
     if(k==='remove')forget('draft/'+x.draft.id);else await send('withdraw',{id:x.id,rev:x.rev});gallery(1)
    },null,'确认');
    closeDialog()
   })
  }
  async function importDoc(f){
   if(!f)return;if(f.size>24000000)throw Error('文件超过容量');
   let data;try{data=JSON.parse(await f.text())}catch{throw Error('请选择导出的作品文件')}
   create(data.official?R.paper(data.official):R.clean(data))
  }
  function gallery(which=0,selected){
   tab=which;Sweep16.go('workshop');
   const h=show('gallery'),ticket=serial;
   h.innerHTML=`<div class="ws-top">${b('back','‹　返回大厅','back')}<div class="ws-title"><i>WORKSHOP</i><b>创意工坊</b></div><span data-net>连接中</span>${b('help','手册')}${b('redeem','输入代码','purple')}${b('new','＋ 新建沙盘','yellow')}</div>
    <div class="ws-rack"><nav class="ws-cats"></nav><div class="ws-filters"><input type="search" placeholder="搜索作品或作者" aria-label="搜索作品"><select aria-label="按题材筛选"><option value="">全部题材</option>${['探索','剧情','战斗','解谜','生存'].map(s=>'<option>'+s+'</option>').join('')}</select></div><section class="ws-list"></section><input hidden type="file" accept=".json" aria-label="导入作品文件"></div>
    <div class="ws-bench"><canvas aria-label="立体作品预览"></canvas>${lens()}<div class="ws-stamp">TERRA EXPEDITION　/　<span></span></div></div><article class="ws-detail"></article>`;
   const search=$('[type=search]',h),filter=$('.ws-filters select',h),list=$('.ws-list',h),detail=$('.ws-detail',h),file=$('[type=file]',h);
   let x=null,rows=[],idx=0,loading=0,grid=null;
   function starred(y){return get('stars',[]).some(z=>pin(z)===pin(y))}
   const builtin=samples.map((doc,i)=>({id:doc.official?'C-'+doc.official:'B'+(i-2),doc,title:doc.title,author:doc.author,kind:doc.kind,hard:doc.hard,count:doc.chapters.length}));
   const roomRows=()=>[...get('nativeSave',null)?[{title:get('nativeSave').doc.title,local:true}]:[],...get('rooms',[])];
   function draw(){
    $('.ws-cats',h).innerHTML=['作品库','我的','收藏','续局','收到'].map((v,i)=>b('tab:'+i,v,i===tab?'on':'')).join('');
    const ds=drafts().map(r=>({id:r.id,draft:r,doc:r.doc,title:r.doc.title,kind:r.doc.kind,count:r.doc.chapters.length,author:r.doc.author,hard:r.doc.hard}));
    rows=[builtin.concat(featured),ds.concat(mine),get('stars',[]).map(a=>builtin.find(y=>a.id===y.id)||a),roomRows(),get('recent',[])][tab];
    if(selected&&tab===4&&!rows.some(y=>pin(y)===pin(selected)))rows.unshift(selected);
    const seen=new Set;
    rows=rows.filter(y=>{
     const q=y.local?'local':y.code||pin(y);if(seen.has(q))return false;seen.add(q);
     return !y.code&&!y.local?(!filter.value||y.kind===filter.value)&&[y.title,y.author,y.id].join(' ').toLowerCase().includes(search.value.trim().toLowerCase()):true
    });
    $('.ws-filters',h).hidden=tab===3;
    list.innerHTML=(tab===1?b('import','＋ 导入作品文件','block'):'')+rows.map((y,i)=>{
     const sub=y.doc?.official?'官方战役　TE-0'+(y.doc.official==='terra'?'1':'2'):y.local?'本机单人局':y.code?y.code:y.draft?'本机草稿':y.rev?states[y.status]+' · V'+y.rev:'预设剧本';
     return b('row:'+i,`<i>${String(i+1).padStart(2,'0')}</i><span><small>${sub}</small><strong>${E(y.title||'未命名远征')}</strong><small>${y.doc?.official?'完整战役 · 三章十一阶段':y.count?E(y.author)+'　/　'+y.kind+' · '+y.count+' 幕':'继续行动　›'}</small></span>${icon(y.code?'gate':y.kind==='剧情'?'event':y.kind==='战斗'?'foe':'chapter')}`,'ws-slip'+(x&&pin(y)===pin(x)?' on':''))
    }).join('')+(!rows.length?`<p>${['没有匹配的作品','新建或导入你的第一张沙盘。','点作品下方的星标即可收藏。','暂无可以继续的工坊局。','输入分享码后，作品会保留在这里。'][tab]}</p>`:'')+(tab===0&&featured.length===0?'<p class="ws-muted">'+(online?'公开作品通过审核后会在此展示。':'离线可浏览预设剧本和本机草稿。')+'</p>':'');
   }
   function showDetail(){
    if(!x){detail.innerHTML=`<h2>${tab===3?'继续远征':'自制远征'}</h2><p>${tab===3?'选择一段行动记录继续，或输入房间码重连。':'在沙盘上画一条路，给下一支远征队留一段故事。'}</p><div class="ws-row">${b(tab===3?'redeem':'new',tab===3?'输入房间码':'＋ 新建沙盘','yellow')}</div>`;return}
    const d=x.doc;
    detail.innerHTML=`<div class="ws-sub">${d.kind}　/　${levels[d.hard]}　·　${d.official?'三章十一阶段':d.chapters.length+' 幕'}　·　${E(d.author)}</div>
    <h2>${E(d.title||'未命名远征')}</h2><p>${E(d.desc||d.chapters[0]?.name||'')}</p><div class="ws-row">
    ${x.draft?b('edit','编辑','purple'):b('star',starred(x)?'★':'☆','square','aria-label="收藏"')}${b('more','更多')}${b('group','组队 / 带团','dark grow')}${b('solo','单人开局　›','yellow grow')}</div>`
   }
   function display(data){
    x=data;const c=x?.doc.chapters[0],img=$('.ws-bench',h);img.classList.toggle('still',!c);
    if(c){
     if(!grid)grid=table(h,()=>false);
     grid.update({...c,cells:c.cells.map(t=>t.hide&&!x.draft?{...t,p:'',fog:true}:t)},{hero:true,official:x.doc.official,layers:x.doc.chapters.length},true);
     $('.ws-stamp span',h).textContent=c.w+' × '+c.h+'　'+c.name
    }
    draw();showDetail()
   }
   async function pick(y){
    const n=++loading;
    if(y?.code)return invite(y.code);
    if(y?.local)return workshopPlay(ctx,get('nativeSave'));
    if(y&&!y.doc){try{y=await send('get',{id:y.id,rev:y.rev})}catch(e){if(serial===ticket&&n===loading)display(null);throw e}}
    if(serial===ticket&&n===loading)display(y)
   }
   function reset(){draw();return pick(tab===3?null:rows[0])}
   function star(){
    const a=get('stars',[]).filter(y=>pin(y)!==pin(x));
    if(!starred(x))a.unshift({...x,doc:undefined,draft:undefined});put('stars',a);if(tab===2)return reset();showDetail()
   }
   listen(k=>{
    if(camera(grid,k))return;
    const [cmd,num]=k.split(':');
    switch(cmd){
     case 'back':release();home();return;
     case 'tab':selected=null;tab=Number(num);search.value=filter.value='';return reset();
     case 'row':return pick(rows[Number(num)]);
     case 'star':return star();
     case 'help':return help();
     case 'redeem':return redeem();
     case 'new':return template(create);
     case 'import':file.click();return;
     case 'edit':return edit(x.draft);
     case 'more':return manage(x);
     case 'solo':return launch(x);
     case 'group':return group(x)
    }
   });
   search.oninput=filter.onchange=safe(reset);file.onchange=safe(()=>importDoc(file.files[0]));
   draw();safe(pick)(selected||(tab===3?null:rows[0]));
   send('list').then(data=>{
    if(ticket!==serial)return;online=true;featured=data.public;mine=data.mine;$('.ws-top [data-net]',h).textContent='已连接';draw()
   }).catch(()=>{if(ticket===serial){online=false;$('.ws-top [data-net]',h).textContent='离线';draw()}})
  }
  const ctx={R,release,b,select,input,esc:E,icon,save,announce,show,dialog,closeDialog,preview,send,publish,back:()=>gallery(1),lens,table,camera,template,download,help,listen,put,get,forget,share,ops,stash,leave,disabled,safe,edit,home:()=>gallery(tab),build};
  const viaMap=direct&&samples.find(d=>d.official===direct);
  if(viaMap){
   const x={id:'C-'+direct,doc:viaMap,title:viaMap.title,kind:viaMap.kind,author:viaMap.author,hard:viaMap.hard};
   gallery(0,x);group(x,true)
  }else gallery()
 }
 return {open}
})();

