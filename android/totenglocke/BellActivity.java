package de.spielesammlung.totenglocke;

import android.app.Activity;
import android.graphics.Bitmap;
import android.os.Bundle;
import android.view.View;
import android.webkit.*;
import java.io.ByteArrayInputStream;
import java.io.IOException;

public final class BellActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net/";
    private WebView game;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        game = new WebView(this);
        game.setBackgroundColor(0xff000000);
        game.setKeepScreenOn(true);
        WebSettings settings = game.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setJavaScriptEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setDomStorageEnabled(true);
        // Show only the film's own opening frame while the WebView decodes.
        game.setWebChromeClient(new WebChromeClient() {
            @Override public Bitmap getDefaultVideoPoster() {
                return Bitmap.createBitmap(1, 1, Bitmap.Config.ARGB_8888);
            }
        });
        game.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                if (url.startsWith(ORIGIN)) {
                    String name = url.substring(ORIGIN.length());
                    String type = name.endsWith(".html") ? "text/html"
                        : name.endsWith(".js") ? "application/javascript"
                        : name.endsWith(".css") ? "text/css"
                        : name.endsWith(".webp") ? "image/webp" : name.endsWith(".svg") ? "image/svg+xml"
                        : name.endsWith(".mp3") ? "audio/mpeg"
                        : name.endsWith(".wav") ? "audio/wav"
                        : name.endsWith(".mp4") ? "video/mp4"
                        : name.endsWith(".woff2") ? "font/woff2" : null;
                    if (type != null && name.matches("(taktwerk/)?[a-z0-9]+[.][a-z0-9]+")) {
                        try {
                            return new WebResourceResponse(type, type.startsWith("font") || type.startsWith("audio") || type.startsWith("video") || type.equals("image/webp") ? null : "UTF-8",
                                getAssets().open(name));
                        } catch (IOException ignored) { }
                    }
                }
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Not found",
                    null, new ByteArrayInputStream(new byte[0]));
            }
        });
        setContentView(game);
        game.loadUrl(ORIGIN + "index.html");
    }

    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION |
            View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION |
            View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }
    @Override public void onBackPressed() {
        game.evaluateJavascript("window.glockeBack && window.glockeBack()", result -> {
            if (!"true".equals(result)) finish();
        });
    }
    @Override protected void onPause() {
        game.evaluateJavascript("window.glockePause && window.glockePause()", null);
        game.onPause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        game.onResume();
        game.evaluateJavascript("window.glockeResume && window.glockeResume()", null);
    }
    @Override protected void onDestroy() {
        game.destroy();
        super.onDestroy();
    }
}
