import { CALCULATION_METHODS, CalculationMethodId } from '../data/salawatAndCities';

export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface PrayerTimings {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
}

export interface PrayerDisplayItem {
  key: PrayerKey;
  name: string;
  time: Date;
  formattedTime: string;
  isObligatory: boolean;
}

export const PRAYER_NAMES_AR: Record<PrayerKey, string> = {
  fajr: 'الفجر',
  sunrise: 'الشروق',
  dhuhr: 'الظهر',
  asr: 'العصر',
  maghrib: 'المغرب',
  isha: 'العشاء',
};

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

function fixAngle(a: number): number {
  let res = a - 360 * Math.floor(a / 360);
  if (res < 0) res += 360;
  return res;
}

function fixHour(a: number): number {
  let res = a - 24 * Math.floor(a / 24);
  if (res < 0) res += 24;
  return res;
}

function julianDate(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
}

function sunPosition(jd: number): { declination: number; equation: number } {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * Math.sin(g * DEG2RAD) + 0.02 * Math.sin(2 * g * DEG2RAD));
  const e = 23.439 - 0.00000036 * D;
  const RA = Math.atan2(Math.cos(e * DEG2RAD) * Math.sin(L * DEG2RAD), Math.cos(L * DEG2RAD)) * RAD2DEG / 15;
  const eqt = q / 15 - fixHour(RA);
  const decl = Math.asin(Math.sin(e * DEG2RAD) * Math.sin(L * DEG2RAD)) * RAD2DEG;
  return { declination: decl, equation: eqt };
}

function computeHourAngle(lat: number, decl: number, angle: number): number {
  const term =
    (-Math.sin(angle * DEG2RAD) - Math.sin(lat * DEG2RAD) * Math.sin(decl * DEG2RAD)) /
    (Math.cos(lat * DEG2RAD) * Math.cos(decl * DEG2RAD));
  const clamped = Math.max(-1, Math.min(1, term));
  return (Math.acos(clamped) * RAD2DEG) / 15;
}

function hoursToDate(baseDate: Date, decimalHours: number): Date {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), 0, 0, 0, 0);
  const totalMinutes = Math.round(fixHour(decimalHours) * 60);
  d.setMinutes(totalMinutes);
  return d;
}

export function calculatePrayerTimes(
  date: Date,
  lat: number,
  lng: number,
  timezoneOffsetHours: number,
  methodId: CalculationMethodId
): PrayerTimings {
  const method = CALCULATION_METHODS[methodId];
  const jd = julianDate(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lng / (15 * 24);
  const { declination, equation } = sunPosition(jd + 0.5);

  const midDay = fixHour(12 - equation + timezoneOffsetHours - lng / 15);
  const dhuhrH = midDay + 1 / 60; // +1 min safety margin

  const sunriseAngle = 0.833;
  const sunriseDelta = computeHourAngle(lat, declination, sunriseAngle);
  const sunriseH = midDay - sunriseDelta;
  const maghribH = midDay + sunriseDelta;

  const fajrDelta = computeHourAngle(lat, declination, method.fajrAngle);
  const fajrH = midDay - fajrDelta;

  // Shafi'i / Jumhoor Asr (shadow length = 1 + tan|lat - decl|)
  const asrTarget = Math.atan(1 + Math.tan(Math.abs(lat - declination) * DEG2RAD)) * RAD2DEG;
  const asrAngle = -asrTarget;
  const asrDelta = computeHourAngle(lat, declination, asrAngle);
  const asrH = midDay + asrDelta;

  let ishaH: number;
  if (method.ishaMinutes) {
    ishaH = maghribH + method.ishaMinutes / 60;
  } else {
    const ishaDelta = computeHourAngle(lat, declination, method.ishaAngle);
    ishaH = midDay + ishaDelta;
  }

  return {
    fajr: hoursToDate(date, fajrH),
    sunrise: hoursToDate(date, sunriseH),
    dhuhr: hoursToDate(date, dhuhrH),
    asr: hoursToDate(date, asrH),
    maghrib: hoursToDate(date, maghribH),
    isha: hoursToDate(date, ishaH),
  };
}

export function formatPrayerTime(date: Date): string {
  return date.toLocaleTimeString('ar-EG', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function getPrayerDisplayList(timings: PrayerTimings): PrayerDisplayItem[] {
  const keys: PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  return keys.map((key) => ({
    key,
    name: PRAYER_NAMES_AR[key],
    time: timings[key],
    formattedTime: formatPrayerTime(timings[key]),
    isObligatory: key !== 'sunrise',
  }));
}

export interface NextPrayerInfo {
  key: PrayerKey;
  name: string;
  targetTime: Date;
  remainingMs: number;
  countdownText: string;
}

export function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function getNextPrayerInfo(
  now: Date,
  lat: number,
  lng: number,
  timezoneOffsetHours: number,
  methodId: CalculationMethodId
): NextPrayerInfo {
  const today = calculatePrayerTimes(now, lat, lng, timezoneOffsetHours, methodId);
  const order: PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

  for (const key of order) {
    const t = today[key];
    if (t.getTime() > now.getTime()) {
      const remainingMs = t.getTime() - now.getTime();
      return {
        key,
        name: PRAYER_NAMES_AR[key],
        targetTime: t,
        remainingMs,
        countdownText: formatCountdown(remainingMs),
      };
    }
  }

  // Otherwise tomorrow's Fajr
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowTimes = calculatePrayerTimes(tomorrow, lat, lng, timezoneOffsetHours, methodId);
  const remainingMs = tomorrowTimes.fajr.getTime() - now.getTime();

  return {
    key: 'fajr',
    name: PRAYER_NAMES_AR.fajr,
    targetTime: tomorrowTimes.fajr,
    remainingMs,
    countdownText: formatCountdown(remainingMs),
  };
}

export function getHijriDateArabic(date: Date): string {
  try {
    return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  }
}

export function getGregorianDateArabic(date: Date): string {
  return new Intl.DateTimeFormat('ar-EG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}
