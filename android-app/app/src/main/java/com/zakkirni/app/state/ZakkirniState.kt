package com.zakkirni.app.state

import android.content.Context
import com.zakkirni.app.audio.PrayerTone
import com.zakkirni.app.data.AdhkarPeriod
import com.zakkirni.app.data.CITIES
import com.zakkirni.app.data.CalculationMethod
import com.zakkirni.app.data.CustomFavoriteDhikr
import com.zakkirni.app.data.DEFAULT_TASBIH_PHRASES
import com.zakkirni.app.utils.PrayerKey
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

data class DhikrLogEntry(
    val id: String,
    val text: String,
    val totalCount: Int,
    val todayCount: Int
)

data class DailyGoalRecord(
    val count: Int,
    val goal: Int
)

data class AppState(
    val isDark: Boolean = false,
    val selectedSurahId: Int = 1,
    val lastReadSurahId: Int = 1,
    val lastReadAyah: Int = 1,
    val bookmarkedSurahs: Set<Int> = setOf(1, 18, 36, 67),

    val cityId: String = "cairo",
    val hasCustomCoords: Boolean = false,
    val customLat: Double = 30.0444,
    val customLng: Double = 31.2357,
    val customTz: Double = 2.0,
    val customLabel: String = "موقعي الحالي",
    val methodId: String = CalculationMethod.EGYPT.id,
    val enabledPrayers: Map<PrayerKey, Boolean> = mapOf(
        PrayerKey.FAJR to true,
        PrayerKey.DHUHR to true,
        PrayerKey.ASR to true,
        PrayerKey.MAGHRIB to true,
        PrayerKey.ISHA to true
    ),
    val prayerTones: Map<PrayerKey, String> = mapOf(
        PrayerKey.FAJR to PrayerTone.FAJR_SOFT.id,
        PrayerKey.DHUHR to PrayerTone.HIJAZ.id,
        PrayerKey.ASR to PrayerTone.NAHAWAND.id,
        PrayerKey.MAGHRIB to PrayerTone.HARAM_CHIME.id,
        PrayerKey.ISHA to PrayerTone.HIJAZ.id
    ),
    val prayerSoundEnabled: Boolean = true,
    val prePrayerMinutes: Int = 0,

    val salawatEnabled: Boolean = true,
    val salawatIntervalMins: Int = 60,
    val salawatCountToday: Int = 0,
    val nextSalawatAtMillis: Long = System.currentTimeMillis() + 3600_000L,

    val adhkarSabahEnabled: Boolean = true,
    val adhkarSabahTime: String = "05:30",
    val adhkarMasaEnabled: Boolean = true,
    val adhkarMasaTime: String = "17:00",
    val adhkarCounts: Map<String, Int> = emptyMap(),

    val tasbihDailyGoal: Int = 300,
    val tasbihSessionCount: Int = 0,
    val tasbihRoundTarget: Int = 33,
    val tasbihActiveDhikrId: String = "subhanallah",
    val tasbihSoundMilestone: Boolean = true,
    val tasbihEntries: List<DhikrLogEntry> = DEFAULT_TASBIH_PHRASES.map {
        DhikrLogEntry(it.first, it.second, 0, 0)
    },
    val tasbihDailyHistory: Map<String, DailyGoalRecord> = emptyMap(),
    val khatmahProgress: Map<Int, Int> = emptyMap(),
    val khatmahTargetDate: String = "",
    val favoriteMiscAdhkarIds: Set<String> = setOf("wake-up", "leave-home", "enter-home"),
    val customAdhkar: List<CustomFavoriteDhikr> = emptyList()
) {
    fun currentCoords(): Triple<Double, Double, Double> {
        return if (hasCustomCoords) {
            Triple(customLat, customLng, customTz)
        } else {
            val c = CITIES.find { it.id == cityId } ?: CITIES.first()
            Triple(c.lat, c.lng, c.tzOffsetHours)
        }
    }

    fun currentLocationName(): String {
        return if (hasCustomCoords) customLabel else (CITIES.find { it.id == cityId }?.name ?: "القاهرة")
    }

    fun currentMethod(): CalculationMethod {
        return CalculationMethod.entries.find { it.id == methodId } ?: CalculationMethod.EGYPT
    }
}

object ZakkirniStorage {
    private fun todayKey(): String =
        SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())

    fun load(context: Context): AppState {
        val prefs = context.getSharedPreferences("zakkirni_prefs", Context.MODE_PRIVATE)
        val today = todayKey()
        val savedDate = prefs.getString("date_key", today) ?: today
        val isNewDay = savedDate != today

        val bookmarksStr = prefs.getString("bookmarks", "1,18,36,67") ?: "1,18,36,67"
        val bookmarks = bookmarksStr.split(",").mapNotNull { it.toIntOrNull() }.toSet()

        val enabledPrayers = mapOf(
            PrayerKey.FAJR to prefs.getBoolean("prayer_FAJR", true),
            PrayerKey.DHUHR to prefs.getBoolean("prayer_DHUHR", true),
            PrayerKey.ASR to prefs.getBoolean("prayer_ASR", true),
            PrayerKey.MAGHRIB to prefs.getBoolean("prayer_MAGHRIB", true),
            PrayerKey.ISHA to prefs.getBoolean("prayer_ISHA", true)
        )

        val prayerTones = mapOf(
            PrayerKey.FAJR to (prefs.getString("prayer_tone_FAJR", PrayerTone.FAJR_SOFT.id) ?: PrayerTone.FAJR_SOFT.id),
            PrayerKey.DHUHR to (prefs.getString("prayer_tone_DHUHR", PrayerTone.HIJAZ.id) ?: PrayerTone.HIJAZ.id),
            PrayerKey.ASR to (prefs.getString("prayer_tone_ASR", PrayerTone.NAHAWAND.id) ?: PrayerTone.NAHAWAND.id),
            PrayerKey.MAGHRIB to (prefs.getString("prayer_tone_MAGHRIB", PrayerTone.HARAM_CHIME.id) ?: PrayerTone.HARAM_CHIME.id),
            PrayerKey.ISHA to (prefs.getString("prayer_tone_ISHA", PrayerTone.HIJAZ.id) ?: PrayerTone.HIJAZ.id)
        )

        val adhkarMap = mutableMapOf<String, Int>()
        if (!isNewDay) {
            runCatching {
                val obj = JSONObject(prefs.getString("adhkar_counts_json", "{}") ?: "{}")
                obj.keys().forEach { k -> adhkarMap[k] = obj.getInt(k) }
            }
        }

        val tasbihEntries = mutableListOf<DhikrLogEntry>()
        val rawEntries = prefs.getString("tasbih_entries_json", null)
        if (rawEntries != null) {
            runCatching {
                val arr = JSONArray(rawEntries)
                for (i in 0 until arr.length()) {
                    val o = arr.getJSONObject(i)
                    tasbihEntries.add(
                        DhikrLogEntry(
                            id = o.getString("id"),
                            text = o.getString("text"),
                            totalCount = o.getInt("total"),
                            todayCount = if (isNewDay) 0 else o.getInt("today")
                        )
                    )
                }
            }
        }
        if (tasbihEntries.isEmpty()) {
            DEFAULT_TASBIH_PHRASES.forEach {
                tasbihEntries.add(DhikrLogEntry(it.first, it.second, 0, 0))
            }
        }

        val intervalMins = prefs.getInt("salawat_interval_mins", 60)
        val savedNextSalawat = prefs.getLong("next_salawat_at", 0L)
        val nextSalawatAt = if (savedNextSalawat > System.currentTimeMillis()) {
            savedNextSalawat
        } else {
            System.currentTimeMillis() + intervalMins * 60_000L
        }

        val dailyGoal = prefs.getInt("tasbih_daily_goal", 300)
        val historyMap = mutableMapOf<String, DailyGoalRecord>()
        runCatching {
            val hObj = JSONObject(prefs.getString("tasbih_daily_history_json", "{}") ?: "{}")
            hObj.keys().forEach { k ->
                val rec = hObj.getJSONObject(k)
                historyMap[k] = DailyGoalRecord(
                    count = rec.optInt("count", 0),
                    goal = rec.optInt("goal", dailyGoal)
                )
            }
        }
        val todaySum = tasbihEntries.sumOf { it.todayCount }
        historyMap[today] = DailyGoalRecord(count = todaySum, goal = dailyGoal)

        val khatmahMap = mutableMapOf<Int, Int>()
        runCatching {
            val kObj = JSONObject(prefs.getString("khatmah_progress_json", "{}") ?: "{}")
            kObj.keys().forEach { k ->
                k.toIntOrNull()?.let { sId -> khatmahMap[sId] = kObj.getInt(k) }
            }
        }

        val favMiscStr = prefs.getString("fav_misc_adhkar", "wake-up,leave-home,enter-home")
            ?: "wake-up,leave-home,enter-home"
        val favMiscIds = favMiscStr.split(",").map { it.trim() }.filter { it.isNotEmpty() }.toSet()

        val customAdhkarList = mutableListOf<CustomFavoriteDhikr>()
        runCatching {
            val cArr = JSONArray(prefs.getString("custom_adhkar_json", "[]") ?: "[]")
            for (i in 0 until cArr.length()) {
                val o = cArr.getJSONObject(i)
                customAdhkarList.add(
                    CustomFavoriteDhikr(
                        id = o.getString("id"),
                        title = o.getString("title"),
                        text = o.getString("text"),
                        repeat = o.optInt("repeat", 1).coerceAtLeast(1),
                        virtue = o.optString("virtue", "")
                    )
                )
            }
        }

        return AppState(
            isDark = prefs.getBoolean("is_dark", false),
            selectedSurahId = prefs.getInt("last_surah_id", 1),
            lastReadSurahId = prefs.getInt("last_surah_id", 1),
            lastReadAyah = prefs.getInt("last_ayah", 1),
            bookmarkedSurahs = bookmarks,
            cityId = prefs.getString("city_id", "cairo") ?: "cairo",
            hasCustomCoords = prefs.getBoolean("has_custom_coords", false),
            customLat = prefs.getFloat("custom_lat", 30.0444f).toDouble(),
            customLng = prefs.getFloat("custom_lng", 31.2357f).toDouble(),
            customTz = prefs.getFloat("custom_tz", 2.0f).toDouble(),
            customLabel = prefs.getString("custom_label", "موقعي الحالي") ?: "موقعي الحالي",
            methodId = prefs.getString("method_id", CalculationMethod.EGYPT.id) ?: CalculationMethod.EGYPT.id,
            enabledPrayers = enabledPrayers,
            prayerTones = prayerTones,
            prayerSoundEnabled = prefs.getBoolean("prayer_sound_enabled", true),
            prePrayerMinutes = prefs.getInt("pre_prayer_mins", 0),
            salawatEnabled = prefs.getBoolean("salawat_enabled", true),
            salawatIntervalMins = intervalMins,
            salawatCountToday = if (isNewDay) 0 else prefs.getInt("salawat_count_today", 0),
            nextSalawatAtMillis = nextSalawatAt,
            adhkarSabahEnabled = prefs.getBoolean("adhkar_sabah_enabled", true),
            adhkarSabahTime = prefs.getString("adhkar_sabah_time", "05:30") ?: "05:30",
            adhkarMasaEnabled = prefs.getBoolean("adhkar_masa_enabled", true),
            adhkarMasaTime = prefs.getString("adhkar_masa_time", "17:00") ?: "17:00",
            adhkarCounts = adhkarMap,
            tasbihDailyGoal = dailyGoal,
            tasbihSessionCount = prefs.getInt("tasbih_session_count", 0),
            tasbihRoundTarget = prefs.getInt("tasbih_round_target", 33),
            tasbihActiveDhikrId = prefs.getString("tasbih_active_id", "subhanallah") ?: "subhanallah",
            tasbihSoundMilestone = prefs.getBoolean("tasbih_sound", true),
            tasbihEntries = tasbihEntries,
            tasbihDailyHistory = historyMap,
            khatmahProgress = khatmahMap,
            khatmahTargetDate = prefs.getString("khatmah_target_date", "") ?: "",
            favoriteMiscAdhkarIds = favMiscIds,
            customAdhkar = customAdhkarList
        )
    }

    fun save(context: Context, state: AppState) {
        val prefs = context.getSharedPreferences("zakkirni_prefs", Context.MODE_PRIVATE)
        val adhkarJson = JSONObject()
        state.adhkarCounts.forEach { (k, v) -> adhkarJson.put(k, v) }

        val entriesArr = JSONArray()
        state.tasbihEntries.forEach { e ->
            entriesArr.put(
                JSONObject()
                    .put("id", e.id)
                    .put("text", e.text)
                    .put("total", e.totalCount)
                    .put("today", e.todayCount)
            )
        }

        prefs.edit().apply {
            putString("date_key", todayKey())
            putBoolean("is_dark", state.isDark)
            putInt("last_surah_id", state.lastReadSurahId)
            putInt("last_ayah", state.lastReadAyah)
            putString("bookmarks", state.bookmarkedSurahs.joinToString(","))
            putString("city_id", state.cityId)
            putBoolean("has_custom_coords", state.hasCustomCoords)
            putFloat("custom_lat", state.customLat.toFloat())
            putFloat("custom_lng", state.customLng.toFloat())
            putFloat("custom_tz", state.customTz.toFloat())
            putString("custom_label", state.customLabel)
            putString("method_id", state.methodId)
            state.enabledPrayers.forEach { (k, v) -> putBoolean("prayer_${k.name}", v) }
            state.prayerTones.forEach { (k, v) -> putString("prayer_tone_${k.name}", v) }
            putBoolean("prayer_sound_enabled", state.prayerSoundEnabled)
            putInt("pre_prayer_mins", state.prePrayerMinutes)
            putBoolean("salawat_enabled", state.salawatEnabled)
            putInt("salawat_interval_mins", state.salawatIntervalMins)
            putInt("salawat_count_today", state.salawatCountToday)
            putLong("next_salawat_at", state.nextSalawatAtMillis)
            putBoolean("adhkar_sabah_enabled", state.adhkarSabahEnabled)
            putString("adhkar_sabah_time", state.adhkarSabahTime)
            putBoolean("adhkar_masa_enabled", state.adhkarMasaEnabled)
            putString("adhkar_masa_time", state.adhkarMasaTime)
            putString("adhkar_counts_json", adhkarJson.toString())
            putInt("tasbih_daily_goal", state.tasbihDailyGoal)
            putInt("tasbih_session_count", state.tasbihSessionCount)
            putInt("tasbih_round_target", state.tasbihRoundTarget)
            putString("tasbih_active_id", state.tasbihActiveDhikrId)
            putBoolean("tasbih_sound", state.tasbihSoundMilestone)
            putString("tasbih_entries_json", entriesArr.toString())
            val historyJson = JSONObject()
            state.tasbihDailyHistory.forEach { (k, rec) ->
                historyJson.put(k, JSONObject().put("count", rec.count).put("goal", rec.goal))
            }
            putString("tasbih_daily_history_json", historyJson.toString())
            val khatmahJson = JSONObject()
            state.khatmahProgress.forEach { (sId, ayahNum) ->
                khatmahJson.put(sId.toString(), ayahNum)
            }
            putString("khatmah_progress_json", khatmahJson.toString())
            putString("khatmah_target_date", state.khatmahTargetDate)
            putString("fav_misc_adhkar", state.favoriteMiscAdhkarIds.joinToString(","))
            val customArr = JSONArray()
            state.customAdhkar.forEach { d ->
                customArr.put(
                    JSONObject()
                        .put("id", d.id)
                        .put("title", d.title)
                        .put("text", d.text)
                        .put("repeat", d.repeat)
                        .put("virtue", d.virtue)
                )
            }
            putString("custom_adhkar_json", customArr.toString())
            apply()
        }
    }
}
