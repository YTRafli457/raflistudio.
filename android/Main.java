package app.raflistudio.secure;
import android.hardware.biometrics.BiometricPrompt;
import android.app.*;
import android.os.*;
import android.content.*;
import android.net.Uri;
import android.view.*;
import android.widget.*;
import android.webkit.*;
import java.io.*;
import java.util.*;
import java.util.concurrent.*;
public final class Main extends Activity {
 static final String ROOT="https://raflistudio.vercel.app", HOME=ROOT+"/admin";
 WebView web;
 ProgressBar progress;
 ValueCallback<Uri[]> picker;
 JsPromptResult pending;
 OutputStream output;
 long bytes;
 ExecutorService io=Executors.newSingleThreadExecutor();
 boolean trusted(String url){
  if(url==null)return false;
  Uri u=Uri.parse(url);
  return "https".equals(u.getScheme())&&"raflistudio.vercel.app".equals(u.getEncodedAuthority());
 }
 void toast(String s){Toast.makeText(this,s,Toast.LENGTH_SHORT).show();}
 void retry(){
  if(isFinishing()||isDestroyed())return;
  new AlertDialog.Builder(this).setTitle("Rafli Studio").setMessage("Admin belum dapat dimuat. Periksa koneksi internet.")
   .setPositiveButton("Coba lagi",(d,n)->web.loadUrl(HOME)).setNegativeButton("Tutup",(d,n)->finish()).show();
 }
 public void onCreate(Bundle state){
  super.onCreate(state);
  LinearLayout root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);root.setBackgroundColor(0xff0a0c0a);
  root.setOnApplyWindowInsetsListener((v,i)->{v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());return i;});
  progress=new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal);progress.setMax(100);
  root.addView(progress,-1,Math.round(3*getResources().getDisplayMetrics().density));
  web=new WebView(this);web.setBackgroundColor(0xff0a0c0a);
  root.addView(web,new LinearLayout.LayoutParams(-1,0,1));setContentView(root);
  WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
  s.setSupportMultipleWindows(false);s.setJavaScriptCanOpenWindowsAutomatically(false);
  CookieManager.getInstance().setAcceptCookie(true);CookieManager.getInstance().setAcceptThirdPartyCookies(web,false);
  web.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req){
    if(!req.isForMainFrame())return false;
    if(trusted(req.getUrl().toString()))return false;
    toast("Tautan eksternal tidak dibuka di admin.");return true;
   }
   public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError e){if(r.isForMainFrame())retry();}
   public void onReceivedHttpError(WebView v,WebResourceRequest r,WebResourceResponse response){
    if(r.isForMainFrame()&&r.getUrl().getPath().equals("/admin")&&response.getStatusCode()>=500)retry();
   }
   public void onPageFinished(WebView v,String url){
    if(trusted(url))v.evaluateJavascript("(()=>{\n if(window.__rafliFile||location.origin!=='https://raflistudio.vercel.app')return;\n window.__rafliFile=true;\n let busy=false;\n async function save(a){\n  if(busy)return;\n  busy=true;\n  try{\n   const r=await fetch(a.href);\n   if(!r.ok)throw Error();\n   const blob=await r.blob();\n   if(blob.size>62914560||!blob.size)throw Error();\n   const name=a.download||'CV-Rafli-Firdaus.pdf';\n   if(prompt('rf-save',name)!=='ok')return;\n   for(let i=0;i<blob.size;i+=32768){\n    const buf=new Uint8Array(await blob.slice(i,i+32768).arrayBuffer());\n    if(prompt('rf-write',btoa(String.fromCharCode(...buf)))!=='ok')throw Error();\n   }\n   if(prompt('rf-end','')!=='ok')throw Error();\n  }catch{prompt('rf-abort','');alert('Berkas gagal disimpan. Periksa ruang penyimpanan dan koneksi.')}\n  finally{busy=false}\n }\n function download(a){\n  const u=new URL(a.href,location.href);\n  return u.origin===location.origin&&(u.protocol==='blob:'||u.pathname==='/api/cv'||a.hasAttribute('download'))\n }\n const click=HTMLAnchorElement.prototype.click;\n HTMLAnchorElement.prototype.click=function(){if(download(this))return void save(this);click.call(this)};\n document.addEventListener('click',e=>{\n  const a=e.target.closest('a[href]');if(!a)return;\n  if(download(a)){e.preventDefault();save(a)}\n  else if(a.target==='_blank'&&a.origin===location.origin)a.target='_self'\n },true)\n})()",null);
   }
  });
  web.setWebChromeClient(new WebChromeClient(){
   public void onProgressChanged(WebView v,int p){progress.setProgress(p);progress.setVisibility(p==100?View.GONE:View.VISIBLE);}
   public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams p){
    if(!trusted(v.getUrl()))return false;
    if(picker!=null)picker.onReceiveValue(null);picker=cb;
    Intent pick=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE);
    List<String> kinds=new ArrayList<>();
    for(String a:p.getAcceptTypes())if(a!=null)for(String t:a.split(","))if(t.trim().contains("/"))kinds.add(t.trim());
    pick.setType(kinds.size()==1?kinds.get(0):"*/*");
    if(kinds.size()>1)pick.putExtra(Intent.EXTRA_MIME_TYPES,kinds.toArray(new String[0]));
    pick.putExtra(Intent.EXTRA_ALLOW_MULTIPLE,p.getMode()==FileChooserParams.MODE_OPEN_MULTIPLE);
    try{startActivityForResult(pick,10);}catch(ActivityNotFoundException e){picker=null;cb.onReceiveValue(null);toast("Pemilih file tidak tersedia.");}
    return true;
   }
   public boolean onJsPrompt(WebView v,String url,String msg,String val,JsPromptResult result){
    if(!trusted(url)||!trusted(v.getUrl())||!msg.startsWith("rf-")){result.cancel();return true;}
    if(msg.equals("rf-save")){
     if(pending!=null||output!=null){result.cancel();return true;}
     String name=val.replaceAll("[^a-zA-Z0-9._-]","_");
     String type=MimeTypeMap.getSingleton().getMimeTypeFromExtension(name.substring(name.lastIndexOf('.')+1).toLowerCase(Locale.US));
     if(name.endsWith(".vcf"))type="text/vcard";
     if(type==null&&name.endsWith(".json"))type="application/json";
     if(type==null||!(type.startsWith("image/")||type.equals("application/json")||type.equals("text/vcard")||type.equals("application/pdf"))||name.length()>150){result.cancel();return true;}
     pending=result;
     try{startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(type).putExtra(Intent.EXTRA_TITLE,name),11);}
     catch(ActivityNotFoundException e){pending=null;result.cancel();toast("Penyimpanan tidak tersedia.");}
     return true;
    }
    io.execute(()->{
     try{
      if(msg.equals("rf-write")&&output!=null&&val.length()<50000){
       byte[] chunk=android.util.Base64.decode(val,android.util.Base64.NO_WRAP);
       bytes+=chunk.length;if(bytes>62914560)throw new IOException();output.write(chunk);
      }else if(msg.equals("rf-end")&&output!=null){output.close();output=null;runOnUiThread(()->toast("Berkas tersimpan"));}
      else{closeStream();runOnUiThread(result::cancel);return;}
      runOnUiThread(()->result.confirm("ok"));
     }catch(Exception e){closeStream();runOnUiThread(result::cancel);}
    });
    return true;
   }
  });
  getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
  gate=new Button(this);gate.setText("Buka Rafli Studio");gate.setOnClickListener(v->unlock());
  root.addView(gate,-1,-2);lock();
 }
 Button gate;
 boolean locked=true,loaded=false,asking=false;
 CancellationSignal cancel;
 int generation;
 void lock(){
  locked=true;generation++;
  web.setVisibility(View.GONE);gate.setVisibility(View.VISIBLE);
  if(cancel!=null)cancel.cancel();
  asking=false;
 }
 void unlock(){
  if(!locked||asking||isFinishing())return;
  if(!getSystemService(KeyguardManager.class).isDeviceSecure()){
   toast("Aktifkan PIN atau kunci layar Android terlebih dahulu.");return;
  }
  int ticket=++generation;
  cancel=new CancellationSignal();asking=true;
  BiometricPrompt.Builder builder=new BiometricPrompt.Builder(this).setTitle("Buka Rafli Studio").setSubtitle("Gunakan biometrik atau kunci layar perangkat");
  if(Build.VERSION.SDK_INT>=30)builder.setAllowedAuthenticators(android.hardware.biometrics.BiometricManager.Authenticators.BIOMETRIC_STRONG|android.hardware.biometrics.BiometricManager.Authenticators.DEVICE_CREDENTIAL);
  else builder.setDeviceCredentialAllowed(true);
  builder.build().authenticate(cancel,getMainExecutor(),new BiometricPrompt.AuthenticationCallback(){
   @Override public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult result){
    if(generation!=ticket||isFinishing()||isDestroyed())return;
    locked=false;asking=false;gate.setVisibility(View.GONE);web.setVisibility(View.VISIBLE);
    if(!loaded){loaded=true;web.loadUrl(HOME);}
   }
   @Override public void onAuthenticationError(int error,CharSequence text){if(generation==ticket){asking=false;toast(text.toString());}}
  });
 }
 protected void onResume(){super.onResume();if(locked)unlock();}
 protected void onStop(){
  if(!locked)lock();
  super.onStop();
 }
 void closeStream(){if(output!=null)try{output.close();}catch(IOException ignored){}output=null;}
 protected void onActivityResult(int code,int status,Intent data){
  super.onActivityResult(code,status,data);
  Uri uri=status==RESULT_OK&&data!=null?data.getData():null;
  if(code==10&&picker!=null){
   List<Uri> list=new ArrayList<>();
   if(status==RESULT_OK&&data!=null&&data.getClipData()!=null){
    ClipData items=data.getClipData();for(int i=0;i<items.getItemCount();i++)list.add(items.getItemAt(i).getUri());
   }else if(uri!=null)list.add(uri);
   list.removeIf(u->u==null||!"content".equals(u.getScheme()));
   picker.onReceiveValue(list.isEmpty()?null:list.toArray(new Uri[0]));picker=null;
  }
  if(code==11&&pending!=null){
   JsPromptResult result=pending;pending=null;
   if(uri==null||!"content".equals(uri.getScheme())){result.cancel();return;}
   io.execute(()->{
    try{output=getContentResolver().openOutputStream(uri,"w");if(output==null)throw new IOException();bytes=0;runOnUiThread(()->result.confirm("ok"));}
    catch(Exception e){runOnUiThread(()->{toast("Tidak bisa menulis berkas.");result.cancel();});}
   });
  }
 }
 @Override public void onBackPressed(){
  if(locked){finish();return;}
  web.evaluateJavascript("(()=>{const d=[...document.querySelectorAll('dialog[open]')].pop();if(!d)return false;if(d.dispatchEvent(new Event('cancel',{cancelable:true})))d.close();return true})()",v->{
   if("true".equals(v))return;
   if(web.canGoBack())web.goBack();
   else new AlertDialog.Builder(this).setTitle("Keluar dari admin?").setMessage("Simpan dulu perubahan agar tidak hilang.").setPositiveButton("Keluar",(d,n)->finish()).setNegativeButton("Kembali",null).show();
  });
 }
 protected void onPause(){CookieManager.getInstance().flush();super.onPause();}
 protected void onDestroy(){
  lock();
  if(picker!=null)picker.onReceiveValue(null);
  if(pending!=null)pending.cancel();
  web.destroy();io.execute(this::closeStream);io.shutdown();super.onDestroy();
 }
}