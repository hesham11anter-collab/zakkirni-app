export interface SalawatFormula {
  id: string;
  title: string;
  text: string;
  virtue: string;
}

export const SALAWAT_FORMULAS: SalawatFormula[] = [
  {
    id: 'ibrahimiyyah',
    title: 'الصلاة الإبراهيمية',
    text: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ.',
    virtue: 'أكمل صيغ الصلاة على النبي ﷺ كما علّمها أصحابه رضوان الله عليهم.',
  },
  {
    id: 'jamiyah',
    title: 'الصيغة الجامعة المباركة',
    text: 'اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى نَبِيِّنَا مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ أَجْمَعِينَ.',
    virtue: 'قال رسول الله ﷺ: «مَنْ صَلَّى عَلَيَّ صَلَاةً صَلَّى اللَّهُ عَلَيْهِ بِهَا عَشْرًا».',
  },
  {
    id: 'shafaa',
    title: 'صيغة طلب الشفاعة والمغفرة',
    text: 'صَلَّى اللَّهُ عَلَى مُحَمَّدٍ وَسَلَّمَ تَسْلِيمًا كَثِيرًا، اللَّهُمَّ آتِهِ الْوَسِيلَةَ وَالْفَضِيلَةَ وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ.',
    virtue: 'تُكفى بها الهموم وتُغفر بها الذنوب كما أخبر النبي ﷺ.',
  },
  {
    id: 'short',
    title: 'الصيغة المختصرة',
    text: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ ﷺ',
    virtue: 'خفيفة على اللسان عظيمة الأجر في كل ساعة وحين.',
  },
];

export interface CityPreset {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  timezoneOffsetHours: number;
  method: CalculationMethodId;
}

export type CalculationMethodId = 'egypt' | 'makkah' | 'mwl' | 'karachi' | 'isna';

export const CALCULATION_METHODS: Record<
  CalculationMethodId,
  { name: string; fajrAngle: number; ishaAngle: number; ishaMinutes?: number }
> = {
  egypt: { name: 'الهيئة المصرية العامة للمساحة', fajrAngle: 19.5, ishaAngle: 17.5 },
  makkah: { name: 'أم القرى — مكة المكرمة', fajrAngle: 18.5, ishaAngle: 0, ishaMinutes: 90 },
  mwl: { name: 'رابطة العالم الإسلامي', fajrAngle: 18, ishaAngle: 17 },
  karachi: { name: 'جامعة العلوم الإسلامية بكراتشي', fajrAngle: 18, ishaAngle: 18 },
  isna: { name: 'الجمعية الإسلامية لأمريكا الشمالية', fajrAngle: 15, ishaAngle: 15 },
};

export const CITIES: CityPreset[] = [
  { id: 'cairo', name: 'القاهرة', country: 'مصر', lat: 30.0444, lng: 31.2357, timezoneOffsetHours: 2, method: 'egypt' },
  { id: 'alexandria', name: 'الإسكندرية', country: 'مصر', lat: 31.2001, lng: 29.9187, timezoneOffsetHours: 2, method: 'egypt' },
  { id: 'makkah', name: 'مكة المكرمة', country: 'السعودية', lat: 21.3891, lng: 39.8579, timezoneOffsetHours: 3, method: 'makkah' },
  { id: 'madinah', name: 'المدينة المنورة', country: 'السعودية', lat: 24.5247, lng: 39.5692, timezoneOffsetHours: 3, method: 'makkah' },
  { id: 'riyadh', name: 'الرياض', country: 'السعودية', lat: 24.7136, lng: 46.6753, timezoneOffsetHours: 3, method: 'makkah' },
  { id: 'jeddah', name: 'جدة', country: 'السعودية', lat: 21.4858, lng: 39.1925, timezoneOffsetHours: 3, method: 'makkah' },
  { id: 'dubai', name: 'دبي', country: 'الإمارات', lat: 25.2048, lng: 55.2708, timezoneOffsetHours: 4, method: 'makkah' },
  { id: 'abudhabi', name: 'أبو ظبي', country: 'الإمارات', lat: 24.4539, lng: 54.3773, timezoneOffsetHours: 4, method: 'makkah' },
  { id: 'doha', name: 'الدوحة', country: 'قطر', lat: 25.2854, lng: 51.531, timezoneOffsetHours: 3, method: 'makkah' },
  { id: 'kuwait', name: 'مدينة الكويت', country: 'الكويت', lat: 29.3759, lng: 47.9774, timezoneOffsetHours: 3, method: 'makkah' },
  { id: 'muscat', name: 'مسقط', country: 'عُمان', lat: 23.588, lng: 58.3829, timezoneOffsetHours: 4, method: 'makkah' },
  { id: 'manama', name: 'المنامة', country: 'البحرين', lat: 26.2285, lng: 50.586, timezoneOffsetHours: 3, method: 'makkah' },
  { id: 'amman', name: 'عمّان', country: 'الأردن', lat: 31.9454, lng: 35.9284, timezoneOffsetHours: 3, method: 'mwl' },
  { id: 'jerusalem', name: 'القدس الشريف', country: 'فلسطين', lat: 31.7683, lng: 35.2137, timezoneOffsetHours: 2, method: 'egypt' },
  { id: 'beirut', name: 'بيروت', country: 'لبنان', lat: 33.8938, lng: 35.5018, timezoneOffsetHours: 2, method: 'egypt' },
  { id: 'damascus', name: 'دمشق', country: 'سوريا', lat: 33.5138, lng: 36.2765, timezoneOffsetHours: 3, method: 'egypt' },
  { id: 'baghdad', name: 'بغداد', country: 'العراق', lat: 33.3152, lng: 44.3661, timezoneOffsetHours: 3, method: 'mwl' },
  { id: 'sanaa', name: 'صنعاء', country: 'اليمن', lat: 15.3694, lng: 44.191, timezoneOffsetHours: 3, method: 'makkah' },
  { id: 'khartoum', name: 'الخرطوم', country: 'السودان', lat: 15.5007, lng: 32.5599, timezoneOffsetHours: 2, method: 'egypt' },
  { id: 'tunis', name: 'تونس', country: 'تونس', lat: 36.8065, lng: 10.1815, timezoneOffsetHours: 1, method: 'mwl' },
  { id: 'algiers', name: 'الجزائر', country: 'الجزائر', lat: 36.7538, lng: 3.0588, timezoneOffsetHours: 1, method: 'mwl' },
  { id: 'rabat', name: 'الرباط', country: 'المغرب', lat: 34.0209, lng: -6.8416, timezoneOffsetHours: 1, method: 'mwl' },
  { id: 'casablanca', name: 'الدار البيضاء', country: 'المغرب', lat: 33.5731, lng: -7.5898, timezoneOffsetHours: 1, method: 'mwl' },
  { id: 'istanbul', name: 'إسطنبول', country: 'تركيا', lat: 41.0082, lng: 28.9784, timezoneOffsetHours: 3, method: 'mwl' },
  { id: 'london', name: 'لندن', country: 'بريطانيا', lat: 51.5074, lng: -0.1278, timezoneOffsetHours: 0, method: 'mwl' },
  { id: 'paris', name: 'باريس', country: 'فرنسا', lat: 48.8566, lng: 2.3522, timezoneOffsetHours: 1, method: 'mwl' },
  { id: 'newyork', name: 'نيويورك', country: 'الولايات المتحدة', lat: 40.7128, lng: -74.006, timezoneOffsetHours: -5, method: 'isna' },
];
