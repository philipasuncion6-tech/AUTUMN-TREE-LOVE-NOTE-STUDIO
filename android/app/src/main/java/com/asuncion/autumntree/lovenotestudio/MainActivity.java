package com.asuncion.autumntree.lovenotestudio;

import android.content.ContentValues;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.JavascriptInterface;

import com.getcapacitor.BridgeActivity;

import java.io.OutputStream;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getBridge().getWebView().addJavascriptInterface(
            new AndroidDownloader(), "AndroidDownloader"
        );
    }

    public class AndroidDownloader {
        private Uri pendingUri;
        private OutputStream pendingOutput;
        private long bytesWritten = 0;

        @JavascriptInterface
        public synchronized String startSave(String fileName) {
            try {
                abortSave();
                if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
                    return "ERROR: Android 10 or newer is required for this save method.";
                }
                String safeName = (fileName == null || fileName.trim().isEmpty())
                    ? "Autumn-Tree-Love-Note.mp4" : fileName.replaceAll("[^A-Za-z0-9._-]", "_");
                ContentValues values = new ContentValues();
                values.put(MediaStore.Downloads.DISPLAY_NAME, safeName);
                values.put(MediaStore.Downloads.MIME_TYPE, "video/mp4");
                values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                values.put(MediaStore.Downloads.IS_PENDING, 1);

                pendingUri = getContentResolver().insert(
                    MediaStore.Downloads.EXTERNAL_CONTENT_URI, values
                );
                if (pendingUri == null) return "ERROR: Could not create Downloads file.";

                pendingOutput = getContentResolver().openOutputStream(pendingUri, "w");
                if (pendingOutput == null) {
                    abortSave();
                    return "ERROR: Could not open Downloads file.";
                }
                bytesWritten = 0;
                return "OK";
            } catch (Exception e) {
                abortSave();
                return "ERROR: " + e.getMessage();
            }
        }

        @JavascriptInterface
        public synchronized String appendBase64Chunk(String base64Chunk) {
            try {
                if (pendingOutput == null || pendingUri == null) {
                    return "ERROR: No MP4 save is currently open.";
                }
                byte[] bytes = Base64.decode(base64Chunk, Base64.DEFAULT);
                pendingOutput.write(bytes);
                bytesWritten += bytes.length;
                return "OK";
            } catch (Exception e) {
                return "ERROR: " + e.getMessage();
            }
        }

        @JavascriptInterface
        public synchronized String finishSave() {
            try {
                if (pendingOutput == null || pendingUri == null) {
                    return "ERROR: No MP4 file is open.";
                }
                pendingOutput.flush();
                pendingOutput.close();
                pendingOutput = null;

                ContentValues values = new ContentValues();
                values.put(MediaStore.Downloads.IS_PENDING, 0);
                int updated = getContentResolver().update(pendingUri, values, null, null);
                if (updated <= 0) {
                    abortSave();
                    return "ERROR: Android could not finalize the Downloads file.";
                }

                long finalSize = bytesWritten;
                pendingUri = null;
                bytesWritten = 0;
                return "OK:" + finalSize;
            } catch (Exception e) {
                abortSave();
                return "ERROR: " + e.getMessage();
            }
        }

        @JavascriptInterface
        public synchronized void abortSave() {
            try {
                if (pendingOutput != null) pendingOutput.close();
            } catch (Exception ignored) {}
            pendingOutput = null;
            if (pendingUri != null) {
                try {
                    getContentResolver().delete(pendingUri, null, null);
                } catch (Exception ignored) {}
            }
            pendingUri = null;
            bytesWritten = 0;
        }
    }
}
