package app.jawna.fawz;

import android.app.Activity;
import android.net.Uri;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import android.widget.*;

 
public final class FawzAccountActivity extends Activity {
    private WebView page;
    private static boolean local(Uri u) {
        return u != null && "https".equals(u.getScheme()) && "your-server.example".equalsIgnoreCase(u.getHost())
                && (u.getPort()==-1 || u.getPort()==443) && u.getUserInfo()==null;
    }
    @Override protected void onCreate(Bundle state){
        super.onCreate(state);
        boolean en=getIntent().getBooleanExtra("english",false);
        LinearLayout column=new LinearLayout(this);column.setOrientation(LinearLayout.VERTICAL);
        androidx.core.view.ViewCompat.setOnApplyWindowInsetsListener(column,(view,insets)->{
            androidx.core.graphics.Insets safe=insets.getInsets(androidx.core.view.WindowInsetsCompat.Type.systemBars());
            view.setPadding(safe.left,safe.top,safe.right,safe.bottom);return insets;
        });
        LinearLayout toolbar=new LinearLayout(this);toolbar.setGravity(Gravity.CENTER_VERTICAL);
        TextView site=new TextView(this);site.setText("your-server.example");site.setPadding(24,0,24,0);
        toolbar.addView(site,new LinearLayout.LayoutParams(0,-2,1));
        Button done=new Button(this);done.setText(en?"Done":"تم");done.setOnClickListener(v->finish());
        toolbar.addView(done);column.addView(toolbar);
        page=new WebView(this);
        page.getSettings().setJavaScriptEnabled(true);page.getSettings().setDomStorageEnabled(true);
        page.getSettings().setAllowFileAccess(false);page.getSettings().setAllowContentAccess(false);
        page.getSettings().setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        page.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return r.isForMainFrame() && !local(r.getUrl());}
            @Override public boolean shouldOverrideUrlLoading(WebView v,String url){return !local(Uri.parse(url));}
        });
        column.addView(page,new LinearLayout.LayoutParams(-1,0,1));setContentView(column);
        page.loadUrl("https://your-server.example/");
    }
    @Override protected void onDestroy(){if(page!=null){page.stopLoading();((ViewGroup)page.getParent()).removeView(page);page.destroy();}super.onDestroy();}
}
