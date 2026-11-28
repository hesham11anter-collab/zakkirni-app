import React, { useState } from 'react';
import {
  Book,
  BookOpen,
  Play,
  Pause,
  Clock,
  Heart,
  ArrowLeft,
  Compass,
  Bell,
  BellOff,
  Check,
  RotateCcw,
  Plus,
  Trash2,
} from 'lucide-react';
import { SURAHS, toArabicDigits } from '../data/surahs';
import { KHASHIA_RECITERS, Reciter } from '../data/reciters';
import { SALAWAT_FORMULAS } from '../data/salawatAndCities';
import {
  AdhkarPeriod,
  CustomFavoriteDhikr,
  MISC_ADHKAR_CATEGORIES,
  MISC_ADHKAR_LIST,
  MiscDhikrCategory,
  getAdhkarByPeriod,
} from '../data/adhkar';
import {
  NextPrayerInfo,
  PrayerDisplayItem,
  getGregorianDateArabic,
  getHijriDateArabic,
} from '../utils/prayerTimes';
import { ActiveAudioTrack } from './PersistentPlayer';
import { TasbihSection, TasbihState } from './TasbihSection';

export interface AdhkarReminderSettings {
  sabahEnabled: boolean;
  sabahTime: string;
  masaEnabled: boolean;
  masaTime: string;
  soundEnabled: boolean;
}

export type AppTab = 'home' | 'mushaf' | 'khashia' | 'tasbih' | 'reminders';

interface HomeViewProps {
  now: Date;
  cityName: string;
  nextPrayer: NextPrayerInfo;
  prayerList: PrayerDisplayItem[];
  salawatEnabled: boolean;
  salawatCountdownText: string;
  salawatCountToday: number;
  onIncrementSalawat: () => void;
  lastRead: { surahId: number; ayahNumber: number };
  activeTrack: ActiveAudioTrack | null;
  isPlaying: boolean;
  onPlayTrack: (reciter: Reciter, surahId: number, note?: string) => void;
  onNavigate: (tab: AppTab) => void;
  onOpenSurah: (surahId: number) => void;
  adhkarSettings: AdhkarReminderSettings;
  onUpdateAdhkarSettings: (patch: Partial<AdhkarReminderSettings>) => void;
  onTestAdhkarAlert: (period: AdhkarPeriod) => void;
  adhkarCounts: Record<string, number>;
  onIncrementDhikr: (key: string, maxRepeat: number) => void;
  onResetAdhkarPeriod: (period: AdhkarPeriod) => void;
  favoriteMiscAdhkarIds: string[];
  customAdhkar: CustomFavoriteDhikr[];
  onToggleFavoriteMiscDhikr: (id: string) => void;
  onAddCustomDhikr: (title: string, text: string, repeat: number, virtue?: string) => void;
  onDeleteCustomDhikr: (id: string) => void;
  tasbihState: TasbihState;
  onTapTasbih: () => void;
  onSelectTasbihDhikr: (dhikrId: string) => void;
  onAddCustomTasbihDhikr: (text: string) => void;
  onResetTasbihSession: () => void;
  onUpdateTasbihDailyGoal: (goal: number) => void;
  onUpdateTasbihRoundTarget: (target: number) => void;
  onToggleTasbihSound: () => void;
}

const FEATURED_KHASHIA_SLOTS: { reciterId: string; surahId: number; note: string }[] = [
  { reciterId: 'minshawi', surahId: 12, note: 'سورة يوسف بتلاوة خاشعة مبكية' },
  { reciterId: 'yasser-dosari', surahId: 50, note: 'سورة ق بصوت تهتز له القلوب' },
  { reciterId: 'islam-sobhi', surahId: 93, note: 'سورة الضحى بنبرة شجية مطمئنة' },
  { reciterId: 'abdulbasit', surahId: 81, note: 'سورة التكوير بصوت مكة الخالد' },
  { reciterId: 'khalid-jalil', surahId: 40, note: 'سورة غافر بخشوع وتدبر بالغ' },
  { reciterId: 'hazza-balushi', surahId: 55, note: 'سورة الرحمن بسكينة وهدوء' },
];

export const HomeView: React.FC<HomeViewProps> = ({
  now,
  cityName,
  nextPrayer,
  prayerList,
  salawatEnabled,
  salawatCountdownText,
  salawatCountToday,
  onIncrementSalawat,
  lastRead,
  activeTrack,
  isPlaying,
  onPlayTrack,
  onNavigate,
  onOpenSurah,
  adhkarSettings,
  onUpdateAdhkarSettings,
  onTestAdhkarAlert,
  adhkarCounts,
  onIncrementDhikr,
  onResetAdhkarPeriod,
  favoriteMiscAdhkarIds,
  customAdhkar,
  onToggleFavoriteMiscDhikr,
  onAddCustomDhikr,
  onDeleteCustomDhikr,
  tasbihState,
  onTapTasbih,
  onSelectTasbihDhikr,
  onAddCustomTasbihDhikr,
  onResetTasbihSession,
  onUpdateTasbihDailyGoal,
  onUpdateTasbihRoundTarget,
  onToggleTasbihSound,
}) => {
  const [adhkarPeriod, setAdhkarPeriod] = useState<AdhkarPeriod>(() =>
    now.getHours() < 14 ? 'sabah' : 'masa'
  );
  const [miscCategory, setMiscCategory] = useState<'all' | 'favorites' | MiscDhikrCategory>('all');
  const [showCustomDhikrForm, setShowCustomDhikrForm] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customText, setCustomText] = useState('');
  const [customVirtue, setCustomVirtue] = useState('');
  const [customRepeat, setCustomRepeat] = useState(1);

  const lastSurah = SURAHS.find((s) => s.id === lastRead.surahId) || SURAHS[0];
  const featuredReciter = KHASHIA_RECITERS.find((r) => r.id === 'yasser-dosari') || KHASHIA_RECITERS[0];
  const dailySalawat = SALAWAT_FORMULAS[now.getHours() % SALAWAT_FORMULAS.length];
  const currentAdhkar = getAdhkarByPeriod(adhkarPeriod);
  const completedAdhkarCount = currentAdhkar.filter(
    (item) => (adhkarCounts[`${adhkarPeriod}_${item.id}`] || 0) >= item.repeat
  ).length;

  const totalFavoritesCount = favoriteMiscAdhkarIds.length + customAdhkar.length;
  const visibleBuiltInMisc = MISC_ADHKAR_LIST.filter((item) => {
    if (miscCategory === 'all') return true;
    if (miscCategory === 'favorites') return favoriteMiscAdhkarIds.includes(item.id);
    return item.category === miscCategory;
  });
  const showCustomList = miscCategory === 'all' || miscCategory === 'favorites';

  const handleSaveCustomDhikr = (e: React.FormEvent) => {
    e.preventDefault();
    const t = customTitle.trim();
    const txt = customText.trim();
    if (!t || !txt) return;
    onAddCustomDhikr(t, txt, Math.max(1, customRepeat), customVirtue.trim() || undefined);
    setCustomTitle('');
    setCustomText('');
    setCustomVirtue('');
    setCustomRepeat(1);
    setShowCustomDhikrForm(false);
    setMiscCategory('favorites');
  };

  return (
    <div className="space-y-12">
      {/* Editorial Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between py-2 space-y-8">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
              <span>{getHijriDateArabic(now)}</span>
              <span aria-hidden="true">·</span>
              <span>{getGregorianDateArabic(now)}</span>
              <span aria-hidden="true">·</span>
              <span>{cityName}</span>
            </div>

            <h1 className="font-editorial text-4xl sm:text-5xl font-bold text-stone-900 dark:text-stone-50 leading-[1.35] max-w-2xl">
              وَذَكِّرْ فَإِنَّ الذِّكْرَىٰ تَنفَعُ الْمُؤْمِنِينَ
            </h1>

            <p className="text-base sm:text-lg text-stone-600 dark:text-stone-300 leading-relaxed max-w-xl">
              مساحتك الهادئة لتلاوة المصحف الشريف كاملًا، والمداومة على الصلاة في أوقاتها، وإحياء ساعة القلب بالصلاة على النبي محمد ﷺ، والاستماع لأعذب القراءات الخاشعة.
            </p>
          </div>

          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onOpenSurah(lastSurah.id)}
                className="px-6 py-3 bg-[#14532D] hover:bg-[#166534] dark:bg-[#D97706] dark:hover:bg-[#B45309] text-white text-sm font-medium rounded-xl transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-4 h-4" />
                <span>افتح المصحف الشريف</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('khashia')}
                className="px-5 py-3 border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800/70 text-stone-800 dark:text-stone-200 text-sm font-medium rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                استمع للقراءات الخاشعة
              </button>
            </div>

            {/* Quiet Salawat Strip */}
            <div className="pt-5 border-t border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs text-stone-500 dark:text-stone-400">
                  ذكر الساعة المباركة · {dailySalawat.title}
                </div>
                <p className="font-editorial text-lg text-stone-800 dark:text-stone-200 leading-relaxed">
                  {dailySalawat.text}
                </p>
              </div>
              <button
                type="button"
                onClick={onIncrementSalawat}
                className="px-4 py-2.5 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-900 dark:text-stone-100 text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
              >
                صَلِّ عليه ﷺ ({toArabicDigits(salawatCountToday)})
              </button>
            </div>
          </div>
        </div>

        {/* Hero Photography */}
        <div className="lg:col-span-5">
          <div className="relative h-72 sm:h-80 lg:h-full min-h-[320px] rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-stone-200 dark:bg-stone-900">
            <img
              src="/src/assets/images/hero_mushaf_sanctuary_1795862436619.jpg"
              alt="مصحف مفتوح على حامل خشبي في زاوية هادئة مضاءة بنور الصباح"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
            <div className="absolute bottom-5 right-5 left-5 text-white space-y-1">
              <div className="text-xs text-stone-200">
                المصحف كاملًا · ١١٤ سورة بالتشكيل والتفسير
              </div>
              <div className="font-editorial text-xl font-bold">
                مكتبة ذكرني للقرآن الكريم
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Operational Utility Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Next Prayer */}
        <button
          type="button"
          onClick={() => onNavigate('reminders')}
          className="text-right p-5 rounded-2xl bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 transition-colors flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
            <span>الصلاة القادمة</span>
            <Clock className="w-4 h-4 text-[#14532D] dark:text-[#D97706]" />
          </div>
          <div>
            <div className="text-xl font-bold text-stone-900 dark:text-stone-100">
              صلاة {nextPrayer.name}
            </div>
            <div className="mt-1 text-sm text-stone-600 dark:text-stone-300 tabular-nums" dir="ltr">
              -{nextPrayer.countdownText}
            </div>
          </div>
          <div className="text-xs text-stone-500 dark:text-stone-400">
            حسب توقيت {cityName}
          </div>
        </button>

        {/* 2. Hourly Salawat Reminder */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
            <span>التذكير كل ساعة بالصلاة على النبي ﷺ</span>
            <Heart className="w-4 h-4 text-[#854D0E] dark:text-[#D97706]" />
          </div>
          <div>
            <div className="text-xl font-bold text-stone-900 dark:text-stone-100 tabular-nums">
              {salawatEnabled ? salawatCountdownText : 'التذكير متوقف'}
            </div>
            <div className="mt-1 text-xs text-stone-600 dark:text-stone-300">
              الرصيد اليومي: {toArabicDigits(salawatCountToday)} صلاة على النبي ﷺ
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onIncrementSalawat}
              className="text-xs font-medium text-[#14532D] dark:text-[#D97706] hover:underline"
            >
              سجّل صلاة الآن +١
            </button>
            <button
              type="button"
              onClick={() => onNavigate('reminders')}
              className="text-xs text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200"
            >
              ضبط التذكير
            </button>
          </div>
        </div>

        {/* 3. Resume Reading */}
        <button
          type="button"
          onClick={() => onOpenSurah(lastSurah.id)}
          className="text-right p-5 rounded-2xl bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 transition-colors flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
            <span>متابعة قراءة المصحف</span>
            <BookOpen className="w-4 h-4 text-[#14532D] dark:text-[#D97706]" />
          </div>
          <div>
            <div className="text-xl font-bold text-stone-900 dark:text-stone-100">
              سورة {lastSurah.name}
            </div>
            <div className="mt-1 text-xs text-stone-600 dark:text-stone-300">
              الآية {toArabicDigits(lastRead.ayahNumber)} · الجزء {toArabicDigits(lastSurah.juzStart)}
            </div>
          </div>
          <div className="text-xs font-medium text-[#14532D] dark:text-[#D97706] flex items-center gap-1">
            <span>واصل التلاوة</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </div>
        </button>

        {/* 4. Quick Khashia Listen */}
        <button
          type="button"
          onClick={() => onPlayTrack(featuredReciter, 50, 'سورة ق — تلاوة خاشعة')}
          className="text-right p-5 rounded-2xl bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 transition-colors flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
            <span>تلاوة خاشعة مقترحة</span>
            <Play className="w-4 h-4 text-[#14532D] dark:text-[#D97706]" />
          </div>
          <div>
            <div className="text-xl font-bold text-stone-900 dark:text-stone-100">
              سورة ق · {featuredReciter.name}
            </div>
            <div className="mt-1 text-xs text-stone-600 dark:text-stone-300">
              من أروع التلاوات المؤثرة
            </div>
          </div>
          <div className="text-xs font-medium text-[#14532D] dark:text-[#D97706]">
            اضغط للاستماع المباشر
          </div>
        </button>
      </section>

      {/* Selected Khashia Recitations */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-4">
          <div>
            <div className="text-xs text-stone-500 dark:text-stone-400">
              مختارات قسم القراءات الخاشعة
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50 mt-1">
              أصوات تأسر القلب وتبعث الطمأنينة
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('khashia')}
            className="text-sm font-medium text-[#14532D] dark:text-[#D97706] hover:underline flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <span>عرض ٣٦ قارئًا في القراءات الخاشعة</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURED_KHASHIA_SLOTS.map((slot) => {
            const reciter = KHASHIA_RECITERS.find((r) => r.id === slot.reciterId);
            const surah = SURAHS.find((s) => s.id === slot.surahId);
            if (!reciter || !surah) return null;
            const active =
              activeTrack?.reciter.id === reciter.id && activeTrack?.surahId === surah.id;

            return (
              <div
                key={`${reciter.id}-${surah.id}`}
                className={`p-5 rounded-2xl border transition-colors flex items-center justify-between gap-4 ${
                  active
                    ? 'bg-[#14532D]/5 dark:bg-[#D97706]/10 border-[#14532D]/40 dark:border-[#D97706]/40'
                    : 'bg-white dark:bg-[#151B19] border-stone-200 dark:border-stone-800'
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="text-xs text-stone-500 dark:text-stone-400 truncate">
                    {reciter.name} · {reciter.country}
                  </div>
                  <div className="text-base font-bold text-stone-900 dark:text-stone-100 truncate">
                    سورة {surah.name}
                  </div>
                  <div className="text-xs text-stone-600 dark:text-stone-300 truncate">
                    {slot.note}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onPlayTrack(reciter, surah.id, slot.note)}
                  className="w-11 h-11 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-[#14532D] hover:text-white dark:hover:bg-[#D97706] text-stone-800 dark:text-stone-100 flex items-center justify-center transition-colors shrink-0"
                  aria-label={`تشغيل سورة ${surah.name} بصوت ${reciter.name}`}
                >
                  {active && isPlaying ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4 fill-current" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Morning & Evening Adhkar Section */}
      <section id="adhkar-section" className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#14532D]/10 dark:bg-[#D97706]/15 text-[#14532D] dark:text-[#FCD34D] flex items-center justify-center shrink-0 mt-0.5">
              <Book className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-stone-500 dark:text-stone-400">
                حصن المسلم اليومي · اكتمل {toArabicDigits(completedAdhkarCount)} من{' '}
                {toArabicDigits(currentAdhkar.length)}
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50 mt-0.5">
                أذكار الصباح والمساء
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 rounded-xl">
              <button
                type="button"
                onClick={() => setAdhkarPeriod('sabah')}
                className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  adhkarPeriod === 'sabah'
                    ? 'bg-[#14532D] dark:bg-[#D97706] text-white'
                    : 'text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                أذكار الصباح
              </button>
              <button
                type="button"
                onClick={() => setAdhkarPeriod('masa')}
                className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  adhkarPeriod === 'masa'
                    ? 'bg-[#14532D] dark:bg-[#D97706] text-white'
                    : 'text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                أذكار المساء
              </button>
            </div>

            <button
              type="button"
              onClick={() => onResetAdhkarPeriod(adhkarPeriod)}
              className="p-2.5 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 rounded-xl transition-colors"
              title="تصفير عداد هذه الأذكار"
              aria-label="تصفير عداد الأذكار"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dedicated Reminder Schedule Bar for Morning & Evening Adhkar */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Morning Reminder Control */}
          <div className="p-4 rounded-2xl bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Book className="w-4 h-4 text-[#14532D] dark:text-[#D97706] shrink-0" />
              <div>
                <div className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                  موعد تذكير أذكار الصباح
                </div>
                <div className="text-xs text-stone-500 dark:text-stone-400">
                  {adhkarSettings.sabahEnabled ? 'التنبيه مفعّل يوميًا' : 'التنبيه متوقف'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="time"
                value={adhkarSettings.sabahTime}
                onChange={(e) => onUpdateAdhkarSettings({ sabahTime: e.target.value })}
                aria-label="وقت تذكير أذكار الصباح"
                className="text-xs tabular-nums bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-700 rounded-lg px-2.5 py-1.5 text-stone-900 dark:text-stone-100"
              />
              <button
                type="button"
                onClick={() =>
                  onUpdateAdhkarSettings({ sabahEnabled: !adhkarSettings.sabahEnabled })
                }
                className={`p-2 rounded-lg transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center ${
                  adhkarSettings.sabahEnabled
                    ? 'bg-[#14532D]/10 dark:bg-[#D97706]/20 text-[#14532D] dark:text-[#FCD34D]'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-400'
                }`}
                aria-label={
                  adhkarSettings.sabahEnabled
                    ? 'إيقاف تذكير أذكار الصباح'
                    : 'تفعيل تذكير أذكار الصباح'
                }
              >
                {adhkarSettings.sabahEnabled ? (
                  <Bell className="w-4 h-4" />
                ) : (
                  <BellOff className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => onTestAdhkarAlert('sabah')}
                className="px-3 py-1.5 text-xs font-medium border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-lg transition-colors whitespace-nowrap"
              >
                تجربة
              </button>
            </div>
          </div>

          {/* Evening Reminder Control */}
          <div className="p-4 rounded-2xl bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Book className="w-4 h-4 text-[#854D0E] dark:text-[#D97706] shrink-0" />
              <div>
                <div className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                  موعد تذكير أذكار المساء
                </div>
                <div className="text-xs text-stone-500 dark:text-stone-400">
                  {adhkarSettings.masaEnabled ? 'التنبيه مفعّل يوميًا' : 'التنبيه متوقف'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="time"
                value={adhkarSettings.masaTime}
                onChange={(e) => onUpdateAdhkarSettings({ masaTime: e.target.value })}
                aria-label="وقت تذكير أذكار المساء"
                className="text-xs tabular-nums bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-700 rounded-lg px-2.5 py-1.5 text-stone-900 dark:text-stone-100"
              />
              <button
                type="button"
                onClick={() =>
                  onUpdateAdhkarSettings({ masaEnabled: !adhkarSettings.masaEnabled })
                }
                className={`p-2 rounded-lg transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center ${
                  adhkarSettings.masaEnabled
                    ? 'bg-[#14532D]/10 dark:bg-[#D97706]/20 text-[#14532D] dark:text-[#FCD34D]'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-400'
                }`}
                aria-label={
                  adhkarSettings.masaEnabled
                    ? 'إيقاف تذكير أذكار المساء'
                    : 'تفعيل تذكير أذكار المساء'
                }
              >
                {adhkarSettings.masaEnabled ? (
                  <Bell className="w-4 h-4" />
                ) : (
                  <BellOff className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => onTestAdhkarAlert('masa')}
                className="px-3 py-1.5 text-xs font-medium border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-lg transition-colors whitespace-nowrap"
              >
                تجربة
              </button>
            </div>
          </div>
        </div>

        {/* Adhkar Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {currentAdhkar.map((dhikr) => {
            const countKey = `${adhkarPeriod}_${dhikr.id}`;
            const currentCount = adhkarCounts[countKey] || 0;
            const isDone = currentCount >= dhikr.repeat;

            return (
              <div
                key={countKey}
                className={`p-5 rounded-2xl border transition-colors flex flex-col justify-between gap-4 ${
                  isDone
                    ? 'bg-[#14532D]/5 dark:bg-[#D97706]/10 border-[#14532D]/35 dark:border-[#D97706]/40'
                    : 'bg-white dark:bg-[#151B19] border-stone-200 dark:border-stone-800'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
                    <span className="font-semibold text-[#14532D] dark:text-[#FCD34D] flex items-center gap-1.5">
                      <Book className="w-3.5 h-3.5" />
                      <span>{dhikr.title}</span>
                    </span>
                    <span className="tabular-nums">
                      التكرار: {toArabicDigits(dhikr.repeat)}
                    </span>
                  </div>

                  <p className="font-editorial text-lg text-stone-900 dark:text-stone-100 leading-relaxed">
                    {dhikr.text}
                  </p>

                  <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                    {dhikr.virtue}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onIncrementDhikr(countKey, dhikr.repeat)}
                  className={`w-full py-2.5 px-4 text-xs font-medium rounded-xl transition-colors flex items-center justify-center gap-2 ${
                    isDone
                      ? 'bg-[#14532D] dark:bg-[#D97706] text-white'
                      : 'bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-900 dark:text-stone-100'
                  }`}
                >
                  {isDone ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>
                        تم بحمد الله ({toArabicDigits(currentCount)} /{' '}
                        {toArabicDigits(dhikr.repeat)})
                      </span>
                    </>
                  ) : (
                    <span className="tabular-nums">
                      اضغط للتسبيح ({toArabicDigits(currentCount)} /{' '}
                      {toArabicDigits(dhikr.repeat)})
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Miscellaneous Daily Adhkar & User Favorites Section */}
      <section id="misc-adhkar-section" className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#14532D]/10 dark:bg-[#D97706]/15 text-[#14532D] dark:text-[#FCD34D] flex items-center justify-center shrink-0 mt-0.5">
              <Heart className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-stone-500 dark:text-stone-400">
                أذكار اليوم والليلة · في مفضلتك {toArabicDigits(totalFavoritesCount)} ذكرًا
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50 mt-0.5">
                الأذكار المتنوعة ومفضلتي
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowCustomDhikrForm((v) => !v)}
            className="px-4 py-2.5 text-xs font-medium bg-[#14532D] hover:bg-[#166534] dark:bg-[#D97706] dark:hover:bg-[#B45309] text-white rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>{showCustomDhikrForm ? 'إغلاق النموذج' : 'إضافة ذكر خاص لمفضلتي'}</span>
          </button>
        </div>

        {/* Category & Favorites Filter Bar */}
        <div className="flex flex-wrap items-center gap-2">
          {MISC_ADHKAR_CATEGORIES.map((cat) => {
            const active = miscCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setMiscCategory(cat.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#14532D] dark:bg-[#D97706] text-white border-transparent'
                    : 'bg-white dark:bg-[#151B19] border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                {cat.id === 'favorites' && (
                  <Heart className={`w-3.5 h-3.5 ${active ? 'fill-current' : ''}`} />
                )}
                <span>
                  {cat.id === 'favorites'
                    ? `${cat.label} (${toArabicDigits(totalFavoritesCount)})`
                    : cat.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Add Custom Dhikr Form */}
        {showCustomDhikrForm && (
          <form
            onSubmit={handleSaveCustomDhikr}
            className="p-5 rounded-2xl bg-white dark:bg-[#151B19] border border-[#14532D]/30 dark:border-[#D97706]/35 space-y-4"
          >
            <div className="text-sm font-bold text-stone-900 dark:text-stone-100">
              إضافة ذكر أو دعاء خاص إلى مفضلتك
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1">
                <label className="block text-xs font-medium text-stone-600 dark:text-stone-300">
                  عنوان الذكر
                </label>
                <input
                  type="text"
                  required
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="مثال: دعاء تيسير الأمور أو دعاء لوالديّ"
                  className="w-full text-sm bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-700 rounded-xl px-3 py-2 text-stone-900 dark:text-stone-100"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-stone-600 dark:text-stone-300">
                  عدد التكرار المستهدف
                </label>
                <input
                  type="number"
                  min={1}
                  max={1000}
                  value={customRepeat}
                  onChange={(e) => setCustomRepeat(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full text-sm tabular-nums bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-700 rounded-xl px-3 py-2 text-stone-900 dark:text-stone-100"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-stone-600 dark:text-stone-300">
                نص الذكر أو الدعاء
              </label>
              <textarea
                required
                rows={3}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="اكتب الذكر أو الدعاء الذي تحب المداومة عليه..."
                className="w-full text-sm bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-700 rounded-xl px-3 py-2.5 text-stone-900 dark:text-stone-100"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-stone-600 dark:text-stone-300">
                ملاحظة أو فضل الذكر (اختياري)
              </label>
              <input
                type="text"
                value={customVirtue}
                onChange={(e) => setCustomVirtue(e.target.value)}
                placeholder="مثال: أقرؤه كل يوم بعد الفجر"
                className="w-full text-sm bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-700 rounded-xl px-3 py-2 text-stone-900 dark:text-stone-100"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCustomDhikrForm(false)}
                className="px-4 py-2 text-xs font-medium rounded-xl border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-medium rounded-xl bg-[#14532D] hover:bg-[#166534] dark:bg-[#D97706] dark:hover:bg-[#B45309] text-white"
              >
                حفظ في مفضلتي
              </button>
            </div>
          </form>
        )}

        {/* Miscellaneous & Custom Favorites Cards Grid */}
        {visibleBuiltInMisc.length === 0 && (!showCustomList || customAdhkar.length === 0) ? (
          <div className="p-8 rounded-2xl bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 text-center space-y-2">
            <p className="text-sm font-semibold text-stone-800 dark:text-stone-200">
              مفضلتك من الأذكار فارغة حاليًا
            </p>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              اضغط على أيقونة القلب في أي ذكر لحفظه هنا، أو أضف ذكرك الخاص من الزر أعلاه.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* User's Custom Favorite Adhkar */}
            {showCustomList &&
              customAdhkar.map((dhikr) => {
                const countKey = `misc_custom_${dhikr.id}`;
                const currentCount = adhkarCounts[countKey] || 0;
                const isDone = currentCount >= dhikr.repeat;

                return (
                  <div
                    key={dhikr.id}
                    className={`p-5 rounded-2xl border transition-colors flex flex-col justify-between gap-4 ${
                      isDone
                        ? 'bg-[#14532D]/5 dark:bg-[#D97706]/10 border-[#14532D]/35 dark:border-[#D97706]/40'
                        : 'bg-white dark:bg-[#151B19] border-[#14532D]/25 dark:border-[#D97706]/30'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#14532D] dark:text-[#FCD34D] flex items-center gap-1.5">
                          <Heart className="w-3.5 h-3.5 fill-current" />
                          <span>{dhikr.title}</span>
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 text-[11px] rounded-lg bg-[#14532D]/10 dark:bg-[#D97706]/15 text-[#14532D] dark:text-[#FCD34D]">
                            ذكري الخاص
                          </span>
                          <button
                            type="button"
                            onClick={() => onDeleteCustomDhikr(dhikr.id)}
                            aria-label={`حذف ${dhikr.title}`}
                            title="حذف من مفضلتي"
                            className="p-1 text-stone-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="font-editorial text-lg text-stone-900 dark:text-stone-100 leading-relaxed">
                        {dhikr.text}
                      </p>

                      {dhikr.virtue && (
                        <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                          {dhikr.virtue}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onIncrementDhikr(countKey, dhikr.repeat)}
                      className={`w-full py-2.5 px-4 text-xs font-medium rounded-xl transition-colors flex items-center justify-center gap-2 ${
                        isDone
                          ? 'bg-[#14532D] dark:bg-[#D97706] text-white'
                          : 'bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-900 dark:text-stone-100'
                      }`}
                    >
                      {isDone ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>
                            تم بحمد الله ({toArabicDigits(currentCount)} /{' '}
                            {toArabicDigits(dhikr.repeat)})
                          </span>
                        </>
                      ) : (
                        <span className="tabular-nums">
                          اضغط للذكر ({toArabicDigits(currentCount)} /{' '}
                          {toArabicDigits(dhikr.repeat)})
                        </span>
                      )}
                    </button>
                  </div>
                );
              })}

            {/* Built-in Miscellaneous Adhkar */}
            {visibleBuiltInMisc.map((dhikr) => {
              const countKey = `misc_${dhikr.id}`;
              const currentCount = adhkarCounts[countKey] || 0;
              const isDone = currentCount >= dhikr.repeat;
              const isFav = favoriteMiscAdhkarIds.includes(dhikr.id);

              return (
                <div
                  key={dhikr.id}
                  className={`p-5 rounded-2xl border transition-colors flex flex-col justify-between gap-4 ${
                    isDone
                      ? 'bg-[#14532D]/5 dark:bg-[#D97706]/10 border-[#14532D]/35 dark:border-[#D97706]/40'
                      : 'bg-white dark:bg-[#151B19] border-stone-200 dark:border-stone-800'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
                      <span className="font-semibold text-[#14532D] dark:text-[#FCD34D] flex items-center gap-1.5">
                        <Book className="w-3.5 h-3.5" />
                        <span>{dhikr.title}</span>
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="tabular-nums">
                          التكرار: {toArabicDigits(dhikr.repeat)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleFavoriteMiscDhikr(dhikr.id)}
                          aria-label={isFav ? `إزالة ${dhikr.title} من المفضلة` : `إضافة ${dhikr.title} للمفضلة`}
                          title={isFav ? 'محفوظ في مفضلتي' : 'إضافة للمفضلة'}
                          className={`p-1 rounded-lg transition-colors ${
                            isFav
                              ? 'text-[#B45309] dark:text-[#FCD34D]'
                              : 'text-stone-400 hover:text-stone-700 dark:hover:text-stone-200'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                    </div>

                    <p className="font-editorial text-lg text-stone-900 dark:text-stone-100 leading-relaxed">
                      {dhikr.text}
                    </p>

                    <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                      {dhikr.virtue}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onIncrementDhikr(countKey, dhikr.repeat)}
                    className={`w-full py-2.5 px-4 text-xs font-medium rounded-xl transition-colors flex items-center justify-center gap-2 ${
                      isDone
                        ? 'bg-[#14532D] dark:bg-[#D97706] text-white'
                        : 'bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-900 dark:text-stone-100'
                    }`}
                  >
                    {isDone ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>
                          تم بحمد الله ({toArabicDigits(currentCount)} /{' '}
                          {toArabicDigits(dhikr.repeat)})
                        </span>
                      </>
                    ) : (
                      <span className="tabular-nums">
                        اضغط للذكر ({toArabicDigits(currentCount)} /{' '}
                        {toArabicDigits(dhikr.repeat)})
                      </span>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Digital Tasbih Counter & Most Repeated Adhkar Log */}
      <TasbihSection
        tasbihState={tasbihState}
        onTapTasbih={onTapTasbih}
        onSelectDhikr={onSelectTasbihDhikr}
        onAddCustomDhikr={onAddCustomTasbihDhikr}
        onResetSession={onResetTasbihSession}
        onUpdateDailyGoal={onUpdateTasbihDailyGoal}
        onUpdateRoundTarget={onUpdateTasbihRoundTarget}
        onToggleSound={onToggleTasbihSound}
      />

      {/* Today's Prayer Schedule Strip */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-stone-200 dark:border-stone-800 pb-4">
          <div>
            <div className="text-xs text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" />
              <span>مواقيت الصلاة اليوم في {cityName}</span>
            </div>
            <h2 className="font-editorial text-2xl font-bold text-stone-900 dark:text-stone-50 mt-1">
              حافظ على الصلاة في وقتها
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('reminders')}
            className="text-sm font-medium text-[#14532D] dark:text-[#D97706] hover:underline whitespace-nowrap shrink-0"
          >
            تغيير المدينة وإعدادات الأذان
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {prayerList.map((p) => {
            const isNext = nextPrayer.key === p.key;
            return (
              <div
                key={p.key}
                className={`p-4 rounded-xl border transition-colors ${
                  isNext
                    ? 'bg-[#14532D] dark:bg-[#D97706] text-white border-transparent'
                    : 'bg-white dark:bg-[#151B19] text-stone-900 dark:text-stone-100 border-stone-200 dark:border-stone-800'
                }`}
              >
                <div
                  className={`text-xs ${
                    isNext ? 'text-stone-100' : 'text-stone-500 dark:text-stone-400'
                  }`}
                >
                  {p.name}
                  {isNext ? ' · القادمة' : ''}
                </div>
                <div className="mt-2 text-lg font-bold tabular-nums">{p.formattedTime}</div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
