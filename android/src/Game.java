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
 GeolocationPermissions.Callback pending;
 String origin;
 protected void onCreate(Bundle b){
  super.onCreate(b);
  sensors=(SensorManager)getSystemService(SENSOR_SERVICE);
  if(sensors!=null)compass=sensors.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
  w=new WebView(this); setContentView(w);
  WebSettings s=w.getSettings(); s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setGeolocationEnabled(true);
  w.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
   public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
    String u=r.getUrl().toString();
    if(u.equals(SITE+"/")||u.startsWith(SITE+"/#world"))try{return new WebResourceResponse("text/html","UTF-8",getAssets().open("index.html"));}catch(Exception e){}
    if(u.startsWith("https://tiles.openfreemap.org/"))return null;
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
 protected void onResume(){super.onResume();w.onResume();if(compass!=null)sensors.registerListener(this,compass,SensorManager.SENSOR_DELAY_UI);}
 public void onBackPressed(){
  w.evaluateJavascript("(function(){return window.routeBack81 ? routeBack81() : false})()",new ValueCallback<String>(){public void onReceiveValue(String v){if(!"true".equals(v))finish();}});
 }
 protected void onDestroy(){w.destroy();super.onDestroy();}
}
