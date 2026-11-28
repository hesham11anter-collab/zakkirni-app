import React, { useMemo, useState } from 'react';
import { Search, Play, Pause, Headphones, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import {
  KHASHIA_RECITERS,
  RECITER_SCHOOL_LABELS,
  Reciter,
  ReciterSchool,
  isSurahAvailableForReciter,
} from '../data/reciters';
import { SURAHS, normalizeArabic, toArabicDigits } from '../data/surahs';
import { ActiveAudioTrack } from './PersistentPlayer';

interface KhashiaViewProps {
  activeTrack: ActiveAudioTrack | null;
  isPlaying: boolean;
  onPlayTrack: (reciter: Reciter, surahId: number, note?: string) => void;
  onOpenInMushaf: (surahId: number) => void;
}

export const KhashiaView: React.FC<KhashiaViewProps> = ({
  activeTrack,
  isPlaying,
  onPlayTrack,
  onOpenInMushaf,
}) => {
  const [schoolFilter, setSchoolFilter] = useState<'all' | ReciterSchool>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedReciterId, setExpandedReciterId] = useState<string>('minshawi');
  const [surahSearchInReciter, setSurahSearchInReciter] = useState('');

  const filteredReciters = useMemo(() => {
    const q = normalizeArabic(searchQuery);
    return KHASHIA_RECITERS.filter((r) => {
      if (schoolFilter !== 'all' && r.school !== schoolFilter) return false;
      if (!q) return true;
      const matchName = normalizeArabic(r.name).includes(q);
      const matchTitle = normalizeArabic(r.title).includes(q);
      const matchCountry = normalizeArabic(r.country).includes(q);
      const matchHighlight = r.highlights.some((h) => {
        const s = SURAHS.find((su) => su.id === h.surahId);
        return s ? normalizeArabic(s.name).includes(q) : false;
      });
      return matchName || matchTitle || matchCountry || matchHighlight;
    });
  }, [schoolFilter, searchQuery]);

  const expandedReciter =
    KHASHIA_RECITERS.find((r) => r.id === expandedReciterId) || filteredReciters[0];

  const expandedAvailableSurahs = useMemo(() => {
    if (!expandedReciter) return [];
    const q = normalizeArabic(surahSearchInReciter);
    return SURAHS.filter((s) => {
      if (!isSurahAvailableForReciter(expandedReciter, s.id)) return false;
      if (!q) return true;
      return normalizeArabic(s.name).includes(q) || String(s.id) === q;
    });
  }, [expandedReciter, surahSearchInReciter]);

  return (
    <div className="space-y-10">
      {/* Banner Header */}
      <section className="relative rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-stone-900 min-h-[240px] flex items-end">
        <img
          src="/src/assets/images/khashia_recitations_banner_1795862437289.jpg"
          alt="مسجد هادئ تضيئه أشعة الفجر الذهبية"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20" />
        <div className="relative z-10 p-6 sm:p-10 w-full flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl text-white">
            <div className="text-xs text-stone-300 flex items-center gap-2">
              <Headphones className="w-3.5 h-3.5" />
              <span>{toArabicDigits(KHASHIA_RECITERS.length)} قارئًا مشهورًا · أكثر من ١٠٠ تلاوة خاشعة منتقاة والمصحف كاملًا</span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold">
              قسم القراءات الخاشعة
            </h1>
            <p className="text-sm sm:text-base text-stone-200 leading-relaxed">
              مكتبة صوتية مختارة لأشهر قراء العالم الإسلامي المعروفين بالخشوع والسكينة، تضم أشهر تلاواتهم المؤثرة مع إمكانية تشغيل المصحف كاملًا بصوت كل قارئ.
            </p>
          </div>

          <div className="relative w-full lg:w-80 shrink-0">
            <Search className="w-4 h-4 text-stone-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث باسم القارئ أو السورة..."
              className="w-full pr-10 pl-4 py-3 text-sm rounded-xl bg-white/95 dark:bg-[#151B19]/95 text-stone-900 dark:text-stone-100 placeholder:text-stone-500 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* School Filter Tabs */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 rounded-xl">
          {(Object.keys(RECITER_SCHOOL_LABELS) as ('all' | ReciterSchool)[]).map((school) => (
            <button
              key={school}
              type="button"
              onClick={() => setSchoolFilter(school)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                schoolFilter === school
                  ? 'bg-[#14532D] dark:bg-[#D97706] text-white'
                  : 'text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              {RECITER_SCHOOL_LABELS[school]}
            </button>
          ))}
        </div>

        <div className="text-xs text-stone-500 dark:text-stone-400">
          يتم عرض {toArabicDigits(filteredReciters.length)} قارئًا
        </div>
      </section>

      {/* 36+ Reciters Directory & Inline Surah Player */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Reciters Cards Grid */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredReciters.length === 0 ? (
            <div className="sm:col-span-2 py-14 text-center bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 rounded-2xl text-sm text-stone-500 dark:text-stone-400">
              لم يتم العثور على قارئ مطابق للبحث.
            </div>
          ) : (
            filteredReciters.map((reciter, idx) => {
              const isSelected = expandedReciter?.id === reciter.id;
              const isReciterPlaying =
                isPlaying && activeTrack?.reciter.id === reciter.id;
              const firstHighlight = reciter.highlights[0];
              const firstSurah = SURAHS.find((s) => s.id === firstHighlight.surahId);

              return (
                <div
                  key={reciter.id}
                  className={`p-5 rounded-2xl border transition-colors flex flex-col justify-between gap-4 ${
                    isSelected
                      ? 'bg-white dark:bg-[#151B19] border-[#14532D] dark:border-[#D97706]'
                      : 'bg-white dark:bg-[#151B19] border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
                      <span>
                        {toArabicDigits(idx + 1)}. {reciter.country} · {reciter.riwaya}
                      </span>
                    </div>

                    <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
                      {reciter.name}
                    </h2>

                    <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                      {reciter.title}
                    </p>
                  </div>

                  {/* Quick Highlight Surahs */}
                  <div className="space-y-1.5 pt-3 border-t border-stone-100 dark:border-stone-800/80">
                    {reciter.highlights.map((h) => {
                      const s = SURAHS.find((su) => su.id === h.surahId);
                      if (!s) return null;
                      const trackActive =
                        activeTrack?.reciter.id === reciter.id &&
                        activeTrack?.surahId === s.id;

                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => onPlayTrack(reciter, s.id, h.note)}
                          className={`w-full text-right px-2.5 py-2 rounded-lg text-xs transition-colors flex items-center justify-between gap-2 ${
                            trackActive
                              ? 'bg-[#14532D]/10 dark:bg-[#D97706]/20 text-[#14532D] dark:text-[#FCD34D] font-semibold'
                              : 'hover:bg-stone-100 dark:hover:bg-stone-800/60 text-stone-700 dark:text-stone-300'
                          }`}
                        >
                          <span className="truncate">
                            سورة {s.name} — {h.note}
                          </span>
                          {trackActive && isPlaying ? (
                            <Pause className="w-3.5 h-3.5 shrink-0" />
                          ) : (
                            <Play className="w-3.5 h-3.5 shrink-0 fill-current" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Card Footer */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        firstSurah &&
                        onPlayTrack(reciter, firstSurah.id, firstHighlight.note)
                      }
                      className="px-3.5 py-2 text-xs font-medium rounded-xl bg-[#14532D] hover:bg-[#166534] dark:bg-[#D97706] dark:hover:bg-[#B45309] text-white transition-colors flex items-center gap-1.5 whitespace-nowrap"
                    >
                      {isReciterPlaying ? (
                        <>
                          <Pause className="w-3.5 h-3.5" />
                          <span>إيقاف التلاوة</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>استماع سريع</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedReciterId(reciter.id)}
                      className="px-3 py-2 text-xs font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-xl transition-colors flex items-center gap-1 whitespace-nowrap"
                    >
                      <span>كل السور</span>
                      {isSelected ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Sticky Reciter Full-Surah Explorer */}
        {expandedReciter && (
          <aside className="lg:col-span-5 bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 rounded-2xl p-5 space-y-5 lg:sticky lg:top-24">
            <div className="space-y-1 border-b border-stone-200 dark:border-stone-800 pb-4">
              <div className="text-xs text-stone-500 dark:text-stone-400">
                مصحف القارئ الكامل · {expandedReciter.country} · {expandedReciter.riwaya}
              </div>
              <h2 className="font-editorial text-2xl font-bold text-stone-900 dark:text-stone-50">
                {expandedReciter.name}
              </h2>
              <p className="text-xs text-stone-600 dark:text-stone-300">
                {expandedReciter.title} — متاح {toArabicDigits(expandedAvailableSurahs.length)} سورة
              </p>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={surahSearchInReciter}
                onChange={(e) => setSurahSearchInReciter(e.target.value)}
                placeholder={`ابحث في سور ${expandedReciter.name}...`}
                className="w-full pr-9 pl-3 py-2.5 text-sm bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-800 rounded-xl focus:outline-none text-stone-900 dark:text-stone-100 placeholder:text-stone-400"
              />
            </div>

            <div className="max-h-[470px] overflow-y-auto divide-y divide-stone-100 dark:divide-stone-800/70 pr-1">
              {expandedAvailableSurahs.map((surah) => {
                const isThisPlaying =
                  isPlaying &&
                  activeTrack?.reciter.id === expandedReciter.id &&
                  activeTrack?.surahId === surah.id;
                const isThisSelected =
                  activeTrack?.reciter.id === expandedReciter.id &&
                  activeTrack?.surahId === surah.id;

                return (
                  <div
                    key={surah.id}
                    className={`py-2.5 px-2.5 rounded-xl flex items-center justify-between gap-2 ${
                      isThisSelected ? 'bg-[#14532D]/10 dark:bg-[#D97706]/15' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onPlayTrack(expandedReciter, surah.id)}
                      className="flex-1 text-right flex items-center gap-3 min-w-0"
                    >
                      <span className="w-7 h-7 rounded-lg bg-stone-100 dark:bg-stone-800 text-xs tabular-nums flex items-center justify-center shrink-0 text-stone-600 dark:text-stone-300">
                        {toArabicDigits(surah.id)}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-stone-900 dark:text-stone-100 truncate">
                          سورة {surah.name}
                        </div>
                        <div className="text-xs text-stone-500 dark:text-stone-400">
                          {surah.revelationType} · {toArabicDigits(surah.ayahCount)} آية
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenInMushaf(surah.id)}
                        className="p-2 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800"
                        title="قراءة السورة في المصحف"
                        aria-label={`قراءة سورة ${surah.name}`}
                      >
                        <BookOpen className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onPlayTrack(expandedReciter, surah.id)}
                        className="p-2 text-[#14532D] dark:text-[#D97706] rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800"
                        aria-label={`تشغيل سورة ${surah.name}`}
                      >
                        {isThisPlaying ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4 fill-current" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>
        )}
      </section>
    </div>
  );
};
