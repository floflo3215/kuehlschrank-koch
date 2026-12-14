package de.floflo.kuehlschrankkoch;

import android.content.Intent;
import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;
import org.json.JSONObject;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        handleShare(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        handleShare(intent);
    }

    // Geteilten Text (z. B. Netto-Einkaufszettel) an die Web-App weiterreichen
    private void handleShare(Intent intent) {
        if (intent == null || !Intent.ACTION_SEND.equals(intent.getAction())) return;
        String text = intent.getStringExtra(Intent.EXTRA_TEXT);
        if (text == null) return;
        String subject = intent.getStringExtra(Intent.EXTRA_SUBJECT);
        String all = (subject != null && !text.startsWith(subject)) ? subject + "\n" + text : text;
        setIntent(new Intent(this, MainActivity.class));
        deliver(all, 0);
    }

    // Wartet, bis die Seite geladen ist (window.kkShared existiert), und übergibt dann den Text
    private void deliver(final String text, final int tries) {
        if (getBridge() == null || tries > 60) return;
        final WebView wv = getBridge().getWebView();
        wv.postDelayed(() -> wv.evaluateJavascript(
            "(function(){if(window.kkShared){window.kkShared(" + JSONObject.quote(text) + ");return 'ok'}return 'wait'})()",
            v -> { if (!"\"ok\"".equals(v)) deliver(text, tries + 1); }
        ), tries == 0 ? 300 : 250);
    }
}
