(function(){
if(location.hostname==='appassets.androidplatform.net')document.documentElement.classList.add('native940');
const buttons=['desktopFull940','menuFull940'].map(id=>document.getElementById(id));
function update(){for(const b of buttons){b.setAttribute('aria-pressed',String(!!document.fullscreenElement));b.title=document.fullscreenElement?'Esci da schermo intero':'Schermo intero';b.textContent=b.id==='menuFull940'?(document.fullscreenElement?'⛶ Esci da schermo intero':'⛶ Schermo intero'):'⛶'}requestAnimationFrame(()=>{try{if(typeof atlas7!=='undefined'&&atlas7&&typeof live7!=='undefined'&&live7)atlas7.resize();if(typeof alignPanels12==='function')alignPanels12()}catch{}})}
for(const b of buttons)b.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else throw Error('Fullscreen non supportato');}catch{b.title='Usa F11 per lo schermo intero del browser';if(typeof flash8==='function'&&typeof live7!=='undefined'&&live7)flash8('Usa F11 per lo schermo intero del browser.')}update()});
document.addEventListener('fullscreenchange',update);window.addEventListener('resize',()=>requestAnimationFrame(()=>{try{if(typeof atlas7!=='undefined'&&atlas7&&typeof live7!=='undefined'&&live7)atlas7.resize()}catch{}}));
})();
