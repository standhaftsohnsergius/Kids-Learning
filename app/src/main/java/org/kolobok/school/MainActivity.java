package org.kolobok.school;
import android.app.Activity;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.webkit.*;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;

public class MainActivity extends Activity {
  private WebView web;
  private TextToSpeech tts;
  private boolean ready;
  private String pendingVoice;

  @Override public void onCreate(Bundle state) {
    super.onCreate(state);
    tts = new TextToSpeech(this, status -> runOnUiThread(() -> {
      if (tts == null || status != TextToSpeech.SUCCESS) return;
      if (tts.setLanguage(new Locale("ru", "RU")) < 0) return;
      ready = true;
      Voice v = pendingVoice != null ? findVoice(pendingVoice) : null;
      if (v == null) v = defaultVoice();
      if (v != null) tts.setVoice(v);
      tts.setPitch(1.03f); // базовый тон; на каждую фразу JS присылает тон персонажа
    }));
    web = new WebView(this);
    web.getSettings().setJavaScriptEnabled(true);
    web.getSettings().setAllowFileAccess(false);
    web.getSettings().setAllowContentAccess(false);
    web.getSettings().setBlockNetworkLoads(true);
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) { return true; }
    });
    web.addJavascriptInterface(new Bridge(), "AndroidApp");
    setContentView(web);
    web.loadUrl("file:///android_asset/index.html");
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

  /** офлайн-голос лучшего качества; если таких нет — любой установленный */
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
    @JavascriptInterface public String load(String k) { return getSharedPreferences("school", 0).getString(k, "null"); }
    @JavascriptInterface public void save(String k, String v) { getSharedPreferences("school", 0).edit().putString(k, v).apply(); }

    /** список русских голосов движка: [{n:имя, net:нужна сеть, inst:установлен, q:качество, cur:выбран}] */
    @JavascriptInterface public String voices() {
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
        } catch (Exception ignored) {}
      }
      return a.toString();
    }

    @JavascriptInterface public boolean setVoice(String name) {
      pendingVoice = name;
      Voice v = findVoice(name);
      if (v == null) return false;
      runOnUiThread(() -> { if (tts != null && tts.setVoice(v) == TextToSpeech.SUCCESS) ready = true; });
      return true;
    }

    @JavascriptInterface public void say(String text, float rate, float pitch) {
      runOnUiThread(() -> {
        if (ready && tts != null) {
          tts.setSpeechRate(rate);
          tts.setPitch(pitch);
          tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "school");
        }
      });
    }

    @JavascriptInterface public void stop() { runOnUiThread(() -> { if (tts != null) tts.stop(); }); }
  }

  @Override public void onBackPressed() {
    web.evaluateJavascript("(function(){var b=document.getElementById('bk');if(b){b.click();return true;}if(typeof go==='function' && !document.querySelector('.sections')){go(home);return true;}return false;})()", v -> { if ("false".equals(v)) finish(); });
  }
  @Override protected void onPause() { if (tts != null) tts.stop(); super.onPause(); }
  @Override protected void onDestroy() { if (tts != null) { tts.shutdown(); tts = null; } super.onDestroy(); }
}
