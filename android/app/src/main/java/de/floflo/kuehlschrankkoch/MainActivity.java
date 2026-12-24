package de.floflo.kuehlschrankkoch;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import org.json.JSONObject;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(UpdatePlugin.class);
        registerPlugin(WidgetPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // Bis die Seite gezeichnet ist, zeigt der WebView sonst Weiß – im Dunkelmodus ein greller Blitz
        if (getBridge() != null) getBridge().getWebView().setBackgroundColor(getColor(R.color.kk_bg));
        handleShare(getIntent());
        handleWidget(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        handleShare(intent);
        handleWidget(intent);
    }

    @Override
    public void onPause() {
        super.onPause();
        // Widget mit dem neuesten Stand versorgen, wenn die App in den Hintergrund geht
        if (getBridge() != null) getBridge().getWebView().evaluateJavascript("window.kkWidgetSync&&window.kkWidgetSync(true)", null);
    }

    // Tipp aufs Widget: Rezept oder Ansicht öffnen
    private void handleWidget(Intent intent) {
        if (intent == null) return;
        String what = intent.getStringExtra("kkOpen");
        if (what == null) return;
        intent.removeExtra("kkOpen");
        deliver("kkWidgetOpen", what, 0);
    }

    // Geteilten Einkaufszettel (Text) oder Kassenbon (PDF/Foto) an die Web-App weiterreichen
    private void handleShare(Intent intent) {
        if (intent == null || !Intent.ACTION_SEND.equals(intent.getAction())) return;
        String type = intent.getType();
        setIntent(new Intent(this, MainActivity.class));

        if (type != null && (type.equals("application/pdf") || type.startsWith("image/"))) {
            Uri uri = intent.getParcelableExtra(Intent.EXTRA_STREAM);
            if (uri == null) return;
            try (InputStream in = getContentResolver().openInputStream(uri)) {
                if (in == null) return;
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                byte[] buf = new byte[16384];
                int n;
                while ((n = in.read(buf)) > 0 && out.size() < 25_000_000) out.write(buf, 0, n);
                JSONObject o = new JSONObject();
                o.put("mime", type);
                o.put("name", type.equals("application/pdf") ? "bon.pdf" : "bon.jpg");
                o.put("b64", Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP));
                deliver("kkSharedFile", o.toString(), 0);
            } catch (Exception e) {
                // Datei nicht lesbar – ignorieren
            }
            return;
        }

        String text = intent.getStringExtra(Intent.EXTRA_TEXT);
        if (text == null) return;
        String subject = intent.getStringExtra(Intent.EXTRA_SUBJECT);
        String all = (subject != null && !text.startsWith(subject)) ? subject + "\n" + text : text;
        deliver("kkShared", all, 0);
    }

    // Wartet, bis die Seite geladen ist (window.<fn> existiert), und übergibt dann die Daten
    private void deliver(final String fn, final String data, final int tries) {
        if (getBridge() == null || tries > 60) return;
        final WebView wv = getBridge().getWebView();
        wv.postDelayed(() -> wv.evaluateJavascript(
            "(function(){if(window." + fn + "){window." + fn + "(" + JSONObject.quote(data) + ");return 'ok'}return 'wait'})()",
            v -> { if (!"\"ok\"".equals(v)) deliver(fn, data, tries + 1); }
        ), tries == 0 ? 300 : 250);
    }
}
