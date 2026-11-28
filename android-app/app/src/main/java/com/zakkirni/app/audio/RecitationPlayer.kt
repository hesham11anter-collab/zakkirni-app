package com.zakkirni.app.audio

import android.media.AudioAttributes
import android.media.MediaPlayer
import com.zakkirni.app.data.Reciter
import com.zakkirni.app.data.SURAHS
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class PlayerUiState(
    val reciter: Reciter? = null,
    val surahId: Int = 1,
    val note: String? = null,
    val isPlaying: Boolean = false,
    val isLoading: Boolean = false,
    val hasError: Boolean = false,
    val positionMs: Int = 0,
    val durationMs: Int = 0
)

class RecitationPlayer(private val scope: CoroutineScope) {
    private var mediaPlayer: MediaPlayer? = null
    private var progressJob: Job? = null

    private val _state = MutableStateFlow(PlayerUiState())
    val state: StateFlow<PlayerUiState> = _state.asStateFlow()

    fun playOrToggle(reciter: Reciter, surahId: Int, note: String? = null) {
        val current = _state.value
        if (current.reciter?.id == reciter.id && current.surahId == surahId && !current.hasError) {
            togglePlayPause()
            return
        }
        startTrack(reciter, surahId, note)
    }

    private fun startTrack(reciter: Reciter, surahId: Int, note: String?) {
        releasePlayer()
        val surahName = SURAHS.find { it.id == surahId }?.name ?: ""
        _state.value = PlayerUiState(
            reciter = reciter,
            surahId = surahId,
            note = note ?: "سورة $surahName · تلاوة خاشعة",
            isPlaying = true,
            isLoading = true,
            hasError = false
        )

        val mp = MediaPlayer().apply {
            setAudioAttributes(
                AudioAttributes.Builder()
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .build()
            )
            setOnPreparedListener { player ->
                player.start()
                _state.value = _state.value.copy(
                    isLoading = false,
                    isPlaying = true,
                    durationMs = player.duration.coerceAtLeast(0)
                )
                startProgressLoop()
            }
            setOnCompletionListener {
                stepSurah(1)
            }
            setOnErrorListener { _, _, _ ->
                _state.value = _state.value.copy(
                    isLoading = false,
                    isPlaying = false,
                    hasError = true
                )
                true
            }
        }
        mediaPlayer = mp
        runCatching {
            mp.setDataSource(reciter.audioUrl(surahId))
            mp.prepareAsync()
        }.onFailure {
            _state.value = _state.value.copy(isLoading = false, isPlaying = false, hasError = true)
        }
    }

    fun togglePlayPause() {
        val mp = mediaPlayer ?: return
        runCatching {
            if (mp.isPlaying) {
                mp.pause()
                _state.value = _state.value.copy(isPlaying = false)
            } else {
                mp.start()
                _state.value = _state.value.copy(isPlaying = true)
                startProgressLoop()
            }
        }
    }

    fun seekTo(positionMs: Int) {
        val mp = mediaPlayer ?: return
        runCatching {
            mp.seekTo(positionMs)
            _state.value = _state.value.copy(positionMs = positionMs)
        }
    }

    fun stepSurah(direction: Int) {
        val reciter = _state.value.reciter ?: return
        val available = (1..114).filter { reciter.isSurahAvailable(it) }
        if (available.isEmpty()) return
        val idx = available.indexOf(_state.value.surahId)
        val nextIdx = if (idx == -1) 0 else (idx + direction + available.size) % available.size
        startTrack(reciter, available[nextIdx], null)
    }

    fun close() {
        releasePlayer()
        _state.value = PlayerUiState()
    }

    private fun startProgressLoop() {
        progressJob?.cancel()
        progressJob = scope.launch(Dispatchers.Main) {
            while (true) {
                val mp = mediaPlayer
                if (mp != null && _state.value.isPlaying) {
                    runCatching {
                        _state.value = _state.value.copy(
                            positionMs = mp.currentPosition.coerceAtLeast(0),
                            durationMs = mp.duration.coerceAtLeast(0)
                        )
                    }
                }
                delay(500)
            }
        }
    }

    fun releasePlayer() {
        progressJob?.cancel()
        progressJob = null
        mediaPlayer?.let {
            runCatching {
                if (it.isPlaying) it.stop()
                it.release()
            }
        }
        mediaPlayer = null
    }
}
