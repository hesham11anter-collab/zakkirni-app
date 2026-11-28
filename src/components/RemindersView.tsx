import React from 'react';
import {
  Bell,
  BellOff,
  Book,
  Compass,
  Heart,
  MapPin,
  RotateCcw,
  Volume2,
  CheckCircle2,
} from 'lucide-react';
import {
  CALCULATION_METHODS,
  CITIES,
  CalculationMethodId,
  SALAWAT_FORMULAS,
} from '../data/salawatAndCities';
import { AdhkarPeriod } from '../data/adhkar';
import { toArabicDigits } from '../data/surahs';
import {
  NextPrayerInfo,
  PrayerDisplayItem,
  PrayerKey,
} from '../utils/prayerTimes';
import {
  DEFAULT_PRAYER_TONES,
  PRAYER_TONES,
  PrayerToneId,
} from '../utils/reminderSound';
import { AdhkarReminderSettings } from './HomeView';
import { AboutAppCard } from './SettingsModal';

export interface PrayerReminderSettings {
  cityId: string;
  customCoords: { lat: number; lng: number; label: string; tzOffset: number } | null;
  methodId: CalculationMethodId;
  enabledPrayers: Record<Exclude<PrayerKey, 'sunrise'>, boolean>;
  prayerTones: Record<Exclude<PrayerKey, 'sunrise'>, PrayerToneId>;
  preReminderMinutes: number;
  soundEnabled: boolean;
}

export interface SalawatSettings {
  enabled: boolean;
  intervalMinutes: number;
  soundEnabled: boolean;
}

interface RemindersViewProps {
  now: Date;
  prayerSettings: PrayerReminderSettings;
  onUpdatePrayerSettings: (patch: Partial<PrayerReminderSettings>) => void;
  onDetectLocation: () => void;
  isDetectingLocation: boolean;
  locationMessage: string | null;
  prayerList: PrayerDisplayItem[];
  nextPrayer: NextPrayerInfo;
  onTestPrayerAlert: () => void;
  onPreviewPrayerTone: (toneId: PrayerToneId) => void;

  salawatSettings: SalawatSettings;
  onUpdateSalawatSettings: (patch: Partial<SalawatSettings>) => void;
  salawatCountdownText: string;
  salawatCountToday: number;
  onIncrementSalawat: () => void;
  onResetSalawatToday: () => void;
  onTestSalawatAlert: () => void;

  notificationPermission: NotificationPermission | 'unsupported';
  onRequestNotificationPermission: () => void;

  adhkarSettings: AdhkarReminderSettings;
  onUpdateAdhkarSettings: (patch: Partial<AdhkarReminderSettings>) => void;
  onTestAdhkarAlert: (period: AdhkarPeriod) => void;
}

export const RemindersView: React.FC<RemindersViewProps> = ({
  prayerSettings,
  onUpdatePrayerSettings,
  onDetectLocation,
  isDetectingLocation,
  locationMessage,
  prayerList,
  nextPrayer,
  onTestPrayerAlert,
  onPreviewPrayerTone,
  salawatSettings,
  onUpdateSalawatSettings,
  salawatCountdownText,
  salawatCountToday,
  onIncrementSalawat,
  onResetSalawatToday,
  onTestSalawatAlert,
  notificationPermission,
  onRequestNotificationPermission,
  adhkarSettings,
  onUpdateAdhkarSettings,
  onTestAdhkarAlert,
}) => {
  const activeCity = CITIES.find((c) => c.id === prayerSettings.cityId) || CITIES[0];
  const displayLocation = prayerSettings.customCoords
    ? prayerSettings.customCoords.label
    : `${activeCity.name} · ${activeCity.country}`;

  return (
    <div className="space-y-10">
      {/* Page Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-6">
        <div className="space-y-1.5">
          <div className="text-xs text-stone-500 dark:text-stone-400">
            منظومة التذكير بالصلاة والصلاة على النبي ﷺ
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-50">
            المواقيت والتذكير
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-300 max-w-2xl">
            تنبيهات تلقائية عند دخول كل وقت صلاة، وتذكير دوري كل ساعة بالصلاة على النبي محمد ﷺ عبر المتصفح والصوت الهادئ.
          </p>
        </div>

        {notificationPermission !== 'unsupported' && (
          <div className="shrink-0">
            {notificationPermission === 'granted' ? (
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#14532D] dark:text-[#4ADE80]">
                <CheckCircle2 className="w-4 h-4" />
                <span>إشعارات المتصفح مفعّلة</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={onRequestNotificationPermission}
                className="px-4 py-2.5 text-xs font-medium bg-[#14532D] hover:bg-[#166534] dark:bg-[#D97706] dark:hover:bg-[#B45309] text-white rounded-xl transition-colors flex items-center gap-2 whitespace-nowrap"
              >
                <Bell className="w-4 h-4" />
                <span>السماح بإشعارات المتصفح</span>
              </button>
            )}
          </div>
        )}
      </header>

      {/* Two-Column Core Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Column 1: Prayer Times & Adhan Reminders */}
        <section className="lg:col-span-7 bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 rounded-2xl overflow-hidden">
          {/* Visual Header */}
          <div className="relative h-48 bg-stone-900 overflow-hidden">
            <img
              src="/src/assets/images/prayer_times_arch_1795862437515.jpg"
              alt="قوس معماري إسلامي يطل على أفق الغسق"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
            <div className="absolute bottom-5 right-6 left-6 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <div className="text-xs text-stone-300 flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  <span>{displayLocation}</span>
                </div>
                <div className="font-editorial text-2xl font-bold mt-0.5">
                  الصلاة القادمة: {nextPrayer.name}
                </div>
              </div>
              <div className="text-left">
                <div className="text-xs text-stone-300">المتبقي على الأذان</div>
                <div className="text-2xl font-bold tabular-nums" dir="ltr">
                  {nextPrayer.countdownText}
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Location & Method Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-stone-600 dark:text-stone-300">
                  المدينة
                </label>
                <div className="flex items-center gap-2">
                  <select
                    value={prayerSettings.customCoords ? 'custom' : prayerSettings.cityId}
                    onChange={(e) => {
                      const city = CITIES.find((c) => c.id === e.target.value);
                      if (city) {
                        onUpdatePrayerSettings({
                          cityId: city.id,
                          customCoords: null,
                          methodId: city.method,
                        });
                      }
                    }}
                    className="flex-1 text-sm bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-700 rounded-xl px-3 py-2.5 text-stone-900 dark:text-stone-100"
                  >
                    {prayerSettings.customCoords && (
                      <option value="custom">{prayerSettings.customCoords.label}</option>
                    )}
                    {CITIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.country})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={onDetectLocation}
                    disabled={isDetectingLocation}
                    className="p-2.5 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 rounded-xl transition-colors shrink-0"
                    title="تحديد موقعي الجغرافي تلقائيًا"
                    aria-label="تحديد الموقع تلقائيًا"
                  >
                    <MapPin className="w-4 h-4" />
                  </button>
                </div>
                {locationMessage && (
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    {locationMessage}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-stone-600 dark:text-stone-300">
                  طريقة الحساب الفلكي
                </label>
                <select
                  value={prayerSettings.methodId}
                  onChange={(e) =>
                    onUpdatePrayerSettings({
                      methodId: e.target.value as CalculationMethodId,
                    })
                  }
                  className="w-full text-sm bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-700 rounded-xl px-3 py-2.5 text-stone-900 dark:text-stone-100"
                >
                  {(Object.keys(CALCULATION_METHODS) as CalculationMethodId[]).map((mId) => (
                    <option key={mId} value={mId}>
                      {CALCULATION_METHODS[mId].name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Prayer List with Per-Prayer Notification Toggle & Custom Alert Tone */}
            <div className="divide-y divide-stone-100 dark:divide-stone-800 border-t border-b border-stone-100 dark:border-stone-800">
              {prayerList.map((p) => {
                const isNext = nextPrayer.key === p.key;
                const toggleKey = p.key !== 'sunrise' ? p.key : null;
                const enabled = toggleKey
                  ? prayerSettings.enabledPrayers[toggleKey]
                  : false;
                const selectedTone: PrayerToneId = toggleKey
                  ? prayerSettings.prayerTones?.[toggleKey] ??
                    DEFAULT_PRAYER_TONES[toggleKey]
                  : 'hijaz';

                return (
                  <div
                    key={p.key}
                    className={`py-3.5 px-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                      isNext ? 'bg-[#14532D]/5 dark:bg-[#D97706]/10 rounded-xl' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between sm:justify-start gap-3">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-stone-900 dark:text-stone-100">
                          {p.name}
                        </span>
                        {isNext && (
                          <span className="text-xs font-medium text-[#14532D] dark:text-[#FCD34D]">
                            · الصلاة القادمة
                          </span>
                        )}
                      </div>
                      <span className="sm:hidden text-base font-bold tabular-nums text-stone-900 dark:text-stone-100">
                        {p.formattedTime}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5">
                      {toggleKey && (
                        <div className="flex items-center gap-1.5">
                          <select
                            value={selectedTone}
                            onChange={(e) => {
                              const nextTone = e.target.value as PrayerToneId;
                              onUpdatePrayerSettings({
                                prayerTones: {
                                  ...(prayerSettings.prayerTones || DEFAULT_PRAYER_TONES),
                                  [toggleKey]: nextTone,
                                },
                              });
                              if (nextTone !== 'silent') {
                                onPreviewPrayerTone(nextTone);
                              }
                            }}
                            aria-label={`نغمة تنبيه صلاة ${p.name}`}
                            className="text-xs bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-700 rounded-lg px-2.5 py-1.5 text-stone-800 dark:text-stone-200"
                          >
                            {PRAYER_TONES.map((tone) => (
                              <option key={tone.id} value={tone.id}>
                                {tone.name}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            disabled={selectedTone === 'silent'}
                            onClick={() => onPreviewPrayerTone(selectedTone)}
                            title={
                              selectedTone === 'silent'
                                ? 'النغمة صامتة'
                                : `معاينة نغمة ${p.name}`
                            }
                            aria-label={`معاينة نغمة صلاة ${p.name}`}
                            className="p-1.5 rounded-lg border border-stone-200 dark:border-stone-700 bg-[#F9F6F0] dark:bg-[#0D1110] text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40 transition-colors"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      <div className="flex items-center gap-3">
                        <span className="hidden sm:inline text-base font-bold tabular-nums text-stone-900 dark:text-stone-100">
                          {p.formattedTime}
                        </span>

                        {toggleKey ? (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdatePrayerSettings({
                                enabledPrayers: {
                                  ...prayerSettings.enabledPrayers,
                                  [toggleKey]: !enabled,
                                },
                              })
                            }
                            className={`p-2 rounded-xl transition-colors min-h-[38px] min-w-[38px] flex items-center justify-center ${
                              enabled
                                ? 'bg-[#14532D]/10 dark:bg-[#D97706]/20 text-[#14532D] dark:text-[#FCD34D]'
                                : 'bg-stone-100 dark:bg-stone-800 text-stone-400'
                            }`}
                            aria-label={
                              enabled ? `إيقاف تنبيه ${p.name}` : `تفعيل تنبيه ${p.name}`
                            }
                            title={enabled ? 'التنبيه مفعّل' : 'التنبيه متوقف'}
                          >
                            {enabled ? (
                              <Bell className="w-4 h-4" />
                            ) : (
                              <BellOff className="w-4 h-4" />
                            )}
                          </button>
                        ) : (
                          <span className="w-[38px] text-center text-xs text-stone-400">—</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Sound & Pre-Prayer Reminder */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 text-xs font-medium text-stone-700 dark:text-stone-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prayerSettings.soundEnabled}
                    onChange={(e) =>
                      onUpdatePrayerSettings({ soundEnabled: e.target.checked })
                    }
                    className="accent-[#14532D] dark:accent-[#D97706] w-4 h-4"
                  />
                  <span>تشغيل نغمة التنبيه عند الأذان</span>
                </label>

                <div className="flex items-center gap-2 text-xs text-stone-600 dark:text-stone-300">
                  <span>تنبيه قبل الوقت بـ</span>
                  <select
                    value={prayerSettings.preReminderMinutes}
                    onChange={(e) =>
                      onUpdatePrayerSettings({
                        preReminderMinutes: Number(e.target.value),
                      })
                    }
                    className="bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-700 rounded-lg px-2 py-1 text-xs"
                  >
                    <option value={0}>عند دخول الوقت فقط</option>
                    <option value={5}>٥ دقائق</option>
                    <option value={10}>١٠ دقائق</option>
                    <option value={15}>١٥ دقيقة</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={onTestPrayerAlert}
                className="px-4 py-2 text-xs font-medium border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-200 rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>تجربة تنبيه الصلاة الآن</span>
              </button>
            </div>
          </div>
        </section>

        {/* Column 2: Hourly Salawat Upon Prophet Muhammad ﷺ */}
        <section className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 rounded-2xl p-6 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-stone-100 dark:border-stone-800 pb-4">
              <div className="space-y-1">
                <div className="text-xs text-stone-500 dark:text-stone-400">
                  التذكير الدوري بالصلاة على النبي ﷺ
                </div>
                <h2 className="font-editorial text-2xl font-bold text-stone-900 dark:text-stone-50">
                  كل ساعة على الحبيب المصطفى ﷺ
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  onUpdateSalawatSettings({ enabled: !salawatSettings.enabled })
                }
                className={`px-3.5 py-2 text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                  salawatSettings.enabled
                    ? 'bg-[#14532D] dark:bg-[#D97706] text-white'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300'
                }`}
              >
                {salawatSettings.enabled ? 'التذكير مفعّل' : 'التذكير متوقف'}
              </button>
            </div>

            {/* Countdown Box */}
            <div className="p-5 rounded-xl bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-800 flex items-center justify-between gap-4">
              <div>
                <div className="text-xs text-stone-500 dark:text-stone-400">
                  التذكير القادم بالصلاة على النبي ﷺ
                </div>
                <div className="text-2xl font-bold tabular-nums text-stone-900 dark:text-stone-100 mt-1">
                  {salawatSettings.enabled ? salawatCountdownText : 'متوقف حاليًا'}
                </div>
              </div>
              <button
                type="button"
                onClick={onTestSalawatAlert}
                className="px-3.5 py-2 text-xs font-medium bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                تجربة التنبيه الآن
              </button>
            </div>

            {/* Interval Selector */}
            <div className="space-y-2">
              <div className="text-xs font-medium text-stone-600 dark:text-stone-300">
                تكرار التذكير
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-[#F9F6F0] dark:bg-[#0D1110] rounded-xl">
                {[
                  { mins: 60, label: 'كل ساعة' },
                  { mins: 30, label: 'كل ٣٠ د' },
                  { mins: 15, label: 'كل ١٥ د' },
                  { mins: 120, label: 'كل ساعتين' },
                ].map((opt) => (
                  <button
                    key={opt.mins}
                    type="button"
                    onClick={() =>
                      onUpdateSalawatSettings({ intervalMinutes: opt.mins })
                    }
                    className={`py-2 px-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                      salawatSettings.intervalMinutes === opt.mins
                        ? 'bg-white dark:bg-[#1E2623] text-stone-900 dark:text-stone-100 shadow-xs'
                        : 'text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <label className="flex items-center gap-2 text-xs text-stone-600 dark:text-stone-300 pt-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={salawatSettings.soundEnabled}
                  onChange={(e) =>
                    onUpdateSalawatSettings({ soundEnabled: e.target.checked })
                  }
                  className="accent-[#14532D] dark:accent-[#D97706] w-4 h-4"
                />
                <span>تشغيل رنين لطيف مع كل تذكير بالصلاة على النبي ﷺ</span>
              </label>
            </div>

            {/* Interactive Tasbih / Salawat Counter */}
            <div className="pt-4 border-t border-stone-100 dark:border-stone-800 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-stone-500 dark:text-stone-400">
                    مسبحة الصلاة على النبي ﷺ اليوم
                  </div>
                  <div className="text-3xl font-bold tabular-nums text-stone-900 dark:text-stone-50 mt-0.5">
                    {toArabicDigits(salawatCountToday)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onResetSalawatToday}
                  className="p-2 text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800"
                  title="تصفير عداد اليوم"
                  aria-label="تصفير عداد اليوم"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={onIncrementSalawat}
                className="w-full py-3.5 px-4 bg-[#14532D] hover:bg-[#166534] dark:bg-[#D97706] dark:hover:bg-[#B45309] text-white text-sm font-medium rounded-xl transition-transform active:scale-[0.99] flex items-center justify-center gap-2"
              >
                <Heart className="w-4 h-4 fill-current" />
                <span>اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ ﷺ (+١)</span>
              </button>
            </div>
          </div>

          {/* Morning & Evening Adhkar Reminder Settings Card */}
          <div className="bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Book className="w-5 h-5 text-[#14532D] dark:text-[#D97706]" />
              <h3 className="font-editorial text-xl font-bold text-stone-900 dark:text-stone-50">
                تذكير أذكار الصباح والمساء
              </h3>
            </div>

            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-[#F9F6F0] dark:bg-[#0D1110] flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                  أذكار الصباح
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    value={adhkarSettings.sabahTime}
                    onChange={(e) => onUpdateAdhkarSettings({ sabahTime: e.target.value })}
                    aria-label="وقت تذكير أذكار الصباح"
                    className="text-xs tabular-nums bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-700 rounded-lg px-2 py-1"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateAdhkarSettings({ sabahEnabled: !adhkarSettings.sabahEnabled })
                    }
                    className={`p-1.5 rounded-lg ${
                      adhkarSettings.sabahEnabled
                        ? 'bg-[#14532D]/10 dark:bg-[#D97706]/20 text-[#14532D] dark:text-[#FCD34D]'
                        : 'bg-stone-200 dark:bg-stone-800 text-stone-400'
                    }`}
                    aria-label="تبديل تذكير أذكار الصباح"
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
                    className="px-2.5 py-1 text-xs border border-stone-200 dark:border-stone-700 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800"
                  >
                    تجربة
                  </button>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F9F6F0] dark:bg-[#0D1110] flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                  أذكار المساء
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    value={adhkarSettings.masaTime}
                    onChange={(e) => onUpdateAdhkarSettings({ masaTime: e.target.value })}
                    aria-label="وقت تذكير أذكار المساء"
                    className="text-xs tabular-nums bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-700 rounded-lg px-2 py-1"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateAdhkarSettings({ masaEnabled: !adhkarSettings.masaEnabled })
                    }
                    className={`p-1.5 rounded-lg ${
                      adhkarSettings.masaEnabled
                        ? 'bg-[#14532D]/10 dark:bg-[#D97706]/20 text-[#14532D] dark:text-[#FCD34D]'
                        : 'bg-stone-200 dark:bg-stone-800 text-stone-400'
                    }`}
                    aria-label="تبديل تذكير أذكار المساء"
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
                    className="px-2.5 py-1 text-xs border border-stone-200 dark:border-stone-700 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800"
                  >
                    تجربة
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Authentic Salawat Formulas Card */}
          <div className="bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 rounded-2xl p-6 space-y-4">
            <h3 className="font-editorial text-xl font-bold text-stone-900 dark:text-stone-50">
              صيغ مأثورة للصلاة على النبي ﷺ
            </h3>
            <div className="divide-y divide-stone-100 dark:divide-stone-800">
              {SALAWAT_FORMULAS.map((f) => (
                <div key={f.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                  <div className="text-xs font-semibold text-[#14532D] dark:text-[#D97706]">
                    {f.title}
                  </div>
                  <p className="font-editorial text-lg text-stone-900 dark:text-stone-100 leading-relaxed">
                    {f.text}
                  </p>
                  <p className="text-xs text-stone-500 dark:text-stone-400">{f.virtue}</p>
                </div>
              ))}
            </div>
          </div>

          {/* About App Card */}
          <AboutAppCard />
        </section>
      </div>
    </div>
  );
};
