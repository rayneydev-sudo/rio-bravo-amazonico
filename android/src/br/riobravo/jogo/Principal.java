package br.riobravo.jogo;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebViewClient;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebView;

public class Principal extends Activity {
    private WebView web;
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        // botao "Sair do jogo" do menu (a pagina carregada e so a do proprio aplicativo)
        web.addJavascriptInterface(new Object() {
            @android.webkit.JavascriptInterface public void sair() {
                runOnUiThread(new Runnable() { public void run() { finishAndRemoveTask(); } });
            }
            @android.webkit.JavascriptInterface public void abrirPremium() {
                runOnUiThread(new Runnable() { public void run() {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://rio-bravo-amazonico-site.vercel.app/"))); } catch (Exception e) { }
                } });
            }
        }, "AppJogo");
        // botao "Versao Premium" do menu: abre a pagina de compra no navegador (fora do jogo)
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                String u = r.getUrl().toString();
                if (u.startsWith("https://rio-bravo-amazonico-site.vercel.app")) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u))); } catch (Exception e) { }
                    return true;
                }
                return super.shouldOverrideUrlLoading(v, r);
            }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }
    @Override public void onWindowFocusChanged(boolean foco) {
        super.onWindowFocusChanged(foco);
        if (foco) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }
    // botao "voltar": o jogo decide (pausar, fechar uma tela); so sai quando esta no menu principal
    @Override public void onBackPressed() {
        web.evaluateJavascript("window.voltar?voltar():false", new android.webkit.ValueCallback<String>() {
            public void onReceiveValue(String r) { if (!"true".equals(r)) finish(); }
        });
    }
    @Override protected void onPause() { super.onPause(); web.evaluateJavascript("window.somPausa&&somPausa(true)", null); web.onPause(); web.pauseTimers(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); web.resumeTimers(); web.evaluateJavascript("window.somPausa&&somPausa(false)", null); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
