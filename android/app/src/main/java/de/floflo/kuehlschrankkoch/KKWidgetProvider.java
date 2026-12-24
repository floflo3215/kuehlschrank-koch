package de.floflo.kuehlschrankkoch;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

// Widget: Tagesempfehlung und was bald abläuft. Die Tage bis zum Ablauf rechnet es selbst, damit es auch ohne Öffnen der App stimmt.
public class KKWidgetProvider extends AppWidgetProvider {

    static final String PREFS = "kk_widget";
    private static final int[] ROWS = {R.id.kkw_row1, R.id.kkw_row2, R.id.kkw_row3, R.id.kkw_row4};
    private static final int[] NAMES = {R.id.kkw_name1, R.id.kkw_name2, R.id.kkw_name3, R.id.kkw_name4};
    private static final int[] DAYS = {R.id.kkw_days1, R.id.kkw_days2, R.id.kkw_days3, R.id.kkw_days4};

    static void updateAll(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, KKWidgetProvider.class));
        for (int id : ids) draw(c, m, id);
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) draw(c, m, id);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle options) {
        draw(c, m, id);
    }

    private static PendingIntent open(Context c, String what, int code) {
        Intent i = new Intent(c, MainActivity.class);
        i.setAction("de.floflo.kuehlschrankkoch.WIDGET." + code);
        i.putExtra("kkOpen", what);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return PendingIntent.getActivity(c, code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static String today() {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.GERMANY).format(new Date());
    }

    // Tage von heute bis zum Datum (JJJJ-MM-TT); kein gültiges Datum: Integer.MAX_VALUE
    private static int daysUntil(String d) {
        try {
            SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd", Locale.GERMANY);
            Calendar a = Calendar.getInstance();
            a.setTime(f.parse(today()));
            Calendar b = Calendar.getInstance();
            b.setTime(f.parse(d));
            return (int) Math.round((b.getTimeInMillis() - a.getTimeInMillis()) / 86400000.0);
        } catch (Exception e) {
            return Integer.MAX_VALUE;
        }
    }

    private static String dayText(int n) {
        if (n < 0) return "abgelaufen";
        if (n == 0) return "heute";
        if (n == 1) return "morgen";
        return "in " + n + " Tagen";
    }

    private static void draw(Context c, AppWidgetManager m, int id) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.kk_widget);
        JSONObject d;
        try {
            d = new JSONObject(c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("data", "{}"));
        } catch (Exception e) {
            d = new JSONObject();
        }
        Bundle o = m.getAppWidgetOptions(id);
        int h = o == null ? 0 : o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0);
        int rowsFit = h <= 0 ? 3 : h < 150 ? 1 : h < 200 ? 2 : h < 260 ? 3 : 4;

        // Empfehlung: nur vom selben Tag, sonst zur App einladen
        JSONObject r = d.optJSONObject("rec");
        boolean fresh = r != null && today().equals(r.optString("date"));
        v.setTextViewText(R.id.kkw_label, fresh ? d.optString("label", "Heute") : "Heute");
        v.setTextViewText(R.id.kkw_title, fresh ? r.optString("name") : "Was koche ich heute?");
        v.setTextViewText(R.id.kkw_meta, fresh ? r.optString("meta") : "Antippen für Vorschläge");
        v.setOnClickPendingIntent(R.id.kkw_rec, open(c, fresh ? "r:" + r.optString("id") : "rez", 1));
        v.setOnClickPendingIntent(R.id.kkw_root, open(c, "kue", 2));

        // Bald ablaufend: sortiert, höchstens 7 Tage voraus
        JSONArray items = d.optJSONArray("items");
        int shown = 0;
        if (items != null) {
            for (int k = 0; k < items.length() && shown < ROWS.length; k++) {
                JSONObject it = items.optJSONObject(k);
                if (it == null) continue;
                int n = daysUntil(it.optString("e"));
                if (n > 7) continue;
                v.setTextViewText(NAMES[shown], it.optString("n"));
                v.setTextViewText(DAYS[shown], dayText(n));
                int col = n <= 1 ? R.color.kkw_hot : (n <= 3 ? R.color.kkw_warm : R.color.kkw_mute);
                // Als Verweis (ab Android 12) wechselt die Farbe mit, wenn das Handy auf hell oder dunkel umschaltet
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) v.setColor(DAYS[shown], "setTextColor", col);
                else v.setTextColor(DAYS[shown], c.getColor(col));
                shown++;
            }
        }
        for (int k = 0; k < ROWS.length; k++) v.setViewVisibility(ROWS[k], k < shown && k < rowsFit ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.kkw_none, shown == 0 && rowsFit > 0 ? View.VISIBLE : View.GONE);
        v.setTextViewText(R.id.kkw_soon, shown > 0 ? "Läuft bald ab" : "Vorrat");
        m.updateAppWidget(id, v);
    }
}
