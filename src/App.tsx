import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Book,
  BookOpen,
  CircleDot,
  Compass,
  Headphones,
  Home,
  X,
  Heart,
  Bell,
  Settings,
} from 'lucide-react';
import { AdhkarReminderSettings, AppTab, HomeView } from './components/HomeView';
import { MushafView } from './components/MushafView';
import { KhashiaView } from './components/KhashiaView';
import {
  PrayerReminderSettings,
  RemindersView,
  SalawatSettings,
} from './components/RemindersView';
import {
  DEFAULT_TASBIH_PHRASES,
  TasbihSection,
  TasbihState,
  formatIsoDateKey,
} from './components/TasbihSection';
import { ActiveAudioTrack, PersistentPlayer } from './components/PersistentPlayer';
import { SettingsModal } from './components/SettingsModal';
import { CITIES, SALAWAT_FORMULAS } from './data/salawatAndCities';
import { AdhkarPeriod, CustomFavoriteDhikr } from './data/adhkar';
import { Reciter } from './data/reciters';
import { SURAHS, toArabicDigits } from './data/surahs';
import {
  PrayerKey,
  PRAYER_NAMES_AR,
  calculatePrayerTimes,
  formatCountdown,
  getNextPrayerInfo,
  getPrayerDisplayList,
} from './utils/prayerTimes';
import {
  DEFAULT_PRAYER_TONES,
  playPrayerAlertChime,
  playSalawatChime,
  sendBrowserNotification,
} from './utils/reminderSound';

interface ActiveReminderAlert {
  type: 'salawat' | 'prayer' | 'adhkar';
  title: string;
  body: string;
  subtext?: string;
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [now, setNow] = useState<Date>(() => new Date());

  // Theme (Light Parchment default, Night Reading Sanctuary optional)
  const [isDark, setIsDark] = useState<boolean>(() =>
    loadJson('zakkirni_dark_mode', false)
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('zakkirni_dark_mode', JSON.stringify(isDark));
  }, [isDark]);

  // Mushaf State
  const [selectedSurahId, setSelectedSurahId] = useState<number>(() =>
    loadJson('zakkirni_last_read', { surahId: 1, ayahNumber: 1 }).surahId
  );
  const [lastRead, setLastRead] = useState<{ surahId: number; ayahNumber: number }>(() =>
    loadJson('zakkirni_last_read', { surahId: 1, ayahNumber: 1 })
  );
  const [bookmarkedSurahs, setBookmarkedSurahs] = useState<number[]>(() =>
    loadJson('zakkirni_bookmarked_surahs', [1, 18, 36, 67])
  );
  const [khatmahProgress, setKhatmahProgress] = useState<Record<number, number>>(() =>
    loadJson('zakkirni_khatmah_progress', {})
  );
  const [khatmahTargetDate, setKhatmahTargetDate] = useState<string>(() =>
    loadJson('zakkirni_khatmah_target_date', '')
  );

  useEffect(() => {
    localStorage.setItem('zakkirni_last_read', JSON.stringify(lastRead));
  }, [lastRead]);

  useEffect(() => {
    localStorage.setItem('zakkirni_bookmarked_surahs', JSON.stringify(bookmarkedSurahs));
  }, [bookmarkedSurahs]);

  useEffect(() => {
    localStorage.setItem('zakkirni_khatmah_progress', JSON.stringify(khatmahProgress));
  }, [khatmahProgress]);

  useEffect(() => {
    localStorage.setItem('zakkirni_khatmah_target_date', JSON.stringify(khatmahTargetDate));
  }, [khatmahTargetDate]);

  const handleMarkAyahRead = (surahId: number, ayahNumber: number) => {
    const surahMeta = SURAHS.find((s) => s.id === surahId);
    const maxAyah = surahMeta ? surahMeta.ayahCount : ayahNumber;
    const clamped = Math.min(maxAyah, Math.max(1, ayahNumber));
    setKhatmahProgress((prev) => {
      if ((prev[surahId] || 0) >= clamped) return prev;
      return { ...prev, [surahId]: clamped };
    });
  };

  const handleResetKhatmah = () => {
    setKhatmahProgress({});
  };

  // Audio Player State
  const [activeTrack, setActiveTrack] = useState<ActiveAudioTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Prayer Settings
  const [prayerSettings, setPrayerSettings] = useState<PrayerReminderSettings>(() => {
    const fallback: PrayerReminderSettings = {
      cityId: 'cairo',
      customCoords: null,
      methodId: 'egypt',
      enabledPrayers: {
        fajr: true,
        dhuhr: true,
        asr: true,
        maghrib: true,
        isha: true,
      },
      prayerTones: { ...DEFAULT_PRAYER_TONES },
      preReminderMinutes: 0,
      soundEnabled: true,
    };
    const loaded = loadJson<Partial<PrayerReminderSettings>>('zakkirni_prayer_settings', fallback);
    return {
      ...fallback,
      ...loaded,
      enabledPrayers: {
        ...fallback.enabledPrayers,
        ...(loaded.enabledPrayers || {}),
      },
      prayerTones: {
        ...DEFAULT_PRAYER_TONES,
        ...(loaded.prayerTones || {}),
      },
    };
  });

  useEffect(() => {
    localStorage.setItem('zakkirni_prayer_settings', JSON.stringify(prayerSettings));
  }, [prayerSettings]);

  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [locationMessage, setLocationMessage] = useState<string | null>(null);

  // Salawat Settings & Daily Counter
  const [salawatSettings, setSalawatSettings] = useState<SalawatSettings>(() =>
    loadJson('zakkirni_salawat_settings', {
      enabled: true,
      intervalMinutes: 60,
      soundEnabled: true,
    })
  );

  useEffect(() => {
    localStorage.setItem('zakkirni_salawat_settings', JSON.stringify(salawatSettings));
  }, [salawatSettings]);

  const todayKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  const [salawatCountData, setSalawatCountData] = useState<{ date: string; count: number }>(
    () => loadJson('zakkirni_salawat_count', { date: todayKey, count: 0 })
  );

  const salawatCountToday =
    salawatCountData.date === todayKey ? salawatCountData.count : 0;

  const incrementSalawat = () => {
    setSalawatCountData((prev) => {
      const current = prev.date === todayKey ? prev.count : 0;
      const updated = { date: todayKey, count: current + 1 };
      localStorage.setItem('zakkirni_salawat_count', JSON.stringify(updated));
      return updated;
    });
  };

  const resetSalawatToday = () => {
    const updated = { date: todayKey, count: 0 };
    setSalawatCountData(updated);
    localStorage.setItem('zakkirni_salawat_count', JSON.stringify(updated));
  };

  // Morning & Evening Adhkar Reminder Settings & Daily Progress
  const [adhkarSettings, setAdhkarSettings] = useState<AdhkarReminderSettings>(() =>
    loadJson('zakkirni_adhkar_settings', {
      sabahEnabled: true,
      sabahTime: '05:30',
      masaEnabled: true,
      masaTime: '17:00',
      soundEnabled: true,
    })
  );

  useEffect(() => {
    localStorage.setItem('zakkirni_adhkar_settings', JSON.stringify(adhkarSettings));
  }, [adhkarSettings]);

  const [adhkarCountData, setAdhkarCountData] = useState<{
    date: string;
    counts: Record<string, number>;
  }>(() => loadJson('zakkirni_adhkar_counts', { date: todayKey, counts: {} }));

  const adhkarCounts =
    adhkarCountData.date === todayKey ? adhkarCountData.counts : {};

  const handleIncrementDhikr = (key: string, maxRepeat: number) => {
    setAdhkarCountData((prev) => {
      const base = prev.date === todayKey ? prev.counts : {};
      const nextVal = Math.min(maxRepeat, (base[key] || 0) + 1);
      const updated = {
        date: todayKey,
        counts: { ...base, [key]: nextVal },
      };
      localStorage.setItem('zakkirni_adhkar_counts', JSON.stringify(updated));
      return updated;
    });
  };

  const handleResetAdhkarPeriod = (period: AdhkarPeriod) => {
    setAdhkarCountData((prev) => {
      const base = prev.date === todayKey ? { ...prev.counts } : {};
      Object.keys(base).forEach((k) => {
        if (k.startsWith(`${period}_`)) delete base[k];
      });
      const updated = { date: todayKey, counts: base };
      localStorage.setItem('zakkirni_adhkar_counts', JSON.stringify(updated));
      return updated;
    });
  };

  // Miscellaneous Adhkar Favorites & User Custom Adhkar
  const [favoriteMiscAdhkarIds, setFavoriteMiscAdhkarIds] = useState<string[]>(() =>
    loadJson('zakkirni_fav_misc_adhkar', ['wake-up', 'leave-home', 'enter-home'])
  );
  const [customAdhkar, setCustomAdhkar] = useState<CustomFavoriteDhikr[]>(() =>
    loadJson('zakkirni_custom_adhkar', [])
  );

  useEffect(() => {
    localStorage.setItem('zakkirni_fav_misc_adhkar', JSON.stringify(favoriteMiscAdhkarIds));
  }, [favoriteMiscAdhkarIds]);

  useEffect(() => {
    localStorage.setItem('zakkirni_custom_adhkar', JSON.stringify(customAdhkar));
  }, [customAdhkar]);

  const handleToggleFavoriteMiscDhikr = (id: string) => {
    setFavoriteMiscAdhkarIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddCustomDhikr = (
    title: string,
    text: string,
    repeat: number,
    virtue?: string
  ) => {
    const newItem: CustomFavoriteDhikr = {
      id: `custom_${Date.now()}`,
      title,
      text,
      repeat: Math.max(1, repeat),
      virtue,
      createdAt: Date.now(),
    };
    setCustomAdhkar((prev) => [newItem, ...prev]);
  };

  const handleDeleteCustomDhikr = (id: string) => {
    setCustomAdhkar((prev) => prev.filter((item) => item.id !== id));
  };

  // Digital Tasbih Counter & Most Repeated Adhkar Log
  const isoTodayKey = formatIsoDateKey(now);
  const [tasbihState, setTasbihState] = useState<TasbihState>(() => {
    const initialEntries = DEFAULT_TASBIH_PHRASES.map((p) => ({
      id: p.id,
      text: p.text,
      totalCount: 0,
      todayCount: 0,
      lastUsedAt: 0,
    }));
    const saved = loadJson<TasbihState | null>('zakkirni_tasbih_state', null);
    if (!saved) {
      return {
        dailyGoal: 300,
        sessionCount: 0,
        roundTarget: 33,
        activeDhikrId: DEFAULT_TASBIH_PHRASES[0].id,
        soundOnMilestone: true,
        dateKey: todayKey,
        entries: initialEntries,
        dailyHistory: { [isoTodayKey]: { count: 0, goal: 300 } },
      };
    }
    const entries =
      saved.dateKey === todayKey
        ? saved.entries
        : saved.entries.map((e) => ({ ...e, todayCount: 0 }));
    const todaySum = entries.reduce((sum, e) => sum + e.todayCount, 0);
    return {
      ...saved,
      dateKey: todayKey,
      entries,
      dailyHistory: {
        ...(saved.dailyHistory || {}),
        [isoTodayKey]: {
          count: todaySum,
          goal: saved.dailyGoal || 300,
        },
      },
    };
  });

  useEffect(() => {
    localStorage.setItem('zakkirni_tasbih_state', JSON.stringify(tasbihState));
  }, [tasbihState]);

  const handleTapTasbih = () => {
    const curIso = formatIsoDateKey(new Date());
    setTasbihState((prev) => {
      const normalizedEntries =
        prev.dateKey === todayKey
          ? prev.entries
          : prev.entries.map((e) => ({ ...e, todayCount: 0 }));
      const nextEntries = normalizedEntries.map((entry) =>
        entry.id === prev.activeDhikrId
          ? {
              ...entry,
              totalCount: entry.totalCount + 1,
              todayCount: entry.todayCount + 1,
              lastUsedAt: Date.now(),
            }
          : entry
      );
      const nextTodayTotal = nextEntries.reduce((sum, e) => sum + e.todayCount, 0);
      return {
        ...prev,
        dateKey: todayKey,
        sessionCount: prev.sessionCount + 1,
        entries: nextEntries,
        dailyHistory: {
          ...(prev.dailyHistory || {}),
          [curIso]: { count: nextTodayTotal, goal: prev.dailyGoal },
        },
      };
    });
  };

  const handleSelectTasbihDhikr = (dhikrId: string) => {
    setTasbihState((prev) => ({
      ...prev,
      activeDhikrId: dhikrId,
      sessionCount: 0,
    }));
  };

  const handleAddCustomTasbihDhikr = (text: string) => {
    setTasbihState((prev) => {
      const existing = prev.entries.find((e) => e.text === text);
      if (existing) {
        return { ...prev, activeDhikrId: existing.id, sessionCount: 0 };
      }
      const newId = `custom_${Date.now()}`;
      return {
        ...prev,
        activeDhikrId: newId,
        sessionCount: 0,
        entries: [
          ...prev.entries,
          { id: newId, text, totalCount: 0, todayCount: 0, lastUsedAt: Date.now() },
        ],
      };
    });
  };

  const handleResetTasbihSession = () => {
    setTasbihState((prev) => ({ ...prev, sessionCount: 0 }));
  };

  const handleUpdateTasbihDailyGoal = (goal: number) => {
    const curIso = formatIsoDateKey(new Date());
    setTasbihState((prev) => {
      const todayTotal = prev.entries.reduce((sum, e) => sum + e.todayCount, 0);
      return {
        ...prev,
        dailyGoal: goal,
        dailyHistory: {
          ...(prev.dailyHistory || {}),
          [curIso]: { count: todayTotal, goal },
        },
      };
    });
  };

  const handleUpdateTasbihRoundTarget = (target: number) => {
    setTasbihState((prev) => ({ ...prev, roundTarget: target }));
  };

  const handleToggleTasbihSound = () => {
    setTasbihState((prev) => ({ ...prev, soundOnMilestone: !prev.soundOnMilestone }));
  };

  // Next Hourly Salawat Target Timestamp
  const [nextSalawatAt, setNextSalawatAt] = useState<number>(() => {
    const saved = loadJson<number | null>('zakkirni_next_salawat_at', null);
    if (saved && saved > Date.now()) return saved;
    return Date.now() + salawatSettings.intervalMinutes * 60 * 1000;
  });

  useEffect(() => {
    localStorage.setItem('zakkirni_next_salawat_at', JSON.stringify(nextSalawatAt));
  }, [nextSalawatAt]);

  // Notification Permission
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  });

  const requestNotificationPermission = () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    Notification.requestPermission()
      .then((perm) => setNotificationPermission(perm))
      .catch(() => {});
  };

  // Active Alert Banner
  const [activeAlert, setActiveAlert] = useState<ActiveReminderAlert | null>(null);
  const firedKeysRef = useRef<Set<string>>(new Set());

  // Location & Calculated Prayer Times
  const cityPreset = CITIES.find((c) => c.id === prayerSettings.cityId) || CITIES[0];
  const coords = prayerSettings.customCoords
    ? {
        lat: prayerSettings.customCoords.lat,
        lng: prayerSettings.customCoords.lng,
        tz: prayerSettings.customCoords.tzOffset,
        name: prayerSettings.customCoords.label,
      }
    : {
        lat: cityPreset.lat,
        lng: cityPreset.lng,
        tz: cityPreset.timezoneOffsetHours,
        name: cityPreset.name,
      };

  const todaysTimings = useMemo(
    () =>
      calculatePrayerTimes(
        now,
        coords.lat,
        coords.lng,
        coords.tz,
        prayerSettings.methodId
      ),
    [
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      coords.lat,
      coords.lng,
      coords.tz,
      prayerSettings.methodId,
    ]
  );

  const prayerList = useMemo(
    () => getPrayerDisplayList(todaysTimings),
    [todaysTimings]
  );

  const nextPrayer = useMemo(
    () =>
      getNextPrayerInfo(
        now,
        coords.lat,
        coords.lng,
        coords.tz,
        prayerSettings.methodId
      ),
    [now, coords.lat, coords.lng, coords.tz, prayerSettings.methodId]
  );

  // Trigger Salawat Alert
  const triggerSalawatAlert = () => {
    const formula =
      SALAWAT_FORMULAS[Math.floor(Math.random() * SALAWAT_FORMULAS.length)];
    if (salawatSettings.soundEnabled) {
      playSalawatChime();
    }
    sendBrowserNotification('ذكرني · تذكير الساعة', formula.text);
    setActiveAlert({
      type: 'salawat',
      title: 'تذكير الساعة بالصلاة على النبي ﷺ',
      body: formula.text,
      subtext: formula.virtue,
    });
  };

  // Trigger Prayer Alert
  const triggerPrayerAlert = (
    prayerKey: Exclude<PrayerKey, 'sunrise'>,
    isPreReminder = false
  ) => {
    const prayerName = PRAYER_NAMES_AR[prayerKey];
    const title = isPreReminder
      ? `اقترب وقت صلاة ${prayerName}`
      : `حان الآن موعد صلاة ${prayerName}`;
    const body = isPreReminder
      ? `تبقّى ${toArabicDigits(prayerSettings.preReminderMinutes)} دقائق على أذان ${prayerName} في ${coords.name}.`
      : `حَيَّ عَلَى الصَّلَاةِ — حان وقت صلاة ${prayerName} حسب توقيت ${coords.name}.`;

    const toneId = prayerSettings.prayerTones?.[prayerKey] ?? DEFAULT_PRAYER_TONES[prayerKey];
    if (prayerSettings.soundEnabled && toneId !== 'silent') {
      playPrayerAlertChime(toneId);
    }
    sendBrowserNotification(`ذكرني · ${title}`, body);
    setActiveAlert({
      type: 'prayer',
      title,
      body,
      subtext: 'أقم صلاتك تنعم بالسكينة والبركة.',
    });
  };

  // Trigger Morning or Evening Adhkar Alert
  const triggerAdhkarAlert = (period: AdhkarPeriod) => {
    const isSabah = period === 'sabah';
    const title = isSabah ? 'موعد أذكار الصباح' : 'موعد أذكار المساء';
    const body = isSabah
      ? 'أصبحنا وأصبح الملك لله — حان وقت قراءة أذكار الصباح والتحصين اليومي.'
      : 'أمسينا وأمسى الملك لله — حان وقت قراءة أذكار المساء والسكينة.';
    if (adhkarSettings.soundEnabled) {
      playSalawatChime();
    }
    sendBrowserNotification(`ذكرني · ${title}`, body);
    setActiveAlert({
      type: 'adhkar',
      title,
      body,
      subtext: 'ألا بذكر الله تطمئن القلوب.',
    });
  };

  // 1-Second Master Clock for Prayer Alerts & Hourly Salawat
  useEffect(() => {
    const timer = setInterval(() => {
      const current = new Date();
      setNow(current);

      // 1. Check Hourly Salawat Timer
      if (salawatSettings.enabled && current.getTime() >= nextSalawatAt) {
        triggerSalawatAlert();
        setNextSalawatAt(
          current.getTime() + salawatSettings.intervalMinutes * 60 * 1000
        );
      }

      // 2. Check Prayer Times (exact minute match)
      const dayStamp = `${current.getFullYear()}-${current.getMonth()}-${current.getDate()}`;
      const obligatory: Exclude<PrayerKey, 'sunrise'>[] = [
        'fajr',
        'dhuhr',
        'asr',
        'maghrib',
        'isha',
      ];

      for (const pKey of obligatory) {
        if (!prayerSettings.enabledPrayers[pKey]) continue;
        const target = todaysTimings[pKey];
        const diffSec = Math.floor((current.getTime() - target.getTime()) / 1000);
        const exactFireKey = `${dayStamp}-${pKey}-exact`;

        if (diffSec >= 0 && diffSec < 5 && !firedKeysRef.current.has(exactFireKey)) {
          firedKeysRef.current.add(exactFireKey);
          triggerPrayerAlert(pKey, false);
        }

        if (prayerSettings.preReminderMinutes > 0) {
          const preTarget =
            target.getTime() - prayerSettings.preReminderMinutes * 60 * 1000;
          const preDiff = Math.floor((current.getTime() - preTarget) / 1000);
          const preFireKey = `${dayStamp}-${pKey}-pre`;
          if (preDiff >= 0 && preDiff < 5 && !firedKeysRef.current.has(preFireKey)) {
            firedKeysRef.current.add(preFireKey);
            triggerPrayerAlert(pKey, true);
          }
        }
      }

      // 3. Check Morning & Evening Adhkar Schedule
      const hhmm = `${String(current.getHours()).padStart(2, '0')}:${String(
        current.getMinutes()
      ).padStart(2, '0')}`;
      if (
        adhkarSettings.sabahEnabled &&
        hhmm === adhkarSettings.sabahTime &&
        current.getSeconds() < 5
      ) {
        const key = `${dayStamp}-adhkar-sabah-${hhmm}`;
        if (!firedKeysRef.current.has(key)) {
          firedKeysRef.current.add(key);
          triggerAdhkarAlert('sabah');
        }
      }
      if (
        adhkarSettings.masaEnabled &&
        hhmm === adhkarSettings.masaTime &&
        current.getSeconds() < 5
      ) {
        const key = `${dayStamp}-adhkar-masa-${hhmm}`;
        if (!firedKeysRef.current.has(key)) {
          firedKeysRef.current.add(key);
          triggerAdhkarAlert('masa');
        }
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [
    salawatSettings.enabled,
    salawatSettings.intervalMinutes,
    salawatSettings.soundEnabled,
    nextSalawatAt,
    todaysTimings,
    prayerSettings.enabledPrayers,
    prayerSettings.prayerTones,
    prayerSettings.preReminderMinutes,
    prayerSettings.soundEnabled,
    adhkarSettings.sabahEnabled,
    adhkarSettings.sabahTime,
    adhkarSettings.masaEnabled,
    adhkarSettings.masaTime,
    adhkarSettings.soundEnabled,
    coords.name,
  ]);

  const salawatRemainingMs = Math.max(0, nextSalawatAt - now.getTime());
  const salawatCountdownText = formatCountdown(salawatRemainingMs);

  const handleUpdateSalawatSettings = (patch: Partial<SalawatSettings>) => {
    setSalawatSettings((prev) => {
      const next = { ...prev, ...patch };
      if (patch.intervalMinutes && patch.intervalMinutes !== prev.intervalMinutes) {
        setNextSalawatAt(Date.now() + patch.intervalMinutes * 60 * 1000);
      }
      if (patch.enabled === true && !prev.enabled) {
        setNextSalawatAt(Date.now() + next.intervalMinutes * 60 * 1000);
      }
      return next;
    });
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setLocationMessage('المتصفح لا يدعم تحديد الموقع الجغرافي.');
      return;
    }
    setIsDetectingLocation(true);
    setLocationMessage('جاري تحديد موقعك...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const tzOffset = -new Date().getTimezoneOffset() / 60;
        setPrayerSettings((prev) => ({
          ...prev,
          customCoords: {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            tzOffset,
            label: 'موقعي الحالي (GPS)',
          },
        }));
        setIsDetectingLocation(false);
        setLocationMessage('تم تحديث المواقيت حسب موقعك الحالي بنجاح.');
      },
      () => {
        setIsDetectingLocation(false);
        setLocationMessage('تعذّر الوصول للموقع. يمكنك اختيار أقرب مدينة من القائمة.');
      },
      { timeout: 8000 }
    );
  };

  const handlePlayTrack = (reciter: Reciter, surahId: number, note?: string) => {
    const isSame =
      activeTrack?.reciter.id === reciter.id && activeTrack?.surahId === surahId;
    if (isSame) {
      setIsPlaying((p) => !p);
    } else {
      const surah = SURAHS.find((s) => s.id === surahId);
      setActiveTrack({
        reciter,
        surahId,
        note: note || (surah ? `سورة ${surah.name} · تلاوة خاشعة` : undefined),
      });
      setIsPlaying(true);
    }
  };

  const handleOpenSurahInMushaf = (surahId: number) => {
    setSelectedSurahId(surahId);
    setActiveTab('mushaf');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleBookmarkSurah = (surahId: number) => {
    setBookmarkedSurahs((prev) =>
      prev.includes(surahId) ? prev.filter((id) => id !== surahId) : [...prev, surahId]
    );
  };

  const navItems: { id: AppTab; label: string; shortLabel: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'الرئيسية', shortLabel: 'الرئيسية', icon: <Home className="w-5 h-5" /> },
    { id: 'mushaf', label: 'المصحف الشريف', shortLabel: 'المصحف', icon: <BookOpen className="w-5 h-5" /> },
    { id: 'khashia', label: 'القراءات الخاشعة', shortLabel: 'الخاشعة', icon: <Headphones className="w-5 h-5" /> },
    { id: 'tasbih', label: 'المسبحة', shortLabel: 'المسبحة', icon: <CircleDot className="w-5 h-5" /> },
    { id: 'reminders', label: 'المواقيت والتذكير', shortLabel: 'المواقيت', icon: <Compass className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F6F0] dark:bg-[#0D1110] text-[#1C1917] dark:text-[#F3EFE6] transition-colors">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#F9F6F0]/90 dark:bg-[#0D1110]/90 backdrop-blur-md border-b border-stone-200 dark:border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-Line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="font-editorial text-2xl font-bold text-[#14532D] dark:text-[#FCD34D] whitespace-nowrap shrink-0 cursor-pointer"
          >
            ذكرني
          </button>

          {/* Zone 2: 4 Single-Line Text Navigation Links */}
          <nav className="hidden md:flex items-center gap-7" aria-label="التنقل الرئيسي">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    isActive
                      ? 'text-stone-900 dark:text-stone-50 border-[#14532D] dark:border-[#D97706]'
                      : 'text-stone-600 dark:text-stone-400 border-transparent hover:text-stone-900 dark:hover:text-stone-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Actions */}
          <div className="shrink-0 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              aria-label="الإعدادات"
              title="الإعدادات"
              className="px-3 py-2 text-xs font-medium border border-stone-200 dark:border-stone-700 bg-white dark:bg-[#151B19] hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-200 rounded-xl transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <Settings className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">الإعدادات</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (notificationPermission === 'default') {
                  requestNotificationPermission();
                }
                setActiveTab('reminders');
              }}
              className="px-4 py-2 text-xs font-medium bg-[#14532D] hover:bg-[#166534] dark:bg-[#D97706] dark:hover:bg-[#B45309] text-white rounded-xl transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>
                {notificationPermission === 'granted' ? 'ضبط التذكيرات' : 'تفعيل التذكيرات'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Active Reminder Toast / Modal Card */}
      {activeAlert && (
        <div
          className="fixed top-20 left-4 right-4 sm:left-auto sm:right-6 z-50 sm:w-[400px] bg-white dark:bg-[#151B19] border border-[#14532D]/40 dark:border-[#D97706]/50 rounded-2xl shadow-xl p-5 space-y-3"
          role="alert"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="text-xs font-semibold text-[#14532D] dark:text-[#FCD34D]">
              {activeAlert.title}
            </div>
            <button
              type="button"
              onClick={() => setActiveAlert(null)}
              className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 p-1"
              aria-label="إغلاق التنبيه"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="font-editorial text-lg font-bold text-stone-900 dark:text-stone-50 leading-relaxed">
            {activeAlert.body}
          </p>

          {activeAlert.subtext && (
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {activeAlert.subtext}
            </p>
          )}

          <div className="flex items-center gap-2 pt-1">
            {activeAlert.type === 'salawat' ? (
              <button
                type="button"
                onClick={() => {
                  incrementSalawat();
                  setActiveAlert(null);
                }}
                className="flex-1 py-2.5 px-4 bg-[#14532D] hover:bg-[#166534] dark:bg-[#D97706] dark:hover:bg-[#B45309] text-white text-xs font-medium rounded-xl transition-colors flex items-center justify-center gap-1.5"
              >
                <Heart className="w-3.5 h-3.5 fill-current" />
                <span>صَلَّيْتُ عَلَيْهِ ﷺ (حفظ)</span>
              </button>
            ) : activeAlert.type === 'adhkar' ? (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('home');
                  setActiveAlert(null);
                  setTimeout(() => {
                    document
                      .getElementById('adhkar-section')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }, 60);
                }}
                className="flex-1 py-2.5 px-4 bg-[#14532D] hover:bg-[#166534] dark:bg-[#D97706] dark:hover:bg-[#B45309] text-white text-xs font-medium rounded-xl transition-colors flex items-center justify-center gap-1.5"
              >
                <Book className="w-3.5 h-3.5" />
                <span>افتح الأذكار الآن</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveAlert(null)}
                className="flex-1 py-2.5 px-4 bg-[#14532D] hover:bg-[#166534] dark:bg-[#D97706] dark:hover:bg-[#B45309] text-white text-xs font-medium rounded-xl transition-colors"
              >
                تقبّل الله طاعتكم
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <main
        className={`flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 ${
          activeTrack ? 'pb-40 md:pb-28' : 'pb-24 md:pb-12'
        }`}
      >
        {activeTab === 'home' && (
          <HomeView
            now={now}
            cityName={coords.name}
            nextPrayer={nextPrayer}
            prayerList={prayerList}
            salawatEnabled={salawatSettings.enabled}
            salawatCountdownText={salawatCountdownText}
            salawatCountToday={salawatCountToday}
            onIncrementSalawat={incrementSalawat}
            lastRead={lastRead}
            activeTrack={activeTrack}
            isPlaying={isPlaying}
            onPlayTrack={handlePlayTrack}
            onNavigate={setActiveTab}
            onOpenSurah={handleOpenSurahInMushaf}
            adhkarSettings={adhkarSettings}
            onUpdateAdhkarSettings={(patch) =>
              setAdhkarSettings((prev) => ({ ...prev, ...patch }))
            }
            onTestAdhkarAlert={triggerAdhkarAlert}
            adhkarCounts={adhkarCounts}
            onIncrementDhikr={handleIncrementDhikr}
            onResetAdhkarPeriod={handleResetAdhkarPeriod}
            favoriteMiscAdhkarIds={favoriteMiscAdhkarIds}
            customAdhkar={customAdhkar}
            onToggleFavoriteMiscDhikr={handleToggleFavoriteMiscDhikr}
            onAddCustomDhikr={handleAddCustomDhikr}
            onDeleteCustomDhikr={handleDeleteCustomDhikr}
            tasbihState={tasbihState}
            onTapTasbih={handleTapTasbih}
            onSelectTasbihDhikr={handleSelectTasbihDhikr}
            onAddCustomTasbihDhikr={handleAddCustomTasbihDhikr}
            onResetTasbihSession={handleResetTasbihSession}
            onUpdateTasbihDailyGoal={handleUpdateTasbihDailyGoal}
            onUpdateTasbihRoundTarget={handleUpdateTasbihRoundTarget}
            onToggleTasbihSound={handleToggleTasbihSound}
          />
        )}

        {activeTab === 'mushaf' && (
          <MushafView
            selectedSurahId={selectedSurahId}
            onSelectSurah={setSelectedSurahId}
            bookmarkedSurahs={bookmarkedSurahs}
            onToggleBookmarkSurah={handleToggleBookmarkSurah}
            lastRead={lastRead}
            onSaveReadPosition={(surahId, ayahNumber) =>
              setLastRead({ surahId, ayahNumber })
            }
            khatmahProgress={khatmahProgress}
            khatmahTargetDate={khatmahTargetDate}
            onMarkAyahRead={handleMarkAyahRead}
            onUpdateKhatmahTargetDate={setKhatmahTargetDate}
            onResetKhatmah={handleResetKhatmah}
            activeTrack={activeTrack}
            isPlaying={isPlaying}
            onPlayTrack={handlePlayTrack}
            isDark={isDark}
            onToggleDark={() => setIsDark((d) => !d)}
          />
        )}

        {activeTab === 'khashia' && (
          <KhashiaView
            activeTrack={activeTrack}
            isPlaying={isPlaying}
            onPlayTrack={handlePlayTrack}
            onOpenInMushaf={handleOpenSurahInMushaf}
          />
        )}

        {activeTab === 'tasbih' && (
          <TasbihSection
            tasbihState={tasbihState}
            onTapTasbih={handleTapTasbih}
            onSelectDhikr={handleSelectTasbihDhikr}
            onAddCustomDhikr={handleAddCustomTasbihDhikr}
            onResetSession={handleResetTasbihSession}
            onUpdateDailyGoal={handleUpdateTasbihDailyGoal}
            onUpdateRoundTarget={handleUpdateTasbihRoundTarget}
            onToggleSound={handleToggleTasbihSound}
          />
        )}

        {activeTab === 'reminders' && (
          <RemindersView
            now={now}
            prayerSettings={prayerSettings}
            onUpdatePrayerSettings={(patch) =>
              setPrayerSettings((prev) => ({ ...prev, ...patch }))
            }
            onDetectLocation={handleDetectLocation}
            isDetectingLocation={isDetectingLocation}
            locationMessage={locationMessage}
            prayerList={prayerList}
            nextPrayer={nextPrayer}
            onTestPrayerAlert={() => {
              const targetKey =
                nextPrayer.key === 'sunrise' ? 'dhuhr' : nextPrayer.key;
              triggerPrayerAlert(targetKey, false);
            }}
            onPreviewPrayerTone={(toneId) => playPrayerAlertChime(toneId)}
            salawatSettings={salawatSettings}
            onUpdateSalawatSettings={handleUpdateSalawatSettings}
            salawatCountdownText={salawatCountdownText}
            salawatCountToday={salawatCountToday}
            onIncrementSalawat={incrementSalawat}
            onResetSalawatToday={resetSalawatToday}
            onTestSalawatAlert={triggerSalawatAlert}
            notificationPermission={notificationPermission}
            onRequestNotificationPermission={requestNotificationPermission}
            adhkarSettings={adhkarSettings}
            onUpdateAdhkarSettings={(patch) =>
              setAdhkarSettings((prev) => ({ ...prev, ...patch }))
            }
            onTestAdhkarAlert={triggerAdhkarAlert}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="hidden md:block border-t border-stone-200 dark:border-stone-800 py-6">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
          <span>ذكرني · المصحف الشريف والمواقيت والقراءات الخاشعة</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className="hover:text-stone-900 dark:hover:text-stone-100 transition-colors"
            >
              الإعدادات وحول التطبيق
            </button>
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              className="hover:text-stone-900 dark:hover:text-stone-100 transition-colors"
            >
              {isDark ? 'التبديل إلى وضع الورق النهاري' : 'التبديل إلى وضع القراءة الليلي'}
            </button>
          </div>
        </div>
      </footer>

      {/* Settings Modal with About App Section */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        isDark={isDark}
        onToggleDark={() => setIsDark((d) => !d)}
        salawatSettings={salawatSettings}
        onUpdateSalawatSettings={handleUpdateSalawatSettings}
        adhkarSettings={adhkarSettings}
        onUpdateAdhkarSettings={(patch) =>
          setAdhkarSettings((prev) => ({ ...prev, ...patch }))
        }
        onNavigate={setActiveTab}
      />

      {/* Persistent Bottom Audio Player */}
      <PersistentPlayer
        track={activeTrack}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onChangeSurah={(surahId) => {
          if (!activeTrack) return;
          const surah = SURAHS.find((s) => s.id === surahId);
          setActiveTrack({
            reciter: activeTrack.reciter,
            surahId,
            note: surah ? `سورة ${surah.name} · تلاوة خاشعة` : undefined,
          });
          setIsPlaying(true);
        }}
        onOpenInMushaf={handleOpenSurahInMushaf}
        onClose={() => {
          setIsPlaying(false);
          setActiveTrack(null);
        }}
      />

      {/* Mobile Fixed Bottom Thumb Navigation Bar */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-white/95 dark:bg-[#151B19]/95 backdrop-blur-md border-t border-stone-200 dark:border-stone-800 grid grid-cols-5 items-center"
        aria-label="التنقل السفلي"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`h-full flex flex-col items-center justify-center gap-1 transition-colors ${
                isActive
                  ? 'text-[#14532D] dark:text-[#FCD34D] font-semibold'
                  : 'text-stone-500 dark:text-stone-400'
              }`}
            >
              {item.icon}
              <span className="text-[11px] whitespace-nowrap">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
