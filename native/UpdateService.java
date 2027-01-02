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
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.atomic.AtomicLong;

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
    private static final int PARTS = 4; // pieces downloaded at the same time
    static File part(Context c, int i) { return new File(c.getCacheDir(), "update.apk.part" + i); }
    static long partBytes(Context c) {
        long sum = 0;
        for (int i = 0; i < PARTS; i++) sum += part(c, i).length();
        return sum;
    }
    static void deleteParts(Context c) {
        for (int i = 0; i < PARTS; i++) part(c, i).delete();
        new File(c.getCacheDir(), "update.apk.part").delete(); // left by older versions
    }
    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("updater", Context.MODE_PRIVATE); }
    static boolean running() { return current != null && current.stop == null; }

    static void pause() {
        if (current != null) current.stop = "paused";
    }

    static void cancel(Context c) {
        if (current != null) current.stop = "cancelled";
        deleteParts(c);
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
        String error = null;
        String result = "done";
        try {
            apk(this).delete();
            // ask for one byte to learn the size and whether the server can send pieces
            HttpURLConnection probe = open(url, "bytes=0-0");
            int code = probe.getResponseCode();
            if (code != 200 && code != 206) throw new Exception("Server answered " + code);
            String range = probe.getHeaderField("Content-Range");
            long total = code == 206 && range != null
                ? Long.parseLong(range.substring(range.lastIndexOf('/') + 1))
                : probe.getContentLength();
            probe.disconnect();
            if (total <= 0) throw new Exception("Unknown file size");
            final int count = code == 206 ? PARTS : 1;

            // keep the pieces only when resuming the very same file
            String key = url + "|" + total + "|" + count;
            if (!resume || !key.equals(prefs(this).getString("partKey", ""))) deleteParts(this);
            prefs(this).edit().putString("partKey", key).putLong("total", total).apply();

            final AtomicLong done = new AtomicLong();
            final Exception[] failed = new Exception[1];
            Thread[] workers = new Thread[count];
            for (int i = 0; i < count; i++) {
                final File file = part(this, i);
                final long from = total * i / count;
                final long size = total * (i + 1) / count - from;
                if (file.length() > size) file.delete();
                done.addAndGet(file.length());
                workers[i] = new Thread(() -> {
                    try {
                        fetch(job, url, file, from, size, count > 1, done, failed);
                    } catch (Exception e) {
                        failed[0] = e;
                    }
                });
                workers[i].start();
            }

            long shown = 0;
            int last = -1;
            boolean busy = true;
            while (busy && job.stop == null && failed[0] == null) {
                Thread.sleep(100);
                busy = false;
                for (Thread w : workers) busy |= w.isAlive();
                int pct = (int) (done.get() * 100 / total);
                if (pct != last) {
                    last = pct;
                    job.percent = pct;
                    Listener l = listener;
                    if (l != null && current == job) l.progress(pct);
                }
                long now = System.currentTimeMillis();
                if (now - shown > 500 && job.stop == null && current == job) {
                    shown = now;
                    manager().notify(PROGRESS_ID, progressNote(pct));
                }
            }
            if (job.stop == null) {
                if (failed[0] != null) throw failed[0];
                if (done.get() != total) throw new Exception("Download was cut off");
                join(count);
            }
        } catch (Exception e) {
            error = e.getMessage() != null ? e.getMessage() : "Download failed";
        } finally {
            if (lock.isHeld()) lock.release();
        }
        if (job.stop != null) { result = job.stop; error = null; }
        else if (error != null) result = "error";
        final String state = result;
        final String message = error;
        new Handler(Looper.getMainLooper()).post(() -> finish(job, state, message));
    }

    private static HttpURLConnection open(String url, String range) throws Exception {
        HttpURLConnection con = (HttpURLConnection) new URL(url).openConnection();
        con.setConnectTimeout(20000);
        con.setReadTimeout(30000);
        if (range != null) con.setRequestProperty("Range", range);
        return con;
    }

    // Downloads one piece of the file, continuing from what is already saved.
    private void fetch(Job job, String url, File file, long from, long size, boolean ranged,
                       AtomicLong done, Exception[] failed) throws Exception {
        long have = file.length();
        if (ranged && have >= size) return;
        if (!ranged && have > 0) { done.addAndGet(-have); have = 0; }
        HttpURLConnection con = open(url, ranged ? "bytes=" + (from + have) + "-" + (from + size - 1) : null);
        try {
            int code = con.getResponseCode();
            if (code != (ranged ? 206 : 200)) throw new Exception("Server answered " + code);
            if (job.stop != null) return;
            try (InputStream in = con.getInputStream(); OutputStream out = new FileOutputStream(file, have > 0)) {
                byte[] buf = new byte[65536];
                int n;
                while ((n = in.read(buf)) != -1) {
                    if (job.stop != null || failed[0] != null) break;
                    out.write(buf, 0, n);
                    done.addAndGet(n);
                }
            }
        } finally {
            con.disconnect();
        }
    }

    // Glues the pieces together into the finished APK.
    private void join(int count) throws Exception {
        File whole = new File(getCacheDir(), "update.apk.tmp");
        try (OutputStream out = new FileOutputStream(whole)) {
            byte[] buf = new byte[65536];
            for (int i = 0; i < count; i++) {
                try (InputStream in = new FileInputStream(part(this, i))) {
                    int n;
                    while ((n = in.read(buf)) != -1) out.write(buf, 0, n);
                }
            }
        }
        if (!whole.renameTo(apk(this))) throw new Exception("Could not save the file");
        deleteParts(this);
    }

    private void finish(Job job, String state, String error) {
        if (current != job) return; // a newer download took over
        current = null;
        if ("cancelled".equals(state)) deleteParts(this);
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