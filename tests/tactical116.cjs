const assert=require('node:assert/strict');
const fs=require('node:fs');
global.window=global;
require('../assets/tactical116.js');
const sql=fs.readFileSync('supabase/09116_arsenal_staging.sql','utf8');
const stats=[...sql.matchAll(/\('([a-z]+)',(\d+),(\d+),(\d+),(\d+)\)/g)];
assert.equal(stats.length,14);
for(const [,id,aim,ammo,slow,double] of stats){
 for(let lv=1;lv<=5;lv++){
  const gain=['precision','emp','shield'].includes(id)?0:2*(lv-1);
  assert.deepEqual(ucTactical116.stats(id,lv),{aim:Number(aim)+gain,ammo:+ammo+(+ammo&&gain===8?1:0),slow:+slow+(+slow?gain:0),double:+double+(+double&&gain===8?1:0)});
 }
}
for(const id of ['ion','arc','quantum','photon','gravity','fusion','nova','singularity','tactical_assistant']){
 for(const faction of ['nexus','inferno','venom','eclipse']){
  const b=fs.readFileSync('assets/tactical-shop-116-assets/'+id+'-'+faction+'.webp');
  assert.equal(b.toString('ascii',8,12),'WEBP');
 }
}
console.log('PASS client stats and 36 WebP assets');
