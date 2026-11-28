package com.zakkirni.app.data

enum class AdhkarPeriod(val labelAr: String) {
    SABAH("أذكار الصباح"),
    MASA("أذكار المساء")
}

data class DhikrItem(
    val id: String,
    val title: String,
    val sabahText: String,
    val masaText: String? = null,
    val repeat: Int,
    val virtue: String
) {
    fun textFor(period: AdhkarPeriod): String =
        if (period == AdhkarPeriod.MASA && masaText != null) masaText else sabahText
}

val ADHKAR_LIST: List<DhikrItem> = listOf(
    DhikrItem(
        "ayat-kursi",
        "آية الكرسي",
        "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ.",
        null,
        1,
        "من قالها حين يصبح أُجير من الجن حتى يمسي، ومن قالها حين يمسي أُجير منهم حتى يصبح."
    ),
    DhikrItem(
        "muawwidhat",
        "المعوذات (الإخلاص والفلق والناس)",
        "قراءة سورة الإخلاص، وسورة الفلق، وسورة الناس — ثلاث مرات لكل سورة.",
        null,
        3,
        "من قالها حين يصبح وحين يمسي ثلاث مرات كفته من كل شيء."
    ),
    DhikrItem(
        "sayyid-istighfar",
        "سيد الاستغفار",
        "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.",
        null,
        1,
        "من قالها موقنًا بها حين يمسي أو يصبح فمات من يومه أو ليلته دخل الجنة."
    ),
    DhikrItem(
        "asbahna-amsayna",
        "ذكر استفتاح الصباح والمساء",
        "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ.",
        "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا.",
        1,
        "من أذكار النبي ﷺ الثابتة في افتتاح اليوم والليلة."
    ),
    DhikrItem(
        "bika-asbahna",
        "التوكل في الصباح والمساء",
        "اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ.",
        "اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ.",
        1,
        "تفويض الأمر كله إلى الله في بداية اليوم ونهايته."
    ),
    DhikrItem(
        "bismillah-la-yadur",
        "ذكر الحفظ من كل ضرر",
        "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ.",
        null,
        3,
        "من قالها ثلاثًا إذا أصبح لم تصبه فجأة بلاء حتى يمسي، وإذا أمسى لم تصبه حتى يصبح."
    ),
    DhikrItem(
        "radeetu-billah",
        "الرضا بالله ربًا",
        "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا.",
        null,
        3,
        "من قالها ثلاثًا حين يصبح وحين يمسي كان حقًا على الله أن يرضيه يوم القيامة."
    ),
    DhikrItem(
        "hasbiyallah",
        "كفاية الهموم",
        "حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ.",
        null,
        7,
        "من قالها حين يصبح وحين يمسي سبع مرات كفاه الله ما أهمه من أمر الدنيا والآخرة."
    ),
    DhikrItem(
        "subhanallah-bihamdihi",
        "التسبيح والتحميد",
        "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ.",
        null,
        100,
        "من قالها مئة مرة حين يصبح وحين يمسي لم يأت أحد يوم القيامة بأفضل مما جاء به إلا أحد قال مثل ما قال أو زاد."
    )
)

enum class MiscDhikrCategory(val labelAr: String) {
    ALL("الكل"),
    FAVORITES("مفضلتي"),
    SLEEP_WAKE("الاستيقاظ والنوم"),
    HOME_OUT("المنزل والخروج"),
    MOSQUE_FOOD("المسجد والطعام والسفر"),
    GENERAL("أدعية عامة")
}

data class MiscDhikrItem(
    val id: String,
    val category: MiscDhikrCategory,
    val title: String,
    val text: String,
    val repeat: Int,
    val virtue: String
)

data class CustomFavoriteDhikr(
    val id: String,
    val title: String,
    val text: String,
    val repeat: Int,
    val virtue: String = ""
)

val MISC_ADHKAR_LIST: List<MiscDhikrItem> = listOf(
    MiscDhikrItem(
        "wake-up",
        MiscDhikrCategory.SLEEP_WAKE,
        "ذكر الاستيقاظ من النوم",
        "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ.",
        1,
        "كان النبي ﷺ إذا استيقظ من منامه بدأ يومه بحمد الله وشكره."
    ),
    MiscDhikrItem(
        "sleep-bismika",
        MiscDhikrCategory.SLEEP_WAKE,
        "ذكر النوم",
        "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا.",
        1,
        "كان رسول الله ﷺ إذا أخذ مضجعه من الليل قال هذا الذكر المبارك."
    ),
    MiscDhikrItem(
        "leave-home",
        MiscDhikrCategory.HOME_OUT,
        "دعاء الخروج من المنزل",
        "بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ.",
        1,
        "يقال له: هُديت وكُفيت ووُقيت، وتنحّى عنه الشيطان."
    ),
    MiscDhikrItem(
        "enter-home",
        MiscDhikrCategory.HOME_OUT,
        "دعاء دخول المنزل",
        "بِسْمِ اللَّهِ وَلَجْنَا، وَبِسْمِ اللَّهِ خَرَجْنَا، وَعَلَى اللَّهِ رَبِّنَا تَوَكَّلْنَا.",
        1,
        "ذكر اسم الله عند دخول البيت يطرد الشيطان ويحل البركة على أهل الدار."
    ),
    MiscDhikrItem(
        "enter-mosque",
        MiscDhikrCategory.MOSQUE_FOOD,
        "دعاء دخول المسجد",
        "اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ.",
        1,
        "سُنة نبوية شريفة عند دخول المسجد مع تقديم الرجل اليمنى."
    ),
    MiscDhikrItem(
        "leave-mosque",
        MiscDhikrCategory.MOSQUE_FOOD,
        "دعاء الخروج من المسجد",
        "اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ.",
        1,
        "سُنة نبوية عند الخروج من المسجد لطلب الرزق والبركة من الله."
    ),
    MiscDhikrItem(
        "after-food",
        MiscDhikrCategory.MOSQUE_FOOD,
        "دعاء الفراغ من الطعام",
        "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ.",
        1,
        "من قاله بعد أن يأكل طعامه غُفر له ما تقدم من ذنبه."
    ),
    MiscDhikrItem(
        "travel-ride",
        MiscDhikrCategory.MOSQUE_FOOD,
        "دعاء الركوب والسفر",
        "سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ.",
        1,
        "ذكر ثابت عند ركوب الدابة أو السيارة والسفر طلبًا للحفظ والسلامة."
    ),
    MiscDhikrItem(
        "after-wudu",
        MiscDhikrCategory.GENERAL,
        "الذكر بعد الوضوء",
        "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ، اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ.",
        1,
        "من قالها بعد إسباغ الوضوء فُتحت له أبواب الجنة الثمانية."
    ),
    MiscDhikrItem(
        "relief-duaa",
        MiscDhikrCategory.GENERAL,
        "دعاء تفريج الكرب والهم",
        "لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ.",
        3,
        "دعوة ذي النون؛ ما دعا بها مسلم ربه في شيء قط إلا استجاب الله له."
    )
)

data class SalawatFormula(
    val id: String,
    val title: String,
    val text: String,
    val virtue: String
)

val SALAWAT_FORMULAS: List<SalawatFormula> = listOf(
    SalawatFormula(
        "ibrahimiyyah",
        "الصلاة الإبراهيمية",
        "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ.",
        "أكمل صيغ الصلاة على النبي ﷺ كما علّمها أصحابه رضوان الله عليهم."
    ),
    SalawatFormula(
        "jamiyah",
        "الصيغة الجامعة المباركة",
        "اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى نَبِيِّنَا مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ أَجْمَعِينَ.",
        "قال رسول الله ﷺ: «مَنْ صَلَّى عَلَيَّ صَلَاةً صَلَّى اللَّهُ عَلَيْهِ بِهَا عَشْرًا»."
    ),
    SalawatFormula(
        "shafaa",
        "صيغة طلب الشفاعة والمغفرة",
        "صَلَّى اللَّهُ عَلَى مُحَمَّدٍ وَسَلَّمَ تَسْلِيمًا كَثِيرًا، اللَّهُمَّ آتِهِ الْوَسِيلَةَ وَالْفَضِيلَةَ وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ.",
        "تُكفى بها الهموم وتُغفر بها الذنوب كما أخبر النبي ﷺ."
    ),
    SalawatFormula(
        "short",
        "الصيغة المختصرة",
        "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ ﷺ",
        "خفيفة على اللسان عظيمة الأجر في كل ساعة وحين."
    )
)

val DEFAULT_TASBIH_PHRASES: List<Pair<String, String>> = listOf(
    "subhanallah" to "سُبْحَانَ اللَّهِ",
    "alhamdulillah" to "الْحَمْدُ لِلَّهِ",
    "allahuakbar" to "اللَّهُ أَكْبَرُ",
    "tahlil" to "لَا إِلَهَ إِلَّا اللَّهُ",
    "istighfar" to "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ",
    "hawqala" to "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
    "tasbih-azim" to "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ",
    "salawat-dhikr" to "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ ﷺ"
)

enum class CalculationMethod(
    val id: String,
    val titleAr: String,
    val fajrAngle: Double,
    val ishaAngle: Double,
    val ishaMinutes: Int? = null
) {
    EGYPT("egypt", "الهيئة المصرية العامة للمساحة", 19.5, 17.5),
    MAKKAH("makkah", "أم القرى — مكة المكرمة", 18.5, 0.0, 90),
    MWL("mwl", "رابطة العالم الإسلامي", 18.0, 17.0),
    KARACHI("karachi", "جامعة العلوم الإسلامية بكراتشي", 18.0, 18.0),
    ISNA("isna", "الجمعية الإسلامية لأمريكا الشمالية", 15.0, 15.0)
}

data class CityPreset(
    val id: String,
    val name: String,
    val country: String,
    val lat: Double,
    val lng: Double,
    val tzOffsetHours: Double,
    val defaultMethod: CalculationMethod
)

val CITIES: List<CityPreset> = listOf(
    CityPreset("cairo", "القاهرة", "مصر", 30.0444, 31.2357, 2.0, CalculationMethod.EGYPT),
    CityPreset("alexandria", "الإسكندرية", "مصر", 31.2001, 29.9187, 2.0, CalculationMethod.EGYPT),
    CityPreset("makkah", "مكة المكرمة", "السعودية", 21.3891, 39.8579, 3.0, CalculationMethod.MAKKAH),
    CityPreset("madinah", "المدينة المنورة", "السعودية", 24.5247, 39.5692, 3.0, CalculationMethod.MAKKAH),
    CityPreset("riyadh", "الرياض", "السعودية", 24.7136, 46.6753, 3.0, CalculationMethod.MAKKAH),
    CityPreset("jeddah", "جدة", "السعودية", 21.4858, 39.1925, 3.0, CalculationMethod.MAKKAH),
    CityPreset("dubai", "دبي", "الإمارات", 25.2048, 55.2708, 4.0, CalculationMethod.MAKKAH),
    CityPreset("abudhabi", "أبو ظبي", "الإمارات", 24.4539, 54.3773, 4.0, CalculationMethod.MAKKAH),
    CityPreset("doha", "الدوحة", "قطر", 25.2854, 51.5310, 3.0, CalculationMethod.MAKKAH),
    CityPreset("kuwait", "مدينة الكويت", "الكويت", 29.3759, 47.9774, 3.0, CalculationMethod.MAKKAH),
    CityPreset("muscat", "مسقط", "عُمان", 23.5880, 58.3829, 4.0, CalculationMethod.MAKKAH),
    CityPreset("manama", "المنامة", "البحرين", 26.2285, 50.5860, 3.0, CalculationMethod.MAKKAH),
    CityPreset("amman", "عمّان", "الأردن", 31.9454, 35.9284, 3.0, CalculationMethod.MWL),
    CityPreset("jerusalem", "القدس الشريف", "فلسطين", 31.7683, 35.2137, 2.0, CalculationMethod.EGYPT),
    CityPreset("beirut", "بيروت", "لبنان", 33.8938, 35.5018, 2.0, CalculationMethod.EGYPT),
    CityPreset("damascus", "دمشق", "سوريا", 33.5138, 36.2765, 3.0, CalculationMethod.EGYPT),
    CityPreset("baghdad", "بغداد", "العراق", 33.3152, 44.3661, 3.0, CalculationMethod.MWL),
    CityPreset("sanaa", "صنعاء", "اليمن", 15.3694, 44.1910, 3.0, CalculationMethod.MAKKAH),
    CityPreset("khartoum", "الخرطوم", "السودان", 15.5007, 32.5599, 2.0, CalculationMethod.EGYPT),
    CityPreset("tunis", "تونس", "تونس", 36.8065, 10.1815, 1.0, CalculationMethod.MWL),
    CityPreset("algiers", "الجزائر", "الجزائر", 36.7538, 3.0588, 1.0, CalculationMethod.MWL),
    CityPreset("rabat", "الرباط", "المغرب", 34.0209, -6.8416, 1.0, CalculationMethod.MWL),
    CityPreset("casablanca", "الدار البيضاء", "المغرب", 33.5731, -7.5898, 1.0, CalculationMethod.MWL),
    CityPreset("istanbul", "إسطنبول", "تركيا", 41.0082, 28.9784, 3.0, CalculationMethod.MWL),
    CityPreset("london", "لندن", "بريطانيا", 51.5074, -0.1278, 0.0, CalculationMethod.MWL),
    CityPreset("paris", "باريس", "فرنسا", 48.8566, 2.3522, 1.0, CalculationMethod.MWL),
    CityPreset("newyork", "نيويورك", "الولايات المتحدة", 40.7128, -74.0060, -5.0, CalculationMethod.ISNA)
)
