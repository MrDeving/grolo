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

    private volatile String stop = null; // "paused" or "cancelled"

    private File part() { return new File(getContext().getCacheDir(), "update.apk.part"); }

    @PluginMethod
    public void pause(PluginCall call) {
        stop = "paused";
        call.resolve();
    }

    @PluginMethod
    public void cancel(PluginCall call) {
        stop = "cancelled";
        part().delete();
        call.resolve();
    }

    private void finished(PluginCall call, String state) {
        if ("cancelled".equals(state)) part().delete();
        JSObject ret = new JSObject();
        ret.put("state", state);
        call.resolve(ret);
    }

    @PluginMethod
    public void download(PluginCall call) {
        final String url = call.getString("url", "");
        final boolean resume = Boolean.TRUE.equals(call.getBoolean("resume", false));
        if (!url.startsWith(ALLOWED)) { call.reject("Unknown download address"); return; }
        stop = null;
        new Thread(() -> {
            HttpURLConnection con = null;
            try {
                File part = part();
                long have = resume && part.exists() ? part.length() : 0;
                con = (HttpURLConnection) new URL(url).openConnection();
                con.setConnectTimeout(20000);
                con.setReadTimeout(30000);
                if (have > 0) con.setRequestProperty("Range", "bytes=" + have + "-");
                int code = con.getResponseCode();
                if (code != 200 && code != 206) { part.delete(); throw new Exception("Server answered " + code); }
                if (code == 200) have = 0; // server sent the whole file again
                long length = con.getContentLength();
                long total = length > 0 ? have + length : 0;
                long done = have;
                int last = -1;
                try (InputStream in = con.getInputStream(); OutputStream out = new FileOutputStream(part, have > 0)) {
                    byte[] buf = new byte[65536];
                    int n;
                    while (stop == null && (n = in.read(buf)) != -1) {
                        out.write(buf, 0, n);
                        done += n;
                        int pct = total > 0 ? (int) (done * 100 / total) : 0;
                        if (pct != last) {
                            last = pct;
                            JSObject p = new JSObject();
                            p.put("percent", pct);
                            notifyListeners("progress", p);
                        }
                    }
                }
                if (stop != null) { finished(call, stop); return; }
                if (total > 0 && done != total) throw new Exception("Download was cut off");
                apk().delete();
                if (!part.renameTo(apk())) throw new Exception("Could not save the file");
                finished(call, "done");
            } catch (Exception e) {
                if (stop != null) finished(call, stop);
                else call.reject(e.getMessage() != null ? e.getMessage() : "Download failed");
            } finally {
                if (con != null) con.disconnect();
            }
        }).start();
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
            }
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Could not open the installer");
        }
    }
}