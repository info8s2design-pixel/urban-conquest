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
 void openReleases(){
  try{startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW,android.net.Uri.parse(RELEASES+"/latest")));}catch(Exception e){}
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
     new android.app.AlertDialog.Builder(this).setTitle("Aggiornamento disponibile").setMessage("Urban Conquest "+z+" è disponibile. Scarica l’APK ufficiale e installalo senza disinstallare l’app.").setPositiveButton("Scarica APK",(d,i)->openReleases()).setNegativeButton("Più tardi",null).show();
    }else if(manual){
     new android.app.AlertDialog.Builder(this).setTitle("Aggiornamenti").setMessage(z==null?"Controllo non disponibile. Puoi consultare le release ufficiali.":"Versione installata: "+a+" · Ultima release: "+z).setPositiveButton("Release",(d,i)->openReleases()).setNegativeButton("Chiudi",null).show();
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
 GeolocationPermissions.Callback pending;
 String origin;
 protected void onCreate(Bundle b){
  super.onCreate(b);
  sensors=(SensorManager)getSystemService(SENSOR_SERVICE);
  if(sensors!=null)compass=sensors.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
  w=new WebView(this); setContentView(w);
  WebSettings s=w.getSettings(); s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setGeolocationEnabled(true);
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
     if(p!=null&&p.matches("/assets/[A-Za-z0-9_-]+[.](js|png)")){
      try{return new WebResourceResponse(p.endsWith(".js")?"application/javascript":"image/png",p.endsWith(".js")?"UTF-8":null,getAssets().open(p.substring(1)));}catch(Exception e){}
     }
    }
    if(u.startsWith("https://tiles.openfreemap.org/")||u.startsWith("https://eslkeiphcymclrhmhwxh.supabase.co/"))return null;
    return new WebResourceResponse("text/plain","UTF-8",null);
   }
  });
  w.setWebChromeClient(new WebChromeClient(){
   public void onGeolocationPermissionsShowPrompt(String o,GeolocationPermissions.Callback cb){
    if(!SITE.equals(o)&&!(SITE+"/").equals(o)){cb.invoke(o,false,false);return;}
    if(checkSelfPermission(permission.ACCESS_FINE_LOCATION)==0){cb.invoke(o,true,false);return;}
    pending=cb;origin=o;requestPermissions(new String[]{permission.ACCESS_FINE_LOCATION,permission.ACCESS_COARSE_LOCATION},9);
   }
  });w.loadUrl(SITE+"/"+(getIntent().getBooleanExtra("world",false)?"#world"+getIntent().getIntExtra("faction",0):""));
 }
 public void onRequestPermissionsResult(int n,String[] p,int[] g){
  super.onRequestPermissionsResult(n,p,g);
  if(n==9&&pending!=null){pending.invoke(origin,checkSelfPermission(permission.ACCESS_FINE_LOCATION)==0,false);pending=null;}
 }
 protected void onPause(){if(sensors!=null)sensors.unregisterListener(this);if(pending==null)w.evaluateJavascript("if(window.suspendGame)suspendGame()",null);w.onPause();super.onPause();}
 protected void onResume(){super.onResume();w.onResume();if(compass!=null)sensors.registerListener(this,compass,SensorManager.SENSOR_DELAY_UI);if(!updateChecked){updateChecked=true;checkUpdates(false);}}
 public void onBackPressed(){
  w.evaluateJavascript("(function(){return window.routeBack81 ? routeBack81() : false})()",new ValueCallback<String>(){public void onReceiveValue(String v){if(!"true".equals(v))finish();}});
 }
 protected void onDestroy(){w.destroy();super.onDestroy();}
}
