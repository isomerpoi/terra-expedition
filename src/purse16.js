/* 常驻钱盒。全队共用的藏钱木盒一直摆在画面上，投下生效的那几枚亮着，点开看钱谱。 */
const Purse16=(()=>{
 let h=null,key='';
 const bag=()=>G?.jy5&&G.sx.jy?.box5;
 function place(){
  if(!h||h.hidden)return;
  let left='',top='';
  if(scene==='map'){
   const g=hud.goal,r=g?.getBoundingClientRect(),s=stage.getBoundingClientRect();
   if(r?.height){left=Math.round(r.left-s.left)+'px';top=Math.round(r.bottom-s.top+6)+'px'}
  }
  if(h.style.left!==left)h.style.left=left;
  if(h.style.top!==top)h.style.top=top
 }
 function build(){
  h=el('<button type="button" id="purse16" hidden></button>',stage);
  h.onclick=()=>{if(!bag()||$('.jyIndex2[open]'))return;sfx('click',.5);Chest5.book(h)};
  new ResizeObserver(place).observe(hud.goal);addEventListener('resize',place)
 }
 function paint(){
  const b=bag(),show=!!b&&(b.bag.length>0||b.active.length>0)&&hud.classList.contains('live')&&!G.over;
  if(!h){if(!show)return;build()}
  if(h.hidden===show)h.hidden=!show;
  if(!show)return;
  const live=b.active.map(o=>o.k),k=[b.slots,b.risk,b.bag.map(o=>o.k+(o.p||'')).join(),live.join(),G.day].join('|');
  if(k!==key){
   key=k;
   const cm=live.length?jyComb5(b.active):null,left=[...live];
   // 投出后又换走的钱仍然生效，补在后面，用虚框区分
   const cells=b.bag.map(o=>{const i=left.indexOf(o.k),on=i>=0;if(on)left.splice(i,1);return [o,on,true]});
   for(const o of b.active)if(left.includes(o.k)){left.splice(left.indexOf(o.k),1);cells.push([o,true,false])}
   h.innerHTML=`<b>钱盒<em>${b.bag.length}/${b.slots}</em></b><span>${cells.map(([o,on,own])=>`<i class="${on?'on':''}${own?'':' gone'}" title="${esc(Chest5.tip(o)+(on?'　生效中':''))}">${Chest5.coin(o)}</i>`).join('')}</span>${cm?`<u>${cm.name}${b.risk?' · 险投':''}</u>`:''}`;
   h.setAttribute('aria-label',`藏钱木盒，${b.bag.length} 枚。${cm?'生效中 '+b.active.map(o=>JY_DATA2.cash[o.k].name).join('、')+'。':''}打开钱谱`);
   h.title=cm?cm.desc:'全队共用。每日可投三枚通宝'
  }
  place()
 }
 return {paint,place,get el(){return h}}
})();
