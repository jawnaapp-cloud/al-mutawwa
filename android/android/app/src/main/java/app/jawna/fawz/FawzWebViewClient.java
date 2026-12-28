package app.jawna.fawz;

import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeWebViewClient;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;



public class FawzWebViewClient extends BridgeWebViewClient {

    private final Bridge bridge;

    public FawzWebViewClient(Bridge bridge) {
        super(bridge);
        this.bridge = bridge;
    }

    @Override
    public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
        MainActivity.setKeepAwake(false);  
        super.onPageStarted(view, url, favicon);
    }

    @Override
    public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
        Uri url = request.getUrl();
        String path = url.getPath();
        String method = request.getMethod();
        if ("localhost".equals(url.getHost()) && path != null && path.matches("/fawz-audio/[0-9A-Za-z_-]{1,24}/[0-9]{3}\\.(mp3|json)")) {
            return savedAudio(path.replace("/fawz-audio/", "/quran/audio/"), request.getRequestHeaders().get("Range"));
        }
        if ("localhost".equals(url.getHost()) && FawzOfflineStore.isOnDemand(path)
                && ("GET".equals(method) || "HEAD".equals(method)) && !exists(path)) {
            return onDemand(path);
        }
        if ("localhost".equals(url.getHost()) && path != null && !path.equals("/")) {
            String last = url.getLastPathSegment();
            if (last != null && !last.contains(".")) {
                String index = (path.endsWith("/") ? path : path + "/") + "index.html";
                if (exists(index)) {
                    Uri rewritten = url.buildUpon().path(index).build();
                    return bridge.getLocalServer().shouldInterceptRequest(new Rewritten(request, rewritten));
                }
            }
        }
        return super.shouldInterceptRequest(view, request);
    }

    private WebResourceResponse savedAudio(String path,String range) {
        File f=FawzOfflineStore.stored(bridge.getContext(),path);
        if(f==null)return new WebResourceResponse("text/plain","utf-8",404,"Not Found",new HashMap<>(),new ByteArrayInputStream(new byte[0]));
        try {
            long start=0,end=f.length()-1;boolean partial=false;
            if(range!=null){java.util.regex.Matcher m=java.util.regex.Pattern.compile("bytes=([0-9]+)-([0-9]*)").matcher(range);if(m.matches()){start=Long.parseLong(m.group(1));if(!m.group(2).isEmpty())end=Math.min(end,Long.parseLong(m.group(2)));partial=true;}}
            if(start<0||start>end||end>=f.length())throw new Exception("Range");
            final long length=end-start+1;FileInputStream file=new FileInputStream(f);file.getChannel().position(start);
            InputStream stream=new java.io.FilterInputStream(file){long left=length;@Override public int read()throws java.io.IOException{if(left<=0)return -1;int b=super.read();if(b>=0)left--;return b;}@Override public int read(byte[] b,int off,int len)throws java.io.IOException{if(left<=0)return -1;int n=super.read(b,off,(int)Math.min(left,len));if(n>0)left-=n;return n;}};
            Map<String,String> headers=new HashMap<>();headers.put("Accept-Ranges","bytes");headers.put("Content-Length",String.valueOf(length));if(partial)headers.put("Content-Range","bytes "+start+"-"+end+"/"+f.length());
            return new WebResourceResponse(FawzOfflineStore.mimeType(path),null,partial?206:200,partial?"Partial Content":"OK",headers,stream);
        }catch(Exception e){return new WebResourceResponse("text/plain","utf-8",416,"Range Not Satisfiable",new HashMap<>(),new ByteArrayInputStream(new byte[0]));}
    }
    private WebResourceResponse onDemand(String path) {
        Map<String, String> headers = new HashMap<>();
        headers.put("Cache-Control", "no-cache");
        File f = FawzOfflineStore.fetch(bridge.getContext(), path, 30000);
        if (f != null) {
            try {
                String mime = FawzOfflineStore.mimeType(path);
                headers.put("Content-Length", String.valueOf(f.length()));
                return new WebResourceResponse(mime, mime.equals("application/json") ? "utf-8" : null, 200, "OK", headers, new FileInputStream(f));
            } catch (Exception ignored) {
                 
            }
        }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", headers, new ByteArrayInputStream(new byte[0]));
    }

    private boolean exists(String path) {
        String base = bridge.getServerBasePath();
        if (base == null) base = "public";
        if (base.startsWith("/")) return new File(base + path).isFile();
        try (InputStream in = bridge.getContext().getAssets().open(base + path)) {
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private static final class Rewritten implements WebResourceRequest {
        private final WebResourceRequest original;
        private final Uri url;

        Rewritten(WebResourceRequest original, Uri url) {
            this.original = original;
            this.url = url;
        }

        @Override public Uri getUrl() { return url; }
        @Override public boolean isForMainFrame() { return original.isForMainFrame(); }
        @Override public boolean isRedirect() { return original.isRedirect(); }
        @Override public boolean hasGesture() { return original.hasGesture(); }
        @Override public String getMethod() { return original.getMethod(); }
        @Override public Map<String, String> getRequestHeaders() { return original.getRequestHeaders(); }
    }
}
