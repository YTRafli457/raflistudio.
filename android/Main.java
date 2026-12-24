package app.raflistudio.admin;
import android.app.*;
import android.os.*;
import android.content.*;
import android.net.Uri;
import android.view.*;
import android.widget.*;
import android.graphics.drawable.GradientDrawable;
public class Main extends Activity {
 final int green=0xffbaff40, bg=0xff0c0f0d;
 LinearLayout col;
 int dp(int x){return Math.round(x*getResources().getDisplayMetrics().density);}
 TextView text(String s,int size,int color,int top){
  TextView t=new TextView(this);t.setText(s);t.setTextSize(size);t.setTextColor(color);
  LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(-1,-2);lp.topMargin=dp(top);col.addView(t,lp);return t;
 }
 void shortcut(String label, String key,boolean primary){
  TextView t=text(label,17,primary?bg:0xfff4f7ef,12);
  GradientDrawable shape=new GradientDrawable();shape.setCornerRadius(dp(18));shape.setColor(primary?green:0xff191e19);shape.setStroke(dp(1),primary?green:0xff30392f);
  t.setBackground(shape);t.setPadding(dp(20),dp(17),dp(20),dp(17));t.setFocusable(true);
  t.setOnClickListener(v->{
   Intent i=new Intent(Intent.ACTION_VIEW, Uri.parse("https://raflistudio.vercel.app/admin?panel="+key));
   Bundle extras=new Bundle();extras.putBinder("android.support.customtabs.extra.SESSION",null);i.putExtras(extras);
   i.putExtra("android.support.customtabs.extra.TOOLBAR_COLOR",bg);
   i.putExtra("android.support.customtabs.extra.TITLE_VISIBILITY",1);
   try{startActivity(i);}catch(ActivityNotFoundException e){Toast.makeText(this,"Pasang browser untuk membuka admin.",Toast.LENGTH_LONG).show();}
  });
 }
 public void onCreate(Bundle state){
  super.onCreate(state);ScrollView view=new ScrollView(this);view.setBackgroundColor(bg);
  col=new LinearLayout(this);col.setOrientation(LinearLayout.VERTICAL);col.setPadding(dp(22),dp(36),dp(22),dp(42));view.addView(col);setContentView(view);
  view.setOnApplyWindowInsetsListener((v,insets)->{v.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());return insets;});
  ImageView logo=new ImageView(this);logo.setImageResource(getResources().getIdentifier("studio","drawable",getPackageName()));col.addView(logo,dp(48),dp(48));
  text("R A F L I   S T U D I O",13,green,24);
  text("Studio pribadi",32,0xfff4f7ef,6);
  text("Kelola portofolio",14,0xffacb4aa,20);
  shortcut("Ringkasan & statistik","home",true);
  shortcut("Karya & jadwal tayang","works",false);
  shortcut("Pustaka & editor gambar","library",false);
  shortcut("Testimoni","reviews",false);
  shortcut("Tema, CV & backup","studio",false);
  shortcut("Pengaturan","settings",false);
  text("raflistudio.vercel.app  ·  Perlu internet",13,0xffacb4aa,24);
 }
}