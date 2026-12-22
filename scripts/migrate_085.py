#!/usr/bin/env python3
"""One-time lossless migration of the 0.8.4 monolithic web game."""
import base64, json, re, struct, zlib
from pathlib import Path
from subprocess import run

root = Path(".")
index = root / "index.html"
html = index.read_text(encoding="utf-8")
if '<title>Urban Conquest • Avatar 0.8.4</title>' not in html:
    raise SystemExit("Expected original 0.8.4 title")
assets = root / "assets"
assets.mkdir(exist_ok=True)
def write(name, value):
    (assets / name).write_text(value, encoding="utf-8")
    run(["node", "--check", str(assets / name)], check=True)

# The original poster was a single inline PNG. Extract its exact bytes.
pattern = r"data:image/png;base64,([A-Za-z0-9+/=]{100000,})"
images = list(re.finditer(pattern, html))
assert len(images) == 1
poster = base64.b64decode(images[0][1], validate=True)
assert poster.startswith(b"\x89PNG\r\n\x1a\n")
(assets / "faction-poster.png").write_bytes(poster)
html = re.sub(pattern, "./assets/faction-poster.png", html, count=1)
html = html.replace("0.8.4", "0.8.5")

# Preserve the original parser-blocking script positions, scope and order.
names = ["three.js", "fort.js", "avatar.js", "maplibre.js", "game.js"]
scripts = list(re.finditer(r"<script>(.*?)</script>", html, re.S|re.I))
assert len(scripts) == len(names)
for name, match in zip(names, scripts):
    body = match[1]
    prefix = ""
    if name == "fort.js":
        # The geometry literal occupies one line within the original try block.
        match_geo = re.search(r',geo=(\{"NEXUSFort":.*\}\})(?=\n)', body)
        assert match_geo
        geo = match_geo[1]
        assert isinstance(json.loads(geo), dict)
        write("fort-models.js", "const UC_FORT_MODELS = " + geo + ";\n")
        body = body[:match_geo.start(1)] + "UC_FORT_MODELS" + body[match_geo.end(1):]
        prefix = '<script src="./assets/fort-models.js"></script>\n'
    if name == "avatar.js":
        match_models = re.search(r'^const models6=(\[.*\])$', body, re.M)
        assert match_models
        declaration = match_models[1]
        decoder = json.JSONDecoder()
        models, end = decoder.raw_decode(declaration)
        assert isinstance(models, list)
        rest = declaration[end:]
        assert rest.startswith(",scouts6=")
        scouts, end2 = decoder.raw_decode(rest[len(",scouts6="):])
        assert isinstance(scouts, list)
        assert end2 == len(rest[len(",scouts6="):])
        write("avatar-models.js", match_models[0] + ";\n")
        body = body[:match_models.start()] + body[match_models.end():]
        prefix = '<script src="./assets/avatar-models.js"></script>\n'
    write(name, body)
    html = html.replace(match[0], prefix + '<script src="./assets/' + name + '"></script>', 1)

html = html.replace("</title>", '</title>\n<meta name="theme-color" content="#061424"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="manifest" href="./manifest.webmanifest"><link rel="icon" href="./icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="./icon-180.png">', 1)
assert '<p id="save6">' in html
html = html.replace('<p id="save6">', '<div class="card" id="appSettings85"><strong>Applicazione · v0.8.5</strong><p><button id="install85" hidden>Installa Urban Conquest</button> <button id="update85">Controlla aggiornamenti</button></p><small id="appStatus85" role="status"></small></div><p id="save6">', 1)
assert "</script></html>" in html
html = html.replace("</script></html>", '</script><script src="./assets/app.js"></script></html>', 1)
write("app.js", """(function(){
const native=location.hostname==='appassets.androidplatform.net', install=document.getElementById('install85'), status=document.getElementById('appStatus85'), update=document.getElementById('update85');
if(native){document.querySelector('link[rel=manifest]')?.remove();status.textContent='APK Android';update.onclick=()=>location.href='https://appassets.androidplatform.net/updates';return;}
let pending=null;
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
if(!standalone){install.hidden=false;install.onclick=async()=>{if(pending){await pending.prompt();pending=null;}else{status.textContent='Android: menu del browser → Installa app. iPhone: Safari → Condividi → Aggiungi alla schermata Home.';}};}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pending=e;install.hidden=false;});
window.addEventListener('appinstalled',()=>{install.hidden=true;status.textContent='Applicazione installata';});
if('serviceWorker' in navigator){navigator.serviceWorker.register('./sw.js').catch(()=>{});}
update.onclick=async()=>{status.textContent='Controllo versione web…';try{const reg=await navigator.serviceWorker?.getRegistration();if(reg)await reg.update();location.reload();}catch(e){status.textContent='Riprova con una connessione Internet.';}};
})();
""")
assert len(html) < 200000, len(html)
index.write_text(html, encoding="utf-8")

# PNG launcher icons based on the existing SVG logo, including iOS touch icon.
polys = [[(46,12),(16,30),(16,70),(46,88),(46,72),(30,62),(30,38),(46,28)],
         [(54,12),(84,30),(84,70),(54,88),(54,72),(70,62),(70,38),(54,28)]]
def contains(x,y,p):
    inside=False
    for (a,b),(c,d) in zip(p,p[1:]+p[:1]):
        if (b>y)!=(d>y) and x<(c-a)*(y-b)/(d-b)+a: inside=not inside
    return inside
def chunk(kind,data):
    return struct.pack(">I",len(data))+kind+data+struct.pack(">I",zlib.crc32(kind+data)&0xffffffff)
for size,mask in [(180,False),(192,False),(512,False),(512,True)]:
    rows=[]
    for y in range(size):
        row=bytearray([0])
        for x in range(size):
            xx,yy=(x+.5)*100/size,(y+.5)*100/size
            if mask: xx,yy=(xx-15)/.7,(yy-15)/.7
            row.extend((0,234,255) if any(contains(xx,yy,p) for p in polys) else (6,20,36))
        rows.append(row)
    dest="icon-maskable-512.png" if mask else f"icon-{size}.png"
    Path(dest).write_bytes(b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">IIBBBBB",size,size,8,2,0,0,0))+chunk(b"IDAT",zlib.compress(b"".join(rows),9))+chunk(b"IEND",b""))
manifest=Path("manifest.webmanifest")
data=json.loads(manifest.read_text())
data["icons"]=[{"src":"icon-192.png","sizes":"192x192","type":"image/png","purpose":"any"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any"},{"src":"icon-maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]
manifest.write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n")
# Network-first, versioned cache for shell and local assets only; maps need internet.
resources=["./","./index.html","./manifest.webmanifest","./icon.svg","./icon-180.png","./icon-192.png","./icon-512.png","./icon-maskable-512.png"]+["./"+p.as_posix() for p in sorted(assets.iterdir())]
sw="""const CACHE='urban-conquest-0.8.5';
const RESOURCES=__RESOURCES__;
const ALLOWED=new Set(RESOURCES.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(RESOURCES))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('urban-conquest-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const r=event.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin)return;if(r.mode==='navigate'&&u.pathname===new URL('./',self.registration.scope).pathname){event.respondWith(fetch(r,{cache:'no-store'}).then(response=>{if(!response.ok)throw Error('Network unavailable');return response;}).catch(()=>caches.open(CACHE).then(c=>c.match('./'))));return;}if(ALLOWED.has(u.href)){event.respondWith(caches.open(CACHE).then(c=>c.match(r).then(hit=>hit||fetch(r))));}});
"""
# Cache-first local resources could mix a new HTML with old scripts; use versioned URLs via a query and update the worker on future releases.
# For this first split use network-first for scripts to avoid stale game code on updates.
sw=sw.replace("c.match(r).then(hit=>hit||fetch(r))","fetch(r,{cache:'no-cache'}).then(response=>response.ok?response:Promise.reject(Error('Unavailable'))).catch(()=>c.match(r))")
Path("sw.js").write_text(sw.replace("__RESOURCES__",json.dumps(resources)),encoding="utf-8")
run(["node","--check","sw.js"],check=True)
Path(".nojekyll").touch()

# Android must serve the extracted packaged assets from the existing trusted origin.
java=Path("android/src/Game.java")
src=java.read_text()
needle='    if(u.startsWith("https://tiles.openfreemap.org/"))return null;'
assert needle in src
src=src.replace(needle, """    if(u.startsWith(SITE+"/assets/")){
     String p=r.getUrl().getPath();
     if(p!=null&&p.matches("/assets/[A-Za-z0-9_-]+[.](js|png)")){
      try{return new WebResourceResponse(p.endsWith(".js")?"application/javascript":"image/png",p.endsWith(".js")?"UTF-8":null,getAssets().open(p.substring(1)));}catch(Exception e){}
     }
    }
"""+needle)
java.write_text(src)
print("Migration complete. HTML bytes:", index.stat().st_size)
for p in sorted(assets.iterdir()): print(p, p.stat().st_size)
