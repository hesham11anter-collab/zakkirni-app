package com.zakkirni.app.notifications

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import com.zakkirni.app.audio.PrayerTone
import com.zakkirni.app.audio.PrayerTonePlayer
import com.zakkirni.app.data.AdhkarPeriod
import com.zakkirni.app.data.CITIES
import com.zakkirni.app.data.CalculationMethod
import com.zakkirni.app.data.SALAWAT_FORMULAS
import com.zakkirni.app.utils.PrayerKey
import com.zakkirni.app.utils.PrayerTimesCalculator
import java.util.Calendar

object ReminderChannels {
    const val CHANNEL_PRAYER = "zakkirni_prayer_channel"
    const val CHANNEL_PRAYER_SILENT = "zakkirni_prayer_silent_channel"
    const val CHANNEL_SALAWAT = "zakkirni_salawat_channel"
    const val CHANNEL_ADHKAR = "zakkirni_adhkar_channel"

    fun ensureChannels(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

            val prayerChannel = NotificationChannel(
                CHANNEL_PRAYER,
                "مواقيت الصلاة والأذان",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "تنبيهات دخول أوقات الصلوات الخمس"
            }

            val prayerSilentChannel = NotificationChannel(
                CHANNEL_PRAYER_SILENT,
                "مواقيت الصلاة (بنغمة مخصصة أو صامت)",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "تنبيهات الصلوات الخمس حسب النغمة المختارة لكل صلاة"
                setSound(null, null)
            }

            val salawatChannel = NotificationChannel(
                CHANNEL_SALAWAT,
                "تذكير الصلاة على النبي ﷺ",
                NotificationManager.IMPORTANCE_DEFAULT
            ).apply {
                description = "تذكير دوري كل ساعة بالصلاة على النبي محمد ﷺ"
            }

            val adhkarChannel = NotificationChannel(
                CHANNEL_ADHKAR,
                "أذكار الصباح والمساء",
                NotificationManager.IMPORTANCE_DEFAULT
            ).apply {
                description = "تنبيهات مواعيد أذكار الصباح والمساء"
            }

            nm.createNotificationChannels(listOf(prayerChannel, prayerSilentChannel, salawatChannel, adhkarChannel))
        }
    }
}

object ReminderScheduler {
    const val EXTRA_TYPE = "reminder_type"
    const val EXTRA_TITLE = "reminder_title"
    const val EXTRA_BODY = "reminder_body"
    const val EXTRA_TONE_ID = "reminder_tone_id"

    const val TYPE_PRAYER = "prayer"
    const val TYPE_SALAWAT = "salawat"
    const val TYPE_ADHKAR_SABAH = "adhkar_sabah"
    const val TYPE_ADHKAR_MASA = "adhkar_masa"

    fun scheduleAll(context: Context) {
        ReminderChannels.ensureChannels(context)
        val prefs = context.getSharedPreferences("zakkirni_prefs", Context.MODE_PRIVATE)
        val am = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager

        // 1. Schedule Hourly Salawat
        val salawatEnabled = prefs.getBoolean("salawat_enabled", true)
        val intervalMins = prefs.getInt("salawat_interval_mins", 60)
        if (salawatEnabled) {
            val formula = SALAWAT_FORMULAS.random()
            val triggerAt = System.currentTimeMillis() + intervalMins * 60_000L
            scheduleAlarm(
                context,
                am,
                requestCode = 1001,
                triggerAtMillis = triggerAt,
                type = TYPE_SALAWAT,
                title = "ذكّرني · تذكير الساعة بالصلاة على النبي ﷺ",
                body = formula.text
            )
        } else {
            cancelAlarm(context, am, 1001)
        }

        // 2. Schedule Today's/Tomorrow's 5 Prayers
        val cityId = prefs.getString("city_id", "cairo") ?: "cairo"
        val city = CITIES.find { it.id == cityId } ?: CITIES.first()
        val hasCustom = prefs.getBoolean("has_custom_coords", false)
        val lat = if (hasCustom) prefs.getFloat("custom_lat", city.lat.toFloat()).toDouble() else city.lat
        val lng = if (hasCustom) prefs.getFloat("custom_lng", city.lng.toFloat()).toDouble() else city.lng
        val tz = if (hasCustom) prefs.getFloat("custom_tz", city.tzOffsetHours.toFloat()).toDouble() else city.tzOffsetHours
        val cityName = if (hasCustom) (prefs.getString("custom_label", "موقعي") ?: "موقعي") else city.name

        val methodId = prefs.getString("method_id", city.defaultMethod.id) ?: city.defaultMethod.id
        val method = CalculationMethod.entries.find { it.id == methodId } ?: city.defaultMethod
        val preMinutes = prefs.getInt("pre_prayer_mins", 0)

        val now = System.currentTimeMillis()
        val todayTimes = PrayerTimesCalculator.calculateDay(now, lat, lng, tz, method)
        val tomorrowCal = Calendar.getInstance().apply {
            timeInMillis = now
            add(Calendar.DAY_OF_YEAR, 1)
        }
        val tomorrowTimes = PrayerTimesCalculator.calculateDay(
            tomorrowCal.timeInMillis, lat, lng, tz, method
        )

        val prayers = listOf(
            PrayerKey.FAJR to 2001,
            PrayerKey.DHUHR to 2002,
            PrayerKey.ASR to 2003,
            PrayerKey.MAGHRIB to 2004,
            PrayerKey.ISHA to 2005
        )

        for ((key, reqCode) in prayers) {
            val enabled = prefs.getBoolean("prayer_${key.name}", true)
            if (!enabled) {
                cancelAlarm(context, am, reqCode)
                continue
            }
            val todayMillis = (todayTimes[key] ?: 0L) - preMinutes * 60_000L
            val targetMillis = if (todayMillis > now + 2_000L) {
                todayMillis
            } else {
                (tomorrowTimes[key] ?: (now + 86_400_000L)) - preMinutes * 60_000L
            }
            val title = if (preMinutes > 0) {
                "اقترب موعد صلاة ${key.nameAr}"
            } else {
                "حان الآن موعد صلاة ${key.nameAr}"
            }
            val body = "حَيَّ عَلَى الصَّلَاةِ — حسب توقيت $cityName"
            val toneId = prefs.getString("prayer_tone_${key.name}", PrayerTone.defaultFor(key).id)
                ?: PrayerTone.defaultFor(key).id
            scheduleAlarm(context, am, reqCode, targetMillis, TYPE_PRAYER, title, body, toneId)
        }

        // 3. Schedule Morning & Evening Adhkar
        scheduleDailyAdhkar(
            context, am, prefs.getBoolean("adhkar_sabah_enabled", true),
            prefs.getString("adhkar_sabah_time", "05:30") ?: "05:30",
            3001, TYPE_ADHKAR_SABAH,
            "ذكّرني · موعد أذكار الصباح",
            "أصبحنا وأصبح الملك لله — حان وقت قراءة أذكار الصباح."
        )
        scheduleDailyAdhkar(
            context, am, prefs.getBoolean("adhkar_masa_enabled", true),
            prefs.getString("adhkar_masa_time", "17:00") ?: "17:00",
            3002, TYPE_ADHKAR_MASA,
            "ذكّرني · موعد أذكار المساء",
            "أمسينا وأمسى الملك لله — حان وقت قراءة أذكار المساء."
        )
    }

    private fun scheduleDailyAdhkar(
        context: Context,
        am: AlarmManager,
        enabled: Boolean,
        hhmm: String,
        reqCode: Int,
        type: String,
        title: String,
        body: String
    ) {
        if (!enabled) {
            cancelAlarm(context, am, reqCode)
            return
        }
        val parts = hhmm.split(":")
        val h = parts.getOrNull(0)?.toIntOrNull() ?: 6
        val m = parts.getOrNull(1)?.toIntOrNull() ?: 0
        val cal = Calendar.getInstance().apply {
            set(Calendar.HOUR_OF_DAY, h)
            set(Calendar.MINUTE, m)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
            if (timeInMillis <= System.currentTimeMillis() + 2_000L) {
                add(Calendar.DAY_OF_YEAR, 1)
            }
        }
        scheduleAlarm(context, am, reqCode, cal.timeInMillis, type, title, body)
    }

    private fun scheduleAlarm(
        context: Context,
        am: AlarmManager,
        requestCode: Int,
        triggerAtMillis: Long,
        type: String,
        title: String,
        body: String,
        toneId: String? = null
    ) {
        val intent = Intent(context, ReminderReceiver::class.java).apply {
            putExtra(EXTRA_TYPE, type)
            putExtra(EXTRA_TITLE, title)
            putExtra(EXTRA_BODY, body)
            if (toneId != null) {
                putExtra(EXTRA_TONE_ID, toneId)
            }
        }
        val pi = PendingIntent.getBroadcast(
            context,
            requestCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        runCatching {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && !am.canScheduleExactAlarms()) {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMillis, pi)
            } else {
                am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMillis, pi)
            }
        }.onFailure {
            am.set(AlarmManager.RTC_WAKEUP, triggerAtMillis, pi)
        }
    }

    private fun cancelAlarm(context: Context, am: AlarmManager, requestCode: Int) {
        val intent = Intent(context, ReminderReceiver::class.java)
        val pi = PendingIntent.getBroadcast(
            context,
            requestCode,
            intent,
            PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE
        )
        if (pi != null) am.cancel(pi)
    }

    fun showImmediateNotification(
        context: Context,
        type: String,
        title: String,
        body: String,
        toneId: String? = null
    ) {
        ReminderChannels.ensureChannels(context)
        val prefs = context.getSharedPreferences("zakkirni_prefs", Context.MODE_PRIVATE)
        val prayerSoundEnabled = prefs.getBoolean("prayer_sound_enabled", true)
        val resolvedToneId = toneId ?: PrayerTone.HIJAZ.id

        val channelId = when (type) {
            TYPE_PRAYER -> ReminderChannels.CHANNEL_PRAYER_SILENT
            TYPE_SALAWAT -> ReminderChannels.CHANNEL_SALAWAT
            else -> ReminderChannels.CHANNEL_ADHKAR
        }
        val openAppIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
            ?: Intent(context, com.zakkirni.app.MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            }
        val contentPi = PendingIntent.getActivity(
            context,
            0,
            openAppIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val builder = androidx.core.app.NotificationCompat.Builder(context, channelId)
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(androidx.core.app.NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(androidx.core.app.NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .setContentIntent(contentPi)

        if (type == TYPE_PRAYER && prayerSoundEnabled && resolvedToneId != PrayerTone.SILENT.id) {
            PrayerTonePlayer.playToneAsync(resolvedToneId)
        }

        nm.notify((System.currentTimeMillis() % 100_000).toInt(), builder.build())
    }
}
