package de.floflo.kuehlschrankkoch;

import android.app.Activity;
import android.content.Intent;
import android.speech.RecognizerIntent;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import org.json.JSONArray;

// Spracheingabe über die Spracherkennung von Android (Google-Dialog). Die App selbst braucht dafür keine Mikrofon-Berechtigung.
// Liefert bis zu 5 Vorschläge; die App wählt den, in dem sie die meisten Produkte erkennt.
@CapacitorPlugin(name = "KKSpeech")
public class SpeechPlugin extends Plugin {

    private Intent intent(String prompt, JSONArray hints) {
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "de-DE");
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "de-DE");
        i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5);
        // Beim Aufzählen nicht nach der ersten kurzen Pause aufhören (manche Geräte beachten das nicht)
        i.putExtra("android.speech.extras.SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS", 2500L);
        i.putExtra("android.speech.extras.SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS", 2000L);
        i.putExtra("android.speech.extras.SPEECH_INPUT_MINIMUM_LENGTH_MILLIS", 4000L);
        // Ab Android 13: Produktnamen als Hinweis, damit „Gouda“ nicht als „Gauda“ ankommt
        if (hints != null && hints.length() > 0) {
            ArrayList<String> h = new ArrayList<>();
            for (int k = 0; k < hints.length() && k < 200; k++) {
                String s = hints.optString(k, null);
                if (s != null && !s.isEmpty() && s.length() < 60) h.add(s);
            }
            if (!h.isEmpty()) i.putStringArrayListExtra("android.speech.extra.BIASING_STRINGS", h);
        }
        if (prompt != null) i.putExtra(RecognizerIntent.EXTRA_PROMPT, prompt);
        return i;
    }

    @PluginMethod
    public void available(PluginCall call) {
        JSObject r = new JSObject();
        r.put("available", intent(null, null).resolveActivity(getContext().getPackageManager()) != null);
        call.resolve(r);
    }

    @PluginMethod
    public void listen(PluginCall call) {
        Intent i = intent(call.getString("prompt", "Was möchtest du eintragen?"), call.getArray("hints"));
        if (i.resolveActivity(getContext().getPackageManager()) == null) {
            call.reject("Keine Spracherkennung auf diesem Gerät", "UNAVAILABLE");
            return;
        }
        startActivityForResult(call, i, "heard");
    }

    @ActivityCallback
    private void heard(PluginCall call, ActivityResult result) {
        if (call == null) return;
        JSArray list = new JSArray();
        JSArray conf = new JSArray();
        Intent data = result.getData();
        if (result.getResultCode() == Activity.RESULT_OK && data != null) {
            ArrayList<String> m = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            float[] c = data.getFloatArrayExtra(RecognizerIntent.EXTRA_CONFIDENCE_SCORES);
            if (m != null) for (int k = 0; k < m.size(); k++) {
                list.put(m.get(k));
                try { conf.put(c != null && k < c.length ? (double) c[k] : -1.0); } catch (Exception e) { /* ohne Sicherheit */ }
            }
        }
        JSObject r = new JSObject();
        r.put("matches", list);
        r.put("confidence", conf);
        call.resolve(r);
    }
}
