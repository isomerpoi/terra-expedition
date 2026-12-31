/* 沙盘、整备和战斗共用 24 单位图标。沿用主页图形，不改物品贴图或角色资源。 */
(()=>{
 const line=(d,w=2)=>'<path fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+w+'" d="'+d+'"/>';
 const solid=d=>'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="'+d+'"/>';
 const same=k=>'<g fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2">'+Desk15.shape(k)+'</g>';
 const cmds={
  blade:'M9 13 18 3 22 2 21 6 11 16 M5 12 12 19 M2 22 7.8 15.8 M3 18 6 21',
  bolt:'M3 21 20 4M14 4 22 2 20 10 M4 10Q11 3 17 7 21 12 14 20 M3 15V21H9',
  pierce:'M4 12V5L12 2 18 4 M6 17Q8 20 12 22 20 17 20 12 M2 19 22 6 M15 6H22V12',
  arc:'M3 21 16 8 M14 4 18 2 22 6 20 10 16 8Z M4 4V10 M1 7H7 M17 14V20 M14 17H20',
  sweep:'M2 18Q5 6 22 4 11 9 9 20Z M14 19Q15 14 22 12L19 18Z',
  run:'M4 5H13 M2 9H8 M3 13H5 M21 4 12 13 20 21H14L6 13 15 4Z',
  pack:'M5 9V7L8 4H16L19 7V21H5Z M9 4V2H15V4 M5 10H19 M9 10V12 M15 10V12 M9 16H15 M2 12V19 M22 12V19',
  taunt:'M2 5 8 6 12 3 16 6 22 5 19 15 12 22 5 15Z M6 10 10 12 M18 10 14 12 M9 17 12 15 15 17',
  skill:'M14 2H10L3 14H11L9 22 21 9H13Z'
 };
 Object.assign(glyphs11,cmds);
 const art={
  ball:line('M8 17C7 15 3 11 4 7Q5 1 12 1Q19 1 20 7C21 11 17 15 16 17Z M11 2Q8 9 11 16 M13 2Q16 9 13 16 M10 21H14'),
  chest:line('M3 10V7L6 4H18L21 7V20H3Z M3 11H9 M15 11H21 M10 10H14V14H10Z M6 14V20 M18 14V20'),
  event:line('M12 2 22 12 12 22 2 12Z M12 7V12 M12 16V16.1',2.3),
  camp:line('M6 4 19 20 M18 4 5 20 M2 20H22 M12 13 8 20 M12 13 16 20'),
  town:same('fort'),
  boss:line('M2 6 7 10 12 3 17 10 22 6 19 17H5Z M6 21H18')+solid('M12 9 14 12 12 15 10 12Z'),
  ride:line('M6 3H18L20 5V16L18 18H6L4 16V5Z M4 12H20 M12 3V12 M8 18 4 22 M16 18 20 22 M8 15H9 M15 15H16'),
  bed:line('M2 5V20 M22 20V11L19 8H12V14 M2 14H22 M5 9H8V11H5Z'),
  sight:same('target'),den:line('M3 21V10L12 2 21 10V21H15V14L12 11 9 14V21Z M11 7H13'),
  atk:line(cmds.blade),skill:solid(cmds.skill),guard:line('M12 2 21 6V11Q21 17 12 22 3 17 3 11V6Z')+solid('M12 6 17 8V11Q17 15 12 18Z'),
  med:line('M3 7H21V20H3Z M8 7V3H16V7 M9 13H15 M12 10V16'),
  tonic:line('M9 2H15 M10 3V8L4 17 6 21H18L20 17 14 8V3 M8 14H16'),
  walk:line('M2 12H18 M14 5 21 12 14 19 M5 6 11 12 5 18',2.4),
  rest:line('M21 14A9 9 0 1 1 10 3C7 11 13 17 21 14Z M15 4H21L15 10H21'),
  all:line(cmds.sweep),
  heal:line('M12 22 3 13Q-1 5 7 4L12 7 17 4Q25 5 21 13Z M9 12H15 M12 9V15'),
  cheer:line('M2 9 18 3V19L2 13Z M5 14 7 21H11L9 16 M22 9V14'),
  up:line('M4 18 12 10 20 18 M4 11 12 3 20 11 M4 22H20'),
  eye:line('M1 12Q12-3 23 12 12 27 1 12Z M8 12 12 8 16 12 12 16Z'),
  bag:line('M3 8H21L20 21H4Z M8 10V6Q8 2 12 2T16 6V10 M9 15H15'),
  forge:line('M5 4 12 2 21 11 15 17 11 13 3 21 1 19 9 11 5 7Z M14 16 20 10 M13 21H22'),
  note:line('M5 3H16L20 7V21H5Z M15 3V8H20 M9 12H16 M9 16H14'),
  star:line('M12 2 15 9 22 10 17 15 18 22 12 18 6 22 7 15 2 10 9 9Z'),
  flag:same('flag'),radio:line('M3 3H21V17H12L6 22V17H3Z M7 8H17 M7 12H13'),
  route:same('map'),cloud:line('M7 19A5 5 0 0 1 7 9 6 6 0 0 1 19 10 4.5 4.5 0 0 1 18 19Z'),
  pack:line(cmds.pack),run:line(cmds.run),
  boat:line('M2 14H22L18 20H6Z M11 3 4 11H11Z M14 3 20 11H14Z'),
  info:line('M2 12A10 10 0 1 1 22 12 10 10 0 1 1 2 12 M12 11V17 M12 7V7.1'),
  sun:line('M7 12A5 5 0 1 1 17 12 5 5 0 1 1 7 12 M12 2V4 M12 20V22 M2 12H4 M20 12H22 M5 5 6 6 M18 18 19 19 M5 19 6 18 M18 6 19 5'),
  rain:line('M5 14Q-1 9 6 7 12-2 18 7 25 8 20 14 M9 13 6 20 M14 13 10 22 M18 14 15 21'),
  snow:same('snow'),sand:line('M3 7H16Q21 7 19 3 M2 12H20 M5 17H14Q20 17 17 21 M7 3H10 M20 17H21'),
  fog:line('M2 6H14 M18 6H22 M6 11H20 M2 16H8 M12 16H22 M6 21H18'),black:same('storm'),
  warn:line('M12 2 23 21H1Z M12 9V14 M12 17.5V18',2.2),
  give:line('M2 9H21V21H2Z M12 9V21 M2 13H21 M12 9C2 9 2 2 7 3Q10 3 12 9C23 9 21 2 17 3Q14 3 12 9Z'),
  door:line('M3 21H21 M6 21V3H18V21 M9 3V18L15 21 M13 12H14'),
  chaos:same('storm'),skull:line('M6 16 3 14V8L7 3H17L21 8V14L18 16V20H6Z M10 18V21 M14 18V21')+solid('M6 9 11 11 9 14H6Z M18 9 13 11 15 14H18Z'),
  lamp:line('M8 17V14A7 7 0 1 1 16 14V17Z M9 21H15 M9 9 12 12 15 9 M12 12V16'),
  fair:line('M3 5H21L23 11H1Z M4 11V21H20V11 M11 21V16H16V21 M8 5 7 11 M16 5 17 11'),
  tomb:line('M3 21H21 M6 20V8L10 4H14L18 8V20 M12 9V16 M9 12H15'),
  pot:line('M2 9H22L19 18H5Z M9 5V2 M15 5V2 M7 21H17 M6 9V6 M18 9V6'),
  mind:line('M12 2 21 7V17L12 22 3 17V7Z M7 16 Q11 15 10 10A3 3 0 1 1 15 12L14 15H12'),
  ship:line('M2 13 12 9 22 13 18 20H6Z M6 11V5H18V11 M11 5V2H14 M12 10V19'),
  sword:same('swords'),swap:line('M3 7H20 M16 3 21 7 16 11 M21 17H4 M8 13 3 17 8 21'),
  taunt:line(cmds.taunt),feint:line('M8 2H17L10 11H21L11 22H4L12 14H2Z'),
  step:line('M2 13H8L10 10 14 18 20 5 M13 5H20L22 11'),
  up2:line('M3 12 12 3 21 12 M12 3V18 M5 22H19'),
  eyeoff:line('M3 3 21 21 M7 7Q4 8 2 12 6 19 15 18 M11 6Q18 5 22 12L19 15 M9 9Q6 15 15 15'),
  lock:line('M5 10H19V21H5Z M8 10V6A4 4 0 1 1 16 6V10 M12 14V17'),
  undo7:line('M10 4 3 11 10 18 M4 11H13Q22 11 20 20',2.4),
  clock:same('clock'),book:same('book'),log:same('record'),home:same('home'),party:same('party'),
  guide:same('book'),tune:same('tune'),exit:line('M12 3H4V21H12 M9 12H22 M17 7 22 12 17 17')
 };
 Object.assign(art,{tent:art.camp,visit:art.town,roll:art.walk,enterTent:art.tent||art.camp,revisit:art.event,go:art.walk,leave:art.exit,shop:art.bag,rev:art.med,quest:art.flag,tele:art.up,repair:art.forge});
 Object.assign(IC,art);
 // 七种属性使用实心剪影。细小的属性栏和检定格采用同一套镂空轮廓。
 Object.assign(signs10,{
  str:solid('M2 18 6 7 10 6 14 10 11 13 15 14 18 7 14 6 14 2 19 1 22 5 22 16 17 21H6L3 23Z M5 17 10 15 16 17 20 14 18 18 15 19 10 17Z'),
  vit:solid('M12 22 2 12V7L6 3H10L12 5 14 3H18L22 7V12Z M4 11H8L10 7 13 14 15 10H20L19 12H16L13 18 10 12 9 13H5Z'),
  int:solid('M12 1 22 7 20 16 12 23 4 16 2 7Z M5 8 11 11V19L6 14Z M19 8 13 11V19L18 14Z M7 6 12 9 17 6 12 4Z'),
  awr:solid('M1 12 7 5 12 3 17 5 23 12 17 19 12 21 7 19Z M4 12 9 7 12 6 15 7 20 12 15 17 12 18 9 17Z M8 12 12 8 16 12 12 16Z'),
  tal:solid('M8 5 21 2V17L18 20H14L13 17 15 14 18 14V8L11 10V19L8 22H4L2 19 4 16H8Z M2 6 4 5 5 2 6 5 8 6 6 7 5 10 4 7Z'),
  spd:solid('M2 4 16 6 11 11H21L6 23 11 15H3L9 9H1L7 7Z M17 3 20 1 23 4 20 7Z'),
  luk:solid('M12 11 6 5 9 1H15L18 5Z M13 12 19 6 23 9V15L19 18Z M11 12 5 18 1 15V9L5 6Z M12 13 18 19 15 23H9L6 19Z')
 });
 // 工具栏保留原生文本、快捷键和读屏名称，复用主页的开卷、地图和小队图形。
 const root=document.documentElement.style;
 for(const k of ['route','log','book','exit','party','pack','guide','flag','up2','home','sword','bag','tune','star','med','note','run']){
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">'+IC[k]+'</svg>';
  root.setProperty('--art15-'+k,'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")')
 }
})();
