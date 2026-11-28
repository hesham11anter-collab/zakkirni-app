package com.zakkirni.app.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.zakkirni.app.R
import com.zakkirni.app.audio.PlayerUiState
import com.zakkirni.app.data.*
import com.zakkirni.app.state.AppState
import com.zakkirni.app.utils.NextPrayerInfo
import com.zakkirni.app.utils.PrayerDisplayItem
import com.zakkirni.app.utils.PrayerTimesCalculator

@Composable
fun HomeScreen(
    state: AppState,
    nowMillis: Long,
    nextPrayer: NextPrayerInfo,
    prayerList: List<PrayerDisplayItem>,
    salawatCountdownText: String,
    playerState: PlayerUiState,
    onOpenSurah: (Int) -> Unit,
    onNavigate: (Int) -> Unit,
    onPlayTrack: (Reciter, Int, String?) -> Unit,
    onIncrementSalawat: () -> Unit,
    onIncrementDhikr: (String, Int) -> Unit,
    onResetAdhkarPeriod: (AdhkarPeriod) -> Unit,
    onToggleAdhkarReminder: (AdhkarPeriod) -> Unit,
    onUpdateAdhkarTime: (AdhkarPeriod, String) -> Unit,
    onTestAdhkarAlert: (AdhkarPeriod) -> Unit,
    onToggleFavoriteMiscDhikr: (String) -> Unit,
    onAddCustomDhikr: (String, String, Int, String) -> Unit,
    onDeleteCustomDhikr: (String) -> Unit
) {
    var adhkarPeriod by remember {
        mutableStateOf(
            if (java.util.Calendar.getInstance().get(java.util.Calendar.HOUR_OF_DAY) < 14)
                AdhkarPeriod.SABAH
            else AdhkarPeriod.MASA
        )
    }
    var showTimeEditDialog by remember { mutableStateOf<AdhkarPeriod?>(null) }
    var miscCategory by remember { mutableStateOf(MiscDhikrCategory.ALL) }
    var showAddCustomDialog by remember { mutableStateOf(false) }

    val lastSurah = SURAHS.find { it.id == state.lastReadSurahId } ?: SURAHS.first()
    val dailySalawat = SALAWAT_FORMULAS[
        (java.util.Calendar.getInstance().get(java.util.Calendar.HOUR_OF_DAY)) % SALAWAT_FORMULAS.size
    ]
    val completedAdhkar = ADHKAR_LIST.count { item ->
        val key = "${adhkarPeriod.name}_${item.id}"
        (state.adhkarCounts[key] ?: 0) >= item.repeat
    }
    val tasbihTodayTotal = state.tasbihEntries.sumOf { it.todayCount }

    val featuredSlots = listOf(
        Triple("minshawi", 12, "سورة يوسف بتلاوة خاشعة مبكية"),
        Triple("yasser-dosari", 50, "سورة ق بصوت تهتز له القلوب"),
        Triple("islam-sobhi", 93, "سورة الضحى بنبرة شجية مطمئنة"),
        Triple("abdulbasit", 81, "سورة التكوير بصوت مكة الخالد"),
        Triple("khalid-jalil", 40, "سورة غافر بخشوع وتدبر بالغ"),
        Triple("hazza-balushi", 55, "سورة الرحمن بسكينة وهدوء")
    )

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(20.dp)
    ) {
        // 1. Hero Sanctuary Banner
        item {
            Card(
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(20.dp))
            ) {
                Column {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(210.dp)
                    ) {
                        Image(
                            painter = painterResource(id = R.drawable.hero_mushaf_sanctuary),
                            contentDescription = "مكتبة ذكّرني للقرآن الكريم",
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.fillMaxSize()
                        )
                        Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .background(
                                    Brush.verticalGradient(
                                        listOf(Color.Transparent, Color.Black.copy(alpha = 0.78f))
                                    )
                                )
                        )
                        Column(
                            modifier = Modifier
                                .align(Alignment.BottomStart)
                                .padding(16.dp)
                        ) {
                            Text(
                                text = "${PrayerTimesCalculator.getGregorianArabic(nowMillis)} · ${state.currentLocationName()}",
                                color = Color.White.copy(alpha = 0.85f),
                                fontSize = 12.sp
                            )
                            Spacer(modifier = Modifier.height(6.dp))
                            Text(
                                text = "وَذَكِّرْ فَإِنَّ الذِّكْرَىٰ تَنفَعُ الْمُؤْمِنِينَ",
                                color = Color.White,
                                fontSize = 22.sp,
                                fontWeight = FontWeight.Bold,
                                lineHeight = 32.sp
                            )
                        }
                    }

                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Text(
                            text = "مساحتك الهادئة لتلاوة المصحف الشريف كاملًا، والمداومة على الصلاة في أوقاتها، وإحياء ساعة القلب بالصلاة على النبي محمد ﷺ.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )

                        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            Button(
                                onClick = { onOpenSurah(lastSurah.id) },
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.weight(1f)
                            ) {
                                Icon(Icons.Default.MenuBook, contentDescription = null, modifier = Modifier.size(18.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("افتح المصحف", maxLines = 1)
                            }
                            OutlinedButton(
                                onClick = { onNavigate(2) },
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.weight(1f)
                            ) {
                                Text("القراءات الخاشعة", maxLines = 1)
                            }
                        }

                        HorizontalDivider(color = MaterialTheme.colorScheme.outline)

                        // Daily Salawat Strip
                        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(
                                text = "ذكر الساعة المباركة · ${dailySalawat.title}",
                                fontSize = 11.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Text(
                                text = dailySalawat.text,
                                fontSize = 15.sp,
                                fontWeight = FontWeight.Medium,
                                lineHeight = 24.sp
                            )
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = "الرصيد اليومي: ${toArabicDigits(state.salawatCountToday)} ﷺ",
                                    fontSize = 12.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                FilledTonalButton(
                                    onClick = onIncrementSalawat,
                                    shape = RoundedCornerShape(10.dp)
                                ) {
                                    Text("صَلِّ عليه ﷺ (+١)", fontSize = 12.sp)
                                }
                            }
                        }
                    }
                }
            }
        }

        // 2. Operational Utility Grid (Next Prayer + Hourly Salawat + Resume + Quick Listen)
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    UtilityCard(
                        title = "الصلاة القادمة",
                        headline = "صلاة ${nextPrayer.nameAr}",
                        subtitle = "-${nextPrayer.countdownText}",
                        footer = state.currentLocationName(),
                        onClick = { onNavigate(4) },
                        modifier = Modifier.weight(1f)
                    )
                    UtilityCard(
                        title = "تذكير الساعة ﷺ",
                        headline = if (state.salawatEnabled) salawatCountdownText else "متوقف",
                        subtitle = "اليوم: ${toArabicDigits(state.salawatCountToday)} ﷺ",
                        footer = "اضغط للضبط",
                        onClick = { onNavigate(4) },
                        modifier = Modifier.weight(1f)
                    )
                }
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    UtilityCard(
                        title = "متابعة القراءة",
                        headline = "سورة ${lastSurah.name}",
                        subtitle = "الآية ${toArabicDigits(state.lastReadAyah)}",
                        footer = "واصل التلاوة",
                        onClick = { onOpenSurah(lastSurah.id) },
                        modifier = Modifier.weight(1f)
                    )
                    UtilityCard(
                        title = "المسبحة الرقمية",
                        headline = "${toArabicDigits(tasbihTodayTotal)} / ${toArabicDigits(state.tasbihDailyGoal)}",
                        subtitle = "الهدف اليومي",
                        footer = "افتح المسبحة",
                        onClick = { onNavigate(3) },
                        modifier = Modifier.weight(1f)
                    )
                }
            }
        }

        // 3. Featured Khashia Tracks
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "مختارات القراءات الخاشعة",
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold
                    )
                    TextButton(onClick = { onNavigate(2) }) {
                        Text("٣٦ قارئًا")
                    }
                }

                featuredSlots.forEach { (reciterId, surahId, note) ->
                    val reciter = KHASHIA_RECITERS.find { it.id == reciterId } ?: return@forEach
                    val surah = SURAHS.find { it.id == surahId } ?: return@forEach
                    val isThisPlaying = playerState.isPlaying &&
                        playerState.reciter?.id == reciter.id &&
                        playerState.surahId == surah.id

                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = MaterialTheme.colorScheme.surface,
                        modifier = Modifier
                            .fillMaxWidth()
                            .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(14.dp))
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(14.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = "${reciter.name} · ${reciter.country}",
                                    fontSize = 12.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                Text(
                                    text = "سورة ${surah.name}",
                                    fontSize = 15.sp,
                                    fontWeight = FontWeight.Bold
                                )
                                Text(
                                    text = note,
                                    fontSize = 12.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                            IconButton(
                                onClick = { onPlayTrack(reciter, surah.id, note) },
                                colors = IconButtonDefaults.iconButtonColors(
                                    containerColor = MaterialTheme.colorScheme.primary,
                                    contentColor = Color.White
                                )
                            ) {
                                Icon(
                                    if (isThisPlaying) Icons.Default.Pause else Icons.Default.PlayArrow,
                                    contentDescription = "تشغيل"
                                )
                            }
                        }
                    }
                }
            }
        }

        // 4. Morning & Evening Adhkar Section with Book Icon & Reminders
        item {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(40.dp)
                                .clip(RoundedCornerShape(10.dp))
                                .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.12f)),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                Icons.Default.Book,
                                contentDescription = "أذكار الصباح والمساء",
                                tint = MaterialTheme.colorScheme.primary
                            )
                        }
                        Column {
                            Text(
                                text = "أذكار الصباح والمساء",
                                fontSize = 19.sp,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                text = "اكتمل ${toArabicDigits(completedAdhkar)} من ${toArabicDigits(ADHKAR_LIST.size)}",
                                fontSize = 12.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                    IconButton(onClick = { onResetAdhkarPeriod(adhkarPeriod) }) {
                        Icon(Icons.Default.Refresh, contentDescription = "تصفير الأذكار")
                    }
                }

                // Sabah / Masa Switch
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(MaterialTheme.colorScheme.surfaceVariant)
                        .padding(4.dp),
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    AdhkarPeriod.entries.forEach { period ->
                        val selected = adhkarPeriod == period
                        Button(
                            onClick = { adhkarPeriod = period },
                            colors = ButtonDefaults.buttonColors(
                                containerColor = if (selected) MaterialTheme.colorScheme.primary else Color.Transparent,
                                contentColor = if (selected) Color.White else MaterialTheme.colorScheme.onSurfaceVariant
                            ),
                            elevation = ButtonDefaults.buttonElevation(0.dp, 0.dp),
                            shape = RoundedCornerShape(9.dp),
                            modifier = Modifier.weight(1f)
                        ) {
                            Text(period.labelAr, fontSize = 13.sp)
                        }
                    }
                }

                // Reminder Controls for Morning & Evening
                AdhkarReminderRow(
                    label = "موعد تذكير أذكار الصباح",
                    timeText = state.adhkarSabahTime,
                    enabled = state.adhkarSabahEnabled,
                    onEditTime = { showTimeEditDialog = AdhkarPeriod.SABAH },
                    onToggle = { onToggleAdhkarReminder(AdhkarPeriod.SABAH) },
                    onTest = { onTestAdhkarAlert(AdhkarPeriod.SABAH) }
                )
                AdhkarReminderRow(
                    label = "موعد تذكير أذكار المساء",
                    timeText = state.adhkarMasaTime,
                    enabled = state.adhkarMasaEnabled,
                    onEditTime = { showTimeEditDialog = AdhkarPeriod.MASA },
                    onToggle = { onToggleAdhkarReminder(AdhkarPeriod.MASA) },
                    onTest = { onTestAdhkarAlert(AdhkarPeriod.MASA) }
                )

                // Adhkar Cards
                ADHKAR_LIST.forEach { dhikr ->
                    val countKey = "${adhkarPeriod.name}_${dhikr.id}"
                    val current = state.adhkarCounts[countKey] ?: 0
                    val done = current >= dhikr.repeat

                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = if (done) MaterialTheme.colorScheme.primary.copy(alpha = 0.08f)
                        else MaterialTheme.colorScheme.surface,
                        modifier = Modifier
                            .fillMaxWidth()
                            .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(14.dp))
                    ) {
                        Column(
                            modifier = Modifier.padding(14.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    Icon(
                                        Icons.Default.Book,
                                        contentDescription = null,
                                        modifier = Modifier.size(15.dp),
                                        tint = MaterialTheme.colorScheme.primary
                                    )
                                    Text(
                                        text = dhikr.title,
                                        fontSize = 13.sp,
                                        fontWeight = FontWeight.SemiBold,
                                        color = MaterialTheme.colorScheme.primary
                                    )
                                }
                                Text(
                                    text = "التكرار: ${toArabicDigits(dhikr.repeat)}",
                                    fontSize = 12.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }

                            Text(
                                text = dhikr.textFor(adhkarPeriod),
                                fontSize = 16.sp,
                                lineHeight = 27.sp
                            )

                            Text(
                                text = dhikr.virtue,
                                fontSize = 12.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )

                            Button(
                                onClick = { onIncrementDhikr(countKey, dhikr.repeat) },
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = if (done) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceVariant,
                                    contentColor = if (done) Color.White else MaterialTheme.colorScheme.onSurface
                                ),
                                shape = RoundedCornerShape(10.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                if (done) {
                                    Icon(Icons.Default.Check, contentDescription = null, modifier = Modifier.size(16.dp))
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("تم بحمد الله (${toArabicDigits(current)} / ${toArabicDigits(dhikr.repeat)})")
                                } else {
                                    Text("اضغط للتسبيح (${toArabicDigits(current)} / ${toArabicDigits(dhikr.repeat)})")
                                }
                            }
                        }
                    }
                }
            }
        }

        // 4b. Miscellaneous Daily Adhkar & User Favorites Section
        item {
            val totalFavs = state.favoriteMiscAdhkarIds.size + state.customAdhkar.size
            val visibleBuiltIn = MISC_ADHKAR_LIST.filter { item ->
                when (miscCategory) {
                    MiscDhikrCategory.ALL -> true
                    MiscDhikrCategory.FAVORITES -> state.favoriteMiscAdhkarIds.contains(item.id)
                    else -> item.category == miscCategory
                }
            }
            val showCustom = miscCategory == MiscDhikrCategory.ALL || miscCategory == MiscDhikrCategory.FAVORITES

            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(40.dp)
                                .clip(RoundedCornerShape(10.dp))
                                .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.12f)),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                Icons.Default.Favorite,
                                contentDescription = "الأذكار المتنوعة ومفضلتي",
                                tint = MaterialTheme.colorScheme.primary
                            )
                        }
                        Column {
                            Text(
                                text = "الأذكار المتنوعة ومفضلتي",
                                fontSize = 19.sp,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                text = "في مفضلتك ${toArabicDigits(totalFavs)} ذكرًا",
                                fontSize = 12.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                    FilledTonalButton(
                        onClick = { showAddCustomDialog = true },
                        shape = RoundedCornerShape(10.dp),
                        contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp)
                    ) {
                        Icon(Icons.Default.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("إضافة ذكر", fontSize = 12.sp)
                    }
                }

                Row(
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    MiscDhikrCategory.entries.forEach { cat ->
                        val label = if (cat == MiscDhikrCategory.FAVORITES) {
                            "${cat.labelAr} (${toArabicDigits(totalFavs)})"
                        } else {
                            cat.labelAr
                        }
                        FilterChip(
                            selected = miscCategory == cat,
                            onClick = { miscCategory = cat },
                            label = { Text(label, fontSize = 12.sp) }
                        )
                    }
                }

                if (visibleBuiltIn.isEmpty() && (!showCustom || state.customAdhkar.isEmpty())) {
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = MaterialTheme.colorScheme.surface,
                        modifier = Modifier
                            .fillMaxWidth()
                            .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(14.dp))
                    ) {
                        Column(
                            modifier = Modifier.padding(18.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Text("مفضلتك من الأذكار فارغة حاليًا", fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                            Text(
                                "اضغط على أيقونة القلب لحفظ أي ذكر أو أضف ذكرك الخاص.",
                                fontSize = 12.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }

                if (showCustom) {
                    state.customAdhkar.forEach { dhikr ->
                        val countKey = "misc_custom_${dhikr.id}"
                        val current = state.adhkarCounts[countKey] ?: 0
                        val done = current >= dhikr.repeat

                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = if (done) MaterialTheme.colorScheme.primary.copy(alpha = 0.08f)
                            else MaterialTheme.colorScheme.surface,
                            modifier = Modifier
                                .fillMaxWidth()
                                .border(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.35f), RoundedCornerShape(14.dp))
                        ) {
                            Column(
                                modifier = Modifier.padding(14.dp),
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                                        modifier = Modifier.weight(1f)
                                    ) {
                                        Icon(
                                            Icons.Default.Favorite,
                                            contentDescription = null,
                                            modifier = Modifier.size(15.dp),
                                            tint = MaterialTheme.colorScheme.primary
                                        )
                                        Text(
                                            text = "${dhikr.title} · ذكري الخاص",
                                            fontSize = 13.sp,
                                            fontWeight = FontWeight.SemiBold,
                                            color = MaterialTheme.colorScheme.primary
                                        )
                                    }
                                    IconButton(
                                        onClick = { onDeleteCustomDhikr(dhikr.id) },
                                        modifier = Modifier.size(30.dp)
                                    ) {
                                        Icon(
                                            Icons.Default.Delete,
                                            contentDescription = "حذف الذكر",
                                            modifier = Modifier.size(17.dp),
                                            tint = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }

                                Text(text = dhikr.text, fontSize = 16.sp, lineHeight = 27.sp)
                                if (dhikr.virtue.isNotBlank()) {
                                    Text(
                                        text = dhikr.virtue,
                                        fontSize = 12.sp,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }

                                Button(
                                    onClick = { onIncrementDhikr(countKey, dhikr.repeat) },
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = if (done) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceVariant,
                                        contentColor = if (done) Color.White else MaterialTheme.colorScheme.onSurface
                                    ),
                                    shape = RoundedCornerShape(10.dp),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    if (done) {
                                        Icon(Icons.Default.Check, contentDescription = null, modifier = Modifier.size(16.dp))
                                        Spacer(modifier = Modifier.width(6.dp))
                                        Text("تم بحمد الله (${toArabicDigits(current)} / ${toArabicDigits(dhikr.repeat)})")
                                    } else {
                                        Text("اضغط للذكر (${toArabicDigits(current)} / ${toArabicDigits(dhikr.repeat)})")
                                    }
                                }
                            }
                        }
                    }
                }

                visibleBuiltIn.forEach { dhikr ->
                    val countKey = "misc_${dhikr.id}"
                    val current = state.adhkarCounts[countKey] ?: 0
                    val done = current >= dhikr.repeat
                    val isFav = state.favoriteMiscAdhkarIds.contains(dhikr.id)

                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = if (done) MaterialTheme.colorScheme.primary.copy(alpha = 0.08f)
                        else MaterialTheme.colorScheme.surface,
                        modifier = Modifier
                            .fillMaxWidth()
                            .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(14.dp))
                    ) {
                        Column(
                            modifier = Modifier.padding(14.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                                    modifier = Modifier.weight(1f)
                                ) {
                                    Icon(
                                        Icons.Default.Book,
                                        contentDescription = null,
                                        modifier = Modifier.size(15.dp),
                                        tint = MaterialTheme.colorScheme.primary
                                    )
                                    Text(
                                        text = dhikr.title,
                                        fontSize = 13.sp,
                                        fontWeight = FontWeight.SemiBold,
                                        color = MaterialTheme.colorScheme.primary
                                    )
                                }
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                    Text(
                                        text = "التكرار: ${toArabicDigits(dhikr.repeat)}",
                                        fontSize = 11.sp,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                    IconButton(
                                        onClick = { onToggleFavoriteMiscDhikr(dhikr.id) },
                                        modifier = Modifier.size(30.dp)
                                    ) {
                                        Icon(
                                            if (isFav) Icons.Default.Favorite else Icons.Default.FavoriteBorder,
                                            contentDescription = "تبديل المفضلة",
                                            modifier = Modifier.size(18.dp),
                                            tint = if (isFav) MaterialTheme.colorScheme.secondary else MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }
                            }

                            Text(text = dhikr.text, fontSize = 16.sp, lineHeight = 27.sp)
                            Text(
                                text = dhikr.virtue,
                                fontSize = 12.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )

                            Button(
                                onClick = { onIncrementDhikr(countKey, dhikr.repeat) },
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = if (done) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceVariant,
                                    contentColor = if (done) Color.White else MaterialTheme.colorScheme.onSurface
                                ),
                                shape = RoundedCornerShape(10.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                if (done) {
                                    Icon(Icons.Default.Check, contentDescription = null, modifier = Modifier.size(16.dp))
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("تم بحمد الله (${toArabicDigits(current)} / ${toArabicDigits(dhikr.repeat)})")
                                } else {
                                    Text("اضغط للذكر (${toArabicDigits(current)} / ${toArabicDigits(dhikr.repeat)})")
                                }
                            }
                        }
                    }
                }
            }
        }

        // 5. Today's Prayer Schedule Summary
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(
                    text = "مواقيت الصلاة اليوم · ${state.currentLocationName()}",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold
                )
                prayerList.chunked(3).forEach { rowItems ->
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        rowItems.forEach { item ->
                            val isNext = nextPrayer.key == item.key
                            Surface(
                                shape = RoundedCornerShape(12.dp),
                                color = if (isNext) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surface,
                                modifier = Modifier
                                    .weight(1f)
                                    .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(12.dp))
                            ) {
                                Column(modifier = Modifier.padding(12.dp)) {
                                    Text(
                                        text = item.key.nameAr,
                                        fontSize = 12.sp,
                                        color = if (isNext) Color.White.copy(alpha = 0.85f)
                                        else MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                    Spacer(modifier = Modifier.height(4.dp))
                                    Text(
                                        text = item.formattedTime,
                                        fontSize = 14.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = if (isNext) Color.White else MaterialTheme.colorScheme.onSurface
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    // Time picker dialog for Morning/Evening Adhkar reminder
    showTimeEditDialog?.let { period ->
        val currentVal =
            if (period == AdhkarPeriod.SABAH) state.adhkarSabahTime else state.adhkarMasaTime
        var textTime by remember(period) { mutableStateOf(currentVal) }
        AlertDialog(
            onDismissRequest = { showTimeEditDialog = null },
            title = { Text("ضبط موعد ${period.labelAr}") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("أدخل الوقت بصيغة ٢٤ ساعة (مثال: 05:30 أو 17:00):", fontSize = 13.sp)
                    OutlinedTextField(
                        value = textTime,
                        onValueChange = { textTime = it },
                        singleLine = true,
                        label = { Text("الوقت (HH:MM)") }
                    )
                }
            },
            confirmButton = {
                Button(onClick = {
                    val trimmed = textTime.trim()
                    if (Regex("^([01]?\\d|2[0-3]):[0-5]\\d$").matches(trimmed)) {
                        val parts = trimmed.split(":")
                        val formatted = "${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}"
                        onUpdateAdhkarTime(period, formatted)
                    }
                    showTimeEditDialog = null
                }) {
                    Text("حفظ")
                }
            },
            dismissButton = {
                TextButton(onClick = { showTimeEditDialog = null }) {
                    Text("إغلاق")
                }
            }
        )
    }

    if (showAddCustomDialog) {
        var titleInput by remember { mutableStateOf("") }
        var textInput by remember { mutableStateOf("") }
        var virtueInput by remember { mutableStateOf("") }
        var repeatInput by remember { mutableStateOf("1") }

        AlertDialog(
            onDismissRequest = { showAddCustomDialog = false },
            title = { Text("إضافة ذكر خاص لمفضلتي", fontSize = 16.sp) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = titleInput,
                        onValueChange = { titleInput = it },
                        label = { Text("عنوان الذكر") },
                        placeholder = { Text("مثال: دعاء تيسير الأمور") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = textInput,
                        onValueChange = { textInput = it },
                        label = { Text("نص الذكر أو الدعاء") },
                        minLines = 3,
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = repeatInput,
                        onValueChange = { repeatInput = it.filter { ch -> ch.isDigit() } },
                        label = { Text("عدد التكرار المستهدف") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = virtueInput,
                        onValueChange = { virtueInput = it },
                        label = { Text("ملاحظة أو فضل (اختياري)") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        val t = titleInput.trim()
                        val txt = textInput.trim()
                        val rep = repeatInput.toIntOrNull()?.coerceIn(1, 1000) ?: 1
                        if (t.isNotEmpty() && txt.isNotEmpty()) {
                            onAddCustomDhikr(t, txt, rep, virtueInput.trim())
                            miscCategory = MiscDhikrCategory.FAVORITES
                            showAddCustomDialog = false
                        }
                    }
                ) {
                    Text("حفظ في مفضلتي")
                }
            },
            dismissButton = {
                TextButton(onClick = { showAddCustomDialog = false }) { Text("إلغاء") }
            }
        )
    }
}

@Composable
private fun UtilityCard(
    title: String,
    headline: String,
    subtitle: String,
    footer: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        shape = RoundedCornerShape(14.dp),
        color = MaterialTheme.colorScheme.surface,
        modifier = modifier
            .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(14.dp))
            .clickable(onClick = onClick)
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Text(title, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(headline, fontSize = 16.sp, fontWeight = FontWeight.Bold, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text(subtitle, fontSize = 12.sp, color = MaterialTheme.colorScheme.primary)
            Text(footer, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
private fun AdhkarReminderRow(
    label: String,
    timeText: String,
    enabled: Boolean,
    onEditTime: () -> Unit,
    onToggle: () -> Unit,
    onTest: () -> Unit
) {
    Surface(
        shape = RoundedCornerShape(12.dp),
        color = MaterialTheme.colorScheme.surface,
        modifier = Modifier
            .fillMaxWidth()
            .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(12.dp))
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 10.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.weight(1f)
            ) {
                Icon(
                    Icons.Default.Book,
                    contentDescription = null,
                    modifier = Modifier.size(16.dp),
                    tint = MaterialTheme.colorScheme.primary
                )
                Column {
                    Text(label, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                    Text(
                        text = if (enabled) "مفعّل يوميًا" else "متوقف",
                        fontSize = 11.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                OutlinedButton(onClick = onEditTime, contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp)) {
                    Text(timeText, fontSize = 12.sp)
                }
                IconButton(onClick = onToggle) {
                    Icon(
                        if (enabled) Icons.Default.NotificationsActive else Icons.Default.NotificationsOff,
                        contentDescription = "تبديل التذكير",
                        tint = if (enabled) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                TextButton(onClick = onTest) {
                    Text("تجربة", fontSize = 12.sp)
                }
            }
        }
    }
}
