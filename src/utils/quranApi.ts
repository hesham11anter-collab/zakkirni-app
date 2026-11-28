export interface AyahItem {
  numberInSurah: number;
  text: string;
  tafsir?: string;
  page?: number;
  juz?: number;
}

export interface LoadedSurah {
  surahId: number;
  ayahs: AyahItem[];
}

const CACHE_PREFIX = 'zakkirni_surah_v1_';
const BASMALAH_REGEX = /^بِسْمِ\s+ٱ?للَّهِ\s+ٱ?لرَّحْمَٰنِ\s+ٱ?لرَّحِيمِ\s*/;

function cleanFirstAyahBasmalah(surahId: number, text: string): string {
  if (surahId === 1 || surahId === 9) return text;
  const cleaned = text.replace(BASMALAH_REGEX, '').trim();
  return cleaned.length > 0 ? cleaned : text;
}

export async function fetchSurahContent(surahId: number): Promise<LoadedSurah> {
  const cacheKey = `${CACHE_PREFIX}${surahId}`;
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached) as LoadedSurah;
      if (parsed?.ayahs?.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }

  // Primary: AlQuran Cloud with Uthmani text + Tafsir Muyassar
  try {
    const res = await fetch(
      `https://api.alquran.cloud/v1/surah/${surahId}/editions/quran-uthmani,ar.muyassar`
    );
    if (res.ok) {
      const json = await res.json();
      const editions = json?.data;
      if (Array.isArray(editions) && editions.length >= 1) {
        const uthmani = editions[0]?.ayahs || [];
        const tafsir = editions[1]?.ayahs || [];
        const ayahs: AyahItem[] = uthmani.map((a: any, idx: number) => ({
          numberInSurah: a.numberInSurah,
          text:
            a.numberInSurah === 1
              ? cleanFirstAyahBasmalah(surahId, a.text)
              : a.text,
          tafsir: tafsir[idx]?.text || undefined,
          page: a.page,
          juz: a.juz,
        }));

        const result: LoadedSurah = { surahId, ayahs };
        try {
          localStorage.setItem(cacheKey, JSON.stringify(result));
        } catch {
          // ignore quota overflow
        }
        return result;
      }
    }
  } catch {
    // try fallback
  }

  // Fallback 1: Single edition Uthmani
  try {
    const res = await fetch(`https://api.alquran.cloud/v1/surah/${surahId}/quran-uthmani`);
    if (res.ok) {
      const json = await res.json();
      const rawAyahs = json?.data?.ayahs;
      if (Array.isArray(rawAyahs)) {
        const ayahs: AyahItem[] = rawAyahs.map((a: any) => ({
          numberInSurah: a.numberInSurah,
          text:
            a.numberInSurah === 1
              ? cleanFirstAyahBasmalah(surahId, a.text)
              : a.text,
          page: a.page,
          juz: a.juz,
        }));
        const result: LoadedSurah = { surahId, ayahs };
        try {
          localStorage.setItem(cacheKey, JSON.stringify(result));
        } catch {
          // ignore
        }
        return result;
      }
    }
  } catch {
    // try fallback 2
  }

  // Fallback 2: jsDelivr quran-json
  const res2 = await fetch(
    `https://cdn.jsdelivr.net/gh/risan/quran-json@main/dist/chapters/${surahId}.json`
  );
  if (!res2.ok) {
    throw new Error('تعذّر تحميل نص السورة. تأكد من اتصالك بالإنترنت وأعد المحاولة.');
  }
  const chapter = await res2.json();
  const ayahs: AyahItem[] = (chapter?.verses || []).map((v: any) => ({
    numberInSurah: v.id,
    text: v.text,
  }));
  const result: LoadedSurah = { surahId, ayahs };
  try {
    localStorage.setItem(cacheKey, JSON.stringify(result));
  } catch {
    // ignore
  }
  return result;
}

export async function fetchAyahTafsir(
  surahId: number,
  ayahNumber: number
): Promise<string | null> {
  const cacheKey = `zakkirni_tafsir_v1_${surahId}_${ayahNumber}`;
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) return cached;
  } catch {
    // ignore
  }

  try {
    const res = await fetch(
      `https://api.alquran.cloud/v1/ayah/${surahId}:${ayahNumber}/ar.muyassar`
    );
    if (res.ok) {
      const json = await res.json();
      const text = json?.data?.text;
      if (typeof text === 'string' && text.trim()) {
        try {
          localStorage.setItem(cacheKey, text.trim());
        } catch {
          // ignore
        }
        return text.trim();
      }
    }
  } catch {
    // ignore network errors
  }
  return null;
}

