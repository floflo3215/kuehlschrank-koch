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

// Spracheingabe über die Spracherkennung von Android (Google-Dialog). Die App selbst braucht dafür keine Mikrofon-Berechtigung.
@CapacitorPlugin(name = "KKSpeech")
public class SpeechPlugin extends Plugin {

    private Intent intent(String prompt) {
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "de-DE");
        i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 3);
        if (prompt != null) i.putExtra(RecognizerIntent.EXTRA_PROMPT, prompt);
        return i;
    }

    @PluginMethod
    public void available(PluginCall call) {
        JSObject r = new JSObject();
        r.put("available", intent(null).resolveActivity(getContext().getPackageManager()) != null);
        call.resolve(r);
    }

    @PluginMethod
    public void listen(PluginCall call) {
        Intent i = intent(call.getString("prompt", "Was möchtest du eintragen?"));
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
        Intent data = result.getData();
        if (result.getResultCode() == Activity.RESULT_OK && data != null) {
            ArrayList<String> m = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            if (m != null) for (String s : m) list.put(s);
        }
        JSObject r = new JSObject();
        r.put("matches", list);
        call.resolve(r);
    }
}
