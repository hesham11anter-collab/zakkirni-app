import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Bookmark,
  BookOpen,
  Play,
  Pause,
  ChevronRight,
  ChevronLeft,
  Copy,
  Check,
  Loader2,
  Moon,
  Sun,
  Type,
  MessageSquareText,
  List,
  X,
  Calendar,
  Target,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';
import { SURAHS, SurahMeta, normalizeArabic, toArabicDigits } from '../data/surahs';
import { KHASHIA_RECITERS, Reciter, isSurahAvailableForReciter } from '../data/reciters';
import { LoadedSurah, fetchAyahTafsir, fetchSurahContent } from '../utils/quranApi';
import { ActiveAudioTrack } from './PersistentPlayer';

interface MushafViewProps {
  selectedSurahId: number;
  onSelectSurah: (surahId: number) => void;
  bookmarkedSurahs: number[];
  onToggleBookmarkSurah: (surahId: number) => void;
  lastRead: { surahId: number; ayahNumber: number };
  onSaveReadPosition: (surahId: number, ayahNumber: number) => void;
  khatmahProgress: Record<number, number>;
  khatmahTargetDate: string;
  onMarkAyahRead: (surahId: number, ayahNumber: number) => void;
  onUpdateKhatmahTargetDate: (isoDate: string) => void;
  onResetKhatmah: () => void;
  activeTrack: ActiveAudioTrack | null;
  isPlaying: boolean;
  onPlayTrack: (reciter: Reciter, surahId: number, note?: string) => void;
  isDark: boolean;
  onToggleDark: () => void;
}

const TOTAL_QURAN_AYAHS = SURAHS.reduce((sum, s) => sum + s.ayahCount, 0);

function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

type SurahFilter = 'all' | 'makki' | 'madani' | 'bookmarks';
type ReadingMode = 'mushaf' | 'ayah';

export const MushafView: React.FC<MushafViewProps> = ({
  selectedSurahId,
  onSelectSurah,
  bookmarkedSurahs,
  onToggleBookmarkSurah,
  lastRead,
  onSaveReadPosition,
  khatmahProgress,
  khatmahTargetDate,
  onMarkAyahRead,
  onUpdateKhatmahTargetDate,
  onResetKhatmah,
  activeTrack,
  isPlaying,
  onPlayTrack,
  isDark,
  onToggleDark,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<SurahFilter>('all');
  const [readingMode, setReadingMode] = useState<ReadingMode>('mushaf');
  const [showTafsir, setShowTafsir] = useState(false);
  const [showTargetEditor, setShowTargetEditor] = useState(false);
  const [fontSize, setFontSize] = useState<number>(26);
  const [selectedAyahNumber, setSelectedAyahNumber] = useState<number | null>(null);
  const [tafsirModalAyahNumber, setTafsirModalAyahNumber] = useState<number | null>(null);
  const [modalTafsirLoading, setModalTafsirLoading] = useState<boolean>(false);
  const [onDemandTafsir, setOnDemandTafsir] = useState<Record<string, string>>({});
  const [copiedAyah, setCopiedAyah] = useState<number | null>(null);
  const [selectedReciterId, setSelectedReciterId] = useState<string>('minshawi');
  const [mobileIndexOpen, setMobileIndexOpen] = useState<boolean>(false);

  const [surahData, setSurahData] = useState<LoadedSurah | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const currentSurah: SurahMeta =
    SURAHS.find((s) => s.id === selectedSurahId) || SURAHS[0];

  const readerReciters = useMemo(
    () => KHASHIA_RECITERS.filter((r) => isSurahAvailableForReciter(r, selectedSurahId)),
    [selectedSurahId]
  );

  const activeReaderReciter =
    readerReciters.find((r) => r.id === selectedReciterId) || readerReciters[0];

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setSelectedAyahNumber(null);
    setTafsirModalAyahNumber(null);

    fetchSurahContent(selectedSurahId)
      .then((data) => {
        if (!cancelled) {
          setSurahData(data);
          setLoading(false);
          onSaveReadPosition(selectedSurahId, 1);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'تعذّر تحميل السورة');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedSurahId]);

  const filteredSurahs = useMemo(() => {
    const normQuery = normalizeArabic(searchQuery);
    return SURAHS.filter((s) => {
      if (filter === 'makki' && s.revelationType !== 'مكية') return false;
      if (filter === 'madani' && s.revelationType !== 'مدنية') return false;
      if (filter === 'bookmarks' && !bookmarkedSurahs.includes(s.id)) return false;
      if (!normQuery) return true;
      return (
        normalizeArabic(s.name).includes(normQuery) ||
        String(s.id) === normQuery ||
        toArabicDigits(s.id) === searchQuery.trim()
      );
    });
  }, [searchQuery, filter, bookmarkedSurahs]);

  const handleCopyAyah = (ayahNumber: number, text: string) => {
    const formatted = `﴿${text}﴾ [سورة ${currentSurah.name}: ${toArabicDigits(ayahNumber)}]`;
    navigator.clipboard?.writeText(formatted).catch(() => {});
    setCopiedAyah(ayahNumber);
    setTimeout(() => setCopiedAyah(null), 1800);
  };

  const isBookmarked = bookmarkedSurahs.includes(currentSurah.id);
  const isThisSurahPlaying =
    isPlaying &&
    activeTrack?.surahId === currentSurah.id &&
    activeTrack?.reciter.id === activeReaderReciter?.id;

  const selectedAyahObj = surahData?.ayahs.find(
    (a) => a.numberInSurah === selectedAyahNumber
  );

  const tafsirModalAyahObj = surahData?.ayahs.find(
    (a) => a.numberInSurah === tafsirModalAyahNumber
  );

  const openAyahTafsirModal = (ayahNumber: number) => {
    setSelectedAyahNumber(ayahNumber);
    onSaveReadPosition(currentSurah.id, ayahNumber);
    onMarkAyahRead(currentSurah.id, ayahNumber);
    setTafsirModalAyahNumber(ayahNumber);
  };

  const khatmahStats = useMemo(() => {
    let readAyahs = 0;
    let completedSurahs = 0;
    for (const s of SURAHS) {
      const r = Math.min(s.ayahCount, khatmahProgress[s.id] || 0);
      readAyahs += r;
      if (r >= s.ayahCount) completedSurahs += 1;
    }
    const remainingAyahs = Math.max(0, TOTAL_QURAN_AYAHS - readAyahs);
    const pct = Math.min(100, (readAyahs / TOTAL_QURAN_AYAHS) * 100);
    const pctFormatted = pct === 0 ? '٠' : pct.toFixed(1);

    let daysRemaining: number | null = null;
    let dailyNeeded: number | null = null;
    if (khatmahTargetDate) {
      const todayMidnight = new Date();
      todayMidnight.setHours(0, 0, 0, 0);
      const target = new Date(`${khatmahTargetDate}T00:00:00`);
      if (!Number.isNaN(target.getTime())) {
        daysRemaining = Math.max(
          0,
          Math.ceil((target.getTime() - todayMidnight.getTime()) / 86_400_000)
        );
        dailyNeeded =
          remainingAyahs === 0
            ? 0
            : daysRemaining > 0
            ? Math.ceil(remainingAyahs / daysRemaining)
            : remainingAyahs;
      }
    }

    return {
      readAyahs,
      completedSurahs,
      remainingAyahs,
      pct,
      pctFormatted,
      daysRemaining,
      dailyNeeded,
    };
  }, [khatmahProgress, khatmahTargetDate]);

  const currentSurahReadCount = Math.min(
    currentSurah.ayahCount,
    khatmahProgress[currentSurah.id] || 0
  );
  const isCurrentSurahCompleted = currentSurahReadCount >= currentSurah.ayahCount;

  useEffect(() => {
    if (!tafsirModalAyahObj) return;
    const key = `${currentSurah.id}:${tafsirModalAyahObj.numberInSurah}`;
    if (tafsirModalAyahObj.tafsir || onDemandTafsir[key]) {
      setModalTafsirLoading(false);
      return;
    }
    let cancelled = false;
    setModalTafsirLoading(true);
    fetchAyahTafsir(currentSurah.id, tafsirModalAyahObj.numberInSurah)
      .then((text) => {
        if (!cancelled && text) {
          setOnDemandTafsir((prev) => ({ ...prev, [key]: text }));
        }
      })
      .finally(() => {
        if (!cancelled) setModalTafsirLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [currentSurah.id, tafsirModalAyahObj, onDemandTafsir]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Mobile Surah Index Toggle */}
      <div className="lg:hidden flex items-center justify-between gap-3 bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 rounded-xl p-3">
        <div>
          <div className="text-xs text-stone-500 dark:text-stone-400">السورة الحالية</div>
          <div className="font-bold text-stone-900 dark:text-stone-100">
            {toArabicDigits(currentSurah.id)}. سورة {currentSurah.name}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileIndexOpen((o) => !o)}
          className="px-4 py-2 text-xs font-medium bg-stone-100 dark:bg-stone-800 text-stone-900 dark:text-stone-100 rounded-lg flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <List className="w-4 h-4" />
          <span>{mobileIndexOpen ? 'إخفاء الفهرس' : 'فهرس السور (١١٤)'}</span>
        </button>
      </div>

      {/* Surah Index Sidebar */}
      <aside
        className={`lg:col-span-4 bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 rounded-2xl p-4 space-y-4 lg:sticky lg:top-24 ${
          mobileIndexOpen ? 'block' : 'hidden lg:block'
        }`}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base text-stone-900 dark:text-stone-100">
            فهرس المصحف الشريف
          </h2>
          <span className="text-xs text-stone-500 dark:text-stone-400">
            ١١٤ سورة
          </span>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث باسم السورة أو رقمها..."
            className="w-full pr-9 pl-3 py-2.5 text-sm bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-800 rounded-xl focus:outline-none focus:border-[#14532D] dark:focus:border-[#D97706] text-stone-900 dark:text-stone-100 placeholder:text-stone-400"
          />
        </div>

        {/* Filter Segmented Bar */}
        <div className="grid grid-cols-4 gap-1 p-1 bg-[#F9F6F0] dark:bg-[#0D1110] rounded-xl">
          {(
            [
              { id: 'all', label: 'الكل' },
              { id: 'makki', label: 'مكية' },
              { id: 'madani', label: 'مدنية' },
              { id: 'bookmarks', label: 'المحفوظة' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`py-1.5 px-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-white dark:bg-[#1E2623] text-stone-900 dark:text-stone-100 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Surah List */}
        <div className="max-h-[520px] overflow-y-auto divide-y divide-stone-100 dark:divide-stone-800/70 pr-1">
          {filteredSurahs.length === 0 ? (
            <div className="py-10 text-center text-sm text-stone-500 dark:text-stone-400">
              لا توجد سور مطابقة للبحث.
            </div>
          ) : (
            filteredSurahs.map((s) => {
              const isSelected = s.id === currentSurah.id;
              const isSaved = bookmarkedSurahs.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    onSelectSurah(s.id);
                    setMobileIndexOpen(false);
                  }}
                  className={`w-full text-right py-3 px-3 rounded-xl transition-colors flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-[#14532D]/10 dark:bg-[#D97706]/15 text-[#14532D] dark:text-[#FCD34D]'
                      : 'hover:bg-stone-50 dark:hover:bg-stone-800/40 text-stone-800 dark:text-stone-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-stone-100 dark:bg-stone-800 text-xs font-semibold tabular-nums flex items-center justify-center shrink-0 text-stone-700 dark:text-stone-300">
                      {toArabicDigits(s.id)}
                    </span>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm truncate">سورة {s.name}</div>
                      <div className="text-xs text-stone-500 dark:text-stone-400">
                        {s.revelationType} · {toArabicDigits(s.ayahCount)} آية · ج {toArabicDigits(s.juzStart)}
                      </div>
                    </div>
                  </div>
                  {isSaved && (
                    <Bookmark className="w-3.5 h-3.5 fill-current text-[#854D0E] dark:text-[#D97706] shrink-0" />
                  )}
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Main Mushaf Reading Area */}
      <div className="lg:col-span-8 space-y-4">
        {/* Khatmah Progress Bar & Target Date Card */}
        <section
          aria-label="تقدم ختمة القرآن الحالية"
          className="bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 rounded-2xl p-4 sm:p-5 space-y-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#14532D]/10 dark:bg-[#D97706]/15 text-[#14532D] dark:text-[#FCD34D] flex items-center justify-center shrink-0">
                <Target className="w-4.5 h-4.5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                  تقدم ختمة القرآن الحالية
                </h2>
                <p className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                  قُرئ {toArabicDigits(khatmahStats.readAyahs)} من{' '}
                  {toArabicDigits(TOTAL_QURAN_AYAHS)} آية · مكتمل{' '}
                  {toArabicDigits(khatmahStats.completedSurahs)} من ١١٤ سورة
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tabular-nums text-[#14532D] dark:text-[#FCD34D]">
                {toArabicDigits(khatmahStats.pctFormatted)}٪
              </span>
              <button
                type="button"
                onClick={() => setShowTargetEditor((s) => !s)}
                className="px-3 py-1.5 text-xs font-medium rounded-xl border border-stone-200 dark:border-stone-700 bg-[#F9F6F0] dark:bg-[#0D1110] hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-200 flex items-center gap-1.5 transition-colors"
              >
                <Calendar className="w-3.5 h-3.5 text-[#14532D] dark:text-[#FCD34D]" />
                <span>{khatmahTargetDate ? 'تعديل موعد الختمة' : 'تحديد تاريخ للختمة'}</span>
              </button>
              {khatmahStats.readAyahs > 0 && (
                <button
                  type="button"
                  onClick={onResetKhatmah}
                  title="بدء ختمة جديدة (تصفير التقدم)"
                  aria-label="بدء ختمة جديدة"
                  className="p-2 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-3 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#14532D] dark:bg-[#D97706] rounded-full transition-all duration-300"
              style={{
                width: `${khatmahStats.readAyahs > 0 ? Math.max(1.5, khatmahStats.pct) : 0}%`,
              }}
            />
          </div>

          {/* Target Date Summary Line */}
          {khatmahTargetDate && khatmahStats.daysRemaining !== null && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600 dark:text-stone-300 pt-0.5">
              <span>
                التاريخ المستهدف:{' '}
                <strong className="tabular-nums text-stone-900 dark:text-stone-100">
                  {new Date(`${khatmahTargetDate}T00:00:00`).toLocaleDateString('ar-EG', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </strong>{' '}
                ({toArabicDigits(khatmahStats.daysRemaining)} يومًا متبقيًا)
              </span>
              <span className="font-semibold text-[#14532D] dark:text-[#FCD34D] tabular-nums">
                {khatmahStats.remainingAyahs === 0
                  ? 'ما شاء الله! أتممت الختمة المباركة بحمد الله'
                  : `الورد المطلوب: ${toArabicDigits(khatmahStats.dailyNeeded || 0)} آية يوميًا`}
              </span>
            </div>
          )}

          {/* Target Date Picker Panel */}
          {showTargetEditor && (
            <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { days: 15, label: 'ختمة ١٥ يومًا' },
                  { days: 30, label: 'ختمة ٣٠ يومًا' },
                  { days: 60, label: 'ختمة ٦٠ يومًا' },
                ].map((opt) => (
                  <button
                    key={opt.days}
                    type="button"
                    onClick={() => {
                      onUpdateKhatmahTargetDate(addDaysIso(opt.days));
                      setShowTargetEditor(false);
                    }}
                    className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-200"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="date"
                  min={addDaysIso(0)}
                  value={khatmahTargetDate}
                  onChange={(e) => onUpdateKhatmahTargetDate(e.target.value)}
                  aria-label="تاريخ الختمة المستهدف"
                  className="text-xs bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-700 rounded-lg px-2.5 py-1.5 text-stone-900 dark:text-stone-100"
                />
                {khatmahTargetDate && (
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateKhatmahTargetDate('');
                      setShowTargetEditor(false);
                    }}
                    className="text-xs text-stone-500 hover:text-stone-900 dark:hover:text-stone-100"
                  >
                    مسح
                  </button>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Controls Toolbar */}
        <div className="bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          {/* Reading Mode */}
          <div className="flex items-center gap-1 p-1 bg-[#F9F6F0] dark:bg-[#0D1110] rounded-xl">
            <button
              type="button"
              onClick={() => setReadingMode('mushaf')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                readingMode === 'mushaf'
                  ? 'bg-white dark:bg-[#1E2623] text-stone-900 dark:text-stone-100 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400'
              }`}
            >
              صفحة مصحف
            </button>
            <button
              type="button"
              onClick={() => setReadingMode('ayah')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                readingMode === 'ayah'
                  ? 'bg-white dark:bg-[#1E2623] text-stone-900 dark:text-stone-100 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400'
              }`}
            >
              آية بآية والتفسير
            </button>
          </div>

          {/* Audio Reciter & Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={activeReaderReciter?.id || ''}
              onChange={(e) => setSelectedReciterId(e.target.value)}
              aria-label="اختيار القارئ للسورة"
              className="text-xs bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-700 rounded-xl px-3 py-2 text-stone-800 dark:text-stone-200 max-w-[175px]"
            >
              {readerReciters.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() =>
                activeReaderReciter &&
                onPlayTrack(activeReaderReciter, currentSurah.id, 'استماع أثناء القراءة')
              }
              className="px-3.5 py-2 text-xs font-medium bg-[#14532D] hover:bg-[#166534] dark:bg-[#D97706] dark:hover:bg-[#B45309] text-white rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              {isThisSurahPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>إيقاف</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>استمع للسورة</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowTafsir((t) => !t)}
              className={`px-3 py-2 text-xs font-medium rounded-xl border transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                showTafsir
                  ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 border-transparent'
                  : 'border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              <MessageSquareText className="w-3.5 h-3.5" />
              <span>التفسير</span>
            </button>

            <div className="flex items-center border border-stone-200 dark:border-stone-700 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setFontSize((f) => Math.max(20, f - 2))}
                className="px-2.5 py-2 text-xs hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200"
                aria-label="تصغير الخط"
              >
                -
              </button>
              <span className="px-2 text-xs text-stone-500 dark:text-stone-400 flex items-center gap-1">
                <Type className="w-3 h-3" />
                {toArabicDigits(fontSize)}
              </span>
              <button
                type="button"
                onClick={() => setFontSize((f) => Math.min(38, f + 2))}
                className="px-2.5 py-2 text-xs hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200"
                aria-label="تكبير الخط"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={() => onToggleBookmarkSurah(currentSurah.id)}
              className={`p-2 rounded-xl border transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center ${
                isBookmarked
                  ? 'bg-[#854D0E]/10 dark:bg-[#D97706]/20 border-[#854D0E]/40 text-[#854D0E] dark:text-[#FCD34D]'
                  : 'border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
              aria-label="حفظ السورة في المفضلة"
              title="حفظ السورة"
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>

            <button
              type="button"
              onClick={onToggleDark}
              className="p-2 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 min-h-[36px] min-w-[36px] flex items-center justify-center"
              aria-label={isDark ? 'الوضع النهاري' : 'الوضع الليلي للقراءة'}
              title={isDark ? 'وضع الورق النهاري' : 'وضع القراءة الليلي'}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mushaf Manuscript Surface */}
        <article className="bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 rounded-2xl p-6 sm:p-10 space-y-8">
          {/* Ornate Surah Banner */}
          <header className="text-center pb-6 border-b border-stone-200 dark:border-stone-800 space-y-2">
            <div className="text-xs text-stone-500 dark:text-stone-400">
              السورة {toArabicDigits(currentSurah.id)} من ١١٤ · {currentSurah.revelationType} ·{' '}
              {toArabicDigits(currentSurah.ayahCount)} آية · صفحة{' '}
              {toArabicDigits(currentSurah.pageStart)}
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-50">
              سورة {currentSurah.name}
            </h1>

            {currentSurah.id !== 9 && currentSurah.id !== 1 && (
              <p className="font-quran text-2xl sm:text-3xl text-[#14532D] dark:text-[#FCD34D] pt-3">
                بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
              </p>
            )}
          </header>

          {/* Loading / Error / Content */}
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-stone-500 dark:text-stone-400">
              <Loader2 className="w-7 h-7 animate-spin text-[#14532D] dark:text-[#D97706]" />
              <span className="text-sm">جاري تحميل سورة {currentSurah.name}...</span>
            </div>
          ) : error ? (
            <div className="py-16 text-center space-y-4">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
              <button
                type="button"
                onClick={() => onSelectSurah(currentSurah.id)}
                className="px-4 py-2 text-xs font-medium bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 rounded-xl"
              >
                إعادة المحاولة
              </button>
            </div>
          ) : surahData ? (
            <>
              {readingMode === 'mushaf' ? (
                <div className="max-w-3xl mx-auto space-y-6">
                  <div
                    className="font-quran text-justify text-stone-900 dark:text-stone-100"
                    style={{ fontSize: `${fontSize}px` }}
                  >
                    {surahData.ayahs.map((ayah) => {
                      const isActive =
                        selectedAyahNumber === ayah.numberInSurah ||
                        (lastRead.surahId === currentSurah.id &&
                          lastRead.ayahNumber === ayah.numberInSurah);

                      return (
                        <span
                          key={ayah.numberInSurah}
                          onClick={() => {
                            setSelectedAyahNumber(ayah.numberInSurah);
                            onSaveReadPosition(currentSurah.id, ayah.numberInSurah);
                            onMarkAyahRead(currentSurah.id, ayah.numberInSurah);
                          }}
                          className={`cursor-pointer rounded-md px-0.5 transition-colors ${
                            isActive
                              ? 'bg-[#14532D]/10 dark:bg-[#D97706]/20'
                              : 'hover:bg-stone-100 dark:hover:bg-stone-800/60'
                          }`}
                          title="اضغط لحفظ موضع التلاوة وتحديث تقدم الختمة"
                        >
                          {ayah.text}{' '}
                          <span className="text-[#854D0E] dark:text-[#D97706] mx-0.5 text-[0.82em] select-none">
                            ﴿{toArabicDigits(ayah.numberInSurah)}﴾
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openAyahTafsirModal(ayah.numberInSurah);
                            }}
                            aria-label={`تفسير الآية ${toArabicDigits(ayah.numberInSurah)}`}
                            title="تفسير الميسر"
                            className="inline-flex items-center gap-0.5 align-middle mx-1 px-1.5 py-0.5 rounded-md text-[11px] font-sans font-medium bg-[#14532D]/10 hover:bg-[#14532D]/20 dark:bg-[#D97706]/15 dark:hover:bg-[#D97706]/30 text-[#14532D] dark:text-[#FCD34D] transition-colors select-none cursor-pointer"
                          >
                            <MessageSquareText className="w-3 h-3" />
                            <span>تفسير</span>
                          </button>{' '}
                        </span>
                      );
                    })}
                  </div>

                  {/* Selected Ayah Inspector / Tafsir Drawer */}
                  {(selectedAyahObj || showTafsir) && (
                    <div className="pt-6 border-t border-stone-200 dark:border-stone-800 space-y-3">
                      {selectedAyahObj ? (
                        <div className="p-4 rounded-xl bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-800 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#14532D] dark:text-[#D97706]">
                              سورة {currentSurah.name} · الآية{' '}
                              {toArabicDigits(selectedAyahObj.numberInSurah)}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyAyah(
                                  selectedAyahObj.numberInSurah,
                                  selectedAyahObj.text
                                )
                              }
                              className="text-xs text-stone-600 dark:text-stone-300 hover:text-stone-900 flex items-center gap-1"
                            >
                              {copiedAyah === selectedAyahObj.numberInSurah ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>تم النسخ</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>نسخ الآية</span>
                                </>
                              )}
                            </button>
                          </div>
                          {selectedAyahObj.tafsir ? (
                            <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                              <span className="font-semibold">التفسير الميسر: </span>
                              {selectedAyahObj.tafsir}
                            </p>
                          ) : (
                            <p className="text-xs text-stone-500">
                              تم حفظ موضع قراءتك عند هذه الآية.
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-stone-500 dark:text-stone-400 text-center">
                          اضغط على أي آية في الصفحة لعرض التفسير الميسر ونسخها وحفظ موضع القراءة.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="max-w-3xl mx-auto divide-y divide-stone-100 dark:divide-stone-800">
                  {surahData.ayahs.map((ayah) => (
                    <div
                      key={ayah.numberInSurah}
                      onClick={() => {
                        onSaveReadPosition(currentSurah.id, ayah.numberInSurah);
                        onMarkAyahRead(currentSurah.id, ayah.numberInSurah);
                      }}
                      className="py-5 space-y-3"
                    >
                      <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
                        <span>
                          الآية {toArabicDigits(ayah.numberInSurah)}
                          {ayah.juz ? ` · الجزء ${toArabicDigits(ayah.juz)}` : ''}
                        </span>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openAyahTafsirModal(ayah.numberInSurah);
                            }}
                            aria-label={`تفسير الآية ${toArabicDigits(ayah.numberInSurah)}`}
                            className="px-2.5 py-1 rounded-lg bg-[#14532D]/10 hover:bg-[#14532D]/20 dark:bg-[#D97706]/15 dark:hover:bg-[#D97706]/30 text-[#14532D] dark:text-[#FCD34D] font-medium flex items-center gap-1 transition-colors"
                          >
                            <MessageSquareText className="w-3.5 h-3.5" />
                            <span>تفسير</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopyAyah(ayah.numberInSurah, ayah.text);
                            }}
                            className="hover:text-stone-900 dark:hover:text-stone-100 flex items-center gap-1"
                          >
                            {copiedAyah === ayah.numberInSurah ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                <span>نُسخت</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>نسخ</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      <p
                        className="font-quran text-stone-900 dark:text-stone-100 leading-[2.2]"
                        style={{ fontSize: `${fontSize}px` }}
                      >
                        {ayah.text}{' '}
                        <span className="text-[#854D0E] dark:text-[#D97706] text-[0.82em]">
                          ﴿{toArabicDigits(ayah.numberInSurah)}﴾
                        </span>
                      </p>

                      {ayah.tafsir && (
                        <p className="text-sm text-stone-600 dark:text-stone-300 bg-[#F9F6F0] dark:bg-[#0D1110] p-3.5 rounded-xl leading-relaxed">
                          <span className="font-semibold text-[#14532D] dark:text-[#D97706]">
                            التفسير الميسر:{' '}
                          </span>
                          {ayah.tafsir}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : null}

          {/* Surah Completion & Previous / Next Footer */}
          <footer className="pt-6 border-t border-stone-200 dark:border-stone-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-800">
              <div className="text-xs text-stone-600 dark:text-stone-300 tabular-nums">
                مقروء من سورة {currentSurah.name}:{' '}
                <strong className="text-stone-900 dark:text-stone-100">
                  {toArabicDigits(currentSurahReadCount)} / {toArabicDigits(currentSurah.ayahCount)} آية
                </strong>
              </div>
              <button
                type="button"
                onClick={() => onMarkAyahRead(currentSurah.id, currentSurah.ayahCount)}
                className={`px-3.5 py-2 text-xs font-medium rounded-xl transition-colors flex items-center gap-1.5 ${
                  isCurrentSurahCompleted
                    ? 'bg-[#14532D]/15 dark:bg-[#D97706]/20 text-[#14532D] dark:text-[#FCD34D]'
                    : 'bg-[#14532D] hover:bg-[#166534] dark:bg-[#D97706] dark:hover:bg-[#B45309] text-white'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {isCurrentSurahCompleted
                    ? `تم إتمام قراءة سورة ${currentSurah.name}`
                    : `تسجيل إتمام قراءة سورة ${currentSurah.name}`}
                </span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                disabled={currentSurah.id <= 1}
                onClick={() => onSelectSurah(Math.max(1, currentSurah.id - 1))}
                className="px-4 py-2.5 text-xs font-medium border border-stone-200 dark:border-stone-700 rounded-xl disabled:opacity-40 hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center gap-1.5 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
                <span>السورة السابقة</span>
              </button>

              <span className="text-xs text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                <span>سورة {currentSurah.name}</span>
              </span>

              <button
                type="button"
                disabled={currentSurah.id >= 114}
                onClick={() => onSelectSurah(Math.min(114, currentSurah.id + 1))}
                className="px-4 py-2.5 text-xs font-medium border border-stone-200 dark:border-stone-700 rounded-xl disabled:opacity-40 hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center gap-1.5 transition-colors"
              >
                <span>السورة التالية</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </footer>
        </article>
      </div>

      {/* Ayah Tafsir Muyassar Popup Modal */}
      {tafsirModalAyahObj && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tafsir-modal-title"
          onClick={() => setTafsirModalAyahNumber(null)}
        >
          <div
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[86vh] overflow-y-auto bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 rounded-2xl shadow-2xl p-5 sm:p-6 space-y-5"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-3 border-b border-stone-100 dark:border-stone-800 pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#14532D]/10 dark:bg-[#D97706]/15 text-[#14532D] dark:text-[#FCD34D] flex items-center justify-center shrink-0">
                  <MessageSquareText className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3
                    id="tafsir-modal-title"
                    className="font-editorial text-xl font-bold text-stone-900 dark:text-stone-50"
                  >
                    التفسير الميسر
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    سورة {currentSurah.name} · الآية {toArabicDigits(tafsirModalAyahObj.numberInSurah)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setTafsirModalAyahNumber(null)}
                aria-label="إغلاق التفسير"
                className="p-2 rounded-xl text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Ayah Text Box */}
            <div className="p-4 rounded-xl bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-800">
              <p className="font-quran text-2xl text-stone-900 dark:text-stone-50 leading-[2.1]">
                {tafsirModalAyahObj.text}{' '}
                <span className="text-[#854D0E] dark:text-[#D97706] text-[0.82em]">
                  ﴿{toArabicDigits(tafsirModalAyahObj.numberInSurah)}﴾
                </span>
              </p>
            </div>

            {/* Tafsir Muyassar Body */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#14532D] dark:text-[#FCD34D]">
                التفسير المختصر (التفسير الميسر)
              </div>
              {modalTafsirLoading ? (
                <div className="py-4 flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                  <Loader2 className="w-4 h-4 animate-spin text-[#14532D] dark:text-[#D97706]" />
                  <span>جاري جلب التفسير الميسر للآية...</span>
                </div>
              ) : (
                <p className="text-sm sm:text-base text-stone-700 dark:text-stone-200 leading-relaxed">
                  {tafsirModalAyahObj.tafsir ||
                    onDemandTafsir[`${currentSurah.id}:${tafsirModalAyahObj.numberInSurah}`] ||
                    'تعذّر تحميل التفسير الميسر لهذه الآية حاليًا. يرجى التحقق من الاتصال بالإنترنت.'}
                </p>
              )}
            </div>

            {/* Modal Footer Actions */}
            <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={tafsirModalAyahObj.numberInSurah <= 1}
                  onClick={() =>
                    openAyahTafsirModal(Math.max(1, tafsirModalAyahObj.numberInSurah - 1))
                  }
                  className="px-3 py-1.5 text-xs font-medium border border-stone-200 dark:border-stone-700 rounded-xl disabled:opacity-40 hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center gap-1"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                  <span>الآية السابقة</span>
                </button>
                <button
                  type="button"
                  disabled={
                    !surahData ||
                    tafsirModalAyahObj.numberInSurah >= surahData.ayahs.length
                  }
                  onClick={() =>
                    openAyahTafsirModal(
                      Math.min(
                        surahData?.ayahs.length || tafsirModalAyahObj.numberInSurah,
                        tafsirModalAyahObj.numberInSurah + 1
                      )
                    )
                  }
                  className="px-3 py-1.5 text-xs font-medium border border-stone-200 dark:border-stone-700 rounded-xl disabled:opacity-40 hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center gap-1"
                >
                  <span>الآية التالية</span>
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleCopyAyah(
                      tafsirModalAyahObj.numberInSurah,
                      tafsirModalAyahObj.text
                    )
                  }
                  className="px-3 py-1.5 text-xs font-medium border border-stone-200 dark:border-stone-700 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center gap-1"
                >
                  {copiedAyah === tafsirModalAyahObj.numberInSurah ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>تم النسخ</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>نسخ الآية</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setTafsirModalAyahNumber(null)}
                  className="px-4 py-1.5 text-xs font-medium bg-[#14532D] dark:bg-[#D97706] text-white rounded-xl"
                >
                  إغلاق
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
