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
 boolean downloading=false;
 void downloadUpdate(String version){
  if(downloading||!version.matches("[0-9]+\\.[0-9]+\\.[0-9]+"))return;
  if(!getPackageManager().canRequestPackageInstalls()){
   new android.app.AlertDialog.Builder(this).setTitle("Autorizzazione Android").setMessage("Consenti a Urban Conquest di installare aggiornamenti, poi torna al gioco e premi Controlla aggiornamenti.").setPositiveButton("Impostazioni",(d,i)->{
    try{startActivity(new android.content.Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,android.net.Uri.parse("package:"+getPackageName())));}catch(Exception e){}
   }).setNegativeButton("Annulla",null).show();return;
  }
  downloading=true;
  android.app.ProgressDialog progress=new android.app.ProgressDialog(this);
  progress.setTitle("Scaricamento aggiornamento");progress.setProgressStyle(android.app.ProgressDialog.STYLE_HORIZONTAL);progress.setMax(100);progress.setCancelable(false);progress.show();
  new Thread(()->{
   java.io.File file=new java.io.File(getCacheDir(),"update.apk");int sid=-1;
   android.content.pm.PackageInstaller installer=getPackageManager().getPackageInstaller();
   try{
    java.net.URL url=new java.net.URL(RELEASES+"/download/v"+version+"/UrbanConquest-GPS-"+version+".apk");
    java.net.HttpURLConnection c=null;
    for(int redirects=0;redirects<6;redirects++){
     String host=url.getHost();
     if(!"https".equals(url.getProtocol())||!(host.equals("github.com")||host.equals("release-assets.githubusercontent.com")||host.equals("objects.githubusercontent.com")))throw new java.io.IOException("Origine non autorizzata");
     c=(java.net.HttpURLConnection)url.openConnection();c.setInstanceFollowRedirects(false);c.setConnectTimeout(15000);c.setReadTimeout(30000);
     int code=c.getResponseCode();if(code>=300&&code<400){String loc=c.getHeaderField("Location");c.disconnect();url=new java.net.URL(url,loc);c=null;continue;}if(code!=200)throw new java.io.IOException("HTTP "+code);break;
    }
    if(c==null)throw new java.io.IOException("Troppi reindirizzamenti");
    long length=c.getContentLengthLong(),total=0;if(length>100000000)throw new java.io.IOException("APK troppo grande");
    try(java.io.InputStream in=c.getInputStream();java.io.FileOutputStream out=new java.io.FileOutputStream(file)){
     byte[] buffer=new byte[32768];int n,last=-1;while((n=in.read(buffer))!=-1){total+=n;if(total>100000000)throw new java.io.IOException("APK troppo grande");out.write(buffer,0,n);if(length>0){int pct=(int)Math.min(100,total*100/length);if(pct!=last){last=pct;runOnUiThread(()->progress.setProgress(pct));}}}
    }finally{c.disconnect();}
    if(length>0&&total!=length)throw new java.io.IOException("Download incompleto");
    android.content.pm.PackageManager pm=getPackageManager();
    int flags=android.os.Build.VERSION.SDK_INT>=28?android.content.pm.PackageManager.GET_SIGNING_CERTIFICATES:android.content.pm.PackageManager.GET_SIGNATURES;
    android.content.pm.PackageInfo apk=pm.getPackageArchiveInfo(file.getAbsolutePath(),flags),installed=pm.getPackageInfo(getPackageName(),flags);
    if(apk==null||!getPackageName().equals(apk.packageName)||!version.equals(apk.versionName)||apk.versionCode<=installed.versionCode)throw new java.io.IOException("Pacchetto o versione non validi");
    android.content.pm.Signature[] sig=android.os.Build.VERSION.SDK_INT>=28?apk.signingInfo.getApkContentsSigners():apk.signatures;
    if(sig==null||sig.length!=1)throw new java.io.IOException("Firma non valida");
    byte[] digest=java.security.MessageDigest.getInstance("SHA-256").digest(sig[0].toByteArray());StringBuilder hex=new StringBuilder();for(byte b:digest)hex.append(String.format(java.util.Locale.US,"%02x",b&255));
    if(!hex.toString().equals("4cbf2c12c2fca7c59f257520bfb3d420cad6c9aff00e729392f48eefbef29998"))throw new java.io.IOException("Certificato non autorizzato");
    android.content.pm.PackageInstaller.SessionParams params=new android.content.pm.PackageInstaller.SessionParams(android.content.pm.PackageInstaller.SessionParams.MODE_FULL_INSTALL);
    params.setAppPackageName(getPackageName());params.setSize(file.length());
    if(android.os.Build.VERSION.SDK_INT>=31)params.setRequireUserAction(android.content.pm.PackageInstaller.SessionParams.USER_ACTION_REQUIRED);
    sid=installer.createSession(params);
    try(android.content.pm.PackageInstaller.Session ps=installer.openSession(sid);java.io.InputStream in=new java.io.FileInputStream(file);java.io.OutputStream out=ps.openWrite("base.apk",0,file.length())){
     byte[] b=new byte[32768];int n;while((n=in.read(b))!=-1)out.write(b,0,n);ps.fsync(out);
    }
    android.content.Intent callback=new android.content.Intent(this,UpdateReceiver.class);
    android.app.PendingIntent pi=android.app.PendingIntent.getBroadcast(this,sid,callback,android.app.PendingIntent.FLAG_UPDATE_CURRENT|(android.os.Build.VERSION.SDK_INT>=31?android.app.PendingIntent.FLAG_MUTABLE:0));
    try(android.content.pm.PackageInstaller.Session ps=installer.openSession(sid)){ps.commit(pi.getIntentSender());}
    sid=-1;
    runOnUiThread(()->{progress.dismiss();downloading=false;});
   }catch(Exception e){if(sid!=-1)try{installer.abandonSession(sid);}catch(Exception ignored){};runOnUiThread(()->{progress.dismiss();downloading=false;new android.app.AlertDialog.Builder(this).setTitle("Aggiornamento non riuscito").setMessage("Download o verifica non riusciti. Riprova dal profilo.").setPositiveButton("OK",null).show();});}
   finally{file.delete();}
  }).start();
 }
 public static class UpdateReceiver extends android.content.BroadcastReceiver{
  public void onReceive(android.content.Context ctx,android.content.Intent intent){
   int status=intent.getIntExtra(android.content.pm.PackageInstaller.EXTRA_STATUS,android.content.pm.PackageInstaller.STATUS_FAILURE);
   if(status==android.content.pm.PackageInstaller.STATUS_PENDING_USER_ACTION){
    android.content.Intent confirm=intent.getParcelableExtra(android.content.Intent.EXTRA_INTENT);
    if(confirm!=null){confirm.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);try{ctx.startActivity(confirm);}catch(Exception e){android.widget.Toast.makeText(ctx,"Apri nuovamente il gioco per riprovare.",android.widget.Toast.LENGTH_LONG).show();}}
   }else if(status!=android.content.pm.PackageInstaller.STATUS_SUCCESS){android.widget.Toast.makeText(ctx,"Installazione non completata.",android.widget.Toast.LENGTH_LONG).show();}
  }
 }
 void checkUpdates(boolean manual){
  if(checking||downloading)return;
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
     new android.app.AlertDialog.Builder(this).setTitle("Aggiornamento disponibile").setMessage("Urban Conquest "+z+" è disponibile. Scarica l’APK ufficiale e installalo senza disinstallare l’app.").setPositiveButton("Aggiorna ora",(d,i)->downloadUpdate(z)).setNegativeButton("Più tardi",null).show();
    }else if(manual){
     new android.app.AlertDialog.Builder(this).setTitle("Aggiornamenti").setMessage(z==null?"Controllo non disponibile. Riprova più tardi.":"Versione installata: "+a+" · Ultima release: "+z).setPositiveButton("Chiudi",null).show();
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
  sensors=(SensorManager)getSystemService(SENSOR_SERVICE);
  if(sensors!=null)compass=sensors.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
  w=new WebView(this); setContentView(w);
  w.addJavascriptInterface(new Object(){
   @JavascriptInterface public void landscape(boolean enabled){
    runOnUiThread(()->setRequestedOrientation(enabled?android.content.pm.ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE:android.content.pm.ActivityInfo.SCREEN_ORIENTATION_PORTRAIT));
   }
  },"UCOrientation");
  WebSettings s=w.getSettings(); s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setGeolocationEnabled(true);
  s.setMediaPlaybackRequiresUserGesture(false);
  setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
  w.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
    if(r.isForMainFrame()&&r.getUrl().toString().equals(SITE+"/updates"))checkUpdates(true);
    return true;
   }
   public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
    String u=r.getUrl().toString();
    if(u.equals(SITE+"/")||u.startsWith(SITE+"/#world"))try{return new WebResourceResponse("text/html","UTF-8",getAssets().open("index.html"));}catch(Exception e){}
    if(u.startsWith(SITE+"/assets/")){
     String p=r.getUrl().getPath();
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
 protected void onResume(){super.onResume();w.onResume();if(compass!=null)sensors.registerListener(this,compass,SensorManager.SENSOR_DELAY_UI);if(!updateChecked){updateChecked=true;checkUpdates(false);}}
 public void onBackPressed(){
  w.evaluateJavascript("(function(){return window.closeARPreview1014 && window.closeARPreview1014() ? true : (window.routeBack81 ? routeBack81() : false)})()",new ValueCallback<String>(){public void onReceiveValue(String v){if(!"true".equals(v))finish();}});
 }
 protected void onDestroy(){if(cameraPending!=null){cameraPending.deny();cameraPending=null;}w.destroy();super.onDestroy();}
}
