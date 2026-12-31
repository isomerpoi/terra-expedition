const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const base=process.env.BASE||require('path').resolve(__dirname,'../src').replace(/\\/g,'/');
require(path.join(base,"_load"))("Game,GEAR_,GEAR,KIND,SUBS,ST,BRK,gk");
const added=["2/fight_134","1/q04","3/fight_7","6/hand_3","6/cargo_21","4/hand_6","1/q23","2/grace_83"];
const previous={"3/explore_1":19,"2/fight_46":23,"6/cargo_16":23,"3/fight_18":30,"1/a48":30,"6/final_9":37};
const expected=[...added,...Object.keys(previous)].map(gk).sort();
const actual=Object.keys(GEAR_).filter(k=>GEAR_[k].brk).sort();
assert.deepEqual(actual,expected);
const source=["data","ftk","cls"].map(f=>fs.readFileSync(path.join(base,f+".js"),"utf8")).join("\n");
const used=[...source.matchAll(/(?:W|R|CR|UQ)_\('([^']+)'/g)].map(m=>m[1]);
assert.equal(used.length,new Set(used.map(gk)).size,"duplicate gear ID in build manifest");
for(const ic of used){
 const k=gk(ic), o=GEAR_[k];
 assert.equal(o.ic,ic,"gear overwritten: "+ic);
 assert(o.relicArt13&&!o.model13,"original 2D art required for "+k)
}
const g=new Game({seed:48,team:["chen","mlyss","heidi"]});
const initial=[...g.had];
assert.equal(BRK,"易碎 · 单格自然检定，不可专注，失手碎裂");
for(const k of actual){
  const o=GEAR[k];
  assert.ok(used.includes(o.ic)&&o.d.startsWith(BRK)&&!o.d.includes("60%"),k);
  assert.ok(o.k==="w"&&KIND[o.kd]&&g.may(o)&&g.cost(k)>0,k);
  assert.ok(o.dmg>(previous[o.ic]||0)&&o.dmg>[0,14,17,25,27][o.r],k);
  assert.ok(!('f' in o)&&Object.keys(o.e||{}).every(e=>ST[e]),k);
  assert.equal(Object.values(GEAR_).filter(x=>x.n===o.n).length,1,o.n);
}
for(const [id,sub] of Object.entries(SUBS)){
  if(id==='wander'){assert.deepEqual(sub.wk,[]);continue}
  assert.ok(actual.some(k=>sub.wk.includes(GEAR[k].kd)),"no matching weapon: "+id);
}
// Exercise real drops and shop stock until all eligible gear has been drawn.
const drops=new Set(),shops=new Set();
for(let r=1;r<=4;r++){
  g.had=[...initial];
  for(let n=0;n<used.length;n++){
    const k=g.drop(r,g.team,true);
    if(!k)break;
    if(GEAR[k].r===r&&GEAR[k].brk)drops.add(k);
  }
}
g.had=[...initial];
for(let n=0;n<used.length;n++){
  g.day=1+n%12;
  const town={t:"town",w:6};
  g.stock(town);
  if(!town.stock?.length)break;
  for(const k of town.stock)if(GEAR[k].brk)shops.add(k);
}
assert.deepEqual([...drops].sort(),actual,"drops");
assert.deepEqual([...shops].sort(),actual,"shops");
g.RU.delete("brittle");
assert.ok(actual.every(k=>!g.may(GEAR[k])),"rule disabled");
const icons=process.env.RELIC_DIR||'';
if(process.env.RELIC_DIR||fs.existsSync(icons)){
  const read=ic=>fs.readFileSync(path.join(icons,"rogue_"+ic.replace("/","_relic_")+".png"));
  const images=used.map(read);
  for(const k of actual){
    const img=read(GEAR[k].ic);
    assert.equal(img.toString("hex",0,8),"89504e470d0a1a0a",k);
    assert.ok(img.readUInt32BE(16)>0&&img.readUInt32BE(20)>0,k);
    if(added.includes(GEAR[k].ic))assert.equal(images.filter(x=>img.equals(x)).length,1,"duplicate image: "+k);
  }
  console.log("Verified 14 local PNGs, 8 distinct new images");
}else console.log("No local icon directory; set RELIC_DIR to validate PNG files");
console.log("glassitems8 OK",used.length,"unique gear IDs,",drops.size,"drops,",shops.size,"shop entries,",Object.keys(SUBS).length,"subclasses covered");
