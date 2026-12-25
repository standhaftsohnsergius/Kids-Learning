package org.kolobok.school;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.graphics.Color;
import android.graphics.Insets;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/** Оболочка: показывает веб-приложение из assets, хранит прогресс и озвучивает голосом Android. */
public class MainActivity extends Activity {
    private WebView web;
    private TextToSpeech tts;
    private boolean ready;
    private String pendingVoice;
    private String pendingText;
    private float pendingRate = 0.85f;
    private float pendingPitch = 1.03f;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        // На телефоне только вертикально (иначе заданиям не хватает высоты), на планшете — как удобно
        if (getResources().getConfiguration().smallestScreenWidthDp < 600) {
            setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
        }

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#F4F8FF"));
        web = new WebView(this);
        root.addView(web);
        // Отступы под статус-бар, панель навигации и вырез камеры (Android 15 рисует «от края до края»)
        root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override
            @SuppressWarnings("deprecation")
            public WindowInsets onApplyWindowInsets(View v, WindowInsets insets) {
                if (Build.VERSION.SDK_INT >= 30) {
                    Insets i = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                    v.setPadding(i.left, i.top, i.right, i.bottom);
                } else {
                    v.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                            insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
                }
                return insets;
            }
        });
        setContentView(root);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);                    // резерв для веб-кода
        s.setMediaPlaybackRequiresUserGesture(false);    // звуки наград
        s.setTextZoom(100);                              // крупный системный шрифт не ломает вёрстку
        s.setAllowFileAccess(false);                     // assets доступны и без этого
        s.setAllowContentAccess(false);
        s.setBlockNetworkLoads(true);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setLongClickable(false);
        web.setOnLongClickListener(v -> true);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                // Внешние ссылки (раздел «Для взрослых») открываются в браузере
                if (!"file".equals(request.getUrl().getScheme())) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, request.getUrl()));
                    } catch (ActivityNotFoundException ignored) {
                    }
                    return true;
                }
                return false;
            }
        });

        tts = new TextToSpeech(getApplicationContext(), status -> runOnUiThread(() -> {
            if (tts == null || status != TextToSpeech.SUCCESS) return;
            if (tts.setLanguage(new Locale("ru", "RU")) < 0) return;
            Voice v = pendingVoice != null ? findVoice(pendingVoice) : null;
            if (v == null) v = defaultVoice();
            if (v != null) tts.setVoice(v);
            tts.setPitch(1.03f); // базовый тон; на каждую фразу JS присылает тон персонажа
            ready = true;
            if (pendingText != null) sayNow(pendingText, pendingRate, pendingPitch);
        }));
        web.addJavascriptInterface(new Bridge(), "AndroidApp");
        web.loadUrl("file:///android_asset/index.html");
    }

    private void sayNow(String text, float rate, float pitch) {
        if (!ready || tts == null) {
            pendingText = text;
            pendingRate = rate;
            pendingPitch = pitch;
            return;
        }
        pendingText = null;
        tts.setSpeechRate(rate);
        tts.setPitch(pitch);
        tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "school");
    }

    private void silence() {
        pendingText = null;
        if (ready && tts != null) tts.stop();
    }

    private List<Voice> ruVoices() {
        List<Voice> out = new ArrayList<>();
        if (tts == null) return out;
        Set<Voice> all = tts.getVoices();
        if (all == null) return out;
        for (Voice v : all) {
            if (v.getLocale() != null && "ru".equals(v.getLocale().getLanguage())) out.add(v);
        }
        return out;
    }

    private boolean installed(Voice v) {
        return v.getFeatures() == null || !v.getFeatures().contains("notInstalled");
    }

    private Voice findVoice(String name) {
        if (name == null || name.isEmpty()) return null;
        for (Voice v : ruVoices()) if (name.equals(v.getName())) return v;
        return null;
    }

    /** Офлайн-голос лучшего качества; если таких нет — любой установленный. */
    private Voice defaultVoice() {
        Voice best = null, any = null;
        for (Voice v : ruVoices()) {
            if (!installed(v)) continue;
            if (any == null) any = v;
            if (!v.isNetworkConnectionRequired() && (best == null || v.getQuality() > best.getQuality())) best = v;
        }
        return best != null ? best : any;
    }

    public class Bridge {
        @JavascriptInterface
        public String load(String k) {
            return getSharedPreferences("school", 0).getString(k, "null");
        }

        @JavascriptInterface
        public void save(String k, String v) {
            getSharedPreferences("school", 0).edit().putString(k, v).apply();
        }

        /** Список русских голосов движка: [{n:имя, net:нужна сеть, inst:установлен, q:качество, cur:выбран}]. */
        @JavascriptInterface
        public String voices() {
            JSONArray a = new JSONArray();
            Voice current = tts == null ? null : tts.getVoice();
            for (Voice v : ruVoices()) {
                try {
                    JSONObject o = new JSONObject();
                    o.put("n", v.getName());
                    o.put("net", v.isNetworkConnectionRequired());
                    o.put("inst", installed(v));
                    o.put("q", v.getQuality());
                    o.put("cur", current != null && v.getName().equals(current.getName()));
                    a.put(o);
                } catch (Exception ignored) {
                }
            }
            return a.toString();
        }

        @JavascriptInterface
        public boolean setVoice(String name) {
            pendingVoice = name;
            Voice v = findVoice(name);
            if (v == null) return false;
            runOnUiThread(() -> {
                if (tts != null && tts.setVoice(v) == TextToSpeech.SUCCESS) ready = true;
            });
            return true;
        }

        @JavascriptInterface
        public void say(String text, float rate, float pitch) {
            runOnUiThread(() -> sayNow(text, rate, pitch));
        }

        @JavascriptInterface
        public void stop() {
            runOnUiThread(MainActivity.this::silence);
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript("window.appBack ? window.appBack() : false", handled -> {
            if (!"true".equals(handled)) finish();
        });
    }

    @Override
    protected void onPause() {
        silence();
        web.onPause();
        web.pauseTimers();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        web.resumeTimers();
    }

    @Override
    protected void onDestroy() {
        ready = false;
        if (tts != null) {
            tts.shutdown();
            tts = null;
        }
        web.destroy();
        super.onDestroy();
    }
}
