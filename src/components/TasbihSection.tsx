import React, { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  Calendar,
  CheckCircle2,
  Flame,
  Plus,
  RotateCcw,
  Target,
  TrendingUp,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { toArabicDigits } from '../data/surahs';
import { playSalawatChime } from '../utils/reminderSound';

export interface DhikrLogEntry {
  id: string;
  text: string;
  totalCount: number;
  todayCount: number;
  lastUsedAt: number;
}

export interface DailyGoalRecord {
  count: number;
  goal: number;
}

export interface TasbihState {
  dailyGoal: number;
  sessionCount: number;
  roundTarget: number; // 33 | 100 | 0 (open)
  activeDhikrId: string;
  soundOnMilestone: boolean;
  dateKey: string;
  entries: DhikrLogEntry[];
  dailyHistory?: Record<string, DailyGoalRecord>;
}

export function formatIsoDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DEFAULT_TASBIH_PHRASES: { id: string; text: string }[] = [
  { id: 'subhanallah', text: 'سُبْحَانَ اللَّهِ' },
  { id: 'alhamdulillah', text: 'الْحَمْدُ لِلَّهِ' },
  { id: 'allahuakbar', text: 'اللَّهُ أَكْبَرُ' },
  { id: 'tahlil', text: 'لَا إِلَهَ إِلَّا اللَّهُ' },
  { id: 'istighfar', text: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ' },
  { id: 'hawqala', text: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ' },
  { id: 'tasbih-azim', text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ' },
  { id: 'salawat-dhikr', text: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ ﷺ' },
];

interface TasbihSectionProps {
  tasbihState: TasbihState;
  onTapTasbih: () => void;
  onSelectDhikr: (dhikrId: string) => void;
  onAddCustomDhikr: (text: string) => void;
  onResetSession: () => void;
  onUpdateDailyGoal: (goal: number) => void;
  onUpdateRoundTarget: (target: number) => void;
  onToggleSound: () => void;
}

const ARABIC_WEEKDAYS = [
  'الأحد',
  'الإثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
];

export const TasbihSection: React.FC<TasbihSectionProps> = ({
  tasbihState,
  onTapTasbih,
  onSelectDhikr,
  onAddCustomDhikr,
  onResetSession,
  onUpdateDailyGoal,
  onUpdateRoundTarget,
  onToggleSound,
}) => {
  const [customInput, setCustomInput] = useState('');
  const [goalInput, setGoalInput] = useState(String(tasbihState.dailyGoal));
  const [showCustomGoal, setShowCustomGoal] = useState(false);
  const [statsMode, setStatsMode] = useState<'weekly' | 'daily'>('weekly');

  const activeEntry =
    tasbihState.entries.find((e) => e.id === tasbihState.activeDhikrId) ||
    tasbihState.entries[0];

  const todayTotal = useMemo(
    () => tasbihState.entries.reduce((sum, e) => sum + e.todayCount, 0),
    [tasbihState.entries]
  );

  const allTimeTotal = useMemo(
    () => tasbihState.entries.reduce((sum, e) => sum + e.totalCount, 0),
    [tasbihState.entries]
  );

  const goalProgressPct =
    tasbihState.dailyGoal > 0
      ? Math.min(100, Math.round((todayTotal / tasbihState.dailyGoal) * 100))
      : 0;
  const goalReached = todayTotal >= tasbihState.dailyGoal && tasbihState.dailyGoal > 0;

  const sortedMostRepeated = useMemo(() => {
    return [...tasbihState.entries]
      .sort((a, b) => b.totalCount - a.totalCount || b.todayCount - a.todayCount);
  }, [tasbihState.entries]);

  const maxTotalCount = Math.max(1, sortedMostRepeated[0]?.totalCount || 1);

  // Daily & Weekly Goals Statistics computed strictly from persisted dailyHistory + todayTotal
  const weeklyStats = useMemo(() => {
    const now = new Date();
    const history = tasbihState.dailyHistory || {};
    const todayIso = formatIsoDateKey(now);

    const days = Array.from({ length: 7 }, (_, idx) => {
      const offset = 6 - idx; // 6 days ago -> 0 (today)
      const d = new Date(now);
      d.setDate(now.getDate() - offset);
      const iso = formatIsoDateKey(d);
      const rec =
        iso === todayIso
          ? { count: todayTotal, goal: tasbihState.dailyGoal }
          : history[iso] || { count: 0, goal: tasbihState.dailyGoal };
      const goalVal = Math.max(1, rec.goal || tasbihState.dailyGoal);
      const pct = Math.min(100, Math.round((rec.count / goalVal) * 100));
      const achieved = rec.count >= goalVal && rec.count > 0;
      const dayLabel = offset === 0 ? 'اليوم' : ARABIC_WEEKDAYS[d.getDay()];
      return {
        iso,
        dayLabel,
        count: rec.count,
        goal: goalVal,
        pct,
        achieved,
        isToday: offset === 0,
      };
    });

    const weekTotal = days.reduce((s, d) => s + d.count, 0);
    const goalsMetCount = days.filter((d) => d.achieved).length;
    const weeklyAvg = Math.round(weekTotal / 7);
    const maxScale = Math.max(
      tasbihState.dailyGoal,
      ...days.map((d) => d.count),
      1
    );

    // Consecutive streak ending today (or yesterday if today hasn't met goal yet)
    let streak = 0;
    const startIdx = days[6].achieved ? 6 : 5;
    for (let i = startIdx; i >= 0; i--) {
      if (days[i].achieved) streak++;
      else break;
    }

    return {
      days,
      weekTotal,
      goalsMetCount,
      weeklyAvg,
      maxScale,
      streak,
    };
  }, [tasbihState.dailyHistory, tasbihState.dailyGoal, todayTotal]);

  const todayBreakdown = useMemo(() => {
    return [...tasbihState.entries]
      .filter((e) => e.todayCount > 0)
      .sort((a, b) => b.todayCount - a.todayCount);
  }, [tasbihState.entries]);

  const handleTap = () => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(14);
    }
    const nextSession = tasbihState.sessionCount + 1;
    const nextToday = todayTotal + 1;
    if (
      tasbihState.soundOnMilestone &&
      ((tasbihState.roundTarget > 0 && nextSession % tasbihState.roundTarget === 0) ||
        nextToday === tasbihState.dailyGoal)
    ) {
      playSalawatChime();
    }
    onTapTasbih();
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customInput.trim();
    if (!cleaned) return;
    onAddCustomDhikr(cleaned);
    setCustomInput('');
  };

  const handleSaveCustomGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Math.max(10, Math.min(100000, Number(goalInput) || 100));
    onUpdateDailyGoal(parsed);
    setGoalInput(String(parsed));
    setShowCustomGoal(false);
  };

  // SVG Ring math
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (goalProgressPct / 100) * circumference;
  const goalLineBottomPct = Math.min(
    96,
    Math.round((tasbihState.dailyGoal / weeklyStats.maxScale) * 100)
  );

  return (
    <section id="tasbih-section" className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-4">
        <div className="space-y-1">
          <div className="text-xs text-stone-500 dark:text-stone-400">
            الذكر المضاعف · إجمالي التسبيحات المسجلة:{' '}
            <span className="tabular-nums font-medium">
              {toArabicDigits(allTimeTotal)}
            </span>
          </div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50">
            عداد التسبيح الرقمي
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            className="px-3.5 py-2 text-xs font-medium bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            {tasbihState.soundOnMilestone ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#14532D] dark:text-[#D97706]" />
                <span>تنبيه إتمام الدورة مفعّل</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-stone-400" />
                <span>التنبيه الصوتي صامت</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Tasbih Counter & Daily Goal */}
        <div className="lg:col-span-7 bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 rounded-2xl p-6 space-y-6">
          {/* Daily Goal & Progress Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-800">
            <div className="flex items-center gap-4">
              <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                <svg className="w-20 h-20 -rotate-90" viewBox="0 0 92 92" aria-hidden="true">
                  <circle
                    cx="46"
                    cy="46"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    className="text-stone-200 dark:text-stone-800"
                  />
                  <circle
                    cx="46"
                    cy="46"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="text-[#14532D] dark:text-[#D97706] transition-all duration-200"
                  />
                </svg>
                <span className="absolute text-xs font-bold tabular-nums text-stone-900 dark:text-stone-100">
                  {toArabicDigits(goalProgressPct)}٪
                </span>
              </div>

              <div className="space-y-1">
                <div className="text-xs text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5" />
                  <span>الهدف اليومي للتسبيح</span>
                </div>
                <div className="text-xl font-bold tabular-nums text-stone-900 dark:text-stone-100">
                  {toArabicDigits(todayTotal)} / {toArabicDigits(tasbihState.dailyGoal)}
                </div>
                {goalReached ? (
                  <div className="text-xs font-medium text-[#14532D] dark:text-[#4ADE80] flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>أتممت هدفك اليومي بحمد الله</span>
                  </div>
                ) : (
                  <div className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                    المتبقي للهدف: {toArabicDigits(Math.max(0, tasbihState.dailyGoal - todayTotal))}
                  </div>
                )}
              </div>
            </div>

            {/* Goal Presets */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {[100, 300, 500, 1000].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      onUpdateDailyGoal(g);
                      setGoalInput(String(g));
                      setShowCustomGoal(false);
                    }}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-lg tabular-nums transition-colors ${
                      tasbihState.dailyGoal === g && !showCustomGoal
                        ? 'bg-[#14532D] dark:bg-[#D97706] text-white'
                        : 'bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                    }`}
                  >
                    {toArabicDigits(g)}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowCustomGoal((s) => !s)}
                  className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
                >
                  هدف مخصص
                </button>
              </div>

              {showCustomGoal && (
                <form onSubmit={handleSaveCustomGoal} className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={10}
                    max={100000}
                    value={goalInput}
                    onChange={(e) => setGoalInput(e.target.value)}
                    aria-label="الهدف اليومي المخصص"
                    className="w-24 px-2.5 py-1 text-xs tabular-nums bg-white dark:bg-[#151B19] border border-stone-300 dark:border-stone-700 rounded-lg text-stone-900 dark:text-stone-100"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1 text-xs font-medium bg-[#14532D] dark:bg-[#D97706] text-white rounded-lg"
                  >
                    حفظ
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Select Active Dhikr */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
              <span>اختر الذكر الحالي</span>
              <span>
                تسبيحات هذا الذكر اليوم:{' '}
                <strong className="tabular-nums text-stone-800 dark:text-stone-200">
                  {toArabicDigits(activeEntry?.todayCount || 0)}
                </strong>
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {tasbihState.entries.map((entry) => {
                const isSelected = entry.id === activeEntry?.id;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => onSelectDhikr(entry.id)}
                    className={`px-3 py-2 text-xs font-medium rounded-xl border transition-colors ${
                      isSelected
                        ? 'bg-[#14532D] dark:bg-[#D97706] text-white border-transparent'
                        : 'bg-[#F9F6F0] dark:bg-[#0D1110] border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                    }`}
                  >
                    {entry.text}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Big Tactile Counter Surface */}
          <div className="space-y-4">
            <button
              type="button"
              onClick={handleTap}
              className="w-full min-h-[168px] p-6 rounded-2xl bg-[#14532D] hover:bg-[#166534] dark:bg-[#D97706] dark:hover:bg-[#B45309] text-white transition-transform active:scale-[0.985] flex flex-col items-center justify-center gap-3 text-center select-none cursor-pointer"
            >
              <span className="font-editorial text-2xl sm:text-3xl font-bold leading-relaxed">
                {activeEntry?.text}
              </span>
              <span className="text-4xl sm:text-5xl font-bold tabular-nums">
                {toArabicDigits(tasbihState.sessionCount)}
              </span>
              <span className="text-xs text-white/80">
                اضغط هنا للتسبيح
                {tasbihState.roundTarget > 0
                  ? ` · الدورة كل ${toArabicDigits(tasbihState.roundTarget)}`
                  : ''}
              </span>
            </button>

            {/* Session Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 bg-[#F9F6F0] dark:bg-[#0D1110] rounded-xl border border-stone-200 dark:border-stone-800">
                {[
                  { val: 33, label: 'دورة ٣٣' },
                  { val: 100, label: 'دورة ١٠٠' },
                  { val: 0, label: 'مفتوح' },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => onUpdateRoundTarget(opt.val)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                      tasbihState.roundTarget === opt.val
                        ? 'bg-white dark:bg-[#1E2623] text-stone-900 dark:text-stone-100 shadow-xs'
                        : 'text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onResetSession}
                className="px-4 py-2 text-xs font-medium border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>تصفير عداد الجلسة</span>
              </button>
            </div>
          </div>

          {/* Add Custom Dhikr */}
          <form
            onSubmit={handleAddCustom}
            className="pt-4 border-t border-stone-100 dark:border-stone-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="أضف ذكرًا خاصًا بك (مثل: لا إله إلا أنت سبحانك إني كنت من الظالمين)..."
              className="flex-1 text-xs sm:text-sm bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2.5 text-xs font-medium bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 rounded-xl hover:opacity-90 transition-opacity flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة</span>
            </button>
          </form>
        </div>

        {/* Most Repeated Adhkar Log */}
        <aside className="lg:col-span-5 bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 rounded-2xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-3 border-b border-stone-100 dark:border-stone-800 pb-4">
            <div className="space-y-1">
              <div className="text-xs text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>سجل المداومة التراكمي</span>
              </div>
              <h3 className="font-editorial text-2xl font-bold text-stone-900 dark:text-stone-50">
                الأذكار الأكثر تكرارًا
              </h3>
            </div>
            <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
              {toArabicDigits(sortedMostRepeated.length)} ذكرًا
            </span>
          </div>

          <div className="divide-y divide-stone-100 dark:divide-stone-800/80 max-h-[460px] overflow-y-auto pr-1">
            {sortedMostRepeated.map((entry, idx) => {
              const widthPct = Math.round((entry.totalCount / maxTotalCount) * 100);
              const isCurrent = entry.id === activeEntry?.id;

              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => onSelectDhikr(entry.id)}
                  className={`w-full text-right py-3.5 px-2.5 rounded-xl transition-colors space-y-2 ${
                    isCurrent
                      ? 'bg-[#14532D]/5 dark:bg-[#D97706]/10'
                      : 'hover:bg-stone-50 dark:hover:bg-stone-800/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded-md bg-stone-100 dark:bg-stone-800 text-[11px] font-bold tabular-nums flex items-center justify-center shrink-0 text-stone-600 dark:text-stone-300">
                        {toArabicDigits(idx + 1)}
                      </span>
                      <span className="text-sm font-medium text-stone-900 dark:text-stone-100 truncate">
                        {entry.text}
                      </span>
                    </div>

                    <div className="text-left shrink-0">
                      <span className="text-sm font-bold tabular-nums text-[#14532D] dark:text-[#FCD34D]">
                        {toArabicDigits(entry.totalCount)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 text-[11px] text-stone-500 dark:text-stone-400">
                    <div className="flex-1 h-1.5 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#14532D] dark:bg-[#D97706] rounded-full transition-all duration-300"
                        style={{ width: `${Math.max(entry.totalCount > 0 ? 4 : 0, widthPct)}%` }}
                      />
                    </div>
                    <span className="tabular-nums shrink-0">
                      اليوم: {toArabicDigits(entry.todayCount)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>

      {/* Daily & Weekly Goal Achievement Statistics with Progress Charts */}
      <div className="bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 dark:border-stone-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#14532D]/10 dark:bg-[#D97706]/15 flex items-center justify-center text-[#14532D] dark:text-[#FCD34D] shrink-0">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-stone-500 dark:text-stone-400">
                متابعة الالتزام بالأهداف اليومية والأسبوعية
              </div>
              <h3 className="font-editorial text-2xl font-bold text-stone-900 dark:text-stone-50">
                إحصائيات الأهداف والتقدم
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-800 rounded-xl self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setStatsMode('weekly')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                statsMode === 'weekly'
                  ? 'bg-[#14532D] dark:bg-[#D97706] text-white'
                  : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              إحصائيات الأسبوع
            </button>
            <button
              type="button"
              onClick={() => setStatsMode('daily')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                statsMode === 'daily'
                  ? 'bg-[#14532D] dark:bg-[#D97706] text-white'
                  : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              تفصيل اليوم
            </button>
          </div>
        </div>

        {/* 4 Summary Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="p-4 rounded-xl bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-800 space-y-1">
            <div className="text-xs text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-[#14532D] dark:text-[#FCD34D]" />
              <span>إنجاز اليوم</span>
            </div>
            <div className="text-2xl font-bold tabular-nums text-stone-900 dark:text-stone-50">
              {toArabicDigits(goalProgressPct)}٪
            </div>
            <div className="text-[11px] text-stone-500 dark:text-stone-400 tabular-nums">
              {toArabicDigits(todayTotal)} من {toArabicDigits(tasbihState.dailyGoal)}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-800 space-y-1">
            <div className="text-xs text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#14532D] dark:text-[#FCD34D]" />
              <span>مجموع الأسبوع</span>
            </div>
            <div className="text-2xl font-bold tabular-nums text-stone-900 dark:text-stone-50">
              {toArabicDigits(weeklyStats.weekTotal)}
            </div>
            <div className="text-[11px] text-stone-500 dark:text-stone-400 tabular-nums">
              المتوسط اليومي: {toArabicDigits(weeklyStats.weeklyAvg)}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-800 space-y-1">
            <div className="text-xs text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[#14532D] dark:text-[#FCD34D]" />
              <span>أيام تحقيق الهدف</span>
            </div>
            <div className="text-2xl font-bold tabular-nums text-stone-900 dark:text-stone-50">
              {toArabicDigits(weeklyStats.goalsMetCount)} / {toArabicDigits(7)}
            </div>
            <div className="text-[11px] text-stone-500 dark:text-stone-400">
              خلال آخر ٧ أيام
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-800 space-y-1">
            <div className="text-xs text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-[#D97706]" />
              <span>سلسلة الالتزام</span>
            </div>
            <div className="text-2xl font-bold tabular-nums text-stone-900 dark:text-stone-50">
              {toArabicDigits(weeklyStats.streak)} يوم
            </div>
            <div className="text-[11px] text-stone-500 dark:text-stone-400">
              أيام متتالية مكتملة
            </div>
          </div>
        </div>

        {/* Chart Area */}
        {statsMode === 'weekly' ? (
          <div className="p-5 rounded-xl bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-stone-800 dark:text-stone-200">
                مخطط التسبيح الأسبوعي مقارنةً بالهدف اليومي ({toArabicDigits(tasbihState.dailyGoal)})
              </span>
              <div className="flex items-center gap-4 text-[11px] text-stone-500 dark:text-stone-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#14532D] dark:bg-[#D97706]" />
                  <span>تم تحقيق الهدف</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#14532D]/35 dark:bg-[#D97706]/40" />
                  <span>قيد التقدم</span>
                </span>
              </div>
            </div>

            {/* 7-Day Column Bar Chart */}
            <div className="relative pt-6">
              {/* Target Line */}
              <div
                className="absolute left-0 right-0 border-t border-dashed border-[#14532D]/50 dark:border-[#FCD34D]/50 pointer-events-none z-10"
                style={{ bottom: `calc(${goalLineBottomPct * 0.65}% + 44px)` }}
              >
                <span className="absolute left-1 -top-4 text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-white/90 dark:bg-[#151B19]/90 text-[#14532D] dark:text-[#FCD34D] tabular-nums">
                  الهدف: {toArabicDigits(tasbihState.dailyGoal)}
                </span>
              </div>

              <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end">
                {weeklyStats.days.map((day) => {
                  const barHeightPct = Math.round((day.count / weeklyStats.maxScale) * 100);
                  return (
                    <div
                      key={day.iso}
                      className="flex flex-col items-center gap-2"
                    >
                      <span className="text-[11px] font-bold tabular-nums text-stone-700 dark:text-stone-200">
                        {toArabicDigits(day.count)}
                      </span>

                      <div className="w-full max-w-[38px] h-36 bg-stone-200/70 dark:bg-stone-800/80 rounded-xl flex items-end overflow-hidden p-1">
                        <div
                          className={`w-full rounded-lg transition-all duration-300 ${
                            day.achieved
                              ? 'bg-[#14532D] dark:bg-[#D97706]'
                              : day.count > 0
                              ? 'bg-[#14532D]/45 dark:bg-[#D97706]/50'
                              : 'bg-transparent'
                          }`}
                          style={{
                            height: `${day.count > 0 ? Math.max(8, barHeightPct) : 0}%`,
                          }}
                        />
                      </div>

                      <div className="text-center space-y-0.5">
                        <div
                          className={`text-[11px] font-medium ${
                            day.isToday
                              ? 'text-[#14532D] dark:text-[#FCD34D] font-bold'
                              : 'text-stone-600 dark:text-stone-400'
                          }`}
                        >
                          {day.dayLabel}
                        </div>
                        <div className="text-[10px] tabular-nums text-stone-400">
                          {toArabicDigits(day.pct)}٪
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-5 rounded-xl bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-800 space-y-4">
            {/* Daily Goal Progress Meter */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-stone-800 dark:text-stone-200">
                  تقدم اليوم نحو الهدف ({toArabicDigits(todayTotal)} / {toArabicDigits(tasbihState.dailyGoal)})
                </span>
                <span className="font-bold tabular-nums text-[#14532D] dark:text-[#FCD34D]">
                  {toArabicDigits(goalProgressPct)}٪
                </span>
              </div>
              <div className="w-full h-3.5 bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#14532D] dark:bg-[#D97706] rounded-full transition-all duration-300"
                  style={{ width: `${goalProgressPct}%` }}
                />
              </div>
            </div>

            {/* Today's Distribution by Dhikr */}
            <div className="pt-2 border-t border-stone-200/80 dark:border-stone-800 space-y-3">
              <div className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                توزيع تسبيحات اليوم حسب الأذكار
              </div>
              {todayBreakdown.length === 0 ? (
                <p className="text-xs text-stone-500 dark:text-stone-400 py-3">
                  لم تُسجَّل تسبيحات اليوم بعد — ابدأ بالضغط على زر التسبيح لمتابعة تقدمك هنا.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {todayBreakdown.map((item) => {
                    const sharePct = Math.round((item.todayCount / Math.max(1, todayTotal)) * 100);
                    return (
                      <div key={item.id} className="space-y-1">
                        <div className="flex items-center justify-between text-xs gap-3">
                          <span className="font-medium text-stone-800 dark:text-stone-200 truncate">
                            {item.text}
                          </span>
                          <span className="tabular-nums font-semibold text-[#14532D] dark:text-[#FCD34D] shrink-0">
                            {toArabicDigits(item.todayCount)} ({toArabicDigits(sharePct)}٪)
                          </span>
                        </div>
                        <div className="w-full h-2 bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#14532D] dark:bg-[#D97706] rounded-full transition-all duration-300"
                            style={{ width: `${Math.max(4, sharePct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
