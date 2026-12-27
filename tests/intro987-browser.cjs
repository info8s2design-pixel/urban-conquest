const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const root=process.cwd();
(async()=>{
 const server=http.createServer((req,res)=>{const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}res.setHeader('Content-Type',file.endsWith('.webp')?'image/webp':file.endsWith('.js')?'application/javascript':file.endsWith('.html')?'text/html':'application/octet-stream');fs.createReadStream(file).pipe(res)});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true});
 try {
 for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
 const page=await browser.newPage({viewport});
 await page.route(origin+'/fixture',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="it"><head></head><body><select id="language987"><option value="it">Italiano</option><option value="en">English</option></select><select id="storyLanguage987"><option value="it">Italiano</option><option value="en">English</option></select><button id="ops">Esplorazione globale</button><div id="art"></div><p id="chapter">01 / 09 · 2089 · IL MONDO</p><p id="title">Il conflitto è globale</p><div id="dynamic"></div><script src="/assets/intro987.js"></script><script src="/assets/i18n987.js"></script></body></html>'}));
 await page.goto(origin+'/fixture');
 await page.selectOption('#storyLanguage987','en');
 assert.equal(await page.locator('#language987').inputValue(),'en');
 assert.equal(await page.locator('#ops').textContent(),'Global exploration');
 assert.equal(await page.locator('#chapter').textContent(),'01 / 09 · 2089 · THE WORLD');
 assert.equal(await page.locator('#title').textContent(),'The conflict is global');
 await page.evaluate(()=>{const b=document.createElement('button');b.textContent='Raccogli 50 Ti';document.querySelector('#dynamic').append(b)});
 await page.waitForFunction(()=>document.querySelector('#dynamic').textContent==='Collect 50 Ti');
 await page.selectOption('#language987','it');
 assert.equal(await page.locator('#dynamic').textContent(),'Raccogli 50 Ti');
 assert.equal(await page.locator('#title').textContent(),'Il conflitto è globale');
 await page.selectOption('#language987','en');await page.reload();
 assert.equal(await page.locator('#storyLanguage987').inputValue(),'en');
 for(let i=0;i<9;i++){
  await page.evaluate(i=>ucIntro987.render(document.querySelector('#art'),i),i);
  await page.waitForFunction(()=>{const img=document.querySelector('#art img');return img?.complete&&img.naturalWidth>0});
  assert.equal(await page.locator('#art img').getAttribute('src'),'./assets/intro987/scene-'+String(i+1).padStart(2,'0')+'.webp');
 }
 await page.close();console.log('PASS '+viewport.width+'x'+viewport.height);
 }
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exit(1)});
