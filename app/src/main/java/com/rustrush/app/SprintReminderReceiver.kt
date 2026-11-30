package com.rustrush.app

import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

class SprintReminderReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context, intent: Intent?) {
        val action = intent?.action
        val prefs = context.getSharedPreferences("rustrush_state", Context.MODE_PRIVATE)
        val raw = prefs.getString("progress_json", "{}") ?: "{}"
        val json = try { JSONObject(raw) } catch (_: Exception) { JSONObject() }

        val enabled = json.optBoolean("notifyEnabled", false)
        if (action == Intent.ACTION_BOOT_COMPLETED) {
            if (enabled) {
                val h = json.optInt("notifyHour", 19)
                val m = json.optInt("notifyMin", 0)
                scheduleDaily(context, true, h, m)
            }
            return
        }

        if (enabled || action == ACTION_TEST_NOTIFY) {
            showSprintNotification(context, json)
        }
    }

    companion object {
        const val CHANNEL_ID = "rustrush_sprint_daily"
        const val ACTION_DAILY_ALARM = "com.rustrush.app.ACTION_DAILY_SPRINT"
        const val ACTION_TEST_NOTIFY = "com.rustrush.app.ACTION_TEST_SPRINT"

        private val DAY_GOALS = arrayOf(
            "LVL 0–1 (let, mut) + 5 задач Easy",
            "LVL 2 (функции, loop) + 7 задач",
            "LVL 3 (Ownership, &T) + 8 задач",
            "LVL 4 (Option, Result, ?) + 8 задач",
            "LVL 5 (Struct, Traits) + 9 задач",
            "Два указателя и Срезы + 9 задач",
            "Экватор! HashMap + 9 задач",
            "Итераторы .filter().map() + 9 задач",
            "Стеки и Очереди (Medium) + 9 задач",
            "LVL 7 (Box, Arc<Mutex>) + 9 задач",
            "Биты и Математика + 9 задач",
            "Динамическое программирование + 10 задач",
            "Топ-крейты (Tokio, Axum, Bevy) + 10 задач",
            "Финал 14/14: IDE на ПК + Босс-миссия!"
        )

        fun hasNotifyPermission(context: Context): Boolean {
            return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                context.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED
            } else {
                true
            }
        }

        fun scheduleDaily(context: Context, enabled: Boolean, hour: Int, minute: Int) {
            val am = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            val intent = Intent(context, SprintReminderReceiver::class.java).apply {
                action = ACTION_DAILY_ALARM
            }
            val flags = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            val pi = PendingIntent.getBroadcast(context, 404, intent, flags)

            if (!enabled) {
                am.cancel(pi)
                return
            }

            val cal = Calendar.getInstance().apply {
                set(Calendar.HOUR_OF_DAY, hour.coerceIn(0, 23))
                set(Calendar.MINUTE, minute.coerceIn(0, 59))
                set(Calendar.SECOND, 0)
                if (timeInMillis <= System.currentTimeMillis()) {
                    add(Calendar.DAY_OF_YEAR, 1)
                }
            }
            am.setInexactRepeating(
                AlarmManager.RTC_WAKEUP,
                cal.timeInMillis,
                AlarmManager.INTERVAL_DAY,
                pi
            )
        }

        fun showSprintNotification(context: Context, state: JSONObject) {
            if (!hasNotifyPermission(context)) return

            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val channel = NotificationChannel(
                CHANNEL_ID,
                "14-дневный спринт RustRush",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Ежедневные напоминания по плану изучения Rust (как Duolingo)"
            }
            nm.createNotificationChannel(channel)

            val startMs = state.optLong("sprintStartMs", System.currentTimeMillis())
            val daysElapsed = ((System.currentTimeMillis() - startMs) / (24L * 60L * 60L * 1000L)).toInt().coerceAtLeast(0)
            val dayNum = (daysElapsed + 1).coerceIn(1, 14)

            val todayKey = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
            val dailyDone = state.optJSONObject("dailyCounts")?.optInt(todayKey, 0) ?: 0
            val streak = state.optInt("streak", 1).coerceAtLeast(1)
            val goalText = DAY_GOALS[dayNum - 1]

            val title = "🦀 День $dayNum/14 • Серия $streak дн. 🔥"
            val body = "План на сегодня: $goalText. Решено сегодня: $dailyDone. Не теряй темп!"

            val openIntent = Intent(context, MainActivity::class.java).apply {
                putExtra("open_tab", "arena")
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            }
            val pi = PendingIntent.getActivity(
                context,
                405,
                openIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )

            val notif = Notification.Builder(context, CHANNEL_ID)
                .setSmallIcon(android.R.drawable.ic_dialog_info)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(Notification.BigTextStyle().bigText(body))
                .setAutoCancel(true)
                .setContentIntent(pi)
                .build()

            nm.notify(7701, notif)
        }
    }
}
