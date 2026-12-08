package com.rustrush.app

import android.annotation.SuppressLint
import android.app.Activity
import android.app.PendingIntent
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.speech.tts.TextToSpeech
import android.util.Base64
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.InetAddress
import java.net.ServerSocket
import java.net.URL
import java.net.URLDecoder
import java.net.URLEncoder
import java.security.MessageDigest
import java.security.SecureRandom
import java.util.Locale

class MainActivity : Activity() {

    private var webView: WebView? = null
    private var pendingTab: String = ""
    private var tts: TextToSpeech? = null
    @Volatile private var ttsReady: Boolean = false

    @SuppressLint("SetJavaScriptEnabled")
    @Suppress("DEPRECATION")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        pendingTab = intent?.getStringExtra("open_tab").orEmpty()

        tts = TextToSpeech(this) { status ->
            if (status == TextToSpeech.SUCCESS) {
                ttsReady = true
                tts?.language = Locale("ru", "RU")
            }
        }

        window.statusBarColor = Color.parseColor("#0C0D12")
        window.navigationBarColor = Color.parseColor("#0C0D12")

        val wv = WebView(this).apply {
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
            setBackgroundColor(Color.parseColor("#0C0D12"))
            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                allowFileAccess = true
                cacheMode = WebSettings.LOAD_NO_CACHE
            }
            webViewClient = WebViewClient()
            addJavascriptInterface(RustBridge(), "RustBridge")
            loadUrl("file:///android_asset/www/index.html")
        }
        webView = wv
        setContentView(wv)
        handleInstallIntent(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        val tab = intent.getStringExtra("open_tab").orEmpty()
        if (tab.isNotBlank()) {
            webView?.evaluateJavascript("window.selectRustTab && window.selectRustTab('$tab');", null)
        }
        handleInstallIntent(intent)
    }

    @Suppress("DEPRECATION")
    private fun handleInstallIntent(intent: Intent?) {
        if (intent?.action != "com.rustrush.app.INSTALL_COMPLETE") return
        val status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, -1)
        if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            val confirmIntent = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                intent.getParcelableExtra(Intent.EXTRA_INTENT, Intent::class.java)
            } else {
                intent.getParcelableExtra(Intent.EXTRA_INTENT)
            }
            if (confirmIntent != null) startActivity(confirmIntent)
        }
    }

    @Deprecated("Deprecated in Java")
    @Suppress("DEPRECATION")
    override fun onBackPressed() {
        val wv = webView
        if (wv != null) {
            wv.evaluateJavascript("window.handleBack && window.handleBack()") { res ->
                if (res != "true") {
                    super.onBackPressed()
                }
            }
        } else {
            super.onBackPressed()
        }
    }

    override fun onDestroy() {
        try {
            tts?.stop()
            tts?.shutdown()
        } catch (_: Exception) {}
        tts = null
        ttsReady = false
        webView?.let { wv ->
            (wv.parent as? ViewGroup)?.removeView(wv)
            wv.removeJavascriptInterface("RustBridge")
            wv.destroy()
        }
        webView = null
        super.onDestroy()
    }

    inner class RustBridge {
        private val prefs by lazy {
            getSharedPreferences("rustrush_state", Context.MODE_PRIVATE)
        }

        @JavascriptInterface
        fun loadProgress(): String = prefs.getString("progress_json", "{}") ?: "{}"

        @JavascriptInterface
        fun saveProgress(json: String) {
            prefs.edit().putString("progress_json", json).apply()
        }

        @JavascriptInterface
        fun copyText(text: String): Boolean {
            return try {
                val cm = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                cm.setPrimaryClip(ClipData.newPlainText("RustRush", text))
                true
            } catch (_: Exception) {
                false
            }
        }

        @JavascriptInterface
        fun openExternalUrl(url: String) {
            runOnUiThread {
                try {
                    startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                } catch (_: Exception) {}
            }
        }

        @JavascriptInterface
        fun openGeminiAppOrWeb() {
            runOnUiThread {
                val intent = packageManager.getLaunchIntentForPackage("com.google.android.apps.bard")
                    ?: Intent(Intent.ACTION_VIEW, Uri.parse("https://gemini.google.com"))
                try {
                    startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                } catch (_: Exception) {}
            }
        }

        @JavascriptInterface
        fun checkUpdates(repoSlug: String): String {
            return try {
                val url = URL("https://api.github.com/repos/$repoSlug/releases/latest")
                val conn = (url.openConnection() as HttpURLConnection).apply {
                    requestMethod = "GET"
                    connectTimeout = 7000
                    readTimeout = 7000
                    setRequestProperty("Accept", "application/vnd.github+json")
                    setRequestProperty("User-Agent", "RustRush-Android")
                }
                val code = conn.responseCode
                if (code !in 200..299) {
                    return JSONObject().apply {
                        put("ok", false)
                        put("message", "GitHub API вернул $code")
                    }.toString()
                }
                val json = JSONObject(conn.inputStream.bufferedReader().readText())
                val tag = json.optString("tag_name", "").trim()
                val remoteVer = tag.removePrefix("v").removePrefix("V")
                val curVer = packageManager.getPackageInfo(packageName, 0).versionName ?: "2.0.0"
                var apkUrl = ""
                val assets = json.optJSONArray("assets")
                if (assets != null) {
                    for (i in 0 until assets.length()) {
                        val a = assets.getJSONObject(i)
                        if (a.optString("name", "").endsWith(".apk", ignoreCase = true)) {
                            apkUrl = a.optString("browser_download_url", "")
                            break
                        }
                    }
                }
                val hasUpd = isNewerVer(remoteVer, curVer)
                JSONObject().apply {
                    put("ok", true)
                    put("currentVersion", curVer)
                    put("latestVersion", remoteVer.ifEmpty { tag })
                    put("hasUpdate", hasUpd)
                    put("apkUrl", apkUrl)
                }.toString()
            } catch (e: Exception) {
                JSONObject().apply {
                    put("ok", false)
                    put("message", "Ошибка проверки: ${e.message ?: "нет сети"}")
                }.toString()
            }
        }

        @JavascriptInterface
        fun installUpdate(apkUrl: String): String {
            if (!apkUrl.startsWith("https://")) {
                return JSONObject().apply { put("ok", false); put("message", "Неверная ссылка") }.toString()
            }
            return try {
                val outFile = File(cacheDir, "rustrush-update.apk")
                val conn = (URL(apkUrl).openConnection() as HttpURLConnection).apply {
                    instanceFollowRedirects = true
                    connectTimeout = 10000
                    readTimeout = 30000
                    setRequestProperty("User-Agent", "RustRush-Android")
                }
                conn.inputStream.use { input -> FileOutputStream(outFile).use { output -> input.copyTo(output) } }
                val pi = packageManager.packageInstaller
                val params = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL)
                val sessionId = pi.createSession(params)
                val session = pi.openSession(sessionId)
                session.openWrite("base.apk", 0, outFile.length()).use { out ->
                    outFile.inputStream().use { it.copyTo(out) }
                    session.fsync(out)
                }
                val callbackIntent = Intent(this@MainActivity, MainActivity::class.java).apply {
                    action = "com.rustrush.app.INSTALL_COMPLETE"
                }
                val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) PendingIntent.FLAG_MUTABLE else PendingIntent.FLAG_UPDATE_CURRENT
                val pending = PendingIntent.getActivity(this@MainActivity, 202, callbackIntent, flags)
                session.commit(pending.intentSender)
                JSONObject().apply { put("ok", true); put("message", "Загружен! Подтверди установку.") }.toString()
            } catch (_: Exception) {
                openExternalUrl(apkUrl)
                JSONObject().apply { put("ok", true); put("message", "Открыл загрузку APK в браузере.") }.toString()
            }
        }

        private fun isNewerVer(remote: String, current: String): Boolean {
            val r = remote.split(".").mapNotNull { it.toIntOrNull() }
            val c = current.split(".").mapNotNull { it.toIntOrNull() }
            for (i in 0 until maxOf(r.size, c.size)) {
                val rv = r.getOrElse(i) { 0 }
                val cv = c.getOrElse(i) { 0 }
                if (rv > cv) return true
                if (rv < cv) return false
            }
            return false
        }

        @JavascriptInterface
        fun runRustCode(code: String): String {
            return try {
                val conn = (URL("https://play.rust-lang.org/execute").openConnection() as HttpURLConnection).apply {
                    requestMethod = "POST"
                    connectTimeout = 12000
                    readTimeout = 20000
                    doOutput = true
                    setRequestProperty("Content-Type", "application/json; charset=UTF-8")
                    setRequestProperty("Accept", "application/json")
                }
                val payload = JSONObject().apply {
                    put("channel", "stable")
                    put("mode", "debug")
                    put("edition", "2021")
                    put("crateType", "bin")
                    put("tests", false)
                    put("code", code)
                }.toString()
                conn.outputStream.use { it.write(payload.toByteArray(Charsets.UTF_8)) }

                val httpCode = conn.responseCode
                val raw = (if (httpCode in 200..299) conn.inputStream else conn.errorStream)
                    ?.bufferedReader()?.readText().orEmpty()
                if (httpCode !in 200..299 || raw.isBlank()) {
                    return JSONObject().apply {
                        put("ok", false)
                        put("offline", false)
                        put("message", "Сервер Rust Playground вернул HTTP $httpCode")
                    }.toString()
                }
                val res = JSONObject(raw)
                JSONObject().apply {
                    put("ok", true)
                    put("success", res.optBoolean("success", false))
                    put("stdout", res.optString("stdout", ""))
                    put("stderr", res.optString("stderr", ""))
                }.toString()
            } catch (e: Exception) {
                JSONObject().apply {
                    put("ok", false)
                    put("offline", true)
                    put("message", "Нет доступа к play.rust-lang.org (${e.message ?: "offline"}) — проверяю локально.")
                }.toString()
            }
        }

        @JavascriptInterface
        fun askAiMentor(apiKey: String, contextText: String, question: String): String {
            val key = apiKey.trim()
            if (key.isEmpty()) {
                return JSONObject().apply {
                    put("ok", false)
                    put("message", "Вставь бесплатный API-ключ Google AI Studio или нажми «Открыть Gemini» (текст вопроса скопируется сам).")
                }.toString()
            }
            return try {
                val url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" +
                    URLEncoder.encode(key, "UTF-8")
                val conn = (URL(url).openConnection() as HttpURLConnection).apply {
                    requestMethod = "POST"
                    connectTimeout = 15000
                    readTimeout = 25000
                    doOutput = true
                    setRequestProperty("Content-Type", "application/json; charset=UTF-8")
                }
                val prompt = buildString {
                    append("Ты — крутой наставник RustRush (как в JavaRush и Duolingo).\n")
                    append("Твоя главная фишка: если ученик тупит над задачей, НЕ вываливай готовое решение сразу! Подсказывай потихоньку — сначала направь мысль или объясни ошибку rustc, покажи только маленький фрагмент, дай дойти самому (если он прямо не попросил полный код).\n\n")
                    if (contextText.isNotBlank()) {
                        append("Контекст задачи и кода:\n").append(contextText).append("\n\n")
                    }
                    append("Вопрос ученика:\n").append(question)
                }
                val body = JSONObject().apply {
                    put("contents", JSONArray().put(JSONObject().apply {
                        put("parts", JSONArray().put(JSONObject().apply { put("text", prompt) }))
                    }))
                }.toString()
                conn.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }

                val code = conn.responseCode
                val raw = (if (code in 200..299) conn.inputStream else conn.errorStream)
                    ?.bufferedReader()?.readText().orEmpty()
                if (code !in 200..299) {
                    JSONObject().apply {
                        put("ok", false)
                        put("message", "Ошибка Gemini ($code). Проверь API-ключ.")
                    }.toString()
                } else {
                    val text = JSONObject(raw).optJSONArray("candidates")
                        ?.optJSONObject(0)
                        ?.optJSONObject("content")
                        ?.optJSONArray("parts")
                        ?.optJSONObject(0)
                        ?.optString("text", "")
                        .orEmpty()
                    JSONObject().apply {
                        put("ok", text.isNotBlank())
                        put("text", text.ifBlank { "Пустой ответ от ИИ" })
                    }.toString()
                }
            } catch (e: Exception) {
                JSONObject().apply {
                    put("ok", false)
                    put("message", "Ошибка сети: ${e.message}")
                }.toString()
            }
        }

        @JavascriptInterface
        fun consumeInitialTab(): String {
            val t = pendingTab
            pendingTab = ""
            return t
        }

        @JavascriptInterface
        fun hasNotificationPermission(): Boolean =
            SprintReminderReceiver.hasNotifyPermission(this@MainActivity)

        @JavascriptInterface
        fun requestNotificationPermission() {
            runOnUiThread {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    requestPermissions(arrayOf(android.Manifest.permission.POST_NOTIFICATIONS), 701)
                }
            }
        }

        @JavascriptInterface
        fun configureDailyReminder(enabled: Boolean, hour: Int, minute: Int): String {
            return try {
                SprintReminderReceiver.scheduleDaily(this@MainActivity, enabled, hour, minute)
                val msg = if (enabled) {
                    String.format("Напоминания включены на %02d:%02d каждый день 🔥", hour, minute)
                } else {
                    "Ежедневные напоминания отключены"
                }
                JSONObject().apply { put("ok", true); put("message", msg) }.toString()
            } catch (e: Exception) {
                JSONObject().apply { put("ok", false); put("message", "Ошибка: ${e.message}") }.toString()
            }
        }

        @JavascriptInterface
        fun sendTestSprintNotification() {
            val raw = prefs.getString("progress_json", "{}") ?: "{}"
            val state = try { JSONObject(raw) } catch (_: Exception) { JSONObject() }
            SprintReminderReceiver.showSprintNotification(this@MainActivity, state)
        }

        private fun resolveAsync(reqId: Int, payload: JSONObject) {
            val js = "window.__androidAsyncResolve && window.__androidAsyncResolve($reqId, ${JSONObject.quote(payload.toString())});"
            runOnUiThread { webView?.evaluateJavascript(js, null) }
        }

        private fun loadGoogleAuthJson(): JSONObject {
            val raw = prefs.getString("google_auth_json", "{}") ?: "{}"
            return try { JSONObject(raw) } catch (_: Exception) { JSONObject() }
        }

        private fun saveGoogleAuthJson(obj: JSONObject) {
            prefs.edit().putString("google_auth_json", obj.toString()).apply()
        }

        private fun randomUrlSafeToken(bytesLen: Int = 32): String {
            val buf = ByteArray(bytesLen)
            SecureRandom().nextBytes(buf)
            return Base64.encodeToString(buf, Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING)
        }

        private fun sha256Base64Url(text: String): String {
            val digest = MessageDigest.getInstance("SHA-256").digest(text.toByteArray(Charsets.UTF_8))
            return Base64.encodeToString(digest, Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING)
        }

        private fun exchangeGoogleToken(formBody: String): Pair<Boolean, String> {
            return try {
                val conn = (URL("https://oauth2.googleapis.com/token").openConnection() as HttpURLConnection).apply {
                    requestMethod = "POST"
                    connectTimeout = 15000
                    readTimeout = 20000
                    doOutput = true
                    setRequestProperty("Content-Type", "application/x-www-form-urlencoded; charset=UTF-8")
                }
                conn.outputStream.use { it.write(formBody.toByteArray(Charsets.UTF_8)) }
                val code = conn.responseCode
                val raw = (if (code in 200..299) conn.inputStream else conn.errorStream)
                    ?.bufferedReader()?.readText().orEmpty()
                (code in 200..299) to raw
            } catch (e: Exception) {
                false to (e.message ?: "Ошибка сети OAuth")
            }
        }

        private fun ensureValidGoogleToken(): Pair<JSONObject?, String?> {
            val st = loadGoogleAuthJson()
            val access = st.optString("accessToken", "")
            val refresh = st.optString("refreshToken", "")
            if (access.isEmpty() && refresh.isEmpty()) {
                return null to "Google-аккаунт не подключён."
            }
            val expiresAt = st.optLong("expiresAtMs", 0L)
            if (access.isNotEmpty() && System.currentTimeMillis() + 60_000L < expiresAt) {
                return st to null
            }
            if (refresh.isEmpty()) {
                return null to "Сессия истекла — войди через Google ещё раз."
            }
            val cid = st.optString("clientId", "").trim()
            val csec = st.optString("clientSecret", "").trim()
            val form = buildString {
                append("client_id=").append(URLEncoder.encode(cid, "UTF-8"))
                append("&refresh_token=").append(URLEncoder.encode(refresh, "UTF-8"))
                append("&grant_type=refresh_token")
                if (csec.isNotEmpty()) append("&client_secret=").append(URLEncoder.encode(csec, "UTF-8"))
            }
            val (ok, raw) = exchangeGoogleToken(form)
            if (!ok) return null to "Не удалось обновить токен: $raw"
            val j = JSONObject(raw)
            val newTok = j.optString("access_token", "")
            if (newTok.isEmpty()) return null to "Google не выдал access_token."
            val expSec = j.optLong("expires_in", 3600L)
            st.put("accessToken", newTok)
            st.put("expiresAtMs", System.currentTimeMillis() + expSec * 1000L)
            saveGoogleAuthJson(st)
            return st to null
        }

        private fun findDriveProgressFileId(accessToken: String): Pair<String?, String?> {
            return try {
                val url = "https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=name%3D%27rustrush_progress.json%27&fields=files(id,name,modifiedTime)&pageSize=5"
                val conn = (URL(url).openConnection() as HttpURLConnection).apply {
                    requestMethod = "GET"
                    connectTimeout = 12000
                    readTimeout = 20000
                    setRequestProperty("Authorization", "Bearer $accessToken")
                }
                val code = conn.responseCode
                val raw = (if (code in 200..299) conn.inputStream else conn.errorStream)
                    ?.bufferedReader()?.readText().orEmpty()
                if (code !in 200..299) return null to "Drive list ($code): $raw"
                val files = JSONObject(raw).optJSONArray("files")
                val id = if (files != null && files.length() > 0) files.optJSONObject(0)?.optString("id", "") else ""
                id?.ifEmpty { null } to null
            } catch (e: Exception) {
                null to "Ошибка сети Drive: ${e.message}"
            }
        }

        @JavascriptInterface
        fun googleGetStatus(): String {
            val st = loadGoogleAuthJson()
            val signedIn = st.optString("accessToken", "").isNotEmpty() || st.optString("refreshToken", "").isNotEmpty()
            return JSONObject().apply {
                put("ok", true)
                put("signedIn", signedIn)
                put("email", st.optString("email", ""))
                put("name", st.optString("name", ""))
                put("clientId", st.optString("clientId", ""))
                put("hasClientSecret", st.optString("clientSecret", "").isNotEmpty())
                put("lastSyncMs", st.optLong("lastSyncMs", 0L))
            }.toString()
        }

        @JavascriptInterface
        fun googleSignOut(): String {
            val st = loadGoogleAuthJson()
            st.remove("accessToken")
            st.remove("refreshToken")
            st.remove("expiresAtMs")
            st.remove("email")
            st.remove("name")
            saveGoogleAuthJson(st)
            return JSONObject().apply { put("ok", true) }.toString()
        }

        @JavascriptInterface
        fun googleSignInAsync(reqId: Int, clientIdRaw: String, clientSecretRaw: String) {
            Thread {
                val st = loadGoogleAuthJson()
                val cid = clientIdRaw.trim().ifEmpty { st.optString("clientId", "").trim() }
                val csec = if (clientIdRaw.trim().isEmpty() && clientSecretRaw.trim().isEmpty()) {
                    st.optString("clientSecret", "").trim()
                } else {
                    clientSecretRaw.trim()
                }
                if (cid.isEmpty()) {
                    resolveAsync(reqId, JSONObject().apply {
                        put("ok", false)
                        put("message", "Вставь Google OAuth Client ID (Desktop app из Google Cloud Console).")
                    })
                    return@Thread
                }

                var server: ServerSocket? = null
                try {
                    server = ServerSocket(0, 4, InetAddress.getByName("127.0.0.1"))
                    server.soTimeout = 180_000
                    val port = server.localPort
                    val redirectUri = "http://127.0.0.1:$port"
                    val verifier = randomUrlSafeToken(32)
                    val challenge = sha256Base64Url(verifier)
                    val expectedState = randomUrlSafeToken(24)
                    val scopes = "https://www.googleapis.com/auth/drive.appdata https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/userinfo.profile"
                    val authUrl = "https://accounts.google.com/o/oauth2/v2/auth" +
                        "?client_id=" + URLEncoder.encode(cid, "UTF-8") +
                        "&redirect_uri=" + URLEncoder.encode(redirectUri, "UTF-8") +
                        "&response_type=code" +
                        "&scope=" + URLEncoder.encode(scopes, "UTF-8") +
                        "&code_challenge=" + URLEncoder.encode(challenge, "UTF-8") +
                        "&code_challenge_method=S256" +
                        "&access_type=offline&prompt=consent%20select_account" +
                        "&state=" + URLEncoder.encode(expectedState, "UTF-8")

                    openExternalUrl(authUrl)

                    var authCode = ""
                    var authErr = ""
                    val deadline = System.currentTimeMillis() + 180_000L
                    while (System.currentTimeMillis() < deadline) {
                        val sock = server.accept()
                        sock.soTimeout = 3000
                        val reqLine = sock.getInputStream().bufferedReader().readLine().orEmpty()
                        val path = reqLine.split(" ").getOrNull(1).orEmpty()
                        val qIdx = path.indexOf('?')
                        if (qIdx >= 0) {
                            var gotState = ""
                            val pairs = path.substring(qIdx + 1).split('&')
                            for (p in pairs) {
                                val kv = p.split('=', limit = 2)
                                val k = URLDecoder.decode(kv.getOrElse(0) { "" }, "UTF-8")
                                val v = URLDecoder.decode(kv.getOrElse(1) { "" }, "UTF-8")
                                when (k) {
                                    "code" -> authCode = v
                                    "error" -> authErr = v
                                    "state" -> gotState = v
                                }
                            }
                            val okState = gotState == expectedState
                            val html = if (authCode.isNotEmpty() && okState) {
                                "<!doctype html><html><meta charset='utf-8'><body style='background:#0b0c11;color:#f3f5fa;font-family:sans-serif;display:grid;place-items:center;height:100vh;margin:0;padding:20px;text-align:center'><div><h2>✅ Google-аккаунт подключён!</h2><p>Возвращайся в RustRush.</p></div></body></html>"
                            } else {
                                "<!doctype html><html><meta charset='utf-8'><body style='background:#0b0c11;color:#ffb0aa;font-family:sans-serif;display:grid;place-items:center;height:100vh;margin:0;padding:20px;text-align:center'><div><h2>❌ Вход отменён</h2><p>Вернись в RustRush.</p></div></body></html>"
                            }
                            val bodyBytes = html.toByteArray(Charsets.UTF_8)
                            val hdr = "HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: ${bodyBytes.size}\r\nConnection: close\r\n\r\n"
                            sock.getOutputStream().apply {
                                write(hdr.toByteArray(Charsets.UTF_8))
                                write(bodyBytes)
                                flush()
                            }
                            sock.close()
                            if (!okState && authCode.isNotEmpty()) {
                                authCode = ""
                                authErr = "Несовпадение OAuth state"
                            }
                            if (authCode.isNotEmpty() || authErr.isNotEmpty()) break
                        } else {
                            sock.getOutputStream().write("HTTP/1.1 204 No Content\r\nConnection: close\r\n\r\n".toByteArray())
                            sock.close()
                        }
                    }

                    runOnUiThread {
                        try {
                            startActivity(Intent(this@MainActivity, MainActivity::class.java).addFlags(
                                Intent.FLAG_ACTIVITY_REORDER_TO_FRONT or Intent.FLAG_ACTIVITY_SINGLE_TOP
                            ))
                        } catch (_: Exception) {}
                    }

                    if (authCode.isEmpty()) {
                        resolveAsync(reqId, JSONObject().apply {
                            put("ok", false)
                            put("message", if (authErr.isNotEmpty()) "Ошибка Google входа: $authErr" else "Время ожидания входа истекло.")
                        })
                        return@Thread
                    }

                    val form = buildString {
                        append("code=").append(URLEncoder.encode(authCode, "UTF-8"))
                        append("&client_id=").append(URLEncoder.encode(cid, "UTF-8"))
                        append("&redirect_uri=").append(URLEncoder.encode(redirectUri, "UTF-8"))
                        append("&grant_type=authorization_code")
                        append("&code_verifier=").append(URLEncoder.encode(verifier, "UTF-8"))
                        if (csec.isNotEmpty()) append("&client_secret=").append(URLEncoder.encode(csec, "UTF-8"))
                    }
                    val (tokOk, tokRaw) = exchangeGoogleToken(form)
                    if (!tokOk) {
                        resolveAsync(reqId, JSONObject().apply {
                            put("ok", false)
                            put("message", "Ошибка обмена токена: $tokRaw")
                        })
                        return@Thread
                    }
                    val tj = JSONObject(tokRaw)
                    val access = tj.optString("access_token", "")
                    if (access.isEmpty()) {
                        resolveAsync(reqId, JSONObject().apply { put("ok", false); put("message", "Пустой access_token") })
                        return@Thread
                    }
                    val refresh = tj.optString("refresh_token", "").ifEmpty { st.optString("refreshToken", "") }
                    val expSec = tj.optLong("expires_in", 3600L)

                    var email = ""
                    var name = ""
                    try {
                        val uConn = (URL("https://www.googleapis.com/oauth2/v2/userinfo").openConnection() as HttpURLConnection).apply {
                            requestMethod = "GET"
                            connectTimeout = 10000
                            readTimeout = 10000
                            setRequestProperty("Authorization", "Bearer $access")
                        }
                        if (uConn.responseCode in 200..299) {
                            val uj = JSONObject(uConn.inputStream.bufferedReader().readText())
                            email = uj.optString("email", "")
                            name = uj.optString("name", "")
                        }
                    } catch (_: Exception) {}

                    val nextAuth = JSONObject().apply {
                        put("clientId", cid)
                        put("clientSecret", csec)
                        put("accessToken", access)
                        put("refreshToken", refresh)
                        put("expiresAtMs", System.currentTimeMillis() + expSec * 1000L)
                        put("email", email)
                        put("name", name)
                        put("lastSyncMs", st.optLong("lastSyncMs", 0L))
                    }
                    saveGoogleAuthJson(nextAuth)
                    resolveAsync(reqId, JSONObject().apply {
                        put("ok", true)
                        put("email", email)
                        put("name", name)
                    })
                } catch (e: Exception) {
                    resolveAsync(reqId, JSONObject().apply {
                        put("ok", false)
                        put("message", "Ошибка OAuth: ${e.message}")
                    })
                } finally {
                    try { server?.close() } catch (_: Exception) {}
                }
            }.start()
        }

        @JavascriptInterface
        fun googlePullProgressAsync(reqId: Int) {
            Thread {
                val (st, err) = ensureValidGoogleToken()
                if (st == null) {
                    resolveAsync(reqId, JSONObject().apply { put("ok", false); put("message", err ?: "Не авторизован") })
                    return@Thread
                }
                val token = st.optString("accessToken", "")
                val email = st.optString("email", "")
                val (fileId, listErr) = findDriveProgressFileId(token)
                if (listErr != null) {
                    resolveAsync(reqId, JSONObject().apply { put("ok", false); put("message", listErr) })
                    return@Thread
                }
                if (fileId == null) {
                    resolveAsync(reqId, JSONObject().apply { put("ok", true); put("found", false); put("email", email) })
                    return@Thread
                }
                try {
                    val conn = (URL("https://www.googleapis.com/drive/v3/files/$fileId?alt=media").openConnection() as HttpURLConnection).apply {
                        requestMethod = "GET"
                        connectTimeout = 12000
                        readTimeout = 20000
                        setRequestProperty("Authorization", "Bearer $token")
                    }
                    val code = conn.responseCode
                    val raw = (if (code in 200..299) conn.inputStream else conn.errorStream)
                        ?.bufferedReader()?.readText().orEmpty()
                    if (code in 200..299) {
                        resolveAsync(reqId, JSONObject().apply {
                            put("ok", true)
                            put("found", true)
                            put("dataJson", raw)
                            put("email", email)
                        })
                    } else {
                        resolveAsync(reqId, JSONObject().apply { put("ok", false); put("message", "Drive read ($code): $raw") })
                    }
                } catch (e: Exception) {
                    resolveAsync(reqId, JSONObject().apply { put("ok", false); put("message", "Ошибка Drive: ${e.message}") })
                }
            }.start()
        }

        @JavascriptInterface
        fun googlePushProgressAsync(reqId: Int, rawJson: String) {
            Thread {
                val (st, err) = ensureValidGoogleToken()
                if (st == null) {
                    resolveAsync(reqId, JSONObject().apply { put("ok", false); put("message", err ?: "Не авторизован") })
                    return@Thread
                }
                val token = st.optString("accessToken", "")
                val email = st.optString("email", "")
                val (existingId, listErr) = findDriveProgressFileId(token)
                if (listErr != null) {
                    resolveAsync(reqId, JSONObject().apply { put("ok", false); put("message", listErr) })
                    return@Thread
                }
                try {
                    val code: Int
                    val respText: String
                    if (existingId != null) {
                        val conn = (URL("https://www.googleapis.com/upload/drive/v3/files/$existingId?uploadType=media").openConnection() as HttpURLConnection).apply {
                            requestMethod = "PATCH"
                            connectTimeout = 12000
                            readTimeout = 20000
                            doOutput = true
                            setRequestProperty("Authorization", "Bearer $token")
                            setRequestProperty("Content-Type", "application/json; charset=UTF-8")
                        }
                        conn.outputStream.use { it.write(rawJson.toByteArray(Charsets.UTF_8)) }
                        code = conn.responseCode
                        respText = (if (code in 200..299) conn.inputStream else conn.errorStream)?.bufferedReader()?.readText().orEmpty()
                    } else {
                        val boundary = "rustrush_sync_boundary_350"
                        val meta = """{"name":"rustrush_progress.json","parents":["appDataFolder"]}"""
                        val body = "--$boundary\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n$meta\r\n" +
                            "--$boundary\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n$rawJson\r\n--$boundary--"
                        val conn = (URL("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart").openConnection() as HttpURLConnection).apply {
                            requestMethod = "POST"
                            connectTimeout = 12000
                            readTimeout = 20000
                            doOutput = true
                            setRequestProperty("Authorization", "Bearer $token")
                            setRequestProperty("Content-Type", "multipart/related; boundary=$boundary")
                        }
                        conn.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
                        code = conn.responseCode
                        respText = (if (code in 200..299) conn.inputStream else conn.errorStream)?.bufferedReader()?.readText().orEmpty()
                    }
                    if (code in 200..299) {
                        val syncMs = System.currentTimeMillis()
                        st.put("lastSyncMs", syncMs)
                        saveGoogleAuthJson(st)
                        resolveAsync(reqId, JSONObject().apply {
                            put("ok", true)
                            put("lastSyncMs", syncMs)
                            put("email", email)
                        })
                    } else {
                        resolveAsync(reqId, JSONObject().apply { put("ok", false); put("message", "Drive upload ($code): $respText") })
                    }
                } catch (e: Exception) {
                    resolveAsync(reqId, JSONObject().apply { put("ok", false); put("message", "Ошибка загрузки Drive: ${e.message}") })
                }
            }.start()
        }

        @JavascriptInterface
        fun testAiKeyAsync(reqId: Int, apiKey: String) {
            Thread {
                val key = apiKey.trim()
                if (key.isEmpty()) {
                    resolveAsync(reqId, JSONObject().apply {
                        put("ok", false)
                        put("message", "Ключ пустой. Получи бесплатный ключ на aistudio.google.com/apikey")
                    })
                    return@Thread
                }
                try {
                    val url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" +
                        URLEncoder.encode(key, "UTF-8")
                    val conn = (URL(url).openConnection() as HttpURLConnection).apply {
                        requestMethod = "POST"
                        connectTimeout = 12000
                        readTimeout = 20000
                        doOutput = true
                        setRequestProperty("Content-Type", "application/json; charset=UTF-8")
                    }
                    val body = """{"contents":[{"parts":[{"text":"Ответь одним словом: OK"}]}]}"""
                    conn.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
                    val code = conn.responseCode
                    if (code in 200..299) {
                        resolveAsync(reqId, JSONObject().apply {
                            put("ok", true)
                            put("message", "✅ Бесплатный Gemini API-ключ работает! ИИ-наставник готов.")
                        })
                    } else {
                        val raw = conn.errorStream?.bufferedReader()?.readText().orEmpty()
                        resolveAsync(reqId, JSONObject().apply {
                            put("ok", false)
                            put("message", "❌ Ключ не подошёл ($code): $raw")
                        })
                    }
                } catch (e: Exception) {
                    resolveAsync(reqId, JSONObject().apply {
                        put("ok", false)
                        put("message", "❌ Ошибка сети: ${e.message}")
                    })
                }
            }.start()
        }

        @JavascriptInterface
        fun lanSyncPushAsync(reqId: Int, targetUrlRaw: String, localProgressJson: String) {
            Thread {
                val targetUrl = targetUrlRaw.trim()
                if (!targetUrl.startsWith("http://") && !targetUrl.startsWith("https://")) {
                    resolveAsync(reqId, JSONObject().apply {
                        put("ok", false)
                        put("message", "Вставь Wi-Fi ссылку с ПК (вида http://192.168.x.x:47535/sync?pin=...)")
                    })
                    return@Thread
                }
                try {
                    val conn = (URL(targetUrl).openConnection() as HttpURLConnection).apply {
                        requestMethod = "POST"
                        connectTimeout = 5000
                        readTimeout = 8000
                        doOutput = true
                        setRequestProperty("Content-Type", "application/json; charset=UTF-8")
                        setRequestProperty("Accept", "application/json")
                    }
                    conn.outputStream.use { it.write(localProgressJson.toByteArray(Charsets.UTF_8)) }
                    val code = conn.responseCode
                    val raw = (if (code in 200..299) conn.inputStream else conn.errorStream)
                        ?.bufferedReader()?.readText().orEmpty()
                    if (code in 200..299 && raw.trim().startsWith("{")) {
                        prefs.edit().putString("progress_json", raw).apply()
                        resolveAsync(reqId, JSONObject().apply {
                            put("ok", true)
                            put("mergedJson", raw)
                        })
                    } else {
                        resolveAsync(reqId, JSONObject().apply {
                            put("ok", false)
                            put("message", "ПК ответил ($code): $raw")
                        })
                    }
                } catch (e: Exception) {
                    resolveAsync(reqId, JSONObject().apply {
                        put("ok", false)
                        put("message", "Не удалось подключиться к ПК по Wi-Fi: ${e.message}. Проверь, что оба устройства в одной Wi-Fi сети и на ПК включён Wi-Fi мост.")
                    })
                }
            }.start()
        }

        @JavascriptInterface
        fun nativeTtsList(): String {
            if (!ttsReady) return "[]"
            val arr = JSONArray()
            try {
                val voices = tts?.voices?.filter { it.locale.language == "ru" }.orEmpty()
                    .sortedWith(compareByDescending<android.speech.tts.Voice> { !it.isNetworkConnectionRequired }
                        .thenByDescending { it.quality })
                for (v in voices) {
                    arr.put(JSONObject().apply {
                        put("name", v.name)
                        put("quality", v.quality)
                        put("network", v.isNetworkConnectionRequired)
                    })
                }
            } catch (_: Exception) {}
            return arr.toString()
        }

        @JavascriptInterface
        fun nativeTtsSpeak(text: String, rate: Float, voiceName: String) {
            if (!ttsReady) return
            runOnUiThread {
                try {
                    val engine = tts ?: return@runOnUiThread
                    val ruVoices = engine.voices?.filter { it.locale.language == "ru" }.orEmpty()
                    val picked = if (voiceName.isNotBlank()) {
                        ruVoices.firstOrNull { it.name == voiceName }
                    } else {
                        ruVoices.sortedWith(
                            compareByDescending<android.speech.tts.Voice> { it.quality }
                                .thenBy { it.isNetworkConnectionRequired }
                        ).firstOrNull()
                    }
                    if (picked != null) engine.voice = picked
                    engine.setPitch(0.98f)
                    engine.setSpeechRate(rate.coerceIn(0.6f, 2.0f))
                    engine.speak(text, TextToSpeech.QUEUE_FLUSH, null, "rr_vid_${System.currentTimeMillis()}")
                } catch (_: Exception) {}
            }
        }

        @JavascriptInterface
        fun nativeTtsStop() {
            try { tts?.stop() } catch (_: Exception) {}
        }

        @JavascriptInterface
        fun askAiTtsAsync(reqId: Int, apiKey: String, text: String, voiceName: String) {
            Thread {
                val key = apiKey.trim()
                if (key.isEmpty()) {
                    resolveAsync(reqId, JSONObject().apply {
                        put("ok", false)
                        put("needKey", true)
                        put("message", "Вставь бесплатный Gemini API-ключ в разделе «✦ ИИ», чтобы включить живой нейроголос.")
                    })
                    return@Thread
                }
                val cleanVoice = when (voiceName.trim()) {
                    "Puck", "Charon", "Kore", "Aoede", "Zephyr", "Fenrir", "Leda" -> voiceName.trim()
                    else -> "Puck"
                }
                try {
                    val url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=" +
                        URLEncoder.encode(key, "UTF-8")
                    val conn = (URL(url).openConnection() as HttpURLConnection).apply {
                        requestMethod = "POST"
                        connectTimeout = 15000
                        readTimeout = 30000
                        doOutput = true
                        setRequestProperty("Content-Type", "application/json; charset=UTF-8")
                    }
                    val spoken = "Озвучь текст по-русски дружелюбным, тёплым, живым и чётким голосом преподавателя программирования:\n${text.trim()}"
                    val body = JSONObject().apply {
                        put("contents", JSONArray().put(JSONObject().apply {
                            put("parts", JSONArray().put(JSONObject().apply { put("text", spoken) }))
                        }))
                        put("generationConfig", JSONObject().apply {
                            put("responseModalities", JSONArray().put("AUDIO"))
                            put("speechConfig", JSONObject().apply {
                                put("voiceConfig", JSONObject().apply {
                                    put("prebuiltVoiceConfig", JSONObject().apply {
                                        put("voiceName", cleanVoice)
                                    })
                                })
                            })
                        })
                    }.toString()
                    conn.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
                    val code = conn.responseCode
                    val raw = (if (code in 200..299) conn.inputStream else conn.errorStream)
                        ?.bufferedReader()?.readText().orEmpty()
                    if (code !in 200..299) {
                        resolveAsync(reqId, JSONObject().apply {
                            put("ok", false)
                            put("message", "Ошибка Gemini TTS ($code): $raw")
                        })
                    } else {
                        val inline = JSONObject(raw).optJSONArray("candidates")
                            ?.optJSONObject(0)
                            ?.optJSONObject("content")
                            ?.optJSONArray("parts")
                            ?.optJSONObject(0)
                            ?.optJSONObject("inlineData")
                        val b64 = inline?.optString("data", "").orEmpty()
                        val mime = inline?.optString("mimeType", "audio/L16;codec=pcm;rate=24000").orEmpty()
                        resolveAsync(reqId, JSONObject().apply {
                            put("ok", b64.isNotEmpty())
                            put("audioBase64", b64)
                            put("mimeType", mime)
                            if (b64.isEmpty()) put("message", "Gemini TTS не вернул аудио")
                        })
                    }
                } catch (e: Exception) {
                    resolveAsync(reqId, JSONObject().apply {
                        put("ok", false)
                        put("message", "Ошибка сети TTS: ${e.message}")
                    })
                }
            }.start()
        }
    }
}
