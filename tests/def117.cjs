const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 for(const lang of ['it','en']){
  const page=await browser.newPage({viewport:lang==='it'?{width:390,height:844}:{width:1280,height:800},serviceWorkers:'block'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8080/')?r.continue():r.abort());
  await page.addInitScript(l=>{localStorage.setItem('uc.language987',l);localStorage.setItem('uc.lock81','3');localStorage.setItem('uc.story926','yes')},lang);
  await page.goto('http://127.0.0.1:8080/',{waitUntil:'domcontentloaded'});
  if(lang==='en')await page.evaluate(async()=>{
   const before=[watch7,d.ti,JSON.stringify(state8.cells)];
   $('solo92').click();
   const mode=$('training148');
   if(mode.options.length!==5||mode.nextElementSibling.hidden!==true)throw Error('Training menu');
   mode.value='elite';mode.onchange();
   if(mode.nextElementSibling.hidden)throw Error('Training instructions');
   const original=navigator.mediaDevices.getUserMedia;
   navigator.mediaDevices.getUserMedia=async()=>{throw Error('No camera')};
   try{
    await openCameraDemo1011(mode.value);
    const demo=$('cameraDemo1011');
    if(!demo.querySelector('.target148')||!demo.querySelector('.hud148').innerText.includes('0/8'))throw Error('Elite HUD');
    demo.querySelector('.demoFire1011').click();
    closeARPreview1014();
    await openCameraDemo1011();
    if($('cameraDemo1011').querySelector('.target148'))throw Error('Free range');
    closeARPreview1014();
    if(JSON.stringify(before)!==JSON.stringify([watch7,d.ti,JSON.stringify(state8.cells)]))throw Error('Training isolation');
   }finally{navigator.mediaDevices.getUserMedia=original;panel92.close()}
  });
  await page.evaluate(async lang=>{
   const check=(v,msg)=>{if(!v)throw Error(msg)};
   check(!$('story926').open,'Intro repeated');
   openStory926();
   if(auto147)$('play147').click();
   for(let i=0;i<9;i++){
    check(storyIndex926===i,'Intro chapter');
    const scene=document.querySelector('#storyArt926 img.introPhoto987');
    await scene.decode();
    check(scene.clientWidth>0&&scene.clientHeight>0&&scene.naturalWidth>0&&!scene.hidden&&scene.src.endsWith('/scene-0'+(i+1)+'.webp'),'Cinematic scene');
    if(i===1)check(document.querySelectorAll('.teams147 span').length===4,'Factions');
    if(i===5)check(document.querySelector('.field147'),'Triangle');
    if(i===8){const skip=$('storySkip926'),picker=$('langLabel148').parentElement;check(document.querySelector('svg.logo147 .scan148')&&picker.offsetWidth===skip.offsetWidth&&picker.offsetHeight===skip.offsetHeight,'Logo and controls')}
    $('storyNext926').click()
   }
   openTutorial925();
   const next=()=>$('detail92').querySelector('.rankTabs915 button:last-child').click();
   next();next();$('detail92').lastElementChild.click();
   await new Promise(r=>setTimeout(r,60));
   openTutorial925();
   check($('detail92').querySelector('progress').value===3,'Resume');
   for(let i=3;i<12;i++)next();
   $('detail92').querySelector('.rankTabs915+button').click();
   const search=$('detail92').querySelector('input');
   search.value=lang==='en'?'networks':'reti';search.oninput();
   check($('detail92').querySelector('details[open]'),'Search');
   search.nextElementSibling.click();next();
   check(!localStorage.getItem('uc.guide147'),'Guide finish')
  },lang);
  const result=await page.evaluate(async()=>{
   launcher92.hidden=true;live7=true;dock81.hidden=false;active81(0);
   d.ti=50000;const xy=[12,42],sector=key8(xy);
   goal7={sector,xy,name:'Test'};fix7={xy,acc:5,t:Date.now(),speed:0};
   const press=async (b,label='button')=>{if(!b||b.disabled)throw Error('Missing or disabled '+label+' · '+document.querySelector('.def117')?.innerText);b.click();await new Promise(r=>setTimeout(r,100))};
    const checkFrames146=()=>{
     const shop=document.querySelector('.shop116'),arts=[...shop.querySelectorAll('.arsenalArt973,.weapon127')].filter(a=>a.clientWidth);
     const rim=getComputedStyle(shop).getPropertyValue('--rim146').trim();
     if(!arts.length||!rim.includes('data:image/webp')||arts.some(a=>{
      const frame=getComputedStyle(a,'::before');
      return frame.backgroundImage!==rim||Math.abs(parseFloat(frame.width)-Math.min(a.clientWidth,a.clientHeight))>2
     }))throw Error('Shared frame or size mismatch');
    };
   const tints143=new Set();
   for(let i=0;i<4;i++){
    fix7={xy,acc:35,t:Date.now()-21000,speed:0};faction=i;state8.cells[sector]={owner:i,level:2,xy};go81(5);
    theme95();
    const banner=document.querySelector(".arsenal143"),shop=document.querySelector(".shop116");
    await banner.querySelector("img").decode();
    const bounds=banner.getBoundingClientRect();
    if(!bounds.height||Math.abs(bounds.width/bounds.height-852/210)>.05||Math.abs(bounds.width-shop.getBoundingClientRect().width)>2||banner.nextElementSibling!==shop)throw Error("Arsenal hero layout");
    tints143.add(getComputedStyle(banner,"::before").backgroundColor);
    if(i===3&&tints143.size!==4)throw Error("Missing Arsenal faction tint");
    const checkGrid=grid=>{
     checkFrames146();
     if(getComputedStyle(grid).gridTemplateColumns.split(' ').length<2||grid.scrollWidth>grid.clientWidth+1)throw Error('Shop grid overflow '+grid.className);
     for(const b of grid.querySelectorAll('button'))if(b.clientWidth&&b.scrollWidth>b.clientWidth+1)throw Error('Clipped '+b.textContent)
    };
    checkGrid(document.querySelector('.shop116>.arsenalGrid973'));
    const guns=[...document.querySelectorAll('.arsenalGrid973 [data-category=weapons] img.framed128')];
    if(guns.length!==8)throw Error('Weapon frame count');
    for(const gun of guns){gun.loading='eager';await gun.decode();if(!gun.src.endsWith('-'+teams[i].toLowerCase()+'.webp'))throw Error('Weapon faction')}
    await press(document.querySelector('[data-tab=devices]'));checkGrid(document.querySelector('.shop116>.arsenalGrid973'));
    const assistant=document.querySelector('[data-item=tactical_assistant] img.framed128');
    if(!assistant||!assistant.src.endsWith('-'+teams[i].toLowerCase()+'.webp'))throw Error('Assistant frame');
    if(guns.some(img=>!img.style.getPropertyValue('--matte128')))throw Error('Missing exterior mask');
    await press(document.querySelector('[data-tab=defenses]'));checkGrid(document.querySelector('.defCards122'));const imgs=[...document.querySelectorAll('.def117 img')];
    if(imgs.length!==6)throw Error('catalog '+imgs.length);
    for(const img of imgs){await img.decode();if(!img.src.endsWith('-'+teams[i].toLowerCase()+'.webp'))throw Error('team')}
   }
   const card=()=>document.querySelector('[data-defense=energy_barrier]');
   fix7={xy,acc:35,t:Date.now(),speed:0};await press(card().querySelector('button:last-child'),'buy');if(!/Difesa acquistata|Defense purchased/.test(document.querySelector('.defFeedback124').textContent))throw Error('missing purchase feedback');if(!d.units117?.length)throw Error('purchase not recorded');
   await press(document.querySelector('[data-tab=inventory]'));checkFrames146();await press([...card().querySelectorAll('button')].find(b=>/Potenzia|Upgrade/.test(b.textContent)),'upgrade');
   if(document.querySelector('.shop116 .def117 [data-slot]'))throw Error('tower exposed in shop');go81(0);ucDefense117.sync();await press($('defTower117'));await press(document.querySelector('[data-slot="1"]'));await press(document.querySelector('.defPicker121 button'),'install');
   if(d.units117[0].sector!==sector||d.units117[0].lv!==2)throw Error('install');
   fix7=null;await press([...document.querySelectorAll('#defDialog122 .def117 button')].find(b=>/Aggiorna posizione|Refresh position/.test(b.textContent)));if([...document.querySelectorAll('.def117 button')].some(b=>/Rimuovi|Remove/.test(b.textContent)))throw Error('remote remove exposed');fix7={xy,acc:5,t:Date.now(),speed:0};await press([...document.querySelectorAll('.def117 button')].find(b=>/Aggiorna posizione|Refresh position/.test(b.textContent)));await press(document.querySelector('[data-slot="1"]'));await press([...document.querySelectorAll('.def117 button')].find(b=>/Rimuovi|Remove/.test(b.textContent)));
   if(!routeBack81()||$('defDialog122')?.open)throw Error('back did not close defense dialog');await new Promise(r=>setTimeout(r,100));go81(5);await press(document.querySelector('[data-tab=inventory]'));
   const count=document.querySelectorAll('.def117 [data-defense]').length;
   if(document.querySelector('.def117 progress')||document.querySelectorAll('.def117 .shopMeter116 i').length!==5)throw Error('weapon meter mismatch');
   fix7=null;ucDefense117.sync();if(!$('defTower117').hidden)throw Error('remote tower exposed');ucDefense117.open(sector);if($('defDialog122')?.open)throw Error('remote dialog opened');
   await press(document.querySelector('[data-tab=range]'));
   const hero=document.querySelector('.hero127'),picker=document.querySelector('.range116 select');
   const saved=localStorage.getItem('uc.fort07');
   for(const option of picker.options){
    picker.value=option.value;picker.onchange();
    const img=hero.querySelector('img');await img.decode();checkFrames146();
    if(!hero.querySelector(".badge127").textContent.includes(ucTactical116.shotLabel(option.value)))throw Error("Weapon effect description");
    if(hero.querySelectorAll('.metrics127 b').length!==4||hero.querySelectorAll('.shopMeter116 i').length!==5||hero.scrollWidth>hero.clientWidth+1||!hero.innerText.includes(option.text))throw Error('Showcase layout '+option.value);
   }
   if(saved!==localStorage.getItem('uc.fort07')||hero.querySelector('button').textContent!==(document.documentElement.lang==='en'?'Open camera':'Apri fotocamera'))throw Error('Preview state');
   const sel=document.querySelector('.range116 select:last-of-type');
   for(const option of [...sel.options].slice(1)){sel.value=option.value;sel.onchange();ucDefense117.fx(document.body,option.value,3)}
   const countOptions=sel.options.length;
   const api=window.ucOnline91;window.onlineMode91=true;
   for(const joined of [false,true]){
    window.ucOnline91={...api,profile:()=>({id:'test'}),clan:async()=>joined?{name:'Test',tag:'UC',members:[],role:'member',xp:0,towers:0}:{}};
    openClan916();await new Promise(r=>setTimeout(r,120));
    const banner=document.querySelector('#detail92 .clanIdentity943'),mark=banner?.querySelector('svg');
    if([...document.querySelectorAll('#detail92 button')].some(b=>['Difese clan','Clan defenses'].includes(b.textContent.trim())))throw Error('Obsolete clan defense shortcut');
    if(parseFloat(getComputedStyle(document.querySelector('#detail92 .clanActions992')).columnGap)<10)throw Error('Clan button spacing');
    if(!mark||!getComputedStyle(banner,'::before').backgroundImage.includes('scene-02.webp'))throw Error('Restored clan artwork');
    const background=new Image();background.src='./assets/intro987/scene-02.webp';await background.decode();
    if(getComputedStyle(mark).fill!==getComputedStyle(mark).color)throw Error('Clan faction color');
    if(!document.querySelector(joined?'.clanStats918':'.clanForm972')||Math.abs(mark.getBoundingClientRect().width-mark.getBoundingClientRect().height)>1||!mark.getBoundingClientRect().width)throw Error('Clan icon '+joined)
   }
   window.onlineMode91=false;window.ucOnline91=api;
   return [d.ti,JSON.parse(localStorage['uc.fort07']).units117[0].sector,count,countOptions,document.documentElement.lang]
  });
  await page.evaluate(async lang=>{
   panel92.close();active81(0);$('world').hidden=false;
   const panel=$('sectorPanel931'),toggle=$('sectorToggle931'),xy=[12,42],sector=key8(xy);
   goal7={sector,xy,name:'Settore '+sector};
   const wait=ms=>new Promise(r=>setTimeout(r,ms));
   const check=(expanded)=>{
    if(toggle.getAttribute('aria-expanded')!==String(expanded)||goal7.sector!==sector)throw Error('HUD state');
    const desktop=matchMedia('(min-width:1000px) and (min-height:600px) and (hover:hover) and (pointer:fine)').matches&&!document.documentElement.classList.contains('native940');
    const limit=desktop&&expanded?innerHeight-180:$('world').clientHeight*(expanded?.35:.20);
    if(!panel.offsetHeight||panel.offsetHeight>limit+1||panel.scrollWidth>panel.clientWidth+1)throw Error('HUD dimensions');
    if(desktop&&expanded&&panel.offsetHeight<limit-2&&panel.scrollHeight>panel.clientHeight+2)throw Error('HUD unnecessary desktop scrolling');
    const cells=[...$('tacticalStats948').children].filter(x=>x.offsetHeight);
    if(cells.length<3||(!expanded&&cells.length!==3)||new Set(cells.slice(0,3).map(x=>x.offsetTop)).size!==1)throw Error('HUD metrics');
   };
   for(let i=0;i<4;i++){
    faction=i;theme95();
    for(const o of [i,(i+1)%4,-1]){
     state8.cells={[sector]:{owner:o,level:2,xy}};resetEnergy970();
     for(const inside of [true,false]){
      fix7={xy:inside?xy:[12.01,42],acc:5,t:Date.now(),speed:0};
      read7();check(false);
      const text=$('tacticalStats948').firstChild.innerText;
      const expected=lang==='en'?(inside?'In range':'Out of range'):(inside?'In portata':'Fuori raggio');
      if(!text.includes(expected))throw Error('HUD range '+text);
      toggle.click();read7();await wait(250);check(true);
      if(o>=0&&!$('tacticalType948').innerText.includes(teams[o]))throw Error('HUD faction');
      toggle.click();await wait(250);check(false)
     }
    }
   }
  },lang);
  await page.evaluate(async lang=>{
   // Earlier shop/HUD tests deliberately avoid starting MapLibre.
   // Supply a minimal ready map for the real radar navigation and list rendering.
   const savedMap=atlas7,savedReady=ready7;
   const xy=[12,42];fix7=null;
   atlas7={getCenter:()=>({lng:xy[0],lat:xy[1],toArray:()=>xy}),getZoom:()=>16,isMoving:()=>false,getLayer:()=>null,getSource:()=>null,queryRenderedFeatures:()=>[],querySourceFeatures:()=>[]};
   ready7=true;
   panel92.close();active81(1);$('radar8').hidden=false;
   const filter=$('filter83'),refresh=filter.nextElementSibling,filterRow=filter.parentElement;
   if(!$('from8').previousElementSibling.matches('.ops958')||$('from8').nextElementSibling!==filterRow||filterRow.nextElementSibling!==$('entries8'))throw Error('Radar controls must follow operations and precede results');
   const fr=filterRow.getBoundingClientRect(),ff=filter.getBoundingClientRect(),rr=refresh.getBoundingClientRect();
   if(!ff.width||!rr.width||Math.abs((fr.left+fr.right)-(ff.left+rr.right))>2)throw Error('Radar filter controls not centered');
   const grid=document.querySelector('.opsGrid958'),explore=grid.querySelector('.opsExplore138');
   const a=grid.getBoundingClientRect(),b=explore.getBoundingClientRect();
   if(!b.width||Math.abs((a.left+a.right)-(b.left+b.right))>2)throw Error('Global exploration not centered');
   for(const name of ['openBattle952','openNetwork954','openDefense955','openSupply956','openFactionWar957']){
    window[name]();await new Promise(r=>setTimeout(r,60));
    const back=$('radarBack138'),close=$('back92');
    if(!panel92.open||back.hidden||!back.getBoundingClientRect().width)throw Error('Missing radar return '+name);
    if(back.getBoundingClientRect().right>close.getBoundingClientRect().left+1)throw Error('Back arrow overlaps close');
    if(back.getAttribute('aria-label')!==(lang==='en'?'Back to Battle Radar':'Torna a Battaglia · Radar'))throw Error('Back label');
    back.click();await new Promise(r=>setTimeout(r,60));
    if(panel92.open||$('radar8').hidden||page81!==1)throw Error('Return to radar '+name);
   }
   openBattle952();$('back92').click();await new Promise(r=>setTimeout(r,60));
   if(panel92.open||!$('radar8').hidden)throw Error('Close must return to map');
   settings93();if(!$('radarBack138').hidden)throw Error('Back arrow leaked to settings');panel92.close();atlas7=savedMap;ready7=savedReady;
  },lang);
  await page.evaluate(async lang=>{
   const api=window.ucOnline91;window.onlineMode91=true;const p={id:'core-test',titanium:2500,xp:3800,level:8,levels:[6,4,20]};
   let requested=null;window.ucOnline91={...api,profile:()=>({...p,faction}),progressionLoad:async()=>p,upgrade:async kind=>{requested=kind;return {...p,levels:[7,4,20]}},season133:async()=>({now:'2027-01-02T00:00:00Z',start:'2027-01-01',me:850})};
   for(let i=0;i<4;i++){faction=i;theme95();openProgress98('core');await new Promise(r=>setTimeout(r,80));
    const host=$('detail92'),fusion=host.querySelector('.coreFusion141'),meters=[...host.querySelectorAll('.coreMeter141')];
    if(!fusion?.querySelector('svg')||fusion.querySelector('strong,small')||!$('panelTitle941').textContent.includes((lang==='en'?'Core':'Nucleo')+' · '+teams[i]+'\n'+(lang==='en'?'System levels':'Livelli sistemi')+' · 30/60')||meters.length!==3||meters.map(m=>m.querySelectorAll('.filled').length).join(',')!=='6,4,20')throw Error('Core faction or meters');
    if(getComputedStyle(fusion).color!==getComputedStyle(document.documentElement).getPropertyValue('--team').trim()&&fusion.scrollWidth>fusion.clientWidth+1)throw Error('Core overflow');
    if(!fusion.matches('.scene96.core96')||getComputedStyle(fusion,'::before').backgroundImage==='none')throw Error('Original core artwork missing');
    const heroRect=fusion.getBoundingClientRect(),hostRect=host.getBoundingClientRect();
    if(Math.abs(heroRect.width-hostRect.width)>2||Math.abs(heroRect.left-hostRect.left)>2)throw Error('Core artwork must fill panel');
    for(const meter of meters){
     const card=meter.closest('article'),r=card.getBoundingClientRect(),m=meter.getBoundingClientRect();
     if(m.left<r.left||m.right>r.right||meter.scrollWidth>meter.clientWidth+1)throw Error('Core meter overflow');
     for(const segment of meter.children){const a=segment.getBoundingClientRect();if(a.left<m.left-.5||a.right>m.right+.5)throw Error('Core segment overflow')}
     if(card.scrollWidth>card.clientWidth+1)throw Error('Core upgrade card overflow');
    }
    if(!host.querySelector('.coreIntel141').innerText.includes('850 PT'))throw Error('Core seasonal data');
    for(const card of host.querySelectorAll('.coreAdvisor141,.coreOverview141,.coreIntel141')){
     const a=card.getBoundingClientRect(),parent=host.getBoundingClientRect();
     if(getComputedStyle(card).textAlign!=='center'||getComputedStyle(card).justifyItems!=='center'||Math.abs((a.left+a.right)-(parent.left+parent.right))>2)throw Error('Core card alignment');
     for(const b of card.querySelectorAll('button')){const r=b.getBoundingClientRect();if(Math.abs((r.left+r.right)-(a.left+a.right))>2)throw Error('Core button alignment')}
    }
    if(!host.querySelector('.coreCompare141').innerText.includes(lang==='en'?'Current':'Attuale'))throw Error('Core localization');
    if(!host.querySelector('.progress98 article:last-child button').disabled)throw Error('Core max upgrade enabled');
   }
   $('detail92').querySelector('.progress98 article button').click();await new Promise(r=>setTimeout(r,100));
   if(requested!=='extractor'||$('detail92').querySelector('.coreMeter141').getAttribute('aria-valuenow')!=='7')throw Error('Existing upgrade action');
   let paid=0;
   window.ucOnline91.fields145=async claim=>{if(claim)paid++;return {active:2,rate:6,capacity:72,available:paid?0:14,paid:claim?14:0}};
   openProgress98('core');await new Promise(r=>setTimeout(r,100));
   const btn=document.querySelector('.coreOverview141 .fields145 button');
   if(!btn||btn.disabled||!btn.textContent.includes(lang==='en'?'Collect 14':'Raccogli 14'))throw Error('Field collection');
   btn.click();btn.click();await new Promise(r=>setTimeout(r,100));
   if(paid!==1||!document.querySelector('.fields145 button').disabled)throw Error('Double collection');
   const original=state8;
   state8={cells:{'0:0':{owner:1,level:3},'1:0':{owner:1,level:3},'0:1':{owner:1,level:3}}};
   if(triangles145('0:0',1)[0]?.rate!==4)throw Error('Triangle rate');
   state8.cells['1:0'].owner=0;
   if(triangles145('0:0',1).length)throw Error('Broken triangle');
   state8=original;
   panel92.close();window.onlineMode91=false;window.ucOnline91=api;
  },lang);
  assert.deepEqual(result,[48900,null,1,7,lang]);assert.deepEqual(errors,[]);console.log('PASS',result);await page.close()
 }
 const combat=await browser.newPage({viewport:{width:844,height:390},serviceWorkers:'block'});
 await combat.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8080/')?r.continue():r.abort());
 await combat.addInitScript(()=>{localStorage.setItem('uc.story926','yes');localStorage.setItem('uc.lock81','3')});
 await combat.goto('http://127.0.0.1:8080/',{waitUntil:'domcontentloaded'});
 await combat.addScriptTag({path:'tests/combat151.js'});
 assert.equal(await combat.evaluate(()=>combat151()),'PASS');
 console.log('PASS combat recovery');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
