package mx.temple.training;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceError;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Button;
import android.widget.LinearLayout;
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
    private WebView playerView;
    private LinearLayout videoPanel;
    private View fullscreenVideo;
    private WebChromeClient.CustomViewCallback fullscreenCallback;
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
        settings.setBlockNetworkLoads(true);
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
        appView.addJavascriptInterface(new TempleBridge(), "TempleAndroid");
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

    // The bridged WebView serves bundled files only. The video WebView has no bridge.
    public final class TempleBridge {
        @JavascriptInterface
        public void playVideo(String videoId, String title) {
            if (videoId == null || !videoId.matches("[a-zA-Z0-9_-]{11}")) return;
            final String label = title != null && title.length() <= 120 ? title : "Video del ejercicio";
            runOnUiThread(() -> openVideoPlayer(videoId, label));
        }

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

    private void openVideoPlayer(String videoId, String title) {
        if (isFinishing() || isDestroyed() || !isShowingTemple() || playerView != null) return;
        final String playerUrl = "https://www.youtube-nocookie.com/embed/" + videoId + "?playsinline=1&hl=es";
        final int surface = getColor(R.color.temple_surface);
        videoPanel = new LinearLayout(this);
        videoPanel.setOrientation(LinearLayout.VERTICAL);
        videoPanel.setBackgroundColor(surface);
        Button close = new Button(this);
        close.setAllCaps(false);
        close.setText("‹  Volver a " + title);
        close.setOnClickListener(view -> closeVideoPlayer());
        videoPanel.addView(close, new LinearLayout.LayoutParams(-1, -2));

        playerView = new WebView(this);
        playerView.setBackgroundColor(surface);
        playerView.setContentDescription(title);
        WebSettings settings = playerView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        playerView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                return request.isForMainFrame() || !"https".equals(url.getScheme());
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (playerUrl.equals(request.getUrl().toString())) {
                    showMessage("El video necesita conexión. Regresa a la ficha para intentarlo otra vez.");
                }
            }
        });
        playerView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onShowCustomView(View view, CustomViewCallback callback) {
                if (fullscreenVideo != null) {
                    callback.onCustomViewHidden();
                    return;
                }
                fullscreenVideo = view;
                fullscreenCallback = callback;
                videoPanel.setVisibility(View.INVISIBLE);
                root.addView(view, new FrameLayout.LayoutParams(-1, -1));
            }

            @Override
            public void onHideCustomView() {
                closeFullscreenVideo();
            }
        });
        videoPanel.addView(playerView, new LinearLayout.LayoutParams(-1, 0, 1f));
        appView.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS);
        appView.setVisibility(View.INVISIBLE);
        root.addView(videoPanel, new FrameLayout.LayoutParams(-1, -1));
        close.requestFocus();
        // YouTube uses the WebView base URL as the Referer for this embedded player.
        String html = "<!doctype html><html lang=\"es\"><head>"
            + "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">"
            + "<meta name=\"referrer\" content=\"strict-origin-when-cross-origin\">"
            + "<style>body{margin:0;background:#101012;min-height:100vh;min-height:100dvh;"
            + "display:grid;place-items:center}iframe{border:0;width:100%;width:min(100%,calc(100dvh * 16 / 9));"
            + "height:auto;aspect-ratio:16/9;min-height:200px;background:black}</style></head><body>"
            + "<iframe title=\"Video del ejercicio\" allow=\"encrypted-media; picture-in-picture; fullscreen\" "
            + "allowfullscreen referrerpolicy=\"strict-origin-when-cross-origin\" src=\""
            + playerUrl.replace("&", "&amp;") + "\"></iframe></body></html>";
        playerView.loadDataWithBaseURL("https://" + getPackageName() + "/", html, "text/html", "UTF-8", null);
    }

    private void closeFullscreenVideo() {
        if (fullscreenVideo == null) return;
        root.removeView(fullscreenVideo);
        fullscreenVideo = null;
        WebChromeClient.CustomViewCallback callback = fullscreenCallback;
        fullscreenCallback = null;
        if (videoPanel != null) videoPanel.setVisibility(View.VISIBLE);
        callback.onCustomViewHidden();
    }

    private void closeVideoPlayer() {
        closeFullscreenVideo();
        if (playerView == null) return;
        WebView closing = playerView;
        playerView = null;
        closing.stopLoading();
        videoPanel.removeView(closing);
        root.removeView(videoPanel);
        videoPanel = null;
        closing.destroy();
        appView.setVisibility(View.VISIBLE);
        appView.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_AUTO);
        appView.requestFocus();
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
            case "icon.png": return "image/png";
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
            return !request.isForMainFrame() || !isAppOrigin(request.getUrl());
        }
    }

    private void goBack() {
        if (fullscreenVideo != null) {
            closeFullscreenVideo();
            return;
        }
        if (playerView != null) {
            closeVideoPlayer();
            return;
        }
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
        if (playerView != null) playerView.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        appView.onResume();
        if (playerView != null) playerView.onResume();
    }

    @Override
    protected void onDestroy() {
        if (pendingPhoto != null) pendingPhoto.onReceiveValue(null);
        closeVideoPlayer();
        root.removeView(appView);
        appView.destroy();
        super.onDestroy();
    }
}
