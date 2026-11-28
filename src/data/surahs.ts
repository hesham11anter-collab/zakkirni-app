export interface SurahMeta {
  id: number;
  name: string;
  transliteration: string;
  revelationType: 'مكية' | 'مدنية';
  ayahCount: number;
  juzStart: number;
  pageStart: number;
}

export const SURAHS: SurahMeta[] = [
  { id: 1, name: 'الفاتحة', transliteration: 'Al-Fatihah', revelationType: 'مكية', ayahCount: 7, juzStart: 1, pageStart: 1 },
  { id: 2, name: 'البقرة', transliteration: 'Al-Baqarah', revelationType: 'مدنية', ayahCount: 286, juzStart: 1, pageStart: 2 },
  { id: 3, name: 'آل عمران', transliteration: 'Aal-Imran', revelationType: 'مدنية', ayahCount: 200, juzStart: 3, pageStart: 50 },
  { id: 4, name: 'النساء', transliteration: 'An-Nisa', revelationType: 'مدنية', ayahCount: 176, juzStart: 4, pageStart: 77 },
  { id: 5, name: 'المائدة', transliteration: 'Al-Maidah', revelationType: 'مدنية', ayahCount: 120, juzStart: 6, pageStart: 106 },
  { id: 6, name: 'الأنعام', transliteration: 'Al-Anam', revelationType: 'مكية', ayahCount: 165, juzStart: 7, pageStart: 128 },
  { id: 7, name: 'الأعراف', transliteration: 'Al-Araf', revelationType: 'مكية', ayahCount: 206, juzStart: 8, pageStart: 151 },
  { id: 8, name: 'الأنفال', transliteration: 'Al-Anfal', revelationType: 'مدنية', ayahCount: 75, juzStart: 9, pageStart: 177 },
  { id: 9, name: 'التوبة', transliteration: 'At-Tawbah', revelationType: 'مدنية', ayahCount: 129, juzStart: 10, pageStart: 187 },
  { id: 10, name: 'يونس', transliteration: 'Yunus', revelationType: 'مكية', ayahCount: 109, juzStart: 11, pageStart: 208 },
  { id: 11, name: 'هود', transliteration: 'Hud', revelationType: 'مكية', ayahCount: 123, juzStart: 11, pageStart: 221 },
  { id: 12, name: 'يوسف', transliteration: 'Yusuf', revelationType: 'مكية', ayahCount: 111, juzStart: 12, pageStart: 235 },
  { id: 13, name: 'الرعد', transliteration: 'Ar-Rad', revelationType: 'مدنية', ayahCount: 43, juzStart: 13, pageStart: 249 },
  { id: 14, name: 'إبراهيم', transliteration: 'Ibrahim', revelationType: 'مكية', ayahCount: 52, juzStart: 13, pageStart: 255 },
  { id: 15, name: 'الحجر', transliteration: 'Al-Hijr', revelationType: 'مكية', ayahCount: 99, juzStart: 14, pageStart: 262 },
  { id: 16, name: 'النحل', transliteration: 'An-Nahl', revelationType: 'مكية', ayahCount: 128, juzStart: 14, pageStart: 267 },
  { id: 17, name: 'الإسراء', transliteration: 'Al-Isra', revelationType: 'مكية', ayahCount: 111, juzStart: 15, pageStart: 282 },
  { id: 18, name: 'الكهف', transliteration: 'Al-Kahf', revelationType: 'مكية', ayahCount: 110, juzStart: 15, pageStart: 293 },
  { id: 19, name: 'مريم', transliteration: 'Maryam', revelationType: 'مكية', ayahCount: 98, juzStart: 16, pageStart: 305 },
  { id: 20, name: 'طه', transliteration: 'Taha', revelationType: 'مكية', ayahCount: 135, juzStart: 16, pageStart: 312 },
  { id: 21, name: 'الأنبياء', transliteration: 'Al-Anbiya', revelationType: 'مكية', ayahCount: 112, juzStart: 17, pageStart: 322 },
  { id: 22, name: 'الحج', transliteration: 'Al-Hajj', revelationType: 'مدنية', ayahCount: 78, juzStart: 17, pageStart: 332 },
  { id: 23, name: 'المؤمنون', transliteration: 'Al-Muminun', revelationType: 'مكية', ayahCount: 118, juzStart: 18, pageStart: 342 },
  { id: 24, name: 'النور', transliteration: 'An-Nur', revelationType: 'مدنية', ayahCount: 64, juzStart: 18, pageStart: 350 },
  { id: 25, name: 'الفرقان', transliteration: 'Al-Furqan', revelationType: 'مكية', ayahCount: 77, juzStart: 18, pageStart: 359 },
  { id: 26, name: 'الشعراء', transliteration: 'Ash-Shuara', revelationType: 'مكية', ayahCount: 227, juzStart: 19, pageStart: 367 },
  { id: 27, name: 'النمل', transliteration: 'An-Naml', revelationType: 'مكية', ayahCount: 93, juzStart: 19, pageStart: 377 },
  { id: 28, name: 'القصص', transliteration: 'Al-Qasas', revelationType: 'مكية', ayahCount: 88, juzStart: 20, pageStart: 385 },
  { id: 29, name: 'العنكبوت', transliteration: 'Al-Ankabut', revelationType: 'مكية', ayahCount: 69, juzStart: 20, pageStart: 396 },
  { id: 30, name: 'الروم', transliteration: 'Ar-Rum', revelationType: 'مكية', ayahCount: 60, juzStart: 21, pageStart: 404 },
  { id: 31, name: 'لقمان', transliteration: 'Luqman', revelationType: 'مكية', ayahCount: 34, juzStart: 21, pageStart: 411 },
  { id: 32, name: 'السجدة', transliteration: 'As-Sajdah', revelationType: 'مكية', ayahCount: 30, juzStart: 21, pageStart: 415 },
  { id: 33, name: 'الأحزاب', transliteration: 'Al-Ahzab', revelationType: 'مدنية', ayahCount: 73, juzStart: 21, pageStart: 418 },
  { id: 34, name: 'سبأ', transliteration: 'Saba', revelationType: 'مكية', ayahCount: 54, juzStart: 22, pageStart: 428 },
  { id: 35, name: 'فاطر', transliteration: 'Fatir', revelationType: 'مكية', ayahCount: 45, juzStart: 22, pageStart: 434 },
  { id: 36, name: 'يس', transliteration: 'Ya-Sin', revelationType: 'مكية', ayahCount: 83, juzStart: 22, pageStart: 440 },
  { id: 37, name: 'الصافات', transliteration: 'As-Saffat', revelationType: 'مكية', ayahCount: 182, juzStart: 23, pageStart: 446 },
  { id: 38, name: 'ص', transliteration: 'Sad', revelationType: 'مكية', ayahCount: 88, juzStart: 23, pageStart: 453 },
  { id: 39, name: 'الزمر', transliteration: 'Az-Zumar', revelationType: 'مكية', ayahCount: 75, juzStart: 23, pageStart: 458 },
  { id: 40, name: 'غافر', transliteration: 'Ghafir', revelationType: 'مكية', ayahCount: 85, juzStart: 24, pageStart: 467 },
  { id: 41, name: 'فصلت', transliteration: 'Fussilat', revelationType: 'مكية', ayahCount: 54, juzStart: 24, pageStart: 477 },
  { id: 42, name: 'الشورى', transliteration: 'Ash-Shura', revelationType: 'مكية', ayahCount: 53, juzStart: 25, pageStart: 483 },
  { id: 43, name: 'الزخرف', transliteration: 'Az-Zukhruf', revelationType: 'مكية', ayahCount: 89, juzStart: 25, pageStart: 489 },
  { id: 44, name: 'الدخان', transliteration: 'Ad-Dukhan', revelationType: 'مكية', ayahCount: 59, juzStart: 25, pageStart: 496 },
  { id: 45, name: 'الجاثية', transliteration: 'Al-Jathiyah', revelationType: 'مكية', ayahCount: 37, juzStart: 25, pageStart: 499 },
  { id: 46, name: 'الأحقاف', transliteration: 'Al-Ahqaf', revelationType: 'مكية', ayahCount: 35, juzStart: 26, pageStart: 502 },
  { id: 47, name: 'محمد', transliteration: 'Muhammad', revelationType: 'مدنية', ayahCount: 38, juzStart: 26, pageStart: 507 },
  { id: 48, name: 'الفتح', transliteration: 'Al-Fath', revelationType: 'مدنية', ayahCount: 29, juzStart: 26, pageStart: 511 },
  { id: 49, name: 'الحجرات', transliteration: 'Al-Hujurat', revelationType: 'مدنية', ayahCount: 18, juzStart: 26, pageStart: 515 },
  { id: 50, name: 'ق', transliteration: 'Qaf', revelationType: 'مكية', ayahCount: 45, juzStart: 26, pageStart: 518 },
  { id: 51, name: 'الذاريات', transliteration: 'Adh-Dhariyat', revelationType: 'مكية', ayahCount: 60, juzStart: 26, pageStart: 520 },
  { id: 52, name: 'الطور', transliteration: 'At-Tur', revelationType: 'مكية', ayahCount: 49, juzStart: 27, pageStart: 523 },
  { id: 53, name: 'النجم', transliteration: 'An-Najm', revelationType: 'مكية', ayahCount: 62, juzStart: 27, pageStart: 526 },
  { id: 54, name: 'القمر', transliteration: 'Al-Qamar', revelationType: 'مكية', ayahCount: 55, juzStart: 27, pageStart: 528 },
  { id: 55, name: 'الرحمن', transliteration: 'Ar-Rahman', revelationType: 'مدنية', ayahCount: 78, juzStart: 27, pageStart: 531 },
  { id: 56, name: 'الواقعة', transliteration: 'Al-Waqiah', revelationType: 'مكية', ayahCount: 96, juzStart: 27, pageStart: 534 },
  { id: 57, name: 'الحديد', transliteration: 'Al-Hadid', revelationType: 'مدنية', ayahCount: 29, juzStart: 27, pageStart: 537 },
  { id: 58, name: 'المجادلة', transliteration: 'Al-Mujadila', revelationType: 'مدنية', ayahCount: 22, juzStart: 28, pageStart: 542 },
  { id: 59, name: 'الحشر', transliteration: 'Al-Hashr', revelationType: 'مدنية', ayahCount: 24, juzStart: 28, pageStart: 545 },
  { id: 60, name: 'الممتحنة', transliteration: 'Al-Mumtahanah', revelationType: 'مدنية', ayahCount: 13, juzStart: 28, pageStart: 549 },
  { id: 61, name: 'الصف', transliteration: 'As-Saf', revelationType: 'مدنية', ayahCount: 14, juzStart: 28, pageStart: 551 },
  { id: 62, name: 'الجمعة', transliteration: 'Al-Jumuah', revelationType: 'مدنية', ayahCount: 11, juzStart: 28, pageStart: 553 },
  { id: 63, name: 'المنافقون', transliteration: 'Al-Munafiqun', revelationType: 'مدنية', ayahCount: 11, juzStart: 28, pageStart: 554 },
  { id: 64, name: 'التغابن', transliteration: 'At-Taghabun', revelationType: 'مدنية', ayahCount: 18, juzStart: 28, pageStart: 556 },
  { id: 65, name: 'الطلاق', transliteration: 'At-Talaq', revelationType: 'مدنية', ayahCount: 12, juzStart: 28, pageStart: 558 },
  { id: 66, name: 'التحريم', transliteration: 'At-Tahrim', revelationType: 'مدنية', ayahCount: 12, juzStart: 28, pageStart: 560 },
  { id: 67, name: 'الملك', transliteration: 'Al-Mulk', revelationType: 'مكية', ayahCount: 30, juzStart: 29, pageStart: 562 },
  { id: 68, name: 'القلم', transliteration: 'Al-Qalam', revelationType: 'مكية', ayahCount: 52, juzStart: 29, pageStart: 564 },
  { id: 69, name: 'الحاقة', transliteration: 'Al-Haqqah', revelationType: 'مكية', ayahCount: 52, juzStart: 29, pageStart: 566 },
  { id: 70, name: 'المعارج', transliteration: 'Al-Maarij', revelationType: 'مكية', ayahCount: 44, juzStart: 29, pageStart: 568 },
  { id: 71, name: 'نوح', transliteration: 'Nuh', revelationType: 'مكية', ayahCount: 28, juzStart: 29, pageStart: 570 },
  { id: 72, name: 'الجن', transliteration: 'Al-Jinn', revelationType: 'مكية', ayahCount: 28, juzStart: 29, pageStart: 572 },
  { id: 73, name: 'المزمل', transliteration: 'Al-Muzzammil', revelationType: 'مكية', ayahCount: 20, juzStart: 29, pageStart: 574 },
  { id: 74, name: 'المدثر', transliteration: 'Al-Muddaththir', revelationType: 'مكية', ayahCount: 56, juzStart: 29, pageStart: 575 },
  { id: 75, name: 'القيامة', transliteration: 'Al-Qiyamah', revelationType: 'مكية', ayahCount: 40, juzStart: 29, pageStart: 577 },
  { id: 76, name: 'الإنسان', transliteration: 'Al-Insan', revelationType: 'مدنية', ayahCount: 31, juzStart: 29, pageStart: 578 },
  { id: 77, name: 'المرسلات', transliteration: 'Al-Mursalat', revelationType: 'مكية', ayahCount: 50, juzStart: 29, pageStart: 580 },
  { id: 78, name: 'النبأ', transliteration: 'An-Naba', revelationType: 'مكية', ayahCount: 40, juzStart: 30, pageStart: 582 },
  { id: 79, name: 'النازعات', transliteration: 'An-Naziat', revelationType: 'مكية', ayahCount: 46, juzStart: 30, pageStart: 583 },
  { id: 80, name: 'عبس', transliteration: 'Abasa', revelationType: 'مكية', ayahCount: 42, juzStart: 30, pageStart: 585 },
  { id: 81, name: 'التكوير', transliteration: 'At-Takwir', revelationType: 'مكية', ayahCount: 29, juzStart: 30, pageStart: 586 },
  { id: 82, name: 'الانفطار', transliteration: 'Al-Infitar', revelationType: 'مكية', ayahCount: 19, juzStart: 30, pageStart: 587 },
  { id: 83, name: 'المطففين', transliteration: 'Al-Mutaffifin', revelationType: 'مكية', ayahCount: 36, juzStart: 30, pageStart: 587 },
  { id: 84, name: 'الانشقاق', transliteration: 'Al-Inshiqaq', revelationType: 'مكية', ayahCount: 25, juzStart: 30, pageStart: 589 },
  { id: 85, name: 'البروج', transliteration: 'Al-Buruj', revelationType: 'مكية', ayahCount: 22, juzStart: 30, pageStart: 590 },
  { id: 86, name: 'الطارق', transliteration: 'At-Tariq', revelationType: 'مكية', ayahCount: 17, juzStart: 30, pageStart: 591 },
  { id: 87, name: 'الأعلى', transliteration: 'Al-Ala', revelationType: 'مكية', ayahCount: 19, juzStart: 30, pageStart: 591 },
  { id: 88, name: 'الغاشية', transliteration: 'Al-Ghashiyah', revelationType: 'مكية', ayahCount: 26, juzStart: 30, pageStart: 592 },
  { id: 89, name: 'الفجر', transliteration: 'Al-Fajr', revelationType: 'مكية', ayahCount: 30, juzStart: 30, pageStart: 593 },
  { id: 90, name: 'البلد', transliteration: 'Al-Balad', revelationType: 'مكية', ayahCount: 20, juzStart: 30, pageStart: 594 },
  { id: 91, name: 'الشمس', transliteration: 'Ash-Shams', revelationType: 'مكية', ayahCount: 15, juzStart: 30, pageStart: 595 },
  { id: 92, name: 'الليل', transliteration: 'Al-Layl', revelationType: 'مكية', ayahCount: 21, juzStart: 30, pageStart: 595 },
  { id: 93, name: 'الضحى', transliteration: 'Ad-Duha', revelationType: 'مكية', ayahCount: 11, juzStart: 30, pageStart: 596 },
  { id: 94, name: 'الشرح', transliteration: 'Ash-Sharh', revelationType: 'مكية', ayahCount: 8, juzStart: 30, pageStart: 596 },
  { id: 95, name: 'التين', transliteration: 'At-Tin', revelationType: 'مكية', ayahCount: 8, juzStart: 30, pageStart: 597 },
  { id: 96, name: 'العلق', transliteration: 'Al-Alaq', revelationType: 'مكية', ayahCount: 19, juzStart: 30, pageStart: 597 },
  { id: 97, name: 'القدر', transliteration: 'Al-Qadr', revelationType: 'مكية', ayahCount: 5, juzStart: 30, pageStart: 598 },
  { id: 98, name: 'البينة', transliteration: 'Al-Bayyinah', revelationType: 'مدنية', ayahCount: 8, juzStart: 30, pageStart: 598 },
  { id: 99, name: 'الزلزلة', transliteration: 'Az-Zalzalah', revelationType: 'مدنية', ayahCount: 8, juzStart: 30, pageStart: 599 },
  { id: 100, name: 'العاديات', transliteration: 'Al-Adiyat', revelationType: 'مكية', ayahCount: 11, juzStart: 30, pageStart: 599 },
  { id: 101, name: 'القارعة', transliteration: 'Al-Qariah', revelationType: 'مكية', ayahCount: 11, juzStart: 30, pageStart: 600 },
  { id: 102, name: 'التكاثر', transliteration: 'At-Takathur', revelationType: 'مكية', ayahCount: 8, juzStart: 30, pageStart: 600 },
  { id: 103, name: 'العصر', transliteration: 'Al-Asr', revelationType: 'مكية', ayahCount: 3, juzStart: 30, pageStart: 601 },
  { id: 104, name: 'الهمزة', transliteration: 'Al-Humazah', revelationType: 'مكية', ayahCount: 9, juzStart: 30, pageStart: 601 },
  { id: 105, name: 'الفيل', transliteration: 'Al-Fil', revelationType: 'مكية', ayahCount: 5, juzStart: 30, pageStart: 601 },
  { id: 106, name: 'قريش', transliteration: 'Quraysh', revelationType: 'مكية', ayahCount: 4, juzStart: 30, pageStart: 602 },
  { id: 107, name: 'الماعون', transliteration: 'Al-Maun', revelationType: 'مكية', ayahCount: 7, juzStart: 30, pageStart: 602 },
  { id: 108, name: 'الكوثر', transliteration: 'Al-Kawthar', revelationType: 'مكية', ayahCount: 3, juzStart: 30, pageStart: 602 },
  { id: 109, name: 'الكافرون', transliteration: 'Al-Kafirun', revelationType: 'مكية', ayahCount: 6, juzStart: 30, pageStart: 603 },
  { id: 110, name: 'النصر', transliteration: 'An-Nasr', revelationType: 'مدنية', ayahCount: 3, juzStart: 30, pageStart: 603 },
  { id: 111, name: 'المسد', transliteration: 'Al-Masad', revelationType: 'مكية', ayahCount: 5, juzStart: 30, pageStart: 603 },
  { id: 112, name: 'الإخلاص', transliteration: 'Al-Ikhlas', revelationType: 'مكية', ayahCount: 4, juzStart: 30, pageStart: 604 },
  { id: 113, name: 'الفلق', transliteration: 'Al-Falaq', revelationType: 'مكية', ayahCount: 5, juzStart: 30, pageStart: 604 },
  { id: 114, name: 'الناس', transliteration: 'An-Nas', revelationType: 'مكية', ayahCount: 6, juzStart: 30, pageStart: 604 }
];

export function toArabicDigits(num: number | string): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num).replace(/\d/g, (d) => digits[Number(d)]);
}

export function padSurahId(id: number): string {
  return String(id).padStart(3, '0');
}

export function normalizeArabic(text: string): string {
  return text
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .trim()
    .toLowerCase();
}
