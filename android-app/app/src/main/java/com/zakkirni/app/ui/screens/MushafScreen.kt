package com.zakkirni.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.zakkirni.app.audio.PlayerUiState
import com.zakkirni.app.data.*
import com.zakkirni.app.state.AppState
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale
import kotlin.math.ceil

@Composable
fun MushafScreen(
    state: AppState,
    playerState: PlayerUiState,
    onSelectSurah: (Int) -> Unit,
    onSaveReadPosition: (Int, Int) -> Unit,
    onMarkAyahRead: (Int, Int) -> Unit,
    onUpdateKhatmahTargetDate: (String) -> Unit,
    onResetKhatmah: () -> Unit,
    onToggleBookmark: (Int) -> Unit,
    onToggleDark: () -> Unit,
    onPlayTrack: (Reciter, Int, String?) -> Unit
) {
    val context = LocalContext.current
    var showIndexSheet by remember { mutableStateOf(false) }
    var searchQuery by remember { mutableStateOf("") }
    var filter by remember { mutableStateOf("all") }
    var showTafsir by remember { mutableStateOf(false) }
    var fontSizeSp by remember { mutableIntStateOf(23) }
    var selectedReciterId by remember { mutableStateOf("minshawi") }
    var showReciterDialog by remember { mutableStateOf(false) }
    var reloadNonce by remember { mutableIntStateOf(0) }
    var showTargetDateDialog by remember { mutableStateOf(false) }
    var customDateInput by remember(state.khatmahTargetDate) { mutableStateOf(state.khatmahTargetDate) }

    var ayahs by remember { mutableStateOf<List<AyahItem>>(emptyList()) }
    var isLoading by remember { mutableStateOf(true) }
    var errorMsg by remember { mutableStateOf<String?>(null) }
    var tafsirModalAyahNum by remember { mutableStateOf<Int?>(null) }
    var modalTafsirLoading by remember { mutableStateOf(false) }
    var onDemandTafsir by remember { mutableStateOf<Map<String, String>>(emptyMap()) }

    val currentSurah = SURAHS.find { it.id == state.selectedSurahId } ?: SURAHS.first()
    val availableReciters = remember(state.selectedSurahId) {
        KHASHIA_RECITERS.filter { it.isSurahAvailable(state.selectedSurahId) }
    }
    val activeReciter = availableReciters.find { it.id == selectedReciterId } ?: availableReciters.first()

    val totalQuranAyahs = remember { SURAHS.sumOf { it.ayahCount } }
    val khatmahReadAyahs = remember(state.khatmahProgress) {
        SURAHS.sumOf { s -> (state.khatmahProgress[s.id] ?: 0).coerceIn(0, s.ayahCount) }
    }
    val completedSurahsCount = remember(state.khatmahProgress) {
        SURAHS.count { s -> (state.khatmahProgress[s.id] ?: 0) >= s.ayahCount }
    }
    val remainingQuranAyahs = (totalQuranAyahs - khatmahReadAyahs).coerceAtLeast(0)
    val khatmahFraction = if (totalQuranAyahs > 0) (khatmahReadAyahs.toFloat() / totalQuranAyahs.toFloat()).coerceIn(0f, 1f) else 0f
    val khatmahPctText = if (khatmahReadAyahs == 0) "٠" else toArabicDigits(String.format(Locale.US, "%.1f", khatmahFraction * 100f))

    val targetScheduleInfo = remember(state.khatmahTargetDate, remainingQuranAyahs) {
        computeTargetSchedule(state.khatmahTargetDate, remainingQuranAyahs)
    }
    val currentSurahReadCount = (state.khatmahProgress[currentSurah.id] ?: 0).coerceIn(0, currentSurah.ayahCount)
    val isCurrentSurahCompleted = currentSurahReadCount >= currentSurah.ayahCount

    LaunchedEffect(state.selectedSurahId, reloadNonce) {
        isLoading = true
        errorMsg = null
        tafsirModalAyahNum = null
        runCatching {
            QuranRepository.loadSurah(context, state.selectedSurahId)
        }.onSuccess { list ->
            ayahs = list
            isLoading = false
            onSaveReadPosition(state.selectedSurahId, 1)
        }.onFailure { err ->
            errorMsg = err.message ?: "تعذّر تحميل السورة"
            isLoading = false
        }
    }

    Column(modifier = Modifier.fillMaxSize()) {
        // Top Toolbar
        Surface(
            color = MaterialTheme.colorScheme.surface,
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, MaterialTheme.colorScheme.outline)
        ) {
            Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    FilledTonalButton(onClick = { showIndexSheet = true }, shape = RoundedCornerShape(10.dp)) {
                        Icon(Icons.Default.List, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("سورة ${currentSurah.name} (${toArabicDigits(currentSurah.id)})")
                    }

                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp), verticalAlignment = Alignment.CenterVertically) {
                        IconButton(onClick = { fontSizeSp = (fontSizeSp - 2).coerceAtLeast(18) }) {
                            Text("أ-", fontWeight = FontWeight.Bold)
                        }
                        IconButton(onClick = { fontSizeSp = (fontSizeSp + 2).coerceAtMost(34) }) {
                            Text("أ+", fontWeight = FontWeight.Bold)
                        }
                        IconButton(onClick = { showTafsir = !showTafsir }) {
                            Icon(
                                Icons.Default.Description,
                                contentDescription = "التفسير الميسر",
                                tint = if (showTafsir) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        IconButton(onClick = { onToggleBookmark(currentSurah.id) }) {
                            val saved = state.bookmarkedSurahs.contains(currentSurah.id)
                            Icon(
                                if (saved) Icons.Default.Bookmark else Icons.Default.BookmarkBorder,
                                contentDescription = "حفظ السورة",
                                tint = if (saved) MaterialTheme.colorScheme.secondary else MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        IconButton(onClick = onToggleDark) {
                            Icon(
                                if (state.isDark) Icons.Default.LightMode else Icons.Default.DarkMode,
                                contentDescription = "تبديل الوضع الليلي"
                            )
                        }
                    }
                }

                // Audio Listen Bar
                val isThisPlaying = playerState.isPlaying &&
                    playerState.reciter?.id == activeReciter.id &&
                    playerState.surahId == currentSurah.id
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    TextButton(
                        onClick = { showReciterDialog = true },
                        contentPadding = PaddingValues(horizontal = 6.dp, vertical = 2.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        Text(
                            text = "استماع بصوت: ${activeReciter.name} ▾",
                            fontSize = 12.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Button(
                        onClick = { onPlayTrack(activeReciter, currentSurah.id, "تلاوة سورة ${currentSurah.name}") },
                        shape = RoundedCornerShape(10.dp),
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)
                    ) {
                        Icon(
                            if (isThisPlaying) Icons.Default.Pause else Icons.Default.PlayArrow,
                            contentDescription = null,
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(modifier = Modifier.width(4.dp))
                        Text(if (isThisPlaying) "إيقاف" else "استمع للسورة", fontSize = 12.sp)
                    }
                }
            }
        }

        // Reading Content
        when {
            isLoading -> {
                Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        CircularProgressIndicator()
                        Text("جاري تحميل سورة ${currentSurah.name}...")
                    }
                }
            }
            errorMsg != null -> {
                Box(modifier = Modifier.fillMaxSize().padding(24.dp), contentAlignment = Alignment.Center) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Text(errorMsg ?: "", textAlign = TextAlign.Center, color = MaterialTheme.colorScheme.error)
                        Button(onClick = { reloadNonce++ }) {
                            Text("إعادة المحاولة")
                        }
                    }
                }
            }
            else -> {
                LazyColumn(
                    modifier = Modifier.fillMaxSize(),
                    contentPadding = PaddingValues(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    item {
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = MaterialTheme.colorScheme.surface,
                            modifier = Modifier
                                .fillMaxWidth()
                                .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(14.dp))
                        ) {
                            Column(
                                modifier = Modifier.padding(14.dp),
                                verticalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            text = "تقدم ختمة القرآن الحالية",
                                            fontSize = 14.sp,
                                            fontWeight = FontWeight.Bold
                                        )
                                        Text(
                                            text = "قُرئ ${toArabicDigits(khatmahReadAyahs)} من ${toArabicDigits(totalQuranAyahs)} آية · مكتمل ${toArabicDigits(completedSurahsCount)} من ١١٤ سورة",
                                            fontSize = 11.sp,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        Text(
                                            text = "${khatmahPctText}٪",
                                            fontSize = 16.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = MaterialTheme.colorScheme.primary
                                        )
                                        if (khatmahReadAyahs > 0) {
                                            IconButton(
                                                onClick = onResetKhatmah,
                                                modifier = Modifier.size(32.dp)
                                            ) {
                                                Icon(
                                                    Icons.Default.Refresh,
                                                    contentDescription = "بدء ختمة جديدة",
                                                    modifier = Modifier.size(18.dp),
                                                    tint = MaterialTheme.colorScheme.onSurfaceVariant
                                                )
                                            }
                                        }
                                    }
                                }

                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(10.dp)
                                        .clip(CircleShape)
                                        .background(MaterialTheme.colorScheme.surfaceVariant)
                                ) {
                                    val barFraction = if (khatmahReadAyahs > 0) khatmahFraction.coerceAtLeast(0.02f) else 0f
                                    if (barFraction > 0f) {
                                        Box(
                                            modifier = Modifier
                                                .fillMaxWidth(barFraction)
                                                .fillMaxHeight()
                                                .clip(CircleShape)
                                                .background(MaterialTheme.colorScheme.primary)
                                        )
                                    }
                                }

                                if (targetScheduleInfo != null) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text(
                                            text = "الموعد: ${targetScheduleInfo.formattedDate} (${toArabicDigits(targetScheduleInfo.daysRemaining)} يومًا)",
                                            fontSize = 11.sp,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                        Text(
                                            text = if (remainingQuranAyahs == 0) {
                                                "تمت الختمة بحمد الله"
                                            } else {
                                                "الورد المطلوب: ${toArabicDigits(targetScheduleInfo.dailyNeeded)} آية/يوم"
                                            },
                                            fontSize = 11.sp,
                                            fontWeight = FontWeight.SemiBold,
                                            color = MaterialTheme.colorScheme.primary
                                        )
                                    }
                                }

                                OutlinedButton(
                                    onClick = {
                                        customDateInput = state.khatmahTargetDate
                                        showTargetDateDialog = true
                                    },
                                    shape = RoundedCornerShape(10.dp),
                                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Icon(Icons.Default.DateRange, contentDescription = null, modifier = Modifier.size(16.dp))
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text(
                                        text = if (state.khatmahTargetDate.isBlank()) "تحديد تاريخ مستهدف للختمة" else "تعديل التاريخ المستهدف للختمة",
                                        fontSize = 12.sp
                                    )
                                }
                            }
                        }
                    }

                    item {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 8.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Text(
                                text = "${currentSurah.revelationType} · ${toArabicDigits(currentSurah.ayahCount)} آية · الجزء ${toArabicDigits(currentSurah.juzStart)}",
                                fontSize = 12.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Spacer(modifier = Modifier.height(6.dp))
                            Text(
                                text = "سورة ${currentSurah.name}",
                                fontSize = 26.sp,
                                fontWeight = FontWeight.Bold
                            )
                            if (currentSurah.id != 1 && currentSurah.id != 9) {
                                Spacer(modifier = Modifier.height(10.dp))
                                Text(
                                    text = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",
                                    fontSize = 22.sp,
                                    color = MaterialTheme.colorScheme.primary,
                                    fontWeight = FontWeight.SemiBold
                                )
                            }
                        }
                    }

                    items(ayahs, key = { it.numberInSurah }) { ayah ->
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = MaterialTheme.colorScheme.surface,
                            modifier = Modifier
                                .fillMaxWidth()
                                .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(14.dp))
                                .clickable {
                                    onSaveReadPosition(currentSurah.id, ayah.numberInSurah)
                                    onMarkAyahRead(currentSurah.id, ayah.numberInSurah)
                                }
                        ) {
                            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = "الآية ${toArabicDigits(ayah.numberInSurah)}" +
                                            (ayah.juz?.let { " · الجزء ${toArabicDigits(it)}" } ?: ""),
                                        fontSize = 11.sp,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                    FilledTonalButton(
                                        onClick = {
                                            onSaveReadPosition(currentSurah.id, ayah.numberInSurah)
                                            onMarkAyahRead(currentSurah.id, ayah.numberInSurah)
                                            tafsirModalAyahNum = ayah.numberInSurah
                                        },
                                        shape = RoundedCornerShape(8.dp),
                                        contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                                        modifier = Modifier.height(30.dp)
                                    ) {
                                        Icon(
                                            Icons.Default.Description,
                                            contentDescription = "تفسير الآية ${toArabicDigits(ayah.numberInSurah)}",
                                            modifier = Modifier.size(14.dp)
                                        )
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Text("تفسير", fontSize = 11.sp)
                                    }
                                }
                                Text(
                                    text = "${ayah.text} ﴿${toArabicDigits(ayah.numberInSurah)}﴾",
                                    fontSize = fontSizeSp.sp,
                                    lineHeight = (fontSizeSp * 1.8f).sp
                                )
                                if (showTafsir && !ayah.tafsir.isNullOrBlank()) {
                                    Text(
                                        text = "التفسير الميسر: ${ayah.tafsir}",
                                        fontSize = 13.sp,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .background(MaterialTheme.colorScheme.surfaceVariant, RoundedCornerShape(10.dp))
                                            .padding(10.dp)
                                    )
                                }
                            }
                        }
                    }

                    // Mark Surah Read & Prev / Next Surah Footer
                    item {
                        Column(
                            modifier = Modifier.fillMaxWidth().padding(top = 8.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            if (isCurrentSurahCompleted) {
                                Surface(
                                    shape = RoundedCornerShape(10.dp),
                                    color = MaterialTheme.colorScheme.primary.copy(alpha = 0.12f),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Row(
                                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                                        horizontalArrangement = Arrangement.Center,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Icon(
                                            Icons.Default.CheckCircle,
                                            contentDescription = null,
                                            tint = MaterialTheme.colorScheme.primary,
                                            modifier = Modifier.size(16.dp)
                                        )
                                        Spacer(modifier = Modifier.width(6.dp))
                                        Text(
                                            text = "تم تسجيل قراءة سورة ${currentSurah.name} كاملة في الختمة",
                                            fontSize = 12.sp,
                                            fontWeight = FontWeight.Medium,
                                            color = MaterialTheme.colorScheme.primary
                                        )
                                    }
                                }
                            } else {
                                FilledTonalButton(
                                    onClick = {
                                        onSaveReadPosition(currentSurah.id, currentSurah.ayahCount)
                                        onMarkAyahRead(currentSurah.id, currentSurah.ayahCount)
                                    },
                                    shape = RoundedCornerShape(10.dp),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Icon(Icons.Default.CheckCircle, contentDescription = null, modifier = Modifier.size(16.dp))
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("تسجيل إتمام قراءة سورة ${currentSurah.name} (${toArabicDigits(currentSurah.ayahCount)} آية)")
                                }
                            }

                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                OutlinedButton(
                                    enabled = currentSurah.id > 1,
                                    onClick = { onSelectSurah((currentSurah.id - 1).coerceAtLeast(1)) }
                                ) {
                                    Text("السورة السابقة")
                                }
                                OutlinedButton(
                                    enabled = currentSurah.id < 114,
                                    onClick = { onSelectSurah((currentSurah.id + 1).coerceAtMost(114)) }
                                ) {
                                    Text("السورة التالية")
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    // 114 Surah Index Dialog
    if (showIndexSheet) {
        val norm = normalizeArabic(searchQuery)
        val filtered = SURAHS.filter { s ->
            val matchFilter = when (filter) {
                "makki" -> s.revelationType == "مكية"
                "madani" -> s.revelationType == "مدنية"
                "bookmarks" -> state.bookmarkedSurahs.contains(s.id)
                else -> true
            }
            val matchQuery = norm.isEmpty() ||
                normalizeArabic(s.name).contains(norm) ||
                s.id.toString() == norm
            matchFilter && matchQuery
        }

        AlertDialog(
            onDismissRequest = { showIndexSheet = false },
            title = { Text("فهرس المصحف (١١٤ سورة)") },
            text = {
                Column(modifier = Modifier.height(420.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = searchQuery,
                        onValueChange = { searchQuery = it },
                        placeholder = { Text("ابحث باسم السورة...") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        listOf("all" to "الكل", "makki" to "مكية", "madani" to "مدنية", "bookmarks" to "المحفوظة").forEach { (id, label) ->
                            FilterChip(
                                selected = filter == id,
                                onClick = { filter = id },
                                label = { Text(label, fontSize = 11.sp) }
                            )
                        }
                    }
                    LazyColumn(modifier = Modifier.weight(1f)) {
                        items(filtered, key = { it.id }) { s ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clickable {
                                        onSelectSurah(s.id)
                                        showIndexSheet = false
                                    }
                                    .padding(vertical = 10.dp, horizontal = 6.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text("${toArabicDigits(s.id)}. سورة ${s.name}", fontWeight = FontWeight.Medium)
                                Text(
                                    "${s.revelationType} · ${toArabicDigits(s.ayahCount)}",
                                    fontSize = 11.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            HorizontalDivider(color = MaterialTheme.colorScheme.outline)
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { showIndexSheet = false }) { Text("إغلاق") }
            }
        )
    }

    if (showReciterDialog) {
        AlertDialog(
            onDismissRequest = { showReciterDialog = false },
            title = { Text("اختر القارئ") },
            text = {
                LazyColumn(modifier = Modifier.height(360.dp)) {
                    items(availableReciters, key = { it.id }) { reciter ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    selectedReciterId = reciter.id
                                    showReciterDialog = false
                                }
                                .padding(vertical = 10.dp, horizontal = 6.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = reciter.name,
                                fontWeight = if (reciter.id == activeReciter.id) FontWeight.Bold else FontWeight.Normal,
                                color = if (reciter.id == activeReciter.id) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurface
                            )
                            Text(reciter.country, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                        HorizontalDivider(color = MaterialTheme.colorScheme.outline)
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { showReciterDialog = false }) { Text("إغلاق") }
            }
        )
    }

    val modalAyah = tafsirModalAyahNum?.let { num -> ayahs.find { it.numberInSurah == num } }
    LaunchedEffect(currentSurah.id, modalAyah?.numberInSurah) {
        if (modalAyah != null) {
            val key = "${currentSurah.id}:${modalAyah.numberInSurah}"
            if (modalAyah.tafsir.isNullOrBlank() && !onDemandTafsir.containsKey(key)) {
                modalTafsirLoading = true
                val fetched = QuranRepository.loadAyahTafsir(context, currentSurah.id, modalAyah.numberInSurah)
                if (!fetched.isNullOrBlank()) {
                    onDemandTafsir = onDemandTafsir + (key to fetched)
                }
                modalTafsirLoading = false
            } else {
                modalTafsirLoading = false
            }
        }
    }

    if (modalAyah != null) {
        val key = "${currentSurah.id}:${modalAyah.numberInSurah}"
        val tafsirText = modalAyah.tafsir?.takeIf { it.isNotBlank() } ?: onDemandTafsir[key]
        AlertDialog(
            onDismissRequest = { tafsirModalAyahNum = null },
            title = {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Icon(Icons.Default.Description, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                    Text("التفسير الميسر · سورة ${currentSurah.name} (${toArabicDigits(modalAyah.numberInSurah)})", fontSize = 16.sp)
                }
            },
            text = {
                Column(
                    modifier = Modifier.heightIn(max = 380.dp).verticalScroll(rememberScrollState()),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = MaterialTheme.colorScheme.surfaceVariant,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = "${modalAyah.text} ﴿${toArabicDigits(modalAyah.numberInSurah)}﴾",
                            fontSize = 18.sp,
                            lineHeight = 30.sp,
                            modifier = Modifier.padding(10.dp)
                        )
                    }
                    when {
                        modalTafsirLoading -> {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                CircularProgressIndicator(modifier = Modifier.size(18.dp), strokeWidth = 2.dp)
                                Text("جاري جلب التفسير الميسر...", fontSize = 13.sp)
                            }
                        }
                        !tafsirText.isNullOrBlank() -> {
                            Text(text = tafsirText, fontSize = 14.sp, lineHeight = 23.sp)
                        }
                        else -> {
                            Text("تعذر جلب التفسير الميسر لهذه الآية حاليًا.", fontSize = 13.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                }
            },
            confirmButton = {
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    if (modalAyah.numberInSurah > 1) {
                        TextButton(onClick = { tafsirModalAyahNum = modalAyah.numberInSurah - 1 }) {
                            Text("السابقة")
                        }
                    }
                    if (modalAyah.numberInSurah < ayahs.size) {
                        TextButton(onClick = { tafsirModalAyahNum = modalAyah.numberInSurah + 1 }) {
                            Text("التالية")
                        }
                    }
                    Button(onClick = { tafsirModalAyahNum = null }) {
                        Text("إغلاق")
                    }
                }
            }
        )
    }

    if (showTargetDateDialog) {
        AlertDialog(
            onDismissRequest = { showTargetDateDialog = false },
            title = { Text("تحديد موعد ختمة القرآن", fontSize = 16.sp) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        text = "اختر مدة مقترحة أو أدخل التاريخ بصيغة YYYY-MM-DD:",
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf(15 to "١٥ يومًا", 30 to "٣٠ يومًا", 60 to "٦٠ يومًا").forEach { (days, label) ->
                            FilterChip(
                                selected = false,
                                onClick = {
                                    onUpdateKhatmahTargetDate(addDaysIso(days))
                                    showTargetDateDialog = false
                                },
                                label = { Text(label, fontSize = 11.sp) }
                            )
                        }
                    }
                    OutlinedTextField(
                        value = customDateInput,
                        onValueChange = { customDateInput = it.trim() },
                        label = { Text("التاريخ المستهدف (YYYY-MM-DD)") },
                        placeholder = { Text("2026-06-30") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            },
            confirmButton = {
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    if (state.khatmahTargetDate.isNotBlank()) {
                        TextButton(
                            onClick = {
                                onUpdateKhatmahTargetDate("")
                                showTargetDateDialog = false
                            }
                        ) {
                            Text("إلغاء الموعد")
                        }
                    }
                    Button(
                        onClick = {
                            if (Regex("^\\d{4}-\\d{2}-\\d{2}$").matches(customDateInput)) {
                                onUpdateKhatmahTargetDate(customDateInput)
                                showTargetDateDialog = false
                            }
                        }
                    ) {
                        Text("حفظ")
                    }
                }
            },
            dismissButton = {
                TextButton(onClick = { showTargetDateDialog = false }) { Text("إغلاق") }
            }
        )
    }
}

private data class KhatmahScheduleInfo(
    val formattedDate: String,
    val daysRemaining: Int,
    val dailyNeeded: Int
)

private fun addDaysIso(days: Int): String {
    val cal = Calendar.getInstance()
    cal.add(Calendar.DAY_OF_YEAR, days)
    return SimpleDateFormat("yyyy-MM-dd", Locale.US).format(cal.time)
}

private fun computeTargetSchedule(iso: String, remainingAyahs: Int): KhatmahScheduleInfo? {
    if (iso.isBlank()) return null
    return runCatching {
        val parser = SimpleDateFormat("yyyy-MM-dd", Locale.US).apply { isLenient = false }
        val targetDate = parser.parse(iso) ?: return null
        val todayCal = Calendar.getInstance().apply {
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }
        val diffMs = targetDate.time - todayCal.timeInMillis
        val daysRemaining = ceil(diffMs.toDouble() / 86_400_000.0).toInt().coerceAtLeast(0)
        val dailyNeeded = when {
            remainingAyahs <= 0 -> 0
            daysRemaining > 0 -> ceil(remainingAyahs.toDouble() / daysRemaining.toDouble()).toInt()
            else -> remainingAyahs
        }
        val arFmt = SimpleDateFormat("d MMMM yyyy", Locale("ar"))
        KhatmahScheduleInfo(
            formattedDate = toArabicDigits(arFmt.format(targetDate)),
            daysRemaining = daysRemaining,
            dailyNeeded = dailyNeeded
        )
    }.getOrNull()
}
