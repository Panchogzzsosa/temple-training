package mx.temple.training;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.Map;
import java.util.Set;
import org.json.JSONException;
import org.json.JSONObject;

public final class TempleActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String APP_PREFIX = "/temple/";
    private static final String START_URL = "https://" + HOST + APP_PREFIX + "index.html";
    private static final int PICK_PHOTO = 1;
    private static final int SAVE_EXPORT = 2;
    private static final Set<String> PHOTO_TYPES =
        Set.of("image/jpeg", "image/png", "image/webp", "image/avif");
    private static final String NO_NETWORK_POLICY = "default-src 'none'; script-src 'self'; "
        + "style-src 'self'; img-src 'self' blob:; manifest-src 'self'; worker-src 'none'; "
        + "base-uri 'none'; form-action 'none'";
    private FrameLayout root;
    private WebView appView;
    private ValueCallback<Uri[]> pendingPhoto;
    private String pendingExport;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        int surface = getColor(R.color.temple_surface);
        root = new FrameLayout(this);
        root.setBackgroundColor(surface);
        appView = new WebView(this);
        appView.setBackgroundColor(surface);
        getWindow().setDecorFitsSystemWindows(false);
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            Insets safe = insets.getInsets(WindowInsets.Type.systemBars()
                | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
            return WindowInsets.CONSUMED;
        });

        WebSettings settings = appView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setBuiltInZoomControls(true);
        settings.setDisplayZoomControls(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        // A new APK must always use its own bundled shell.
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        appView.setWebViewClient(new TempleWebClient());
        appView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                    FileChooserParams params) {
                if (!isShowingTemple() || pendingPhoto != null || params.isCaptureEnabled()
                    || params.getMode() != FileChooserParams.MODE_OPEN) return false;
                pendingPhoto = callback;
                Intent pickPhoto = new Intent(Intent.ACTION_OPEN_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("image/*")
                    .putExtra(Intent.EXTRA_LOCAL_ONLY, true)
                    .putExtra(Intent.EXTRA_MIME_TYPES, PHOTO_TYPES.toArray(new String[0]))
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                try {
                    startActivityForResult(pickPhoto, PICK_PHOTO);
                } catch (ActivityNotFoundException ignored) {
                    pendingPhoto = null;
                    callback.onReceiveValue(null);
                    showMessage("No encontramos un selector de imágenes.");
                }
                return true;
            }
        });
        appView.addJavascriptInterface(new DataExport(), "TempleAndroid");
        root.addView(appView, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);

        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBack);
        }
        if (state == null || appView.restoreState(state) == null) appView.loadUrl(START_URL);
    }

    private static boolean isAppOrigin(Uri url) {
        return "https".equals(url.getScheme()) && HOST.equals(url.getEncodedAuthority());
    }

    private boolean isShowingTemple() {
        String url = appView.getUrl();
        return url != null && (url.equals(START_URL) || url.startsWith(START_URL + "#"));
    }

    private void showMessage(String text) {
        Toast.makeText(this, text, Toast.LENGTH_SHORT).show();
    }

    // The bridge has one write-only operation. The page is bundled, and the CSP blocks frames.
    public final class DataExport {
        @JavascriptInterface
        public void exportJson(String json) {
            if (json == null || json.length() > 16_000_000) {
                runOnUiThread(() -> showMessage("La exportación supera el tamaño disponible."));
                return;
            }
            try {
                JSONObject content = new JSONObject(json);
                if (!content.has("training") || !content.has("wellness")) return;
            } catch (JSONException ignored) {
                return;
            }
            runOnUiThread(() -> openExportPicker(json));
        }
    }

    private void openExportPicker(String json) {
        if (isFinishing() || isDestroyed() || !isShowingTemple() || pendingExport != null) return;
        pendingExport = json;
        Intent saveDocument = new Intent(Intent.ACTION_CREATE_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE)
            .setType("application/json")
            .putExtra(Intent.EXTRA_LOCAL_ONLY, true)
            .putExtra(Intent.EXTRA_TITLE, "temple-" + LocalDate.now() + ".json")
            .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
        try {
            startActivityForResult(saveDocument, SAVE_EXPORT);
        } catch (ActivityNotFoundException ignored) {
            pendingExport = null;
            showMessage("No encontramos un lugar para guardar la exportación.");
        }
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
        if (uri != null && !"content".equals(uri.getScheme())) uri = null;
        if (request == PICK_PHOTO && pendingPhoto != null) {
            ValueCallback<Uri[]> callback = pendingPhoto;
            pendingPhoto = null;
            Uri accepted = null;
            try {
                String mime = uri == null ? null : getContentResolver().getType(uri);
                if (mime != null && PHOTO_TYPES.contains(mime)) accepted = uri;
                if (uri != null && accepted == null) {
                    showMessage("Elige una imagen JPG, PNG, WebP o AVIF.");
                }
            } catch (IllegalArgumentException | SecurityException ignored) {
                showMessage("No se pudo acceder a esa imagen.");
            }
            callback.onReceiveValue(accepted == null ? null : new Uri[] { accepted });
        } else if (request == SAVE_EXPORT && pendingExport != null) {
            String json = pendingExport;
            pendingExport = null;
            if (uri != null) saveExport(uri, json);
        }
    }

    private void saveExport(Uri uri, String json) {
        new Thread(() -> {
            String message;
            try (OutputStream output = getContentResolver().openOutputStream(uri, "wt")) {
                if (output == null) throw new IOException("No output from document picker");
                output.write(json.getBytes(StandardCharsets.UTF_8));
                message = "Exportación guardada.";
            } catch (IOException | SecurityException ignored) {
                message = "No se pudo guardar la exportación.";
            }
            final String result = message;
            runOnUiThread(() -> showMessage(result));
        }, "temple-export").start();
    }

    private static String mimeType(String path) {
        switch (path) {
            case "index.html": return "text/html";
            case "style.css": return "text/css";
            case "icon.svg": return "image/svg+xml";
            case "worker.js": return "text/javascript";
            case "temple.webmanifest": return "application/manifest+json";
            default: return path.matches("src/[a-z][a-z0-9-]*\\.mjs") ? "text/javascript" : null;
        }
    }

    private final class TempleWebClient extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            String path = url.getEncodedPath();
            if (isAppOrigin(url) && "GET".equals(request.getMethod())
                && path != null && path.startsWith(APP_PREFIX)) {
                String asset = path.substring(APP_PREFIX.length());
                if (asset.isEmpty()) asset = "index.html";
                String mime = mimeType(asset);
                if (mime != null) {
                    try {
                        return new WebResourceResponse(mime, "UTF-8", 200, "OK",
                            Map.of("Content-Security-Policy", NO_NETWORK_POLICY,
                                "X-Content-Type-Options", "nosniff", "Cache-Control", "no-store"),
                            getAssets().open(asset));
                    } catch (IOException ignored) {
                        // A missing asset follows the same path as an unrecognized URL.
                    }
                }
            }
            return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", Map.of(), null);
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            if (!request.isForMainFrame()) return true;
            if (isAppOrigin(url)) return false;
            String authority = url.getEncodedAuthority();
            String query = url.getEncodedQuery();
            if (request.hasGesture() && "https".equals(url.getScheme())
                && ("youtube.com".equals(authority) || "www.youtube.com".equals(authority))
                && "/watch".equals(url.getEncodedPath()) && query != null
                && query.matches("v=[a-zA-Z0-9_-]{11}")) {
                Intent openLink = new Intent(Intent.ACTION_VIEW, url);
                openLink.addCategory(Intent.CATEGORY_BROWSABLE);
                try {
                    startActivity(openLink);
                } catch (ActivityNotFoundException ignored) {
                    showMessage("No se encontró una app para abrir el enlace.");
                }
            }
            return true;
        }
    }

    private void goBack() {
        appView.evaluateJavascript(
            "(() => { const dialog = document.querySelector('dialog[open]'); "
                + "if (!dialog) return false; dialog.close(); return true; })()",
            result -> {
                if ("true".equals(result) || isFinishing() || isDestroyed()) return;
                if (appView.canGoBack()) appView.goBack();
                else finish();
            });
    }

    @Override
    public void onBackPressed() {
        goBack();
    }

    @Override
    protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        appView.saveState(state);
    }

    @Override
    protected void onPause() {
        appView.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        appView.onResume();
    }

    @Override
    protected void onDestroy() {
        if (pendingPhoto != null) pendingPhoto.onReceiveValue(null);
        root.removeView(appView);
        appView.destroy();
        super.onDestroy();
    }
}
