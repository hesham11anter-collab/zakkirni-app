import React, { useEffect, useRef, useState } from 'react';
import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  BookOpen,
  X,
  Loader2,
} from 'lucide-react';
import { Reciter, getReciterAudioUrl } from '../data/reciters';
import { SURAHS, toArabicDigits } from '../data/surahs';

export interface ActiveAudioTrack {
  reciter: Reciter;
  surahId: number;
  note?: string;
}

interface PersistentPlayerProps {
  track: ActiveAudioTrack | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onChangeSurah: (surahId: number) => void;
  onOpenInMushaf: (surahId: number) => void;
  onClose: () => void;
}

function formatAudioSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const total = Math.floor(sec);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const PersistentPlayer: React.FC<PersistentPlayerProps> = ({
  track,
  isPlaying,
  onTogglePlay,
  onChangeSurah,
  onOpenInMushaf,
  onClose,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const surah = track ? SURAHS.find((s) => s.id === track.surahId) : undefined;
  const audioUrl = track ? getReciterAudioUrl(track.reciter, track.surahId) : '';

  useEffect(() => {
    const el = audioRef.current;
    if (!el || !track) return;
    setHasError(false);
    setIsLoading(true);
    setCurrentTime(0);
    setDuration(0);
    el.src = audioUrl;
    el.load();
    if (isPlaying) {
      el.play().catch(() => {
        setIsLoading(false);
      });
    }
  }, [audioUrl]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el || !track) return;
    if (isPlaying) {
      el.play().catch(() => {
        // user gesture may be needed
      });
    } else {
      el.pause();
    }
  }, [isPlaying, track]);

  useEffect(() => {
    const el = audioRef.current;
    if (el) {
      el.muted = isMuted;
    }
  }, [isMuted]);

  const handleStepSurah = (direction: 1 | -1) => {
    if (!track) return;
    const avail =
      track.reciter.availableSurahs === 'all'
        ? SURAHS.map((s) => s.id)
        : track.reciter.availableSurahs;
    const idx = avail.indexOf(track.surahId);
    if (idx === -1) {
      onChangeSurah(avail[0]);
      return;
    }
    const nextIdx = (idx + direction + avail.length) % avail.length;
    onChangeSurah(avail[nextIdx]);
  };

  if (!track || !surah) return null;

  return (
    <div
      className="fixed bottom-16 md:bottom-4 left-3 right-3 md:left-6 md:right-6 z-40 max-w-5xl mx-auto"
      role="region"
      aria-label="مشغل التلاوة"
    >
      <audio
        ref={audioRef}
        preload="metadata"
        onLoadStart={() => setIsLoading(true)}
        onCanPlay={() => setIsLoading(false)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration || 0);
          setIsLoading(false);
        }}
        onEnded={() => handleStepSurah(1)}
        onError={() => {
          setIsLoading(false);
          setHasError(true);
        }}
      />

      <div className="bg-white/95 dark:bg-[#161C1A]/95 backdrop-blur-md border border-stone-200 dark:border-stone-800 rounded-2xl shadow-lg px-4 py-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          {/* Track Info */}
          <div className="flex items-center justify-between sm:justify-start gap-3 min-w-0">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-sm font-semibold text-stone-900 dark:text-stone-100 truncate">
                <span>سورة {surah.name}</span>
                <span aria-hidden="true" className="text-stone-400">·</span>
                <span className="text-[#14532D] dark:text-[#D97706] truncate">
                  {track.reciter.name}
                </span>
              </div>
              <div className="text-xs text-stone-500 dark:text-stone-400 truncate mt-0.5">
                {hasError ? (
                  <span className="text-red-600 dark:text-red-400">
                    تعذّر تشغيل الصوت حاليًا — جرّب سورة أو قارئًا آخر
                  </span>
                ) : (
                  <span>
                    {track.note || track.reciter.riwaya} · {toArabicDigits(surah.ayahCount)} آية
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="sm:hidden p-2 text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 rounded-lg min-h-[40px] min-w-[40px] flex items-center justify-center"
              aria-label="إغلاق المشغل"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleStepSurah(-1)}
              className="p-2 text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
              title="السورة السابقة"
              aria-label="السورة السابقة"
            >
              <SkipForward className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              className="w-11 h-11 rounded-xl bg-[#14532D] hover:bg-[#166534] dark:bg-[#D97706] dark:hover:bg-[#B45309] text-white flex items-center justify-center transition-colors shrink-0"
              aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5 fill-current" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleStepSurah(1)}
              className="p-2 text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
              title="السورة التالية"
              aria-label="السورة التالية"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            {/* Scrub Bar */}
            <div className="flex items-center gap-2 flex-1 sm:w-44 md:w-56" dir="ltr">
              <span className="text-[11px] tabular-nums text-stone-500 dark:text-stone-400 w-10 text-right">
                {formatAudioSeconds(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={Math.min(currentTime, duration || 100)}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (audioRef.current && duration > 0) {
                    audioRef.current.currentTime = val;
                    setCurrentTime(val);
                  }
                }}
                aria-label="تقديم أو تأخير التلاوة"
                className="w-full accent-[#14532D] dark:accent-[#D97706] h-1.5 cursor-pointer"
              />
              <span className="text-[11px] tabular-nums text-stone-500 dark:text-stone-400 w-10">
                {formatAudioSeconds(duration)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              className="hidden sm:flex p-2 text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors min-h-[40px] min-w-[40px] items-center justify-center"
              aria-label={isMuted ? 'إلغاء كتم الصوت' : 'كتم الصوت'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => onOpenInMushaf(track.surahId)}
              className="hidden md:flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-stone-700 dark:text-stone-200 border border-stone-200 dark:border-stone-700 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>فتح السورة</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="hidden sm:flex p-2 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded-lg min-h-[40px] min-w-[40px] items-center justify-center"
              aria-label="إغلاق المشغل"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
