/* 同一张地图用于编辑、预览、验证与实际行军。 */
function workshopEditor(ctx,record){
 const {R,b,select,input,esc:E,icon,save,announce,show,dialog,closeDialog,preview,send,publish,back}=ctx;
 let nation='auto',doc=record.doc,chapter=0,cell=-1,tool='hand',brush=0,panel='地貌',mobKey='slime',event='',draftStroke=null,roadStart=-1,previewing=false,player=false,fromBoard=null,last=-1,selection=new Set,clip=null;
 const undo=[],redo=[],C=()=>doc.chapters[chapter];
 const uid=()=>crypto.randomUUID?.().slice(0,12)||Math.random().toString(36).slice(2,13);
 const checkpoint=()=>JSON.stringify([doc,chapter,cell]);
 function remember(s){if(s===checkpoint())return;undo.push(s);if(undo.length>Math.max(3,Math.min(70,9000000/s.length)))undo.shift();redo.length=0;persist()}
 function persist(){record.doc=doc;let ok=save(record);const o=$('[data-saved]',root);if(o)o.textContent=ok?'草稿已保存':'保存失败，请导出';return ok}
 function change(fn,all=true){const old=checkpoint();fn();remember(old);if(all)render()}
 function history(src,dst){if(!src.length)return;dst.push(checkpoint());[doc,chapter,cell]=JSON.parse(src.pop());selection.clear();roadStart=-1;persist();render()}
 const root=show('editor');
 const tabs=['地貌','地标','敌群','奇遇','任务','章节'];
 root.innerHTML=`<div class="ws-top">${b('back','‹　我的作品','back')}<div class="ws-title"><i>MAP EDITOR</i><b data-title></b></div><span data-saved>本机草稿</span>${b('undo','↶','square','title="撤销" aria-label="撤销"')}${b('redo','↷','square','title="重做" aria-label="重做"')}${b('check','检查')}${b('try','▶ 试跑','yellow')}${b('more','更多')}</div>
 <div class="ws-bench"><canvas aria-label="地图编辑沙盘"></canvas>${ctx.lens()}<div class="ws-hint"></div></div>
 <div class="ws-tabs"></div><aside class="ws-panel"></aside><footer class="ws-foot"></footer>`;
 const table=ctx.table(root,gesture);
 const rail=$('.ws-tabs',root),side=$('.ws-panel',root),foot=$('.ws-foot',root);
 const opts=(o,fn)=>Object.fromEntries(Object.keys(o).map(k=>[k,fn(k)]));
 
 const coord=i=>i<0?'点地图选格':(1+i%C().w)+' 列 '+(1+Math.floor(i/C().w))+' 行';
 const roster=()=>C().base==='jieyuan'?Object.keys(JY_FOES2).filter(k=>!['jyLiang','jySlip'].includes(k)):Object.keys(FOES).filter(k=>FOES[k].id&&FOES[k].cn);
 const foes=Object.fromEntries(Object.entries(R.allFoes).map(([k,e])=>[k,e.cn]));
 const materials=Object.fromEntries(R.items.map(k=>[k,ITEMS[k].n]));
 const weapons=Object.fromEntries(R.gear.map(k=>[k,GEAR[k].n]));
 const evtNames=()=>Object.fromEntries(C().events.map(e=>[e.id,e.title]));
 const modes={hand:'移动',select:'多选',rub:'擦除',up:'抬高',down:'降低',region:'涂区域',road:'铺铁路',unroad:'拆轨',hide:'遮蔽',show:'揭开',start:'起点',end:'终点'};
 const name=k=>R.terrain[k]||R.props[k]||modes[k]||k;
 const tile=k=>b('tool:'+k,icon(k)+'<span>'+name(k)+'</span>',tool===k?'tile on':'tile','draggable="true"');
 function hint(s){$('.ws-hint',root).textContent=s}
 function paintBoard(home=false){
  const c=C();
  const board=player?{...c,cells:c.cells.map((q,i)=>q.hide||doc.fog&&i!==c.start&&!R.around(c,c.start).includes(i)?{...q,p:'',fog:true}:q)}:c;
  table.update(board,{editor:true,selected:cell,many:[...selection]},home);
  $('[data-title]',root).textContent=doc.title+' / '+c.name;
  $('.ws-title',root).title=doc.title;
  hint(fromBoard?'点选目标地格':player?'队员视野 · 再点切回编辑':roadStart>=0?'再点一格，自动连通道路':tool==='hand'?'拖动平移 · 点地格查看 · 双指缩放':name(tool)+'　'+coord(cell))
 }
 const group=(a,d='')=>`<div class="ws-grid ${d}">${a.map(tile).join('')}</div>`;
 function info(){
  const q=C().cells[cell];if(!q)return '';
  const m=R.mob(q.p),e=C().events.find(v=>v.when==='cell'&&v.at===cell);
  return `<section class="ws-note"><small>${coord(cell)}</small><h4>${name(q.b)} · 高度 ${q.l} ${q.p?' / '+name(q.p):''}</h4>
   ${['town','port','village','stop','den','wharf','tower'].includes(q.p)?b('placeName',E(q.name||'地标命名与规模'),'block'):''}
   ${m?`<div class="ws-row">${q.foes.map((k,i)=>b('remove:'+i,R.allFoes[k].cn+' ×','sub')).join('')}${q.foes.length<4?b('addmob','＋ 增援'):''}</div><small>行军抵达本格时触发战斗</small>`:''}
   ${q.p==='altar'?b('altarArt',E(ALTAR[q.altar]?.n||'选择圣所'),'block'):''}
   ${e?b('event:'+e.id,'编排「'+E(e.title)+'」','yellow'):''}
   <div class="ws-row">${b('copy','复制')}${b('cut','移动')}${b('clear','清空','warn')}</div></section>`
 }
 function render(home=false){
  if(!roster().includes(mobKey))mobKey=roster()[0];
  const c=C(),lastTop=side.dataset.pane===panel?side.scrollTop:0;side.dataset.pane=panel;player=false;
  rail.innerHTML=tabs.map((n,i)=>b('tab:'+i,icon(['grass','town','foe','event','end','chapter'][i])+'<span>'+n+'</span>',n===panel?'on':'')).join('');
  let content='';
  if(panel==='地貌'){
   content='<div class="ws-row">'+b('extent','扩边')+b('generate','生成新底图')+'</div>'+select('nation','国家与风格',R.nations,nation)+group(['region',...Object.keys(R.terrain)])+'<h4>测绘工具</h4>'+group(['up','down','road','unroad','hide','show'])+
    '<div class="ws-row">'+[0,1,2].map(i=>b('size:'+i,['单格','小笔刷','大笔刷'][i],brush===i?'on':'')).join('')+'</div>'
  }else if(panel==='地标'){
   content=group(['start','end',...Object.keys(R.props).filter(k=>!['foe','elite','boss'].includes(k)&&!ATLAS9[k])])+'<h4>地图奇观</h4>'+group(Object.keys(ATLAS9))
  }else if(panel==='敌群'){
   content=group(['foe','elite','boss'])+'<h4>部署成员</h4><div class="ws-grid mobs">'+roster().map(k=>b('mob:'+k,`<img draggable="false" src="${foeIcon15(R.allFoes[k].id)}" alt=""><span>${E(R.allFoes[k].cn)}</span>`,mobKey===k?'tile on':'tile','draggable="true"')).join('')+'</div>'
  }else if(panel==='奇遇'){
   content=group(['event','hide','show'])+'<div class="ws-row">'+b('newcard','＋ 叙事牌','purple')+b('preset','预设奇遇')+b('original','原版奇遇')+'</div>'+
   c.events.map((e,j)=>`<div class="ws-entry">${b('event:'+e.id,E(e.title)+'<small>'+R.triggers[e.when]+'</small>','grow')}${b('locate:'+e.at,'⌖','square')}${b('eraseEvt:'+j,'×','warn')}</div>`).join('')
  }else if(panel==='任务'){
   content=group(['start','end','stop'])+'<p>完成全部目标后抵达终点。未添加任务时可直接探索。</p>'+b('goals','＋ 编辑目标','yellow')+c.goals.map(a=>b('locate:'+a.at,E(a.label||R.goals[a.k]),'block')).join('')
  }else{
   content=b('project','作品资料','yellow block')+doc.chapters.map((q,i)=>b('chapter:'+i,'<i>0'+(i+1)+'</i> '+E(q.name),i===chapter?'block on':'block')).join('')+
    '<div class="ws-row">'+b('chapterEdit','本幕设置')+b('chapterCopy','复制')+b('newChapter','＋ 新幕')+'</div>'
  }
  side.innerHTML=`<h3>${panel}<small>${c.w} × ${c.h}</small></h3>${info()}${content}`;
  foot.innerHTML=`${['hand','select','rub'].map(k=>b('tool:'+k,name(k),k===tool?'on':'')).join('')}${clip?b('paste',clip.move?'放到此处':'粘贴','yellow'):''}${b('eye','队员视野')}${b('prev','‹')}<b>${chapter+1} / ${doc.chapters.length}</b>${b('next','›')}${b('publish','发布','yellow')}`;
  const region=$('[data-bind=nation]',side);if(region)region.onchange=()=>{nation=region.value;tool='region';render()};
  paintBoard(home);side.scrollTop=home?0:lastTop
 }
 function eachRegion(i,fn){
  const s=new Set([i]);for(let j=0;j<brush;j++)for(const a of [...s])for(const k of R.around(C(),a))s.add(k);
  for(const a of s)fn(a)
 }
 function clearObject(i){C().events=C().events.filter(e=>e.at!==i||e.when!=='cell');Object.assign(C().cells[i],{p:'',name:'',asset:'',foes:[]})}
 function plot(i){
  if(i<0||i===last)return;last=i;const c=C();cell=i;
  if(tool==='select'){selection.add(i);return}
  if(!draftStroke.seen)draftStroke.seen=new Set;
  eachRegion(i,k=>{
   if(draftStroke.seen.has(k))return;draftStroke.seen.add(k);const q=c.cells[k];
   if(tool==='region'||R.terrain[tool]&&nation!=='auto')q.nat=nation;
   if(R.terrain[tool]){delete q.blank;q.b=tool;q.blocked=false;if(tool==='water'){q.road=false;q.l=0;if(q.p)clearObject(k)}}
   if(tool==='up'||tool==='down')q.l=Math.min(4,Math.max(0,q.l+(tool==='up'?1:-1)));
   if(tool==='hide'||tool==='show')q.hide=tool==='hide';
   if(tool==='rub')clearObject(k);
   if(tool==='unroad'){q.road=false;q.cut=true}
  })
 }
 function connect(a,z){
  const c=C(),queue=[a],parent=new Map([[a,-1]]);
  for(let h=0;h<queue.length;h++){
   const j=queue[h];if(j===z){for(let i=j;i>=0;i=parent.get(i)){const v=c.cells[i];v.road=true;if(v.b==='water'&&!v.p)v.p='bridge'}return}
   for(const i of R.around(c,j))if(!parent.has(i)){parent.set(i,j);queue.push(i)}
  }
 }
 function drop(i){
  if(i<0)return;
  if(fromBoard){const f=fromBoard;fromBoard=null;f(i);return}
  if(tool==='hand'){cell=i;render();return}
  if(tool==='road'&&roadStart<0){cell=roadStart=i;paintBoard();return}
  const c=C(),q=c.cells[i];cell=i;
  change(()=>{
   if(tool==='road'){connect(roadStart,i);roadStart=-1}
   else if(tool==='start'||tool==='end')c[tool]=i;
   else if(R.props[tool]){
    if(q.p!==tool)clearObject(i);q.p=tool;if(nation!=='auto')q.nat=nation;if(tool==='bridge')q.road=true;
    if(R.mob(tool))q.foes=mobKey==='jyYi'?['jyYi','jyLiang','jyLiang']:[mobKey];
    if(tool==='event'&&!c.events.some(e=>e.when==='cell'&&e.at===i))c.events.push(R.fresh(i,uid()))
   }else{draftStroke={};last=-1;plot(i);draftStroke=null}
  });
  if(tool==='event')editEvent(c.events.find(e=>e.when==='cell'&&e.at===i).id)
 }
 function gesture(k,i,e){
  if(previewing||player)return;
  if(k==='hover'){table.select(i<0?cell:i,R.props[tool]?{p:tool}:null);return}
  if(k==='start'){
   if(i<0||fromBoard||!['region','select','rub','hide','show','unroad','up','down',...Object.keys(R.terrain)].includes(tool))return false;
   draftStroke={before:checkpoint(),sel:new Set(selection),initial:i};last=-1;plot(i);paintBoard();return true
  }
  if(k==='paint'&&draftStroke&&i>=0&&i!==last){plot(i);paintBoard()}
  if(k==='cancel'&&draftStroke){[doc,chapter,cell]=JSON.parse(draftStroke.before);selection=draftStroke.sel;draftStroke=null;paintBoard()}
  if(k==='commit'&&draftStroke){remember(draftStroke.before);draftStroke=null;render()}
  if(k==='tap'||k==='drop')drop(i)
 }
 function choose(onPick){closeDialog();fromBoard=onPick;hint('点选目标地格')}
 function copy(move){
  if(cell<0)return;const c=C(),ids=selection.size?[...selection]:[cell];
  clip={move,ch:chapter,a:cell,rows:ids.map(i=>({i,q:R.clone(c.cells[i]),events:R.clone(c.events.filter(e=>e.at===i&&e.when==='cell'))}))};
  tool='hand';selection.clear();render();hint('点选目标格，再按「'+(move?'放到此处':'粘贴')+'」')
 }
 function paste(){
  const c=C();if(!clip||chapter!==clip.ch||cell<0)return announce('请先在本幕选择落点');
  const dx=cell%c.w-clip.a%c.w,dy=(cell/c.w|0)-(clip.a/c.w|0);
  if(!dx&&!dy)return announce('请先选择其他落点');
  if(clip.rows.some(({i})=>i%c.w+dx<0||i%c.w+dx>=c.w||(i/c.w|0)+dy<0||(i/c.w|0)+dy>=c.h))return announce('超出沙盘边界');
  change(()=>{
   const ids=new Map(clip.rows.flatMap(r=>r.events.map(e=>[e.id,clip.move?e.id:uid()])));
   if(clip.move)for(const r of clip.rows){clearObject(r.i);c.cells[r.i]={b:'grass',l:0,p:'',foes:[],hide:false,road:false}}
   const delta=dx+dy*c.w;
   for(const r of R.clone(clip.rows)){
    const i=r.i+delta;clearObject(i);r.q.ref=c.cells[i].ref;c.cells[i]=r.q;
    for(const e of r.events){e.id=ids.get(e.id);e.at=i;for(const v of e.choices)for(const z of [v.ok,v.no])if(ids.has(z.to))z.to=ids.get(z.to);c.events.push(e)}
    if(clip.move){for(const a of c.goals)if(a.at===r.i)a.at=i}
   }
   clip=null;selection.clear()
  })
 }

 const numbers=n=>Object.fromEntries(Array.from({length:n},(_,i)=>[i+1,i+1]));
 function update(obj,key,v){
  const a=key.split('.'),k=a.pop(),p=a.reduce((x,j)=>x[j],obj);
  p[k]=['q','at','l','n','hard','dice','need'].includes(k)||k==='key'&&p.k==='open'?Number(v):v
 }
 function outcome(z,path,title){
  const {k}=z;
  const lib=({item:materials,gear:weapons,fight:foes,weather:R.weather})[k];
  return `<section class="ws-branch"><h4>${title}</h4>${select(path+'k','结果',R.effects,k)}
   ${k==='open'?b('unlock:'+path,'⌖ '+coord(z.key)+' · 点选开放地格','block'):lib?select(path+'key','选择内容',lib,z.key):k==='flag'?input(path+'key','线索名',z.key,22):['coin','heal','san','hurt'].includes(k)?input(path+'q','数量',z.q,99,'number'):''}
   ${input(path+'text','结果叙述',z.text,240,'area')}
   ${['win','lost','next'].includes(k)?'':select(path+'to','随后',{'':'返回沙盘',...evtNames()},z.to)}</section>`
 }
 function editEvent(id){
  const c=C(),event=c.events.find(e=>e.id===id);if(!event)return;
  const d=R.clone(event);if(!d.choices.length)d.choices.push(R.choice());let idx=0;
  function paint(){
   const o=d.choices[idx],p='choices.'+idx+'.',tr=d.when;
   dialog('事件编排',`<div class="ws-split"><div class="ws-col">
    <h4>01　触发与旁白</h4>${input('title','事件名称',d.title,40)}${select('when','触发条件',R.triggers,tr)}
    ${tr==='cell'?b('bind','⌖ '+coord(d.at)+' · 在地图点选','block'):tr==='item'?select('param','所需物资',materials,d.param):tr!=='manual'?input('param',tr==='flag'?'线索名':tr==='battle'?'胜利次数':'触发回合',d.param,40):''}
    ${input('story','公开旁白',d.story,640,'area')}${input('private','团长私注',d.private,480,'area')}
    ${select('who','由谁决定',{lead:'当前队员',vote:'小队表决 · 平票从先投者'},d.who)}
    </div><div class="ws-col"><h4>02　玩家选择</h4><div class="ws-row">${d.choices.map((_,j)=>b('option:'+j,'选项 '+(j+1),idx===j?'on':'')).join('')}${d.choices.length<5?b('add','＋'):''}${d.choices.length>1?b('del','移除','warn'):''}</div>
    ${input(p+'name','按钮文字',o.name,64)}${select(p+'attr','检定',{'':'无需检定',...AT},o.attr)}
    ${o.attr?'<div class="ws-row">'+select(p+'dice','格数',numbers(6),o.dice)+select(p+'need','命中',numbers(o.dice),o.need)+'</div>':''}
    ${outcome(o.ok,p+'ok.',o.attr?'✓ 成功':'执行效果')}${o.attr?outcome(o.no,p+'no.','× 失败'):''}
    </div></div>`,key=>{
     if(key==='bind')return choose(i=>{d.at=i;paint()});
     if(key.startsWith('unlock:'))return choose(i=>{update(d,key.slice(7)+'key',i);paint()});
     if(key.startsWith('option:'))idx=Number(key.split(':')[1]);
     if(key==='add'){d.choices.push(R.choice({name:'新选项'}));idx=d.choices.length-1}
     if(key==='del'){d.choices.splice(idx,1);idx=0}
     if(key==='ok'){
      if(d.when==='cell'&&(d.at<0||c.cells[d.at].p&&c.cells[d.at].p!=='event'))return announce('请绑定空地或已有奇遇');
      change(()=>{
       const old=event.at;Object.assign(event,d);
       if(c.cells[old]?.p==='event'&&!c.events.some(e=>e.at===old&&e.when==='cell'))c.cells[old].p='';
       if(d.when==='cell')c.cells[d.at].p='event'
      });closeDialog();return
     }
     paint()
    },(k,v,refresh)=>{
     update(d,k,v);
     if(k==='when')d.param=v==='item'?'med':v==='flag'?'线索':'1';
     if(k.endsWith('.dice'))o.need=Math.min(o.dice,o.need);
     for(const j of ['ok','no'])if(k===p+j+'.k')o[j]=R.effect({k:v,key:v==='open'?Math.max(0,cell):undefined},c.cells.length);
     if(refresh)paint()
    },'保存事件')
  }paint()
 }
 function tasks(){
  const d={goals:R.clone(C().goals)};
  function paint(){
   dialog('本幕任务',`<p>按顺序布置目标。三名干员各自行军，任一干员到达都可记录目标。</p>${d.goals.map((a,i)=>{
    const p='goals.'+i+'.';
    return `<section class="ws-branch">${input(p+'label','任务说明',a.label,50)}${select(p+'k','条件',R.goals,a.k)}
     ${a.k==='collect'?select(p+'key','物资',materials,a.key):a.k==='event'?select(p+'key','事件',evtNames(),a.key):a.k==='flag'?input(p+'key','线索名称',a.key,40):a.k==='hold'?input(p+'n','回合数',a.n,99,'number'):b('bind:'+i,'⌖ '+coord(a.at)+' · 地图点选','block')}
     ${b('remove:'+i,'删除目标','warn')}</section>`
   }).join('')}${d.goals.length<16?b('add','＋ 新增目标','block'):''}`,key=>{
    const [k,v]=key.split(':');
    if(k==='add')d.goals.push({label:'',k:'visit',at:cell,key:'',n:3});
    if(k==='bind')return choose(i=>{d.goals[v].at=i;paint()});
    if(k==='remove')d.goals.splice(Number(v),1);
    if(k==='ok'){change(()=>C().goals=d.goals);closeDialog();return}
    paint()
   },(k,v,f)=>{update(d,k,v);if(k.endsWith('.k'))d.goals[k.split('.')[1]].key=v==='event'?C().events[0]?.id||'':v==='collect'?'med':'';if(f)paint()},'保存任务')
  }paint()
 }
 function meta(story){
  const d=R.clone(story?C():doc);
  dialog(story?'章节设置':'作品资料',story?
   input('name','章节名称',d.name,36)+input('intro','开场旁白',d.intro,520,'area')+input('notes','团长备忘',d.notes,800,'area')+select('weather','初始环境',R.weather,d.weather)+
   '<div class="ws-row">'+(chapter?b('earlier','向前一幕'):'')+(chapter<doc.chapters.length-1?b('later','向后一幕'):'')+(doc.chapters.length>1?b('delete','移除本幕','warn'):'')+'</div>':
   input('title','作品名',d.title,36)+input('author','署名',d.author,16)+input('desc','作品简介',d.desc,240,'area')+select('kind','题材',opts({探索:1,剧情:1,战斗:1,解谜:1,生存:1},x=>x),d.kind)+select('hard','战斗难度',{0:'初探',1:'远征',2:'绝境'},d.hard)+select('fog','探索迷雾',{true:'启用',false:'关闭'},d.fog)+select('copy','允许他人改编',{false:'禁止复制',true:'允许署名改编'},d.copy),
   k=>{
    closeDialog();change(()=>{
     if(k==='delete'){doc.chapters.splice(chapter,1);chapter=0;cell=-1;selection.clear();clip=null}
     else if(story){
      const j=chapter+(k==='earlier'?-1:k==='later'?1:0);
      doc.chapters[chapter]=doc.chapters[j];doc.chapters[j]=d;chapter=j
     }else doc=d
    })
   },(k,v)=>update(d,k,['fog','copy'].includes(k)?v==='true':v),'保存')
 }
 function validate(showOK=true){
  let issues;
  try{issues=R.issues(R.clean(doc))}catch(e){announce(e.message);return false}
  if(!issues.length&&!showOK)return true;
  dialog('地图检查',issues.length?issues.map((a,i)=>b('err:'+i,`第 ${a.ch+1} 幕　${E(a.msg)} ›`,'block')).join(''):'<h3>✓ 可以试跑</h3><p>起点、终点、通路、任务和事件引用检查通过。</p>',k=>{
   closeDialog();if(k==='ok')return;
   const a=issues[Number(k.split(':')[1])];chapter=a.ch;cell=a.at;render(true);if(cell>=0)table.focus(cell)
  });return false
 }
 function presets(){
  if(cell<0||C().cells[cell].p)return announce('先点选一块空地');
  const events=eventsFor(C().base).filter(e=>e.o?.length);
  dialog('泰拉奇遇 · 选作蓝本','<p>保留场景与检定，可继续编排每条分支的效果。</p>'+events.map((e,i)=>b('seed:'+i,E(e.t),'block')).join(''),k=>{
   closeDialog();if(k==='ok')return;
   const s=events[Number(k.split(':')[1])],e=R.fresh(cell,uid());
   function fx(z={},text){return {text,k:z.fight?'fight':z.item?'item':z.coin?'coin':z.hp?(z.hp<0?'hurt':'heal'):z.san?'san':'none',key:z.item||'slime',q:Math.abs(z.coin||z.hp||z.san||1)}}
   e.title=s.t;e.story=s.d;e.choices=s.o.slice(0,5).map(o=>R.choice({name:o.n,attr:o.s,dice:o.c,need:o.need,ok:fx(o.ok,o.okt),no:fx(o.no,o.not)}));
   change(()=>{C().events.push(e);C().cells[cell].p='event';C().cells[cell].asset=s.id});editEvent(e.id)
  })
 }
 function action(key){
  if(ctx.camera(table,key))return;
  const [k,v]=key.split(':'),c=C(),q=c.cells[cell],j=Number(v);
  if(k!=='eye')player=false;
  switch(k){
   case 'altarArt':{
     let a=q.altar||Object.keys(ALTAR)[0];return dialog('圣所庇护',select('altar','选择庇护',opts(ALTAR,k=>ALTAR[k].n),a),()=>{closeDialog();change(()=>q.altar=a)},(k,v)=>a=v)
    }
    case 'placeName':{
     let title=q.name||'',size=q.size||5;
     dialog('地标设置',input('name','名称',title,28)+(['town','port'].includes(q.p)?select('scale','建筑规模',{3:'小镇',5:'城市',7:'都会',8:'首府'},size):''),()=>{closeDialog();change(()=>{q.name=title.replace(/[<>&"]/g,'');q.size=size})},(a,v)=>{if(a==='scale')size=Number(v);else title=v},'确定');return
    }
    case 'extent':{
     const a={left:0,right:0,up:0,down:0};
     dialog('向外扩边','<p>当前 '+c.w+' × '+c.h+'。新增区域是海面，起终点与剧情坐标跟随原图移动。</p><div class="ws-size">'+Object.entries({left:'左',right:'右',up:'上',down:'下'}).map(([k,l])=>input(k,l+'侧增加',0,512,'number').replace('min="1"','min="0"')).join('')+'</div>',()=>{
      if(!Object.values(a).every(v=>Number.isInteger(v)&&v>=0))throw Error('扩边请输入非负整数');
      const w=c.w+a.left+a.right,h=c.h+a.up+a.down;
      change(()=>{R.resize(c,w,h,a.left,a.up);clip=null;roadStart=cell=-1;selection.clear()});closeDialog();render(true)
     },(k,v)=>a[k]=Number(v),'扩展地图');return
    }
    case 'generate':return dialog('重新生成本幕','<p>将替换本幕地形、地标和任务。可用撤销恢复。</p>',()=>{closeDialog();ctx.template(d=>{change(()=>{doc.chapters[chapter]=d.chapters[0];clip=null;roadStart=cell=-1;selection.clear()});render(true)})},null,'选择底图');
    case 'back':persist();back();return;
   case 'tool':tool=v;roadStart=-1;if(v==='select')selection.clear();break;
   case 'size':brush=j;break;
   case 'tab':panel=tabs[j];tool='hand';roadStart=-1;break;
   case 'copy':case 'cut':copy(k==='cut');return;
   case 'paste':paste();return;
   case 'clear':change(()=>{for(const a of selection.size?selection:[cell])clearObject(a);selection.clear()});return;
   case 'mob':mobKey=v;if(!R.mob(tool))tool='foe';break;
   case 'addmob':change(()=>q.foes.push(mobKey));return;
   case 'remove':change(()=>q.foes.length>1?q.foes.splice(j,1):clearObject(cell));return;
   case 'event':editEvent(v);return;
   case 'preset':presets();return;
    case 'original':{
     if(!q||q.p)return announce('先用移动工具点选空地');
     const list=eventsFor(C().base).filter(e=>e.o?.length);let id=list[0].id;
     dialog('放入原版奇遇',select('id','保留原作效果与造型',Object.fromEntries(list.map(e=>[e.id,e.t])),id),()=>{closeDialog();change(()=>{q.p='event';q.asset=id})},(k,v)=>id=v,'放入地图');return
    }
   case 'newcard':{const e=R.fresh(-1,uid());e.when='manual';change(()=>c.events.push(e));editEvent(e.id);return}
   case 'eraseEvt':change(()=>{const e=c.events.splice(j,1)[0];if(c.cells[e.at]?.p==='event'&&!c.events.some(a=>a.at===e.at&&a.when==='cell'))c.cells[e.at].p=''});return;
   case 'locate':if(j>=0){cell=j;paintBoard();table.focus(j)}return;
   case 'eye':player=!player;paintBoard();return;
   case 'project':case 'chapterEdit':meta(k==='chapterEdit');return;
   case 'goals':tasks();return;
   case 'prev':case 'next':case 'chapter':
    chapter=Math.max(0,Math.min(doc.chapters.length-1,k==='chapter'?j:chapter+(k==='next'?1:-1)));cell=-1;roadStart=-1;clip=null;selection.clear();render(true);return;
   case 'chapterCopy':case 'newChapter':{
    if(doc.chapters.length>=12)return announce('最多 12 幕');
    const add=d=>{change(()=>{d.name='第 '+(doc.chapters.length+1)+' 幕';doc.chapters.push(d);chapter=doc.chapters.length-1;cell=-1;clip=null;selection.clear()});render(true)};
    if(k==='newChapter')ctx.template(d=>add(d.chapters[0]));else add(R.clone(c));return
   }
   case 'undo':history(undo,redo);return;
   case 'redo':history(redo,undo);return;
   case 'check':validate();return;
   case 'try':if(validate(false)){persist();previewing=true;return preview(record).finally(()=>{previewing=false})}return;
   case 'publish':if(validate(false)){persist();publish(record)}return;
   case 'more':dialog('制图工具',b('project','作品资料','block')+b('export','导出作品文件','block')+b('guide','操作说明','block'),a=>{
    closeDialog();if(a==='project')meta(false);if(a==='export')ctx.download(doc);if(a==='guide')ctx.help()
   });return
  }render()
 }
 // 拖动由编辑器捕获，穿过面板和画布时不依赖浏览器原生拖放。
 let drag=null,eatClick=false;
 root.ondragstart=e=>e.preventDefault();
 root.addEventListener('click',e=>{if(eatClick){e.preventDefault();e.stopPropagation();eatClick=false}},true);
 root.addEventListener('pointerdown',e=>{
  eatClick=false;
  const button=e.target.closest('button[draggable=true]');
  if(!button||e.button!==0||!e.isPrimary||player)return;
  const [kind,key]=button.dataset.wa.split(':');
  button.setPointerCapture(e.pointerId);
  drag={button,kind,key,id:e.pointerId,x:e.clientX,y:e.clientY}
 });
 root.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  if(!drag.badge){
   if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;
   const badge=drag.badge=document.createElement('div');
   badge.className='ws-drag';badge.textContent=drag.button.textContent;
   root.append(badge)
  }
  const i=table.pick(e.clientX,e.clientY),p=drag.kind==='mob'?'foe':drag.key;
  drag.badge.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)';
  table.select(i,R.props[p]?{p}:null)
 });
 function endDrag(e){
  if(!drag||e.pointerId!==drag.id)return;
  const {badge,kind,key}=drag;drag=null;
  if(!badge)return;
  badge.remove();eatClick=true;table.select(cell);
  const i=table.pick(e.clientX,e.clientY);if(e.type!=='pointerup'||i<0)return;
  if(kind==='mob'){mobKey=key;tool='foe'}else tool=key;
  drop(i)
 }
 root.addEventListener('pointerup',endDrag);
 root.addEventListener('pointercancel',endDrag);
 ctx.listen(action,ev=>{if(ev.ctrlKey||ev.metaKey){if(ev.key.toLowerCase()==='z'){ev.preventDefault();action(ev.shiftKey?'redo':'undo')}if(ev.key.toLowerCase()==='y'){ev.preventDefault();action('redo')}}});
 render(true);persist()
}

