package com.gnms.loanwise360;

import android.content.ComponentName;
import android.content.Context;
import android.content.pm.PackageManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Switches the home-screen icon between the Free (teal owl) and Pro (gold owl) launcher aliases.
 * Safe order: enable the new alias first, then disable the old one, so the app never has zero
 * launcher entries. DONT_KILL_APP keeps the running app alive; the web layer calls this only when
 * the app moves to the background.
 */
@CapacitorPlugin(name = "LauncherIcon")
public class LauncherIconPlugin extends Plugin {

    private static final String FREE = "com.gnms.loanwise360.MainActivityFree";
    private static final String PRO = "com.gnms.loanwise360.MainActivityPro";

    @PluginMethod
    public void setIcon(PluginCall call) {
        boolean pro = Boolean.TRUE.equals(call.getBoolean("pro", false));
        Context ctx = getContext();
        PackageManager pm = ctx.getPackageManager();
        String pkg = ctx.getPackageName();
        ComponentName on = new ComponentName(pkg, pro ? PRO : FREE);
        ComponentName off = new ComponentName(pkg, pro ? FREE : PRO);
        try {
            if (pm.getComponentEnabledSetting(on) != PackageManager.COMPONENT_ENABLED_STATE_ENABLED) {
                pm.setComponentEnabledSetting(on, PackageManager.COMPONENT_ENABLED_STATE_ENABLED, PackageManager.DONT_KILL_APP);
            }
            if (pm.getComponentEnabledSetting(off) != PackageManager.COMPONENT_ENABLED_STATE_DISABLED) {
                pm.setComponentEnabledSetting(off, PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP);
            }
            JSObject res = new JSObject();
            res.put("pro", pro);
            call.resolve(res);
        } catch (Exception e) {
            call.reject("Icon switch failed: " + e.getMessage());
        }
    }
}
