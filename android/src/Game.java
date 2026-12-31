package it.urbanconquest.world;
import android.app.Activity;
import android.hardware.*;
import android.webkit.*;
import android.os.Bundle;
import android.Manifest.permission;
public class Game extends Activity implements SensorEventListener {
 SensorManager sensors;
 Sensor compass;
 long sent;
 public void onAccuracyChanged(Sensor sensor,int accuracy){}
 public void onSensorChanged(SensorEvent event){
  long now=android.os.SystemClock.elapsedRealtime();
  if(w==null||now-sent<160||event.accuracy==SensorManager.SENSOR_STATUS_UNRELIABLE)return;
  sent=now;
  float[] m=new float[9],v=new float[3];
  SensorManager.getRotationMatrixFromVector(m,event.values);
  SensorManager.getOrientation(m,v);
  int bearing=(Math.round((float)Math.toDegrees(v[0]))+360)%360;
  w.evaluateJavascript("if(window.heading8)window.heading8("+bearing+")",null);
 }
 static final String SITE="https://appassets.androidplatform.net";
 WebView w;
 static final String RELEASES="https://github.com/info8s2design-pixel/urban-conquest/releases";
 boolean updateChecked=false, checking=false;
 boolean english129=false;
 String tr129(String it,String en){return english129?en:it;}
 void openRelease129(String version){
  if(!version.matches("[0-9]+\\.[0-9]+\\.[0-9]+"))return;
  try{startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW,android.net.Uri.parse(RELEASES+"/download/v"+version+"/UrbanConquest-GPS-"+version+".apk")).addCategory(android.content.Intent.CATEGORY_BROWSABLE));}
  catch(Exception e){new android.app.AlertDialog.Builder(this).setTitle(tr129("Aggiornamenti","Updates")).setMessage(RELEASES+"/tag/v"+version).setPositiveButton("OK",null).show();}
 }
 void checkUpdates(boolean manual){
  if(checking)return;
  checking=true;
  new Thread(()->{
   String latest=null, current=null;
   try{
    current=getPackageManager().getPackageInfo(getPackageName(),0).versionName;
    java.net.HttpURLConnection c=(java.net.HttpURLConnection)new java.net.URL("https://api.github.com/repos/info8s2design-pixel/urban-conquest/releases/latest").openConnection();
    c.setConnectTimeout(8000);c.setReadTimeout(8000);c.setRequestProperty("Accept","application/vnd.github+json");c.setRequestProperty("User-Agent","UrbanConquest");
    try(java.io.InputStream in=c.getInputStream();java.io.ByteArrayOutputStream out=new java.io.ByteArrayOutputStream()){
     byte[] b=new byte[4096];int n;while((n=in.read(b))!=-1){out.write(b,0,n);if(out.size()>1000000)throw new java.io.IOException();}
     latest=new org.json.JSONObject(out.toString("UTF-8")).getString("tag_name").replaceFirst("^v","");
    }finally{c.disconnect();}
   }catch(Exception e){}
   final String a=current,z=latest;
   runOnUiThread(()->{
    checking=false;if(isFinishing()||isDestroyed())return;
    if(a!=null&&z!=null&&newer(z,a)){
     new android.app.AlertDialog.Builder(this).setTitle(tr129("Aggiornamento disponibile","Update available")).setMessage(tr129("Urban Conquest "+z+" è disponibile. Scarica l’APK ufficiale tramite il browser. Non procedere se Play Protect segnala un rischio.","Urban Conquest "+z+" is available. Download the official APK using your browser. Do not proceed if Play Protect warns of a risk.")).setPositiveButton(tr129("Aggiorna ora","Update now"),(d,i)->openRelease129(z)).setNegativeButton(tr129("Più tardi","Later"),null).show();
    }else if(manual){
     new android.app.AlertDialog.Builder(this).setTitle(tr129("Aggiornamenti","Updates")).setMessage(z==null?tr129("Controllo non disponibile. Riprova più tardi.","Update check unavailable. Try again later."):tr129("Versione installata: ","Installed version: ")+a+tr129(" · Ultima release: "," · Latest release: ")+z).setPositiveButton(tr129("Chiudi","Close"),null).show();
    }
   });
  }).start();
 }
 boolean newer(String a,String b){
  if(!a.matches("[0-9]+\\.[0-9]+\\.[0-9]+")||!b.matches("[0-9]+\\.[0-9]+\\.[0-9]+"))return false;
  String[] x=a.split("\\."),y=b.split("\\.");
  try{for(int i=0;i<3;i++){int p=Integer.parseInt(x[i]),q=Integer.parseInt(y[i]);if(p!=q)return p>q;}}catch(Exception e){}
  return false;
 }
 PermissionRequest cameraPending;
 GeolocationPermissions.Callback pending;
 String origin;
 protected void onCreate(Bundle b){
  super.onCreate(b);
  english129=!java.util.Locale.getDefault().getLanguage().equals("it");
  sensors=(SensorManager)getSystemService(SENSOR_SERVICE);
  if(sensors!=null)compass=sensors.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
  w=new WebView(this); setContentView(w);
  w.addJavascriptInterface(new Object(){
   private boolean ar188;
   private int normal188=android.content.pm.ActivityInfo.SCREEN_ORIENTATION_USER;
   private void apply188(){
    setRequestedOrientation(ar188?android.content.pm.ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE:normal188);
   }
   @JavascriptInterface public void preference188(String mode){
    runOnUiThread(()->{
     normal188="portrait".equals(mode)?android.content.pm.ActivityInfo.SCREEN_ORIENTATION_PORTRAIT:
       "landscape".equals(mode)?android.content.pm.ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE:
       android.content.pm.ActivityInfo.SCREEN_ORIENTATION_USER;
     apply188();
    });
   }
   @JavascriptInterface public void landscape(boolean enabled){
    runOnUiThread(()->{ar188=enabled;apply188();});
   }
  },"UCOrientation");
  WebSettings s=w.getSettings(); s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setGeolocationEnabled(true);
  s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setSafeBrowsingEnabled(true);
  s.setMediaPlaybackRequiresUserGesture(false);
  setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
  w.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
    if(r.isForMainFrame()&&(r.getUrl().toString().equals("https://urbanconquest.pages.dev/#recruit")||r.getUrl().toString().equals("https://urbanconquest.pages.dev/"))){
     try{startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW,r.getUrl()));}
     catch(android.content.ActivityNotFoundException ex){android.widget.Toast.makeText(Game.this,"https://urbanconquest.pages.dev",android.widget.Toast.LENGTH_LONG).show();}
     return true;
    }
    if(r.isForMainFrame()&&r.getUrl().toString().equals(SITE+"/updates")){w.evaluateJavascript("document.documentElement.lang",lang->{english129="\"en\"".equals(lang);checkUpdates(true);});}
    return true;
   }
   public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
    String u=r.getUrl().toString();
    if(u.equals(SITE+"/")||u.startsWith(SITE+"/#world"))try{return new WebResourceResponse("text/html","UTF-8",getAssets().open("index.html"));}catch(Exception e){}
    if(u.startsWith(SITE+"/assets/")){
     String p=r.getUrl().getPath();
     if((p!=null&&p.matches("/assets/intro987/scene-0[1-9][.]webp"))||"/assets/arsenal143.webp".equals(p)){try{return new WebResourceResponse("image/webp",null,getAssets().open(p.substring(1)));}catch(java.io.IOException ex){return null;}}
     if(p!=null&&p.matches("/assets/(tactical-shop-116-assets|tower-defense-117-assets)/[a-z_]+-(nexus|inferno|venom|eclipse)[.]webp")){
      try{return new WebResourceResponse("image/webp",null,getAssets().open(p.substring(1)));}catch(java.io.IOException ex){return null;}
     }
     if(p!=null&&p.matches("/assets/audio974/(intro|map|core|clan|battle|wandering|space-atmosphere)[.]mp3")){
      try{
       byte[] bytes;
       try(java.io.InputStream in=getAssets().open(p.substring(1));java.io.ByteArrayOutputStream out=new java.io.ByteArrayOutputStream()){
        byte[] buf=new byte[16384];int n;while((n=in.read(buf))!=-1)out.write(buf,0,n);bytes=out.toByteArray();
       }
       String range=null;for(java.util.Map.Entry<String,String> entry:r.getRequestHeaders().entrySet())if("Range".equalsIgnoreCase(entry.getKey()))range=entry.getValue();
       java.util.Map<String,String> headers=new java.util.HashMap<>();headers.put("Accept-Ranges","bytes");headers.put("Cache-Control","public, max-age=86400");
       int start=0,end=bytes.length-1;boolean partial=false;
       if(range!=null){
        java.util.regex.Matcher m=java.util.regex.Pattern.compile("bytes=([0-9]*)-([0-9]*)").matcher(range);
        if(m.matches()&&(!m.group(1).isEmpty()||!m.group(2).isEmpty())){
         if(m.group(1).isEmpty())start=Math.max(0,bytes.length-Integer.parseInt(m.group(2)));
         else {start=Integer.parseInt(m.group(1));if(!m.group(2).isEmpty())end=Math.min(end,Integer.parseInt(m.group(2)));}
         partial=true;
        }
       }
       if(start>=bytes.length||start>end){headers.put("Content-Range","bytes */"+bytes.length);return new WebResourceResponse("audio/mpeg",null,416,"Range Not Satisfiable",headers,new java.io.ByteArrayInputStream(new byte[0]));}
       headers.put("Content-Length",String.valueOf(end-start+1));
       if(partial)headers.put("Content-Range","bytes "+start+"-"+end+"/"+bytes.length);
       return new WebResourceResponse("audio/mpeg",null,partial?206:200,partial?"Partial Content":"OK",headers,new java.io.ByteArrayInputStream(bytes,start,end-start+1));
      }catch(Exception e){return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",java.util.Collections.emptyMap(),new java.io.ByteArrayInputStream(new byte[0]));}
     }
     if(p!=null&&p.matches("/assets/[A-Za-z0-9_-]+[.](js|png|mp3)")){
      try{return new WebResourceResponse(p.endsWith(".js")?"application/javascript":"image/png",p.endsWith(".js")?"UTF-8":null,getAssets().open(p.substring(1)));}catch(Exception e){}
     }
    }
    if(!r.isForMainFrame()&&u.matches("https://urbanconquest[.]pages[.]dev/art/(nexus|inferno|venom|eclipse)[.]webp"))return null;
    if(u.startsWith("https://tiles.openfreemap.org/")||u.startsWith("https://eslkeiphcymclrhmhwxh.supabase.co/"))return null;
    return new WebResourceResponse("text/plain","UTF-8",null);
   }
  });
  w.setWebChromeClient(new WebChromeClient(){
   public void onPermissionRequest(PermissionRequest r){
    runOnUiThread(()->{
     if(!SITE.equals(r.getOrigin().toString())&&!(SITE+"/").equals(r.getOrigin().toString())){r.deny();return;}
     String[] resources=r.getResources();
     if(resources.length!=1||!PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(resources[0])||cameraPending!=null){r.deny();return;}
     if(checkSelfPermission(permission.CAMERA)==0){r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});return;}
     cameraPending=r;requestPermissions(new String[]{permission.CAMERA},14);
    });
   }
   public void onPermissionRequestCanceled(PermissionRequest r){if(cameraPending==r)cameraPending=null;}
   public void onGeolocationPermissionsShowPrompt(String o,GeolocationPermissions.Callback cb){
    if(!SITE.equals(o)&&!(SITE+"/").equals(o)){cb.invoke(o,false,false);return;}
    if(checkSelfPermission(permission.ACCESS_FINE_LOCATION)==0){cb.invoke(o,true,false);return;}
    pending=cb;origin=o;requestPermissions(new String[]{permission.ACCESS_FINE_LOCATION,permission.ACCESS_COARSE_LOCATION},9);
   }
  });w.loadUrl(SITE+"/"+(getIntent().getBooleanExtra("world",false)?"#world"+getIntent().getIntExtra("faction",0):""));
 }
 public void onRequestPermissionsResult(int n,String[] p,int[] g){
  super.onRequestPermissionsResult(n,p,g);
  if(n==14&&cameraPending!=null){PermissionRequest r=cameraPending;cameraPending=null;if(checkSelfPermission(permission.CAMERA)==0)r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});else r.deny();}
  if(n==9&&pending!=null){pending.invoke(origin,checkSelfPermission(permission.ACCESS_FINE_LOCATION)==0,false);pending=null;}
 }
 protected void onPause(){if(sensors!=null)sensors.unregisterListener(this);if(pending==null&&cameraPending==null)w.evaluateJavascript("if(window.suspendGame)suspendGame()",null);w.onPause();super.onPause();}
 protected void onResume(){super.onResume();w.onResume();w.evaluateJavascript("if(window.resumeGame151)resumeGame151()",null);if(compass!=null)sensors.registerListener(this,compass,SensorManager.SENSOR_DELAY_UI);if(!updateChecked){updateChecked=true;w.evaluateJavascript("document.documentElement.lang",lang->{if("\"en\"".equals(lang)||"\"it\"".equals(lang))english129="\"en\"".equals(lang);checkUpdates(false);});}}
 public void onBackPressed(){
  w.evaluateJavascript("(function(){return window.closeARPreview1014 && window.closeARPreview1014() ? true : (window.routeBack81 ? routeBack81() : false)})()",new ValueCallback<String>(){public void onReceiveValue(String v){if(!"true".equals(v))finish();}});
 }
 protected void onDestroy(){if(cameraPending!=null){cameraPending.deny();cameraPending=null;}w.destroy();super.onDestroy();}
}
