const fs = require('fs')
const path = require('path')

const pluginSource = path.join(__dirname, '../android-plugin')
const androidJavaRoot = path.join(__dirname, '../android/app/src/main/java/com/keyvault/personal/vault')
const mainActivityPath = path.join(
  __dirname,
  '../android/app/src/main/java/com/keyvault/personal/MainActivity.java'
)

const mainActivityTemplate = `package com.keyvault.personal;

import android.app.Activity;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.util.DisplayMetrics;
import android.view.View;
import android.webkit.WebView;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import com.keyvault.personal.vault.SystemChromePlugin;
import com.keyvault.personal.vault.VaultPlugin;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(VaultPlugin.class);
        registerPlugin(SystemChromePlugin.class);
        super.onCreate(savedInstanceState);
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        applyChrome(this, true);
        View decor = getWindow().getDecorView();
        ViewCompat.setOnApplyWindowInsetsListener(decor, (view, insets) -> {
            publishSystemInsets(insets);
            return insets;
        });
        ViewCompat.requestApplyInsets(decor);
    }

    public static void applyChrome(Activity activity, boolean lightBackground) {
        WindowInsetsControllerCompat controller = new WindowInsetsControllerCompat(
            activity.getWindow(),
            activity.getWindow().getDecorView()
        );
        controller.setAppearanceLightStatusBars(lightBackground);
        controller.setAppearanceLightNavigationBars(lightBackground);
        activity.getWindow().setStatusBarColor(Color.TRANSPARENT);
        activity.getWindow().setNavigationBarColor(Color.TRANSPARENT);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            activity.getWindow().setStatusBarContrastEnforced(false);
            activity.getWindow().setNavigationBarContrastEnforced(false);
        }
    }

    private void publishSystemInsets(WindowInsetsCompat insets) {
        if (getBridge() == null || getBridge().getWebView() == null) return;
        WebView web = getBridge().getWebView();
        if (web.getHeight() <= 0) {
            web.post(() -> {
                if (web.getHeight() > 0) publishSystemInsets(insets);
            });
            return;
        }
        Insets bars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
        boolean imeVisible = insets.isVisible(WindowInsetsCompat.Type.ime());
        int keyboard = imeVisible ? insets.getInsets(WindowInsetsCompat.Type.ime()).bottom : 0;
        int[] xy = new int[2];
        web.getLocationInWindow(xy);
        int webTop = xy[1];
        int webHeight = web.getHeight();
        int windowHeight = getWindow().getDecorView().getHeight();
        int screenHeight = screenHeight();
        String js = "document.documentElement.style.setProperty('--kv-screen','" + screenHeight + "');"
            + "document.documentElement.style.setProperty('--kv-window','" + windowHeight + "');"
            + "document.documentElement.style.setProperty('--kv-web','" + webHeight + "');"
            + "document.documentElement.style.setProperty('--kv-web-top','" + webTop + "');"
            + "document.documentElement.style.setProperty('--kv-status','" + bars.top + "');"
            + "document.documentElement.style.setProperty('--kv-nav','" + bars.bottom + "');"
            + "document.documentElement.style.setProperty('--kv-keyboard','" + keyboard + "');"
            + "window.dispatchEvent(new Event('kv-insets'));";
        web.evaluateJavascript(js, null);
    }

    private int screenHeight() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            return getWindowManager().getMaximumWindowMetrics().getBounds().height();
        }
        DisplayMetrics metrics = new DisplayMetrics();
        getWindowManager().getDefaultDisplay().getRealMetrics(metrics);
        return metrics.heightPixels;
    }
}
`

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true })
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name)
    const destPath = path.join(dest, entry.name)
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath)
    } else if (entry.name.endsWith('.kt')) {
      fs.copyFileSync(srcPath, destPath)
    }
  }
}

if (!fs.existsSync(path.join(__dirname, '../android'))) {
  console.error('Android project not found. Run `npx cap add android` in mobile/ first.')
  process.exit(1)
}

copyDir(pluginSource, androidJavaRoot)
console.log(`Installed Vault plugin: ${pluginSource} -> ${androidJavaRoot}`)

if (fs.existsSync(mainActivityPath)) {
  const content = fs.readFileSync(mainActivityPath, 'utf8')
        if (!content.includes('--kv-screen')) {
    fs.writeFileSync(mainActivityPath, mainActivityTemplate)
    console.log('Rewrote MainActivity.java with system insets')
  } else {
    console.log('MainActivity.java already publishes system insets')
  }
} else {
  console.warn('MainActivity.java not found — register VaultPlugin manually')
}

const manifestPath = path.join(__dirname, '../android/app/src/main/AndroidManifest.xml')
if (fs.existsSync(manifestPath)) {
  const manifest = fs.readFileSync(manifestPath, 'utf8')
  if (!manifest.includes('windowSoftInputMode')) {
    fs.writeFileSync(
      manifestPath,
      manifest.replace('android:exported="true">', 'android:exported="true"\n            android:windowSoftInputMode="adjustNothing">')
    )
    console.log('Set windowSoftInputMode=adjustNothing')
  } else if (manifest.includes('windowSoftInputMode="adjustResize"')) {
    fs.writeFileSync(manifestPath, manifest.replace('windowSoftInputMode="adjustResize"', 'windowSoftInputMode="adjustNothing"'))
    console.log('Set windowSoftInputMode=adjustNothing')
  }
}

const iconSource = path.join(__dirname, '../../resources/android')
const iconDest = path.join(__dirname, '../android/app/src/main/res')
if (fs.existsSync(iconSource) && fs.existsSync(iconDest)) {
  for (const entry of fs.readdirSync(iconSource, { withFileTypes: true })) {
    fs.cpSync(path.join(iconSource, entry.name), path.join(iconDest, entry.name), { recursive: true })
  }
  console.log('Copied launcher icons')
}

const stylesPath = path.join(__dirname, '../android/app/src/main/res/values/styles.xml')
if (fs.existsSync(stylesPath)) {
  const styles = fs.readFileSync(stylesPath, 'utf8')
  if (!styles.includes('windowLightStatusBar')) {
    fs.writeFileSync(
      stylesPath,
      styles.replace(
        '<item name="android:background">@null</item>',
        `<item name="android:background">@null</item>
        <item name="android:statusBarColor">@android:color/transparent</item>
        <item name="android:navigationBarColor">@android:color/transparent</item>
        <item name="android:windowLightStatusBar">true</item>
        <item name="android:windowLightNavigationBar">true</item>
        <item name="android:windowDrawsSystemBarBackgrounds">true</item>`
      )
    )
    console.log('Set transparent system bars')
  }
}
