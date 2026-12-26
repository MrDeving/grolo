package com.couchlabs.grolo;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import androidx.core.app.NotificationCompat;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

// Downloads the update in the foreground, so it keeps going after the app is closed.
public class UpdateService extends Service {
    interface Listener {
        void progress(int percent);
        void end(String state, String error);
    }

    static class Job {
        volatile String stop = null; // "paused" or "cancelled"
        volatile int percent = 0;
    }

    static volatile Listener listener;
    static volatile Job current;

    private static final String CHANNEL = "updates";
    private static final int PROGRESS_ID = 4201;
    private static final int RESULT_ID = 4202;

    static File apk(Context c) { return new File(c.getCacheDir(), "update.apk"); }
    static File part(Context c) { return new File(c.getCacheDir(), "update.apk.part"); }
    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("updater", Context.MODE_PRIVATE); }
    static boolean running() { return current != null && current.stop == null; }

    static void pause() {
        if (current != null) current.stop = "paused";
    }

    static void cancel(Context c) {
        if (current != null) current.stop = "cancelled";
        part(c).delete();
        clearResult(c);
    }

    static void clearResult(Context c) {
        ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).cancel(RESULT_ID);
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent == null) { stopSelf(); return START_NOT_STICKY; }
        if ("cancel".equals(intent.getAction())) {
            cancel(this);
            return START_NOT_STICKY;
        }
        if (Build.VERSION.SDK_INT >= 26) {
            manager().createNotificationChannel(new NotificationChannel(CHANNEL, "App updates", NotificationManager.IMPORTANCE_LOW));
        }
        clearResult(this);
        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(PROGRESS_ID, progressNote(0), ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
        } else {
            startForeground(PROGRESS_ID, progressNote(0));
        }
        if (current != null && current.stop == null) current.stop = "paused";
        final Job job = new Job();
        current = job;
        final String url = intent.getStringExtra("url");
        final boolean resume = intent.getBooleanExtra("resume", false);
        new Thread(() -> download(job, url, resume)).start();
        return START_NOT_STICKY;
    }

    private void download(Job job, String url, boolean resume) {
        PowerManager.WakeLock lock = ((PowerManager) getSystemService(POWER_SERVICE))
            .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "grolo:update");
        lock.acquire(30 * 60 * 1000L);
        HttpURLConnection con = null;
        String error = null;
        String result = "done";
        try {
            File part = part(this);
            apk(this).delete();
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
            prefs(this).edit().putLong("total", total).apply();
            long done = have;
            long shown = 0;
            int last = -1;
            try (InputStream in = con.getInputStream(); OutputStream out = new FileOutputStream(part, have > 0)) {
                byte[] buf = new byte[65536];
                int n;
                while (job.stop == null && (n = in.read(buf)) != -1) {
                    if (job.stop != null) break;
                    out.write(buf, 0, n);
                    done += n;
                    int pct = total > 0 ? (int) (done * 100 / total) : 0;
                    if (pct != last) {
                        last = pct;
                        job.percent = pct;
                        Listener l = listener;
                        if (l != null && current == job) l.progress(pct);
                        long now = System.currentTimeMillis();
                        if (now - shown > 500 && job.stop == null && current == job) {
                            shown = now;
                            manager().notify(PROGRESS_ID, progressNote(pct));
                        }
                    }
                }
            }
            if (job.stop == null) {
                if (total > 0 && done != total) throw new Exception("Download was cut off");
                if (!part.renameTo(apk(this))) throw new Exception("Could not save the file");
            }
        } catch (Exception e) {
            error = e.getMessage() != null ? e.getMessage() : "Download failed";
        } finally {
            if (con != null) con.disconnect();
            if (lock.isHeld()) lock.release();
        }
        if (job.stop != null) { result = job.stop; error = null; }
        else if (error != null) result = "error";
        final String state = result;
        final String message = error;
        new Handler(Looper.getMainLooper()).post(() -> finish(job, state, message));
    }

    private void finish(Job job, String state, String error) {
        if (current != job) return; // a newer download took over
        current = null;
        if ("cancelled".equals(state)) part(this).delete();
        stopForeground(true);
        manager().cancel(PROGRESS_ID);
        if ("done".equals(state)) resultNote("Download finished", "Tap to install the update");
        if ("error".equals(state)) resultNote("Download stopped", "Tap to open the app and resume");
        Listener l = listener;
        if (l != null) l.end(state, error);
        stopSelf();
    }

    private NotificationManager manager() {
        return (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
    }

    private PendingIntent openApp() {
        Intent i = getPackageManager().getLaunchIntentForPackage(getPackageName());
        return PendingIntent.getActivity(this, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private Notification progressNote(int pct) {
        Intent stop = new Intent(this, UpdateService.class).setAction("cancel");
        PendingIntent cancel = PendingIntent.getService(this, 1, stop, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        return new NotificationCompat.Builder(this, CHANNEL)
            .setSmallIcon(android.R.drawable.stat_sys_download)
            .setContentTitle("Downloading update")
            .setContentText(pct + "%")
            .setProgress(100, pct, false)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setContentIntent(openApp())
            .addAction(0, "Cancel", cancel)
            .build();
    }

    private void resultNote(String title, String text) {
        manager().notify(RESULT_ID, new NotificationCompat.Builder(this, CHANNEL)
            .setSmallIcon(android.R.drawable.stat_sys_download_done)
            .setContentTitle(title)
            .setContentText(text)
            .setAutoCancel(true)
            .setContentIntent(openApp())
            .build());
    }
}