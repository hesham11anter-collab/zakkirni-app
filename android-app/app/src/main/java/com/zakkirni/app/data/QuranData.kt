package com.zakkirni.app.data

import android.content.Context
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

data class SurahMeta(
    val id: Int,
    val name: String,
    val revelationType: String,
    val ayahCount: Int,
    val juzStart: Int,
    val pageStart: Int
)

data class AyahItem(
    val numberInSurah: Int,
    val text: String,
    val tafsir: String? = null,
    val juz: Int? = null
)

val SURAHS: List<SurahMeta> = listOf(
    SurahMeta(1, "الفاتحة", "مكية", 7, 1, 1),
    SurahMeta(2, "البقرة", "مدنية", 286, 1, 2),
    SurahMeta(3, "آل عمران", "مدنية", 200, 3, 50),
    SurahMeta(4, "النساء", "مدنية", 176, 4, 77),
    SurahMeta(5, "المائدة", "مدنية", 120, 6, 106),
    SurahMeta(6, "الأنعام", "مكية", 165, 7, 128),
    SurahMeta(7, "الأعراف", "مكية", 206, 8, 151),
    SurahMeta(8, "الأنفال", "مدنية", 75, 9, 177),
    SurahMeta(9, "التوبة", "مدنية", 129, 10, 187),
    SurahMeta(10, "يونس", "مكية", 109, 11, 208),
    SurahMeta(11, "هود", "مكية", 123, 11, 221),
    SurahMeta(12, "يوسف", "مكية", 111, 12, 235),
    SurahMeta(13, "الرعد", "مدنية", 43, 13, 249),
    SurahMeta(14, "إبراهيم", "مكية", 52, 13, 255),
    SurahMeta(15, "الحجر", "مكية", 99, 14, 262),
    SurahMeta(16, "النحل", "مكية", 128, 14, 267),
    SurahMeta(17, "الإسراء", "مكية", 111, 15, 282),
    SurahMeta(18, "الكهف", "مكية", 110, 15, 293),
    SurahMeta(19, "مريم", "مكية", 98, 16, 305),
    SurahMeta(20, "طه", "مكية", 135, 16, 312),
    SurahMeta(21, "الأنبياء", "مكية", 112, 17, 322),
    SurahMeta(22, "الحج", "مدنية", 78, 17, 332),
    SurahMeta(23, "المؤمنون", "مكية", 118, 18, 342),
    SurahMeta(24, "النور", "مدنية", 64, 18, 350),
    SurahMeta(25, "الفرقان", "مكية", 77, 18, 359),
    SurahMeta(26, "الشعراء", "مكية", 227, 19, 367),
    SurahMeta(27, "النمل", "مكية", 93, 19, 377),
    SurahMeta(28, "القصص", "مكية", 88, 20, 385),
    SurahMeta(29, "العنكبوت", "مكية", 69, 20, 396),
    SurahMeta(30, "الروم", "مكية", 60, 21, 404),
    SurahMeta(31, "لقمان", "مكية", 34, 21, 411),
    SurahMeta(32, "السجدة", "مكية", 30, 21, 415),
    SurahMeta(33, "الأحزاب", "مدنية", 73, 21, 418),
    SurahMeta(34, "سبأ", "مكية", 54, 22, 428),
    SurahMeta(35, "فاطر", "مكية", 45, 22, 434),
    SurahMeta(36, "يس", "مكية", 83, 22, 440),
    SurahMeta(37, "الصافات", "مكية", 182, 23, 446),
    SurahMeta(38, "ص", "مكية", 88, 23, 453),
    SurahMeta(39, "الزمر", "مكية", 75, 23, 458),
    SurahMeta(40, "غافر", "مكية", 85, 24, 467),
    SurahMeta(41, "فصلت", "مكية", 54, 24, 477),
    SurahMeta(42, "الشورى", "مكية", 53, 25, 483),
    SurahMeta(43, "الزخرف", "مكية", 89, 25, 489),
    SurahMeta(44, "الدخان", "مكية", 59, 25, 496),
    SurahMeta(45, "الجاثية", "مكية", 37, 25, 499),
    SurahMeta(46, "الأحقاف", "مكية", 35, 26, 502),
    SurahMeta(47, "محمد", "مدنية", 38, 26, 507),
    SurahMeta(48, "الفتح", "مدنية", 29, 26, 511),
    SurahMeta(49, "الحجرات", "مدنية", 18, 26, 515),
    SurahMeta(50, "ق", "مكية", 45, 26, 518),
    SurahMeta(51, "الذاريات", "مكية", 60, 26, 520),
    SurahMeta(52, "الطور", "مكية", 49, 27, 523),
    SurahMeta(53, "النجم", "مكية", 62, 27, 526),
    SurahMeta(54, "القمر", "مكية", 55, 27, 528),
    SurahMeta(55, "الرحمن", "مدنية", 78, 27, 531),
    SurahMeta(56, "الواقعة", "مكية", 96, 27, 534),
    SurahMeta(57, "الحديد", "مدنية", 29, 27, 537),
    SurahMeta(58, "المجادلة", "مدنية", 22, 28, 542),
    SurahMeta(59, "الحشر", "مدنية", 24, 28, 545),
    SurahMeta(60, "الممتحنة", "مدنية", 13, 28, 549),
    SurahMeta(61, "الصف", "مدنية", 14, 28, 551),
    SurahMeta(62, "الجمعة", "مدنية", 11, 28, 553),
    SurahMeta(63, "المنافقون", "مدنية", 11, 28, 554),
    SurahMeta(64, "التغابن", "مدنية", 18, 28, 556),
    SurahMeta(65, "الطلاق", "مدنية", 12, 28, 558),
    SurahMeta(66, "التحريم", "مدنية", 12, 28, 560),
    SurahMeta(67, "الملك", "مكية", 30, 29, 562),
    SurahMeta(68, "القلم", "مكية", 52, 29, 564),
    SurahMeta(69, "الحاقة", "مكية", 52, 29, 566),
    SurahMeta(70, "المعارج", "مكية", 44, 29, 568),
    SurahMeta(71, "نوح", "مكية", 28, 29, 570),
    SurahMeta(72, "الجن", "مكية", 28, 29, 572),
    SurahMeta(73, "المزمل", "مكية", 20, 29, 574),
    SurahMeta(74, "المدثر", "مكية", 56, 29, 575),
    SurahMeta(75, "القيامة", "مكية", 40, 29, 577),
    SurahMeta(76, "الإنسان", "مدنية", 31, 29, 578),
    SurahMeta(77, "المرسلات", "مكية", 50, 29, 580),
    SurahMeta(78, "النبأ", "مكية", 40, 30, 582),
    SurahMeta(79, "النازعات", "مكية", 46, 30, 583),
    SurahMeta(80, "عبس", "مكية", 42, 30, 585),
    SurahMeta(81, "التكوير", "مكية", 29, 30, 586),
    SurahMeta(82, "الانفطار", "مكية", 19, 30, 587),
    SurahMeta(83, "المطففين", "مكية", 36, 30, 587),
    SurahMeta(84, "الانشقاق", "مكية", 25, 30, 589),
    SurahMeta(85, "البروج", "مكية", 22, 30, 590),
    SurahMeta(86, "الطارق", "مكية", 17, 30, 591),
    SurahMeta(87, "الأعلى", "مكية", 19, 30, 591),
    SurahMeta(88, "الغاشية", "مكية", 26, 30, 592),
    SurahMeta(89, "الفجر", "مكية", 30, 30, 593),
    SurahMeta(90, "البلد", "مكية", 20, 30, 594),
    SurahMeta(91, "الشمس", "مكية", 15, 30, 595),
    SurahMeta(92, "الليل", "مكية", 21, 30, 595),
    SurahMeta(93, "الضحى", "مكية", 11, 30, 596),
    SurahMeta(94, "الشرح", "مكية", 8, 30, 596),
    SurahMeta(95, "التين", "مكية", 8, 30, 597),
    SurahMeta(96, "العلق", "مكية", 19, 30, 597),
    SurahMeta(97, "القدر", "مكية", 5, 30, 598),
    SurahMeta(98, "البينة", "مدنية", 8, 30, 598),
    SurahMeta(99, "الزلزلة", "مدنية", 8, 30, 599),
    SurahMeta(100, "العاديات", "مكية", 11, 30, 599),
    SurahMeta(101, "القارعة", "مكية", 11, 30, 600),
    SurahMeta(102, "التكاثر", "مكية", 8, 30, 600),
    SurahMeta(103, "العصر", "مكية", 3, 30, 601),
    SurahMeta(104, "الهمزة", "مكية", 9, 30, 601),
    SurahMeta(105, "الفيل", "مكية", 5, 30, 601),
    SurahMeta(106, "قريش", "مكية", 4, 30, 602),
    SurahMeta(107, "الماعون", "مكية", 7, 30, 602),
    SurahMeta(108, "الكوثر", "مكية", 3, 30, 602),
    SurahMeta(109, "الكافرون", "مكية", 6, 30, 603),
    SurahMeta(110, "النصر", "مدنية", 3, 30, 603),
    SurahMeta(111, "المسد", "مكية", 5, 30, 603),
    SurahMeta(112, "الإخلاص", "مكية", 4, 30, 604),
    SurahMeta(113, "الفلق", "مكية", 5, 30, 604),
    SurahMeta(114, "الناس", "مكية", 6, 30, 604)
)

fun toArabicDigits(value: Int): String = toArabicDigits(value.toString())

fun toArabicDigits(value: String): String {
    val digits = charArrayOf('٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩')
    val sb = StringBuilder(value.length)
    for (ch in value) {
        if (ch in '0'..'9') {
            sb.append(digits[ch - '0'])
        } else {
            sb.append(ch)
        }
    }
    return sb.toString()
}

fun padSurahId(id: Int): String = id.toString().padStart(3, '0')

fun normalizeArabic(text: String): String {
    return text
        .replace(Regex("[\u064B-\u065F\u0670]"), "")
        .replace(Regex("[أإآٱ]"), "ا")
        .replace('ى', 'ي')
        .replace('ة', 'ه')
        .trim()
        .lowercase()
}

object QuranRepository {
    private val basmalahPrefix = Regex("^بِسْمِ\\s+ٱ?للَّهِ\\s+ٱ?لرَّحْمَٰنِ\\s+ٱ?لرَّحِيمِ\\s*")

    private fun cleanFirstAyah(surahId: Int, raw: String): String {
        if (surahId == 1 || surahId == 9) return raw
        val cleaned = raw.replace(basmalahPrefix, "").trim()
        return if (cleaned.isNotEmpty()) cleaned else raw
    }

    suspend fun loadSurah(context: Context, surahId: Int): List<AyahItem> =
        withContext(Dispatchers.IO) {
            val cacheFile = File(context.filesDir, "surah_v1_$surahId.json")
            if (cacheFile.exists()) {
                runCatching {
                    val arr = JSONArray(cacheFile.readText())
                    val list = mutableListOf<AyahItem>()
                    for (i in 0 until arr.length()) {
                        val o = arr.getJSONObject(i)
                        list.add(
                            AyahItem(
                                numberInSurah = o.getInt("n"),
                                text = o.getString("t"),
                                tafsir = if (o.has("tf") && !o.isNull("tf")) o.getString("tf") else null,
                                juz = if (o.has("j") && !o.isNull("j")) o.getInt("j") else null
                            )
                        )
                    }
                    if (list.isNotEmpty()) return@withContext list
                }
            }

            // Primary: AlQuran Cloud Uthmani + Tafsir Muyassar
            val primaryUrl =
                "https://api.alquran.cloud/v1/surah/$surahId/editions/quran-uthmani,ar.muyassar"
            val primaryText = fetchUrl(primaryUrl)
            if (primaryText != null) {
                val root = JSONObject(primaryText)
                val editions = root.optJSONArray("data")
                if (editions != null && editions.length() >= 1) {
                    val uthmaniAyahs = editions.getJSONObject(0).getJSONArray("ayahs")
                    val tafsirAyahs =
                        if (editions.length() >= 2) editions.getJSONObject(1).optJSONArray("ayahs")
                        else null

                    val result = mutableListOf<AyahItem>()
                    val cacheArr = JSONArray()
                    for (i in 0 until uthmaniAyahs.length()) {
                        val aObj = uthmaniAyahs.getJSONObject(i)
                        val num = aObj.getInt("numberInSurah")
                        val txt =
                            if (num == 1) cleanFirstAyah(surahId, aObj.getString("text"))
                            else aObj.getString("text")
                        val tafsir = tafsirAyahs?.optJSONObject(i)?.optString("text")
                        val juz = aObj.optInt("juz", 0).takeIf { it > 0 }
                        result.add(AyahItem(num, txt, tafsir, juz))

                        val cObj = JSONObject()
                            .put("n", num)
                            .put("t", txt)
                            .put("tf", tafsir)
                            .put("j", juz)
                        cacheArr.put(cObj)
                    }
                    runCatching { cacheFile.writeText(cacheArr.toString()) }
                    return@withContext result
                }
            }

            // Fallback: jsDelivr quran-json
            val fallbackUrl =
                "https://cdn.jsdelivr.net/gh/risan/quran-json@main/dist/chapters/$surahId.json"
            val fallbackText = fetchUrl(fallbackUrl)
                ?: throw IllegalStateException("تعذر تحميل السورة. تأكد من الاتصال بالإنترنت.")

            val chapter = JSONObject(fallbackText)
            val verses = chapter.getJSONArray("verses")
            val result = mutableListOf<AyahItem>()
            val cacheArr = JSONArray()
            for (i in 0 until verses.length()) {
                val v = verses.getJSONObject(i)
                val num = v.getInt("id")
                val txt = v.getString("text")
                result.add(AyahItem(num, txt, null, null))
                cacheArr.put(JSONObject().put("n", num).put("t", txt))
            }
            runCatching { cacheFile.writeText(cacheArr.toString()) }
            return@withContext result
        }

    suspend fun loadAyahTafsir(context: Context, surahId: Int, ayahNumber: Int): String? =
        withContext(Dispatchers.IO) {
            val cacheFile = File(context.filesDir, "tafsir_v1_${surahId}_$ayahNumber.txt")
            if (cacheFile.exists()) {
                val cached = runCatching { cacheFile.readText() }.getOrNull()
                if (!cached.isNullOrBlank()) return@withContext cached
            }
            val url = "https://api.alquran.cloud/v1/ayah/$surahId:$ayahNumber/ar.muyassar"
            val raw = fetchUrl(url) ?: return@withContext null
            runCatching {
                val text = JSONObject(raw).getJSONObject("data").optString("text").trim()
                if (text.isNotEmpty()) {
                    runCatching { cacheFile.writeText(text) }
                    text
                } else null
            }.getOrNull()
        }

    private fun fetchUrl(urlStr: String): String? {
        return runCatching {
            val conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
                connectTimeout = 10000
                readTimeout = 12000
                requestMethod = "GET"
            }
            if (conn.responseCode in 200..299) {
                conn.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
            } else null
        }.getOrNull()
    }
}
