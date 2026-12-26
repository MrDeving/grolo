package com.couchlabs.grolo;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

// Downloads a newer APK from this project's GitHub Releases and opens Android's install screen.
@CapacitorPlugin(name = "AppUpdater")
public class AppUpdaterPlugin extends Plugin {
    private static final String ALLOWED = "https://github.com/MrDeving/grolo/releases/download/";

    private File apk() { return new File(getContext().getCacheDir(), "update.apk"); }

    @PluginMethod
    public void getInfo(PluginCall call) {
        try {
            PackageInfo pi = getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0);
            JSObject ret = new JSObject();
            ret.put("build", Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : (long) pi.versionCode);
            ret.put("version", pi.versionName);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Could not read the app version");
        }
    }

    private PluginCall waiting;

    @Override
    public void load() {
        UpdateService.listener = new UpdateService.Listener() {
            @Override
            public void progress(int percent) {
                JSObject p = new JSObject();
                p.put("percent", percent);
                notifyListeners("progress", p);
            }

            @Override
            public void end(String state, String error) {
                PluginCall call = waiting;
                waiting = null;
                if (call == null) return;
                if ("error".equals(state)) call.reject(error);
                else resolveState(call, state);
            }
        };
    }

    private void resolveState(PluginCall call, String state) {
        JSObject ret = new JSObject();
        ret.put("state", state);
        call.resolve(ret);
    }

    private long installedBuild() throws Exception {
        PackageInfo pi = getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0);
        return Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : (long) pi.versionCode;
    }

    // Build number of a downloaded APK that is newer than this app, or 0. Old ones are removed.
    private long readyBuild() {
        if (!apk().exists()) return 0;
        try {
            PackageInfo pi = getContext().getPackageManager().getPackageArchiveInfo(apk().getPath(), 0);
            if (pi != null) {
                long build = Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : (long) pi.versionCode;
                if (build > installedBuild()) return build;
            }
        } catch (Exception e) {}
        apk().delete();
        return 0;
    }

    @PluginMethod
    public void state(PluginCall call) {
        android.content.SharedPreferences p = UpdateService.prefs(getContext());
        File part = UpdateService.part(getContext());
        String url = p.getString("url", "");
        JSObject ret = new JSObject();
        ret.put("url", url);
        ret.put("name", p.getString("name", "Update"));
        ret.put("build", p.getLong("build", 0));
        long total = p.getLong("total", 0);
        ret.put("percent", total > 0 ? part.length() * 100 / total : 0);
        UpdateService.Job job = UpdateService.current;
        long ready = UpdateService.running() ? 0 : readyBuild();
        if (UpdateService.running()) {
            ret.put("state", "running");
            ret.put("percent", job.percent);
        } else if (ready > 0) {
            ret.put("state", "done");
            ret.put("build", ready);
        } else if (part.exists() && !url.isEmpty()) {
            ret.put("state", "paused");
        } else {
            ret.put("state", "none");
        }
        call.resolve(ret);
    }

    @PluginMethod
    public void pause(PluginCall call) {
        UpdateService.pause();
        call.resolve();
    }

    @PluginMethod
    public void cancel(PluginCall call) {
        UpdateService.cancel(getContext());
        call.resolve();
    }

    @PluginMethod
    public void download(PluginCall call) {
        if (Boolean.TRUE.equals(call.getBoolean("attach", false))) {
            // The app was reopened: follow the download that is already running
            waiting = call;
            if (!UpdateService.running()) {
                waiting = null;
                resolveState(call, readyBuild() > 0 ? "done" : "paused");
            }
            return;
        }
        String url = call.getString("url", "");
        if (!url.startsWith(ALLOWED)) { call.reject("Unknown download address"); return; }
        UpdateService.prefs(getContext()).edit()
            .putString("url", url)
            .putString("name", call.getString("name", "Update"))
            .putLong("build", call.getData().optLong("build", 0))
            .apply();
        Intent i = new Intent(getContext(), UpdateService.class);
        i.putExtra("url", url);
        i.putExtra("resume", Boolean.TRUE.equals(call.getBoolean("resume", false)));
        try {
            waiting = call;
            androidx.core.content.ContextCompat.startForegroundService(getContext(), i);
        } catch (Exception e) {
            waiting = null;
            call.reject("Could not start the download");
        }
    }

    @PluginMethod
    public void install(PluginCall call) {
        try {
            if (!apk().exists()) { call.reject("Nothing downloaded yet"); return; }
            String pkg = getContext().getPackageName();
            JSObject ret = new JSObject();
            if (Build.VERSION.SDK_INT >= 26 && !getContext().getPackageManager().canRequestPackageInstalls()) {
                Intent s = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + pkg));
                s.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(s);
                ret.put("needsPermission", true);
            } else {
                Uri uri = FileProvider.getUriForFile(getContext(), pkg + ".fileprovider", apk());
                Intent i = new Intent(Intent.ACTION_VIEW);
                i.setDataAndType(uri, "application/vnd.android.package-archive");
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                getContext().startActivity(i);
                UpdateService.clearResult(getContext());
            }
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Could not open the installer");
        }
    }
}