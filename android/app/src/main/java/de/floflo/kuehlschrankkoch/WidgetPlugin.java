package de.floflo.kuehlschrankkoch;

import android.content.Context;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

// Nimmt von der Web-App die Daten fürs Startbildschirm-Widget entgegen und zeichnet alle Widgets neu.
@CapacitorPlugin(name = "KKWidget")
public class WidgetPlugin extends Plugin {

    @PluginMethod
    public void setData(PluginCall call) {
        String data = call.getString("data");
        if (data == null || data.length() > 60000) {
            call.reject("Ungültige Widget-Daten");
            return;
        }
        Context c = getContext();
        c.getSharedPreferences(KKWidgetProvider.PREFS, Context.MODE_PRIVATE).edit().putString("data", data).apply();
        KKWidgetProvider.updateAll(c);
        call.resolve();
    }
}
