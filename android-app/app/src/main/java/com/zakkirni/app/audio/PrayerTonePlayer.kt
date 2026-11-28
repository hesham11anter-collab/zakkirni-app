package com.zakkirni.app.audio

import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import com.zakkirni.app.utils.PrayerKey
import kotlin.concurrent.thread
import kotlin.math.PI
import kotlin.math.exp
import kotlin.math.sin

enum class PrayerTone(
    val id: String,
    val labelAr: String,
    val descriptionAr: String
) {
    FAJR_SOFT("fajr_soft", "نداء الفجر الهادئ", "نغمة فجرية لطيفة ومتدرجة"),
    HIJAZ("hijaz", "نغمة الحجاز الروحانية", "رنين روحاني هادئ على مقام الحجاز"),
    HARAM_CHIME("haram_chime", "رنين المسجد الحرام", "جرس نقي متزن ومشرق"),
    NAHAWAND("nahawand", "نغمة النهاوند الدافئة", "نغمة دافئة مريحة للسمع"),
    DOUBLE_BELL("double_bell", "تنبيه مزدوج واضح", "رنّتان واضحتان للتنبيه السريع"),
    SILENT("silent", "صامت (إشعار مرئي فقط)", "تنبيه بصري بدون صوت");

    companion object {
        fun fromId(id: String?): PrayerTone =
            entries.find { it.id == id } ?: HIJAZ

        fun defaultFor(key: PrayerKey): PrayerTone = when (key) {
            PrayerKey.FAJR -> FAJR_SOFT
            PrayerKey.ASR -> NAHAWAND
            PrayerKey.MAGHRIB -> HARAM_CHIME
            else -> HIJAZ
        }
    }
}

object PrayerTonePlayer {
    private const val SAMPLE_RATE = 22050

    @Volatile
    private var activeTrack: AudioTrack? = null

    private data class ToneNote(
        val freqHz: Double,
        val startSec: Double,
        val durationSec: Double,
        val amplitude: Double = 0.25,
        val isTriangle: Boolean = false
    )

    fun playToneAsync(toneId: String) {
        val tone = PrayerTone.fromId(toneId)
        if (tone == PrayerTone.SILENT) return

        val notes = when (tone) {
            PrayerTone.FAJR_SOFT -> listOf(261.63, 329.63, 392.0, 493.88, 523.25).mapIndexed { i, f ->
                ToneNote(f, i * 0.20, 1.35, 0.22, false)
            }
            PrayerTone.HARAM_CHIME -> listOf(329.63, 415.30, 493.88, 659.25).mapIndexed { i, f ->
                ToneNote(f, i * 0.18, 1.25, 0.24, true)
            }
            PrayerTone.NAHAWAND -> listOf(261.63, 293.66, 311.13, 392.0, 523.25).mapIndexed { i, f ->
                ToneNote(f, i * 0.21, 1.30, 0.23, false)
            }
            PrayerTone.DOUBLE_BELL -> listOf(
                ToneNote(440.0, 0.0, 0.55, 0.28, true),
                ToneNote(659.25, 0.15, 0.75, 0.25, false),
                ToneNote(440.0, 0.58, 0.55, 0.28, true),
                ToneNote(659.25, 0.73, 0.85, 0.25, false)
            )
            PrayerTone.HIJAZ -> listOf(293.66, 311.13, 369.99, 392.0, 440.0).mapIndexed { i, f ->
                ToneNote(f, i * 0.22, 1.40, 0.25, true)
            }
            PrayerTone.SILENT -> emptyList()
        }
        if (notes.isEmpty()) return

        thread(isDaemon = true, name = "PrayerTonePlayer") {
            runCatching {
                activeTrack?.let { prev ->
                    runCatching {
                        prev.stop()
                        prev.release()
                    }
                }
                val totalSec = notes.maxOf { it.startSec + it.durationSec }
                val totalSamples = (totalSec * SAMPLE_RATE).toInt().coerceAtLeast(1)
                val mix = DoubleArray(totalSamples)

                for (n in notes) {
                    val startIdx = (n.startSec * SAMPLE_RATE).toInt().coerceAtLeast(0)
                    val lenSamples = (n.durationSec * SAMPLE_RATE).toInt()
                    for (j in 0 until lenSamples) {
                        val idx = startIdx + j
                        if (idx >= totalSamples) break
                        val t = j.toDouble() / SAMPLE_RATE
                        val attack = (t / 0.035).coerceAtMost(1.0)
                        val decay = exp(-3.4 * (t / n.durationSec))
                        val phase = (t * n.freqHz) % 1.0
                        val wave = if (n.isTriangle) {
                            1.0 - 4.0 * kotlin.math.abs(phase - 0.5)
                        } else {
                            sin(2.0 * PI * n.freqHz * t)
                        }
                        mix[idx] += wave * n.amplitude * attack * decay
                    }
                }

                val pcm = ShortArray(totalSamples) { i ->
                    val clamped = mix[i].coerceIn(-0.95, 0.95)
                    (clamped * Short.MAX_VALUE).toInt().toShort()
                }

                val byteSize = pcm.size * 2
                val attrs = AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build()
                val format = AudioFormat.Builder()
                    .setSampleRate(SAMPLE_RATE)
                    .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                    .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                    .build()

                val track = AudioTrack.Builder()
                    .setAudioAttributes(attrs)
                    .setAudioFormat(format)
                    .setTransferMode(AudioTrack.MODE_STATIC)
                    .setBufferSizeInBytes(byteSize)
                    .build()

                activeTrack = track
                track.write(pcm, 0, pcm.size)
                track.play()
                Thread.sleep((totalSec * 1000).toLong() + 120L)
                runCatching {
                    track.stop()
                    track.release()
                }
                if (activeTrack === track) {
                    activeTrack = null
                }
            }
        }
    }
}
