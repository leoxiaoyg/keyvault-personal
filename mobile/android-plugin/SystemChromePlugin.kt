package com.keyvault.personal.vault

import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.keyvault.personal.MainActivity

@CapacitorPlugin(name = "SystemChrome")
class SystemChromePlugin : Plugin() {
    @PluginMethod
    fun apply(call: PluginCall) {
        val tone = call.getString("iconTone") ?: "dark"
        val activity = activity
        if (activity == null) {
            call.reject("No activity")
            return
        }
        activity.runOnUiThread {
            MainActivity.applyChrome(activity, tone != "light")
            call.resolve()
        }
    }
}
