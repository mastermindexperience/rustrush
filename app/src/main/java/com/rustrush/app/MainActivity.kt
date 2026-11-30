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
import java.net.URL
import java.net.URLEncoder

class MainActivity : Activity() {

    private var webView: WebView? = null
    private var pendingTab: String = ""

    @SuppressLint("SetJavaScriptEnabled")
    @Suppress("DEPRECATION")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        pendingTab = intent?.getStringExtra("open_tab").orEmpty()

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
    }
}
