package de.hopsundpieps.inseln;
import android.app.Activity;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import java.io.*;
public final class Hops extends Activity {
    private WebView view;
    private static final String BASE = "https://appassets.androidplatform.net/";
    private void fullscreen() {
        getWindow().getDecorView().setSystemUiVisibility(5894);
    }
    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if(focused) {
            fullscreen();
            if(view != null) view.evaluateJavascript("window.resume && resume()", null);
        }
        else if(view != null) view.evaluateJavascript("window.hold && hold()", null);
    }
    @Override public void onCreate(Bundle b) {
        super.onCreate(b);
        fullscreen();
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        view = new WebView(this);
        view.setBackgroundColor(0xff52c5f6);
        view.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = view.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setBlockNetworkLoads(true);
        view.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
                String url = req.getUrl().toString();
                if (url.startsWith(BASE)) {
                    String path = url.substring(BASE.length());
                    String mime = path.endsWith(".js") ? "application/javascript" :
                        path.endsWith(".ttf") ? "font/ttf" : path.endsWith(".mp3") ? "audio/mpeg" :
                        path.endsWith(".png") ? "image/png" : "text/html";
                    try {
                        return new WebResourceResponse(mime, mime.equals("text/html") || path.endsWith(".js") ? "utf-8": null, getAssets().open(path));
                    } catch(IOException ignored) {}
                }
                return new WebResourceResponse("text/plain","utf-8",null);
            }
        });
        setContentView(view);
        view.loadUrl(BASE+"index.html");
    }
    @Override protected void onPause() {
        view.evaluateJavascript("window.hold && hold()",null);
        view.onPause();
        super.onPause();
    }
    @Override protected void onResume() {super.onResume();view.onResume();fullscreen();view.evaluateJavascript("window.resume && resume()",null);}
    @Override public void onBackPressed() {
        view.evaluateJavascript("window.backGame && backGame()", value -> {
            if(!"true".equals(value)) finish();
        });
    }
    @Override protected void onDestroy() {view.destroy();super.onDestroy();}
}
