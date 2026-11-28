package com.zakkirni.app.data

enum class ReciterSchool(val labelAr: String) {
    ALL("جميع القراء (٣٦ قارئًا)"),
    EGYPTIAN("مدرسة التلاوة المصرية"),
    HARAMAIN("أئمة الحرمين الشريفين"),
    CONTEMPORARY("أصوات خاشعة معاصرة"),
    DIVERSE("مدارس وقراءات متنوعة")
}

data class KhashiaHighlight(
    val surahId: Int,
    val note: String
)

data class Reciter(
    val id: String,
    val name: String,
    val title: String,
    val country: String,
    val riwaya: String,
    val school: ReciterSchool,
    val server: String,
    val availableSurahs: Set<Int>? = null, // null means all 114 surahs
    val highlights: List<KhashiaHighlight>
) {
    fun audioUrl(surahId: Int): String = "$server${padSurahId(surahId)}.mp3"

    fun isSurahAvailable(surahId: Int): Boolean =
        availableSurahs == null || availableSurahs.contains(surahId)
}

private val REFAAT_SURAHS = setOf(
    1, 10, 11, 12, 17, 18, 19, 20, 48, 54, 55, 56, 69, 72, 73, 75, 76, 77,
    78, 79, 81, 82, 83, 85, 86, 87, 88, 89, 96, 98, 100
)

private val ISLAM_SOBHI_SURAHS = (1..114).toSet() - setOf(37, 39, 40, 45, 65)

private val HAZZA_SURAHS = setOf(
    1, 6, 8, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 25, 29, 30, 31, 32,
    34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 49, 50, 51,
    52, 53, 54, 55, 56, 57, 61, 63
) + (67..114).toSet()

val KHASHIA_RECITERS: List<Reciter> = listOf(
    Reciter(
        "minshawi", "محمد صديق المنشاوي", "الصوت الباكي وسيد الخاشعين", "مصر",
        "حفص عن عاصم · مرتل", ReciterSchool.EGYPTIAN,
        "https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/", null,
        listOf(
            KhashiaHighlight(12, "تلاوة خاشعة تهز القلوب"),
            KhashiaHighlight(50, "خشوع عميق في آيات البعث"),
            KhashiaHighlight(19, "نبرة حزن وخشية آسرة")
        )
    ),
    Reciter(
        "minshawi-mujawwad", "محمد صديق المنشاوي (المجود)", "روائع التلاوة المجودة الخاشعة", "مصر",
        "حفص عن عاصم · مجود", ReciterSchool.EGYPTIAN,
        "https://cdn.mp3quran.net/audio/muhammad-minshawi/r2/", null,
        listOf(
            KhashiaHighlight(55, "تجويد فريد وتصوير بديع للمعاني"),
            KhashiaHighlight(59, "خاتمة سورة الحشر بخشوع نادر"),
            KhashiaHighlight(89, "تلاوة مهيبة لآيات الفجر")
        )
    ),
    Reciter(
        "abdulbasit", "عبد الباسط عبد الصمد", "صوت مكة والحنجرة الذهبية", "مصر",
        "حفص عن عاصم · مجود", ReciterSchool.EGYPTIAN,
        "https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r1/", null,
        listOf(
            KhashiaHighlight(81, "من أشهر التلاوات الخاشعة الخالدة"),
            KhashiaHighlight(89, "نفس طويل وخشوع يأسر السمع"),
            KhashiaHighlight(93, "عذوبة وخشوع في قصار السور")
        )
    ),
    Reciter(
        "husary", "محمود خليل الحصري", "شيخ المقارئ وإمام الإتقان", "مصر",
        "حفص عن عاصم · مرتل", ReciterSchool.EGYPTIAN,
        "https://cdn.mp3quran.net/audio/mahmoud-husary/r1/", null,
        listOf(
            KhashiaHighlight(36, "اتزان ووقار وخشوع تعليمي"),
            KhashiaHighlight(67, "وضوح المخارج وطمأنينة القلب"),
            KhashiaHighlight(2, "سكينة تامة في قراءة البقرة")
        )
    ),
    Reciter(
        "mustafa-ismail", "مصطفى إسماعيل", "قارئ الملوك ومهندس المقامات", "مصر",
        "حفص عن عاصم · مجود", ReciterSchool.EGYPTIAN,
        "https://cdn.mp3quran.net/audio/mustafa-ismail/r2/", null,
        listOf(
            KhashiaHighlight(69, "تصوير صوتي مهيب لأهوال القيامة"),
            KhashiaHighlight(27, "قصة سليمان بأداء خاشع"),
            KhashiaHighlight(75, "تلاوة مؤثرة في سورة القيامة")
        )
    ),
    Reciter(
        "banna", "محمود علي البنا", "سفير القرآن وصاحب النبرة الحنونة", "مصر",
        "حفص عن عاصم · مرتل", ReciterSchool.EGYPTIAN,
        "https://cdn.mp3quran.net/audio/mahmoud-banna/r1/", null,
        listOf(
            KhashiaHighlight(18, "تلاوة هادئة تبعث السكينة"),
            KhashiaHighlight(56, "خشوع متدفق في سورة الواقعة"),
            KhashiaHighlight(78, "صفاء صوتي وخشوع عميق")
        )
    ),
    Reciter(
        "tablawi", "محمد محمود الطبلاوي", "سلطان القراء في التلاوة المؤثرة", "مصر",
        "حفص عن عاصم · مجود", ReciterSchool.EGYPTIAN,
        "https://cdn.mp3quran.net/audio/muhammad-tablawi/r2/", null,
        listOf(
            KhashiaHighlight(40, "تلاوة خاشعة قوية الأثر"),
            KhashiaHighlight(39, "مناجاة مؤثرة في سورة الزمر"),
            KhashiaHighlight(50, "أداء مهيب لآيات سورة ق")
        )
    ),
    Reciter(
        "refaat", "محمد رفعت", "قيثارة السماء ورائد التلاوة الخاشعة", "مصر",
        "حفص عن عاصم · تراث نادر", ReciterSchool.EGYPTIAN,
        "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/", REFAAT_SURAHS,
        listOf(
            KhashiaHighlight(19, "تسجيل إذاعي نادر يفيض خشوعًا"),
            KhashiaHighlight(55, "نبرة روحانية لا مثيل لها"),
            KhashiaHighlight(12, "سورة يوسف بصوت قيثارة السماء")
        )
    ),
    Reciter(
        "jibreel", "محمد جبريل", "صاحب دعاء الختمة والتلاوات الباكية", "مصر",
        "حفص عن عاصم · مرتل", ReciterSchool.EGYPTIAN,
        "https://cdn.mp3quran.net/audio/muhammad-jibreel/r1/", null,
        listOf(
            KhashiaHighlight(75, "رهبة وخشوع في سورة القيامة"),
            KhashiaHighlight(50, "تأمل ووقفة قلبية مع آيات ق"),
            KhashiaHighlight(23, "افتتاحية المؤمنون بنبرة خاشعة")
        )
    ),
    Reciter(
        "islam-sobhi", "إسلام صبحي", "صوت الشباب الهادئ الشجي", "مصر",
        "حفص عن عاصم · مرتل", ReciterSchool.CONTEMPORARY,
        "https://cdn.mp3quran.net/audio/islam-sobhi/r1/", ISLAM_SOBHI_SURAHS,
        listOf(
            KhashiaHighlight(93, "من أكثر التلاوات الخاشعة انتشارًا"),
            KhashiaHighlight(19, "هدوء يلامس شغاف القلب"),
            KhashiaHighlight(36, "ترتيل عذب يبعث الطمأنينة")
        )
    ),
    Reciter(
        "yasser-dosari", "ياسر الدوسري", "إمام الحرم المكي وصاحب التلاوات المبكية", "السعودية",
        "حفص عن عاصم · مرتل", ReciterSchool.HARAMAIN,
        "https://cdn.mp3quran.net/audio/yasser-dosari/r1/", null,
        listOf(
            KhashiaHighlight(50, "قراءة تهتز لها الأبدان خشوعًا"),
            KhashiaHighlight(40, "تلاوة مهيبة لآيات غافر"),
            KhashiaHighlight(25, "تلاوة عذبة لعباد الرحمن")
        )
    ),
    Reciter(
        "nasser-qatami", "ناصر القطامي", "إمام جامع الملك خالد وصوت الخشوع", "السعودية",
        "حفص عن عاصم · مرتل", ReciterSchool.CONTEMPORARY,
        "https://cdn.mp3quran.net/audio/nasser-qatami/r1/", null,
        listOf(
            KhashiaHighlight(39, "مناجاة باكية لآيات الرحمة"),
            KhashiaHighlight(14, "دعاء إبراهيم عليه السلام بخشوع"),
            KhashiaHighlight(69, "تلاوة خاشعة مؤثرة")
        )
    ),
    Reciter(
        "maher-muaiqly", "ماهر المعيقلي", "إمام المسجد الحرام وصوت السكينة", "السعودية",
        "حفص عن عاصم · مرتل", ReciterSchool.HARAMAIN,
        "https://cdn.mp3quran.net/audio/maher-muaiqly/r1/", null,
        listOf(
            KhashiaHighlight(18, "سكينة تامة في قراءة الكهف"),
            KhashiaHighlight(55, "عذوبة وانسيابية مطمئنة"),
            KhashiaHighlight(67, "تلاوة يومية هادئة ومؤثرة")
        )
    ),
    Reciter(
        "sudais", "عبد الرحمن السديس", "إمام الحرم المكي والخطيب المفوه", "السعودية",
        "حفص عن عاصم · مرتل", ReciterSchool.HARAMAIN,
        "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/", null,
        listOf(
            KhashiaHighlight(9, "أداء مهيب يذكر بمحراب الحرم"),
            KhashiaHighlight(3, "تلاوة حزينة خاشعة لآل عمران"),
            KhashiaHighlight(78, "صوت جهوري وخشوع عميق")
        )
    ),
    Reciter(
        "shuraim", "سعود الشريم", "صوت التراويح الخاشع في المسجد الحرام", "السعودية",
        "حفص عن عاصم · مرتل", ReciterSchool.HARAMAIN,
        "https://cdn.mp3quran.net/audio/saud-shuraim/r1/", null,
        listOf(
            KhashiaHighlight(12, "تلاوة سردية مؤثرة لقصة يوسف"),
            KhashiaHighlight(53, "آيات النجم بصوت متأثر باكٍ"),
            KhashiaHighlight(73, "خشوع قيام الليل في المزمل")
        )
    ),
    Reciter(
        "ali-jaber", "علي بن عبد الله جابر", "أسطورة محراب الحرم المكي", "السعودية",
        "حفص عن عاصم · مرتل", ReciterSchool.HARAMAIN,
        "https://cdn.mp3quran.net/audio/ali-jaber/r1/", null,
        listOf(
            KhashiaHighlight(19, "حنين محراب الحرم القديم"),
            KhashiaHighlight(31, "وصايا لقمان بوقار وخشوع"),
            KhashiaHighlight(56, "تلاوة آسرة للقلوب")
        )
    ),
    Reciter(
        "muhammad-ayyub", "محمد أيوب", "إمام المسجد النبوي وصاحب التلاوة الحجازية", "السعودية",
        "حفص عن عاصم · تلاوة مميزة", ReciterSchool.HARAMAIN,
        "https://cdn.mp3quran.net/audio/muhammad-ayyub/r2/", null,
        listOf(
            KhashiaHighlight(36, "المقام الحجازي الخاشع الأصيل"),
            KhashiaHighlight(18, "أداء مدني هادئ يأسر الروح"),
            KhashiaHighlight(76, "تلاوة خاشعة لسورة الإنسان")
        )
    ),
    Reciter(
        "hudhaifi", "علي بن عبد الرحمن الحذيفي", "شيخ أئمة المسجد النبوي", "السعودية",
        "حفص عن عاصم · مرتل", ReciterSchool.HARAMAIN,
        "https://cdn.mp3quran.net/audio/ali-hudhaifi/r1/", null,
        listOf(
            KhashiaHighlight(17, "خشوع وتأنٍّ في سورة الإسراء"),
            KhashiaHighlight(59, "وقار مهيب في سورة الحشر"),
            KhashiaHighlight(2, "قراءة متقنة تبعث الطمأنينة")
        )
    ),
    Reciter(
        "juhani", "عبد الله عواد الجهني", "إمام الحرم المكي ذو الصوت الندي", "السعودية",
        "حفص عن عاصم · مرتل", ReciterSchool.HARAMAIN,
        "https://cdn.mp3quran.net/audio/abdullah-juhani/r1/", null,
        listOf(
            KhashiaHighlight(20, "تلاوة ندية لسورة طه"),
            KhashiaHighlight(23, "خشوع متوازن في المؤمنون"),
            KhashiaHighlight(55, "أداء حزين ومؤثر")
        )
    ),
    Reciter(
        "qasim", "عبد المحسن القاسم", "إمام وخطيب المسجد النبوي", "السعودية",
        "حفص عن عاصم · مرتل", ReciterSchool.HARAMAIN,
        "https://cdn.mp3quran.net/audio/abdulmohsen-qasim/r1/", null,
        listOf(
            KhashiaHighlight(50, "نبرة هادئة تتدبر كل آية"),
            KhashiaHighlight(87, "سكينة صلاة الفجر بالمدينة"),
            KhashiaHighlight(39, "ترتيل خاشع متأنٍّ")
        )
    ),
    Reciter(
        "badr-turki", "بدر التركي", "إمام المسجد الحرام بصوته الدافئ", "السعودية",
        "حفص عن عاصم · مرتل", ReciterSchool.HARAMAIN,
        "https://cdn.mp3quran.net/audio/badr-turki/r1/", null,
        listOf(
            KhashiaHighlight(20, "تلاوة شجية تلامس الوجدان"),
            KhashiaHighlight(19, "صوت دافئ يبعث على البكاء"),
            KhashiaHighlight(73, "تلاوة هادئة لقيام الليل")
        )
    ),
    Reciter(
        "alafasy", "مشاري راشد العفاسي", "صاحب الصوت العذب والتلاوة المؤثرة", "الكويت",
        "حفص عن عاصم · مرتل", ReciterSchool.CONTEMPORARY,
        "https://cdn.mp3quran.net/audio/mishary-alafasy/r1/", null,
        listOf(
            KhashiaHighlight(19, "تلاوة شهيرة مفعمة بالخشوع"),
            KhashiaHighlight(55, "عذوبة فائقة وتدبر للآيات"),
            KhashiaHighlight(18, "رفيقة يوم الجمعة المبارك")
        )
    ),
    Reciter(
        "idrees-abkar", "إدريس أبكر", "قارئ التلاوات الخاشعة المبكية", "السعودية",
        "حفص عن عاصم · مرتل", ReciterSchool.CONTEMPORARY,
        "https://cdn.mp3quran.net/audio/idrees-abkar/r1/", null,
        listOf(
            KhashiaHighlight(23, "خشوع جارف في سورة المؤمنون"),
            KhashiaHighlight(25, "تلاوة تبكي العيون في الفرقان"),
            KhashiaHighlight(69, "نبرة مهيبة تهز القلب")
        )
    ),
    Reciter(
        "khalid-jalil", "خالد الجليل", "صاحب النبرة الحزينة الخاشعة", "السعودية",
        "حفص عن عاصم · مرتل", ReciterSchool.CONTEMPORARY,
        "https://cdn.mp3quran.net/audio/khalid-jalil/r1/", null,
        listOf(
            KhashiaHighlight(40, "من أروع تلاوات سورة غافر"),
            KhashiaHighlight(14, "خشوع بالغ في سورة إبراهيم"),
            KhashiaHighlight(75, "تلاوة تقشعر لها القلوب")
        )
    ),
    Reciter(
        "hazza-balushi", "هزاع البلوشي", "صوت السكينة والهدوء الروحاني", "عُمان",
        "حفص عن عاصم · مرتل", ReciterSchool.CONTEMPORARY,
        "https://cdn.mp3quran.net/audio/hazza-balushi/r1/", HAZZA_SURAHS,
        listOf(
            KhashiaHighlight(55, "تلاوة مريحة للنفس ومطمئنة"),
            KhashiaHighlight(93, "إحساس عميق بسورة الضحى"),
            KhashiaHighlight(73, "هدوء ليلي خاشع")
        )
    ),
    Reciter(
        "luhaidan", "محمد اللحيدان", "قارئ التلاوات القوية المؤثرة", "السعودية",
        "حفص عن عاصم · مرتل", ReciterSchool.CONTEMPORARY,
        "https://cdn.mp3quran.net/audio/muhammad-luhaidan/r1/", null,
        listOf(
            KhashiaHighlight(25, "آيات الفرقان بصوت متأثر باكٍ"),
            KhashiaHighlight(50, "تلاوة قوية تهز الوجدان"),
            KhashiaHighlight(69, "خشوع وبكاء في آيات الحاقة")
        )
    ),
    Reciter(
        "wadee-yamani", "وديع اليمني", "صاحب الصوت الشجي المتدبر", "اليمن",
        "حفص عن عاصم · مرتل", ReciterSchool.CONTEMPORARY,
        "https://cdn.mp3quran.net/audio/wadee-yamani/r1/", null,
        listOf(
            KhashiaHighlight(39, "ترتيل عذب في سورة الزمر"),
            KhashiaHighlight(12, "أداء قصصي خاشع ليوسف"),
            KhashiaHighlight(56, "قراءة متقنة مريحة للقلب")
        )
    ),
    Reciter(
        "raad-kurdi", "رعد محمد الكردي", "صاحب الأداء العاطفي والخشوع النادر", "العراق",
        "حفص عن عاصم · مرتل", ReciterSchool.CONTEMPORARY,
        "https://cdn.mp3quran.net/audio/raad-kurdi/r1/", null,
        listOf(
            KhashiaHighlight(50, "أشهر تلاواته الخاشعة المؤثرة"),
            KhashiaHighlight(39, "بكاء وتأثر في آيات الرجاء"),
            KhashiaHighlight(78, "خشوع بالغ في سورة النبأ")
        )
    ),
    Reciter(
        "fares-abbad", "فارس عباد", "صوت الخشوع والحزن النبيل", "اليمن",
        "حفص عن عاصم · مرتل", ReciterSchool.CONTEMPORARY,
        "https://cdn.mp3quran.net/audio/fares-abbad/r1/", null,
        listOf(
            KhashiaHighlight(50, "تلاوة مهيبة تذكر بالآخرة"),
            KhashiaHighlight(25, "نبرة حزينة تفيض تدبرًا"),
            KhashiaHighlight(83, "تحذير وخشوع في المطففين")
        )
    ),
    Reciter(
        "saad-ghamdi", "سعد الغامدي", "صوت الدفء والسكينة والاتزان", "السعودية",
        "حفص عن عاصم · مرتل", ReciterSchool.CONTEMPORARY,
        "https://cdn.mp3quran.net/audio/saad-ghamdi/r1/", null,
        listOf(
            KhashiaHighlight(36, "قراءة صافية محببة للقلوب"),
            KhashiaHighlight(18, "تلاوة متوازنة تبعث الأنس"),
            KhashiaHighlight(67, "ترتيل واضح وخاشع")
        )
    ),
    Reciter(
        "ahmad-ajmi", "أحمد بن علي العجمي", "صاحب التلاوات العاطفية المؤثرة", "السعودية",
        "حفص عن عاصم · مرتل", ReciterSchool.CONTEMPORARY,
        "https://cdn.mp3quran.net/audio/ahmad-ajmi/r1/", null,
        listOf(
            KhashiaHighlight(69, "أداء مؤثر تقشعر له الأبدان"),
            KhashiaHighlight(55, "نبرة شجية في سورة الرحمن"),
            KhashiaHighlight(25, "تلاوة خاشعة لآيات الفرقان")
        )
    ),
    Reciter(
        "hani-rifai", "هاني الرفاعي", "قارئ التلاوات الحزينة الرقيقة", "السعودية",
        "حفص عن عاصم · مرتل", ReciterSchool.CONTEMPORARY,
        "https://cdn.mp3quran.net/audio/hani-rifai/r1/", null,
        listOf(
            KhashiaHighlight(19, "نبرة بكاء رقيقة ومؤثرة"),
            KhashiaHighlight(50, "تلاوة خاشعة تأسر الوجدان"),
            KhashiaHighlight(75, "رهبة آيات القيامة")
        )
    ),
    Reciter(
        "abdulwali-arkani", "عبد الولي الأركاني", "صوت التراويح الهادئ المؤثر", "السعودية",
        "حفص عن عاصم · مرتل", ReciterSchool.DIVERSE,
        "https://cdn.mp3quran.net/audio/abdulwali-arkani/r1/", null,
        listOf(
            KhashiaHighlight(18, "قراءة عذبة مريحة للسمع"),
            KhashiaHighlight(39, "خشوع هادئ في سورة الزمر"),
            KhashiaHighlight(89, "أداء مؤثر في سورة الفجر")
        )
    ),
    Reciter(
        "omar-kazabri", "عمر القزابري", "إمام مسجد الحسن الثاني وصاحب الخشوع المغربي", "المغرب",
        "ورش عن نافع · مرتل", ReciterSchool.DIVERSE,
        "https://cdn.mp3quran.net/audio/omar-kazabri/r1/", null,
        listOf(
            KhashiaHighlight(12, "جمال الأداء المغربي برواية ورش"),
            KhashiaHighlight(19, "ترتيل آسر يجمع الحنين والخشوع"),
            KhashiaHighlight(78, "نبرة مغربية أصيلة ومهيبة")
        )
    ),
    Reciter(
        "salah-bukhatir", "صلاح بو خاطر", "قارئ الشارقة وصاحب الصوت الندي", "الإمارات",
        "حفص عن عاصم · مرتل", ReciterSchool.DIVERSE,
        "https://cdn.mp3quran.net/audio/salah-bukhatir/r1/", null,
        listOf(
            KhashiaHighlight(69, "عذوبة وخشوع في سورة الحاقة"),
            KhashiaHighlight(55, "أداء صافٍ ومطمئن"),
            KhashiaHighlight(67, "تلاوة مريحة قبل النوم")
        )
    ),
    Reciter(
        "shirzad-taher", "شيرزاد عبد الرحمن طاهر", "قارئ التلاوات الليلية الخاشعة", "العراق",
        "حفص عن عاصم · مرتل", ReciterSchool.DIVERSE,
        "https://cdn.mp3quran.net/audio/shirzad-taher/r1/", null,
        listOf(
            KhashiaHighlight(73, "رفقة مثالية لقيام الليل"),
            KhashiaHighlight(19, "شجن وخشوع في آيات مريم"),
            KhashiaHighlight(87, "هدوء ونقاء في الأداء")
        )
    )
)
