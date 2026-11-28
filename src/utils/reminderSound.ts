import type { PrayerKey } from './prayerTimes';

export type PrayerToneId =
  | 'fajr_soft'
  | 'hijaz'
  | 'haram_chime'
  | 'nahawand'
  | 'double_bell'
  | 'silent';

export interface PrayerToneOption {
  id: PrayerToneId;
  name: string;
  description: string;
}

export const PRAYER_TONES: PrayerToneOption[] = [
  {
    id: 'fajr_soft',
    name: 'نداء الفجر الهادئ',
    description: 'نغمة فجرية لطيفة ومتدرجة',
  },
  {
    id: 'hijaz',
    name: 'نغمة الحجاز الروحانية',
    description: 'رنين روحاني هادئ على مقام الحجاز',
  },
  {
    id: 'haram_chime',
    name: 'رنين المسجد الحرام',
    description: 'جرس نقي متزن ومشرق',
  },
  {
    id: 'nahawand',
    name: 'نغمة النهاوند الدافئة',
    description: 'نغمة دافئة مريحة للسمع',
  },
  {
    id: 'double_bell',
    name: 'تنبيه مزدوج واضح',
    description: 'رنّتان واضحتان للتنبيه السريع',
  },
  {
    id: 'silent',
    name: 'صامت (إشعار مرئي فقط)',
    description: 'تنبيه بصري بدون صوت',
  },
];

export const DEFAULT_PRAYER_TONES: Record<Exclude<PrayerKey, 'sunrise'>, PrayerToneId> = {
  fajr: 'fajr_soft',
  dhuhr: 'hijaz',
  asr: 'nahawand',
  maghrib: 'haram_chime',
  isha: 'hijaz',
};

// Gentle Web Audio API chime generator for hourly Salawat & prayer notifications
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function scheduleToneSequence(
  ctx: AudioContext,
  notes: { freq: number; delay: number; duration: number; gain: number; type: OscillatorType }[]
): void {
  const now = ctx.currentTime;
  notes.forEach((n) => {
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    osc.type = n.type;
    osc.frequency.setValueAtTime(n.freq, now + n.delay);

    gainNode.gain.setValueAtTime(0.0001, now + n.delay);
    gainNode.gain.exponentialRampToValueAtTime(n.gain, now + n.delay + 0.04);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + n.delay + n.duration);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    osc.start(now + n.delay);
    osc.stop(now + n.delay + n.duration + 0.08);
  });
}

export function playSalawatChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  // Soft warm pentatonic harmonic chime (D4 - F#4 - A4 - D5)
  const notes = [293.66, 369.99, 440.0, 587.33];
  scheduleToneSequence(
    ctx,
    notes.map((freq, idx) => ({
      freq,
      delay: idx * 0.14,
      duration: 1.35,
      gain: 0.11,
      type: 'sine',
    }))
  );
}

export function playPrayerAlertChime(toneId: PrayerToneId = 'hijaz'): void {
  if (toneId === 'silent') return;
  const ctx = getAudioContext();
  if (!ctx) return;

  switch (toneId) {
    case 'fajr_soft':
      // Gentle ascending dawn chord (C4 - E4 - G4 - B4 - C5)
      scheduleToneSequence(
        ctx,
        [261.63, 329.63, 392.0, 493.88, 523.25].map((freq, idx) => ({
          freq,
          delay: idx * 0.2,
          duration: 1.75,
          gain: 0.11,
          type: 'sine',
        }))
      );
      break;

    case 'haram_chime':
      // Bright harmonic chime (E4 - G#4 - B4 - E5)
      scheduleToneSequence(
        ctx,
        [329.63, 415.3, 493.88, 659.25].map((freq, idx) => ({
          freq,
          delay: idx * 0.18,
          duration: 1.65,
          gain: 0.12,
          type: 'triangle',
        }))
      );
      break;

    case 'nahawand':
      // Contemplative Nahawand intervals (C4 - D4 - Eb4 - G4 - C5)
      scheduleToneSequence(
        ctx,
        [261.63, 293.66, 311.13, 392.0, 523.25].map((freq, idx) => ({
          freq,
          delay: idx * 0.21,
          duration: 1.7,
          gain: 0.12,
          type: 'sine',
        }))
      );
      break;

    case 'double_bell':
      // Clear two-stroke bell alert (A4 -> E5, repeated)
      scheduleToneSequence(ctx, [
        { freq: 440.0, delay: 0.0, duration: 0.65, gain: 0.14, type: 'triangle' },
        { freq: 659.25, delay: 0.16, duration: 0.9, gain: 0.13, type: 'sine' },
        { freq: 440.0, delay: 0.62, duration: 0.65, gain: 0.14, type: 'triangle' },
        { freq: 659.25, delay: 0.78, duration: 1.0, gain: 0.13, type: 'sine' },
      ]);
      break;

    case 'hijaz':
    default:
      // Serene resonant Hijaz intervals (D4 - Eb4 - F#4 - G4 - A4)
      scheduleToneSequence(
        ctx,
        [293.66, 311.13, 369.99, 392.0, 440.0].map((freq, idx) => ({
          freq,
          delay: idx * 0.22,
          duration: 1.8,
          gain: 0.14,
          type: 'triangle',
        }))
      );
      break;
  }
}

export function sendBrowserNotification(title: string, body: string): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        dir: 'rtl',
        lang: 'ar',
      });
    } catch {
      // ignore sandbox notification limits
    }
  }
}
