package com.zakkirni.app.utils

import com.zakkirni.app.data.CalculationMethod
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.acos
import kotlin.math.asin
import kotlin.math.atan
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.math.tan

enum class PrayerKey(val nameAr: String, val isObligatory: Boolean) {
    FAJR("الفجر", true),
    SUNRISE("الشروق", false),
    DHUHR("الظهر", true),
    ASR("العصر", true),
    MAGHRIB("المغرب", true),
    ISHA("العشاء", true)
}

data class PrayerDisplayItem(
    val key: PrayerKey,
    val timeMillis: Long,
    val formattedTime: String
)

data class NextPrayerInfo(
    val key: PrayerKey,
    val nameAr: String,
    val targetMillis: Long,
    val remainingMs: Long,
    val countdownText: String
)

object PrayerTimesCalculator {
    private const val DEG2RAD = PI / 180.0
    private const val RAD2DEG = 180.0 / PI

    private fun fixAngle(a: Double): Double {
        var res = a - 360.0 * floor(a / 360.0)
        if (res < 0) res += 360.0
        return res
    }

    private fun fixHour(a: Double): Double {
        var res = a - 24.0 * floor(a / 24.0)
        if (res < 0) res += 24.0
        return res
    }

    private fun julianDate(year: Int, month: Int, day: Int): Double {
        var y = year
        var m = month
        if (m <= 2) {
            y -= 1
            m += 12
        }
        val a = floor(y / 100.0)
        val b = 2 - a + floor(a / 4.0)
        return floor(365.25 * (y + 4716)) + floor(30.6001 * (m + 1)) + day + b - 1524.5
    }

    private fun sunPosition(jd: Double): Pair<Double, Double> {
        val d = jd - 2451545.0
        val g = fixAngle(357.529 + 0.98560028 * d)
        val q = fixAngle(280.459 + 0.98564736 * d)
        val l = fixAngle(q + 1.915 * sin(g * DEG2RAD) + 0.02 * sin(2 * g * DEG2RAD))
        val e = 23.439 - 0.00000036 * d
        val ra = atan2(cos(e * DEG2RAD) * sin(l * DEG2RAD), cos(l * DEG2RAD)) * RAD2DEG / 15.0
        val eqt = q / 15.0 - fixHour(ra)
        val decl = asin(sin(e * DEG2RAD) * sin(l * DEG2RAD)) * RAD2DEG
        return decl to eqt
    }

    private fun hourAngle(lat: Double, decl: Double, angle: Double): Double {
        val term = (-sin(angle * DEG2RAD) - sin(lat * DEG2RAD) * sin(decl * DEG2RAD)) /
            (cos(lat * DEG2RAD) * cos(decl * DEG2RAD))
        val clamped = max(-1.0, min(1.0, term))
        return acos(clamped) * RAD2DEG / 15.0
    }

    private fun hoursToMillis(baseCal: Calendar, decimalHours: Double): Long {
        val c = (baseCal.clone() as Calendar).apply {
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
            add(Calendar.MINUTE, (fixHour(decimalHours) * 60.0).roundToInt())
        }
        return c.timeInMillis
    }

    fun calculateDay(
        dateMillis: Long,
        lat: Double,
        lng: Double,
        tzOffsetHours: Double,
        method: CalculationMethod
    ): Map<PrayerKey, Long> {
        val cal = Calendar.getInstance().apply { timeInMillis = dateMillis }
        val year = cal.get(Calendar.YEAR)
        val month = cal.get(Calendar.MONTH) + 1
        val day = cal.get(Calendar.DAY_OF_MONTH)

        val jd = julianDate(year, month, day) - lng / (15.0 * 24.0)
        val (decl, eqt) = sunPosition(jd + 0.5)

        val midDay = fixHour(12.0 - eqt + tzOffsetHours - lng / 15.0)
        val dhuhrH = midDay + 1.0 / 60.0

        val sunriseDelta = hourAngle(lat, decl, 0.833)
        val sunriseH = midDay - sunriseDelta
        val maghribH = midDay + sunriseDelta

        val fajrH = midDay - hourAngle(lat, decl, method.fajrAngle)

        val asrTarget = atan(1.0 + tan(abs(lat - decl) * DEG2RAD)) * RAD2DEG
        val asrH = midDay + hourAngle(lat, decl, -asrTarget)

        val ishaH = if (method.ishaMinutes != null) {
            maghribH + method.ishaMinutes / 60.0
        } else {
            midDay + hourAngle(lat, decl, method.ishaAngle)
        }

        return mapOf(
            PrayerKey.FAJR to hoursToMillis(cal, fajrH),
            PrayerKey.SUNRISE to hoursToMillis(cal, sunriseH),
            PrayerKey.DHUHR to hoursToMillis(cal, dhuhrH),
            PrayerKey.ASR to hoursToMillis(cal, asrH),
            PrayerKey.MAGHRIB to hoursToMillis(cal, maghribH),
            PrayerKey.ISHA to hoursToMillis(cal, ishaH)
        )
    }

    fun formatTime(millis: Long): String {
        val fmt = SimpleDateFormat("hh:mm a", Locale("ar", "EG"))
        return fmt.format(Date(millis))
    }

    fun formatCountdown(ms: Long): String {
        val totalSec = max(0L, ms / 1000L)
        val h = totalSec / 3600L
        val m = (totalSec % 3600L) / 60L
        val s = totalSec % 60L
        return String.format(Locale.US, "%02d:%02d:%02d", h, m, s)
    }

    fun getDisplayList(timings: Map<PrayerKey, Long>): List<PrayerDisplayItem> {
        return PrayerKey.entries.map { key ->
            val time = timings[key] ?: 0L
            PrayerDisplayItem(key, time, formatTime(time))
        }
    }

    fun getNextPrayer(
        nowMillis: Long,
        lat: Double,
        lng: Double,
        tzOffsetHours: Double,
        method: CalculationMethod
    ): NextPrayerInfo {
        val today = calculateDay(nowMillis, lat, lng, tzOffsetHours, method)
        for (key in PrayerKey.entries) {
            val t = today[key] ?: continue
            if (t > nowMillis) {
                val rem = t - nowMillis
                return NextPrayerInfo(key, key.nameAr, t, rem, formatCountdown(rem))
            }
        }
        val tomorrow = Calendar.getInstance().apply {
            timeInMillis = nowMillis
            add(Calendar.DAY_OF_YEAR, 1)
        }.timeInMillis
        val tomorrowTimes = calculateDay(tomorrow, lat, lng, tzOffsetHours, method)
        val fajrTomorrow = tomorrowTimes[PrayerKey.FAJR] ?: (nowMillis + 3600_000L)
        val rem = fajrTomorrow - nowMillis
        return NextPrayerInfo(
            PrayerKey.FAJR,
            PrayerKey.FAJR.nameAr,
            fajrTomorrow,
            rem,
            formatCountdown(rem)
        )
    }

    fun getGregorianArabic(millis: Long): String {
        val fmt = SimpleDateFormat("EEEE، d MMMM yyyy", Locale("ar", "EG"))
        return fmt.format(Date(millis))
    }
}
