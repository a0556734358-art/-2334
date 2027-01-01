package studio.nati.orchestra2;
import android.app.Activity;
import android.os.Bundle;
import android.net.Uri;
import android.webkit.*;
import android.media.MediaRecorder;
import android.content.*;
import android.provider.MediaStore;
import android.util.Base64;
import java.io.*;
public class Main extends Activity {
 WebView w; MediaRecorder mic; File temp; ValueCallback<Uri[]> pending;
 final String perm=android.Manifest.permission.RECORD_AUDIO;
 boolean active;
 void js(String s){runOnUiThread(()->{if(w!=null)w.evaluateJavascript(s,null);});}
 public void onCreate(Bundle b){
  super.onCreate(b);temp=new File(getCacheDir(),"take.m4a");temp.delete();
  w=new WebView(this);w.setBackgroundColor(0xff0c1018);setContentView(w);
  WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setBlockNetworkLoads(true);s.setMediaPlaybackRequiresUserGesture(false);
  w.addJavascriptInterface(new Bridge(),"Studio");
  w.setWebViewClient(new WebViewClient(){public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req){return true;}});
  w.setWebChromeClient(new WebChromeClient(){
   public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb,FileChooserParams p){
    if(pending!=null)pending.onReceiveValue(null);pending=cb;
    try{startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("audio/*"),2);}
    catch(Exception ex){pending=null;cb.onReceiveValue(null);js("msg('אין בורר קבצים זמין')");}return true;}
  });
  w.loadUrl("file:///android_asset/index.html");
 }
 protected void onActivityResult(int r,int c,Intent d){super.onActivityResult(r,c,d);
  if(r==2&&pending!=null){Uri u=c==RESULT_OK&&d!=null?d.getData():null;
   pending.onReceiveValue(u!=null&&"content".equals(u.getScheme())?new Uri[]{u}:null);pending=null;}}
 public void onRequestPermissionsResult(int r,String[] p,int[] g){super.onRequestPermissionsResult(r,p,g);
  if(r==3){if(checkSelfPermission(perm)==0)w.post(()->startMic());else js("failed()");}}
 void startMic(){
  if(!active||mic!=null){js("failed()");return;}
  try{
   mic=new MediaRecorder();mic.setAudioSource(MediaRecorder.AudioSource.MIC);mic.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4);
   mic.setAudioEncoder(MediaRecorder.AudioEncoder.AAC);mic.setAudioSamplingRate(44100);mic.setAudioEncodingBitRate(128000);
   mic.setOutputFile(temp.getPath());mic.prepare();mic.start();js("recUI(true)");
  }catch(Exception e){releaseMic();js("failed()");}
 }
 void releaseMic(){if(mic!=null){mic.release();mic=null;}}
 protected void onResume(){super.onResume();active=true;}
 protected void onPause(){active=false;if(mic!=null){releaseMic();temp.delete();js("failed()");}js("stop()");super.onPause();}
 protected void onDestroy(){releaseMic();temp.delete();w.destroy();w=null;super.onDestroy();}
 public class Bridge{
  File data; boolean midi;
  @JavascriptInterface public void record(){runOnUiThread(()->{if(checkSelfPermission(perm)!=0)requestPermissions(new String[]{perm},3);else startMic();});}
  @JavascriptInterface public void end(){runOnUiThread(()->{
   try{mic.stop();releaseMic();js("received()");}catch(Exception e){releaseMic();js("failed()");}});}
  @JavascriptInterface public String read(int i){
   if(i<0||i>128)return "";
   try(RandomAccessFile f=new RandomAccessFile(temp,"r")){
    f.seek(i*24576L);byte[] a=new byte[24576];int n=f.read(a);
    if(n<=0){temp.delete();return "";}return Base64.encodeToString(a,0,n,Base64.NO_WRAP);
   }catch(Exception e){return "";}}
  @JavascriptInterface public void begin(boolean mid){midi=mid;
   try {data=new File(getCacheDir(),"bounce.tmp");new FileOutputStream(data).close();}
   catch(IOException e){data=null;}}
  @JavascriptInterface public void part(String s){
   if(data==null||data.length()>40000000||s.length()>32768){data=null;return;}
   try(OutputStream os=new FileOutputStream(data,true)){os.write(Base64.decode(s,0));}
   catch(Exception e){data.delete();data=null;}
  }
  @JavascriptInterface public String finish(){
   ContentResolver cr=getContentResolver();Uri u=null;
   try{
    if(data==null||data.length()<44)throw new IOException();
    String name="Orchestra-"+System.currentTimeMillis()+(midi?".mid":".wav");
    ContentValues v=new ContentValues();v.put("_display_name",name);v.put("mime_type",midi?"audio/midi":"audio/wav");v.put("relative_path","Music/Orchestra/");v.put("is_pending",1);
    u=cr.insert(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI,v);
    try(OutputStream out=cr.openOutputStream(u);InputStream in=new FileInputStream(data)){
     byte[] block=new byte[32768];int n;
     while((n=in.read(block))>0)out.write(block,0,n);
    }
    v.clear();v.put("is_pending",0);cr.update(u,v,null,null);
    return "נשמר בתיקיית Music/Orchestra • "+name;
   }catch(Exception ex){if(u!=null)cr.delete(u,null,null);return "השמירה נכשלה. בדוק מקום פנוי.";}finally{if(data!=null)data.delete();data=null;}
  }
 }
}
