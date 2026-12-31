/* 月洞门与入园迎莲。轮带、景深、花蕊和停轮全部跑在客户端。
   不接入 Game/Brain，不读取对局随机数或计时器，决策流绝不等待过场。
   首登记号独立于对账，重放只复原标记。 */
const ScreenJY6=(()=>{
 const seen=new WeakMap(),rep={听运亭:0,迎客楼:1,藏宝阁:2,录籍塔:2,回望门:3,留影祠:3,见字祠:4};
 const floors=[
  ['洪陆楼','观览游园者，百姓一家。'],['山水阁','山水成景也为精，土木草石，戒之，慎之。'],
  ['云瓦亭','抬头见云，低头见瓦，前路多障，崎岖难行。'],['汝吾门','天地广，山川险，不及汝，不及吾。'],
  ['见字祠','虽名见字祠，遍览牌匾，不见一字。由是凡祠前祠中事，不可记。'],
  ['是非境','浩然苍茫，亘古恒一，其形巍峨，其名为岁。']
 ].map(([name,quote],n)=>({name,quote,n,badge:n===5?0:n+1}));
 for(const v of Object.values(JY_FLOOR6))floors[v.n]=v;
 // 由天光、远峰到檐下，最后两列为飞檐色和朱漆。隐境共用相同的门楣，窗内各自成景。
 const paint=[
  ['#e778a8','#fff2ed','#eaa2b0','#a04973','#b81d58','#ff9285'],
  ['#ed4a4d','#fff6e4','#5ea7b2','#1d5068','#b74335','#f67a48'],
  ['#19868a','#eafff1','#81b794','#27494b','#293c3c','#8e463a'],
  ['#43042f','#b20042','#213d4b','#0b2d35','#00635f','#4aa282'],
  ['#04151e','#00564b','#183939','#0b2227','#0a2528','#761835'],
  ['#38092f','#dc48b0','#63507e','#282144','#254871','#91617b'],
  ['#03121b','#187576','#1e575c','#071921','#35454c','#6cc3a0'],
  ['#551337','#ed837f','#546765','#392941','#363249','#b84751'],
  ['#101522','#8c8790','#4e5969','#202632','#10151d','#c9cabe'],
  ['#401028','#ff8648','#a13e34','#2b192c','#3c2230','#eb4e22'],
  ['#d14889','#fff4f0','#55a5b6','#204c5c','#9c3463','#fb643c']
 ];
 const row=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const layer=(file,cl)=>`<img aria-hidden="true" class="iw${cl}6" alt="" draggable="false" src="${GateAtlas6.img('iw'+file)}">`;
 function planes(t){
   // 单层平移缩放交由合成器。层内不执行矢量重绘或逐帧 Canvas 填充。
   const bloom=t===10||t===4,welcome=t===10;
   let sheet=row(4,i=>layer('ABCD'[i]+t,'ABCD'[i]));
   if(bloom)sheet+=`<div class="iwBud6">${layer('Bloom','Lotus')}</div>`;
   sheet+=`<div class="iwSpeck6">${row(25,i=>`<i style="left:${11+i*3.3}%;top:${((i*241)%590)/9}%;transform:rotate(${i*93}deg)"></i>`)}</div>`;
   if(!welcome)sheet+=layer('Mist','Fog')+`<div class="iwVeil6"></div>`+layer('Mist','Mist');
   return `<div aria-hidden="true" class="iwView6">${sheet}</div>`+(welcome?'':layer('Frame','Frame'))
 }
 function drum(title,word,unit,r){
   return `<div aria-label="${title} ${word} ${unit}" class="iwDial6 ${r?'iwRight6':'iwLeft6'}" data-stop6="${word}">
    <div aria-hidden="true"><b>${title}</b>
     <div class="iwWheel6">${Array.from(word,(v,i)=>{
      const s='零伍捌贰陆柒壹玖叁肆',n=9+i%3;
      let a=row(n,j=>`<span>${s[(i*11+j+tally(i+j)+r*3)%10]}</span>`);
      return `<div style="--run6:${.69+.106*i+.06*r}s"><em>${a}<span>${v}</span></em></div>`
     }).join('')}</div><b>${unit}</b></div></div>`
 }
 const tally=n=>n*7+n*n;
 let screen=null,life=0;
 function close(){
   clearTimeout(life);document.removeEventListener('keydown',skip,true);
   if(screen){screen.remove();screen=null}
 }
 function skip(e){
   if(!screen||e.repeat||![' ','Escape','Enter'].includes(e.key))return;
   e.preventDefault();e.stopImmediatePropagation();close()
 }
 function visible(){
   return screen?{tier:+screen.dataset.tier6,site:screen.dataset.site6,drums:[...screen.querySelectorAll('.iwDial6')].map(o=>o.dataset.stop6),reduced:screen.classList.contains('iwReduce6')}:null
 }
 function open(t,site=''){
   if(!G?.jy6)return;
   close();
   const c=paint[t],welcome=t===10,v=floors[t],stop=v?GardenGauge4.dials(t):[];
   if(!c)return;
   const reduced=StrikeArt.reduce(),duration=reduced?1500:welcome?2470:2950;
   const surface=screen=document.createElement('section');
   surface.dataset.tier6=t;surface.dataset.site6=site;
   surface.className='screenJY6'+(welcome?' iwHello6':'')+(reduced?' iwReduce6':'');
   surface.setAttribute('role','group');
   surface.setAttribute('aria-label',welcome?'界园 · 欢迎入内':v.name+'　'+v.quote);
   surface.style.setProperty('--life6',duration+'ms');
   surface.style.setProperty('--ink6',c[3]);surface.style.setProperty('--sky6',c[0]);
   const msg=welcome?
    `<div class="iwInv6"><b>界</b><b>园</b><small>欢　迎　入　内</small></div>`:
    `<div class="iwName6"><div class="iwCap6"><i></i><img src="${GateAtlas6.img('tier'+v.badge)}" alt=""> <i></i></div>
    <h2>${site||v.name}</h2>${site&&v.name!==site?`<div class="iwSide6">${v.name}</div>`:''}
    <p>${v.quote}</p></div>`;
   surface.innerHTML=`${planes(t)}${welcome?'':drum('高度',stop[0],'丈',0)+drum('瞭望',stop[1],'倍',1)}
    ${msg}<button type="button" class="iwSkip6" aria-label="跳过入层动画">跳过　<span>››</span></button>`;
   surface.addEventListener('click',e=>{e.stopPropagation();close()},{once:true});
   document.addEventListener('keydown',skip,true);
   document.body.append(surface);
   // 采用非模态顶层。只捕获使用者的跳过操作，不干预正在提交的游戏选项。
   if(surface.showPopover)try{surface.popover='manual';surface.showPopover()}catch(e){surface.removeAttribute('popover')}
   surface.addEventListener('animationend',e=>{if(e.target===surface&&screen===surface)close()});
   life=setTimeout(close,reduced?duration:duration+780)
 }
 function draw(n,site){
   try{open(n,site)}catch(e){close();if(TEST)console.warn('入层演出',e.message)}
 }
 function mark(n,d={},silent=false){
   if(!G?.jy6)return;
   let t,site='';
   if(n==='denIn'){
    if(!silent&&d.x?.jy&&!d.resume)draw(5);
    return
   }
   if(n==='start')t=10;
   else if(n==='step'||n==='ride'){
    const q=G.map.cells[d.to];
    site=q?.pl?.n||Object.keys(rep).find(k=>G.map.sites[k]===d.to);
    if(!Object.hasOwn(rep,site))return;
    t=rep[site]
   }else return;
   const flags=seen.get(G)||0;
   if(flags&(1<<t))return;
   seen.set(G,flags|(1<<t));if(!silent)draw(t,site)
 }
 function inside(key,back){if(!back&&JY_FLOOR6[key])draw(JY_FLOOR6[key].n)}
 function bind(g,old){close();if(g.jy6)seen.set(g,old?.entry6|0)}
 return {draw,mark,inside,close,visible,bind,get showing(){return !!screen},stamp:g=>seen.get(g)||0}
})();
