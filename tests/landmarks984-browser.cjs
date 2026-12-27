const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try {
 for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  const page=await browser.newPage({viewport});
  await page.setContent('<div id="map"></div>');
  await page.evaluate(()=>{
   Object.assign(window,{onlineMode91:true,live7:true,ready7:true,fight7:false,state8:{cells:{}},colors:['#55ddff'],signature8:'',supplyRenderAt958:0,rebuild8(){},calls:[],ucOnline91:{profile:()=>({id:'test'}),landmarks980:async(lat,lon,area)=>{calls.push(area);return ['common','rare','legendary'].map((rarity,i)=>({id:'test'+i,name:'Test '+i,latitude:42,longitude:12+i*.01,sector:'test'+i,category:'historic',bonus_type:'titanium',bonus_percent:10+i*5,city:'Test',active:true,rarity})).concat([{id:'inactive',name:'Inactive',latitude:42,longitude:12,sector:'inactive',category:'historic',active:false}])}},maplibregl:{Marker:class{constructor(o){this.el=o.element}setLngLat(){return this}addTo(){document.getElementById('map').append(this.el);return this}remove(){this.el.remove()}getElement(){return this.el}}}});
   window.testMap={isMoving:()=>false,getCenter:()=>({lat:42,lng:12}),getZoom:()=>14,getBounds:()=>({getWest:()=>11.9,getEast:()=>12.1,getSouth:()=>41.9,getNorth:()=>42.1,contains:([x,y])=>x>=11.9&&x<=12.1&&y>=41.9&&y<=42.1}),on(){}};
  });
  await page.addScriptTag({content:fs.readFileSync('assets/landmarks980.js','utf8')});
  await page.evaluate(()=>ucLandmarks980.setup(testMap));
  await page.waitForFunction(()=>document.querySelector('[data-rarity="rare"]'));
  for(const [tier,count] of [['common',1],['rare',2],['legendary',3]])assert.equal(await page.locator('.landmarkMarker980[data-rarity="'+tier+'"] i').count(),count);
  assert.equal(await page.locator('[aria-label="Landmark: Inactive"]').count(),0);
  assert.equal(await page.evaluate(()=>ucLandmarks980.bonusFor('inactive')),null);
  assert.equal(await page.evaluate(()=>ucLandmarks980.bonusFor('test2').bonus_percent),20);
  assert.ok(await page.evaluate(()=>calls[0].west<11.9&&calls[0].east>12.1));
  await page.evaluate(()=>ucLandmarks980.render());
  assert.equal(await page.evaluate(()=>calls.length),1);
  await page.addScriptTag({content:fs.readFileSync('assets/landmark-overview986.js','utf8')});
  const totals=await page.evaluate(()=>Object.values(ucLandmarkOverview986.groups).map(cells=>cells.reduce((n,r)=>n+r[4]+r[5]+r[6],0)));
  assert.deepEqual(totals,[49944,49944,49944]);
  await page.evaluate(()=>{testMap.getZoom=()=>3;testMap.getCenter=()=>({lat:20,lng:0});testMap.getBounds=()=>({getWest:()=>-180,getEast:()=>180,getSouth:()=>-85,getNorth:()=>85,contains:()=>true});ucLandmarks980.render()});
  assert.equal(await page.locator('.landmarkMarker980').count(),0);
  assert.equal(await page.locator('.landmarkCluster986').count(),55);
  const sum=await page.locator('.landmarkCluster986').evaluateAll(nodes=>nodes.reduce((n,e)=>n+Number(e.textContent.replace(/[^0-9]/g,'')),0));
  assert.equal(sum,49944);
  await page.evaluate(()=>ucLandmarks980.setFilter('legendary'));
  const rareSum=await page.locator('.landmarkCluster986').evaluateAll(nodes=>nodes.reduce((n,e)=>n+Number(e.textContent.replace(/[^0-9]/g,'')),0));
  assert.equal(rareSum,116);
  console.log('PASS simulated viewport '+viewport.width+'x'+viewport.height);
  await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
