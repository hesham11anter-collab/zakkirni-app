package com.zakkirni.app.ui.screens

import android.media.AudioManager
import android.media.ToneGenerator
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.zakkirni.app.data.toArabicDigits
import com.zakkirni.app.state.AppState
import com.zakkirni.app.state.DailyGoalRecord
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale

private data class DayGoalStat(
    val isoKey: String,
    val label: String,
    val count: Int,
    val goal: Int,
    val pct: Int,
    val achieved: Boolean,
    val isToday: Boolean
)

private val ARABIC_DAYS_OF_WEEK = listOf(
    "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"
)

@Composable
fun TasbihScreen(
    state: AppState,
    onTapTasbih: () -> Unit,
    onSelectDhikr: (String) -> Unit,
    onAddCustomDhikr: (String) -> Unit,
    onResetSession: () -> Unit,
    onUpdateDailyGoal: (Int) -> Unit,
    onUpdateRoundTarget: (Int) -> Unit,
    onToggleSound: () -> Unit
) {
    val haptic = LocalHapticFeedback.current
    var customDhikrText by remember { mutableStateOf("") }
    var showGoalDialog by remember { mutableStateOf(false) }

    val activeEntry = state.tasbihEntries.find { it.id == state.tasbihActiveDhikrId }
        ?: state.tasbihEntries.first()
    val todayTotal = state.tasbihEntries.sumOf { it.todayCount }
    val allTimeTotal = state.tasbihEntries.sumOf { it.totalCount }
    val progressRatio = if (state.tasbihDailyGoal > 0) {
        (todayTotal.toFloat() / state.tasbihDailyGoal.toFloat()).coerceIn(0f, 1f)
    } else 0f
    val progressPct = (progressRatio * 100).toInt()
    val goalReached = state.tasbihDailyGoal > 0 && todayTotal >= state.tasbihDailyGoal

    val sortedEntries = remember(state.tasbihEntries) {
        state.tasbihEntries.sortedWith(
            compareByDescending<com.zakkirni.app.state.DhikrLogEntry> { it.totalCount }
                .thenByDescending { it.todayCount }
        )
    }
    val maxTotal = (sortedEntries.firstOrNull()?.totalCount ?: 1).coerceAtLeast(1)

    val primaryColor = MaterialTheme.colorScheme.primary
    val trackColor = MaterialTheme.colorScheme.outline

    var statsWeeklyMode by remember { mutableStateOf(true) }
    val weekDaysStats = remember(state.tasbihDailyHistory, state.tasbihDailyGoal, todayTotal) {
        val fmt = SimpleDateFormat("yyyy-MM-dd", Locale.US)
        val cal = Calendar.getInstance()
        val todayIso = fmt.format(cal.time)
        (0..6).map { idx ->
            val offset = 6 - idx
            val dCal = (cal.clone() as Calendar).apply { add(Calendar.DAY_OF_YEAR, -offset) }
            val iso = fmt.format(dCal.time)
            val rec = if (iso == todayIso) {
                DailyGoalRecord(todayTotal, state.tasbihDailyGoal)
            } else {
                state.tasbihDailyHistory[iso] ?: DailyGoalRecord(0, state.tasbihDailyGoal)
            }
            val goalVal = rec.goal.coerceAtLeast(1)
            val pct = ((rec.count.toFloat() / goalVal.toFloat()) * 100f).toInt().coerceIn(0, 100)
            val achieved = rec.count >= goalVal && rec.count > 0
            val dayLabel = if (offset == 0) "اليوم"
            else ARABIC_DAYS_OF_WEEK[(dCal.get(Calendar.DAY_OF_WEEK) - 1).coerceIn(0, 6)]
            DayGoalStat(iso, dayLabel, rec.count, goalVal, pct, achieved, offset == 0)
        }
    }
    val weekTotalCount = weekDaysStats.sumOf { it.count }
    val weekGoalsMet = weekDaysStats.count { it.achieved }
    val weekMaxScale = maxOf(state.tasbihDailyGoal, weekDaysStats.maxOfOrNull { it.count } ?: 1, 1)
    val streakDays = remember(weekDaysStats) {
        var streak = 0
        val start = if (weekDaysStats.last().achieved) 6 else 5
        for (i in start downTo 0) {
            if (weekDaysStats[i].achieved) streak++ else break
        }
        streak
    }
    val todayBreakdown = remember(state.tasbihEntries) {
        state.tasbihEntries.filter { it.todayCount > 0 }.sortedByDescending { it.todayCount }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Header
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = "إجمالي التسبيحات المسجلة: ${toArabicDigits(allTimeTotal)}",
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Text(
                        text = "عداد التسبيح الرقمي",
                        fontSize = 24.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
                IconButton(onClick = onToggleSound) {
                    Icon(
                        if (state.tasbihSoundMilestone) Icons.Default.VolumeUp else Icons.Default.VolumeOff,
                        contentDescription = "صوت التنبيه",
                        tint = if (state.tasbihSoundMilestone) primaryColor else MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }

        // Daily Goal Progress Card
        item {
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = MaterialTheme.colorScheme.surface,
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(16.dp))
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(16.dp)
                    ) {
                        Box(modifier = Modifier.size(80.dp), contentAlignment = Alignment.Center) {
                            Canvas(modifier = Modifier.size(80.dp)) {
                                drawArc(
                                    color = trackColor,
                                    startAngle = -90f,
                                    sweepAngle = 360f,
                                    useCenter = false,
                                    style = Stroke(width = 14f, cap = StrokeCap.Round)
                                )
                                drawArc(
                                    color = primaryColor,
                                    startAngle = -90f,
                                    sweepAngle = 360f * progressRatio,
                                    useCenter = false,
                                    style = Stroke(width = 14f, cap = StrokeCap.Round)
                                )
                            }
                            Text(
                                text = "${toArabicDigits(progressPct)}٪",
                                fontWeight = FontWeight.Bold,
                                fontSize = 14.sp
                            )
                        }

                        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text("الهدف اليومي للتسبيح", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Text(
                                text = "${toArabicDigits(todayTotal)} / ${toArabicDigits(state.tasbihDailyGoal)}",
                                fontSize = 22.sp,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                text = if (goalReached) "أتممت هدفك اليومي بحمد الله"
                                else "المتبقي: ${toArabicDigits((state.tasbihDailyGoal - todayTotal).coerceAtLeast(0))}",
                                fontSize = 12.sp,
                                color = if (goalReached) primaryColor else MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }

                    Row(
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        listOf(100, 300, 500, 1000).forEach { goal ->
                            FilterChip(
                                selected = state.tasbihDailyGoal == goal,
                                onClick = { onUpdateDailyGoal(goal) },
                                label = { Text(toArabicDigits(goal)) }
                            )
                        }
                        OutlinedButton(onClick = { showGoalDialog = true }) {
                            Text("هدف مخصص", fontSize = 12.sp)
                        }
                    }
                }
            }
        }

        // Dhikr Phrase Selector
        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("اختر الذكر الحالي", fontSize = 13.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Row(
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    state.tasbihEntries.forEach { entry ->
                        FilterChip(
                            selected = entry.id == activeEntry.id,
                            onClick = { onSelectDhikr(entry.id) },
                            label = { Text(entry.text, fontSize = 12.sp) }
                        )
                    }
                }
            }
        }

        // Large Tactile Tap Button
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Surface(
                    shape = RoundedCornerShape(20.dp),
                    color = primaryColor,
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(min = 175.dp)
                        .clickable {
                            haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                            val nextSession = state.tasbihSessionCount + 1
                            val nextToday = todayTotal + 1
                            if (state.tasbihSoundMilestone &&
                                ((state.tasbihRoundTarget > 0 && nextSession % state.tasbihRoundTarget == 0) ||
                                    nextToday == state.tasbihDailyGoal)
                            ) {
                                runCatching {
                                    ToneGenerator(AudioManager.STREAM_NOTIFICATION, 75)
                                        .startTone(ToneGenerator.TONE_PROP_ACK, 180)
                                }
                            }
                            onTapTasbih()
                        }
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(24.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center
                    ) {
                        Text(
                            text = activeEntry.text,
                            color = Color.White,
                            fontSize = 22.sp,
                            fontWeight = FontWeight.Bold,
                            textAlign = TextAlign.Center,
                            lineHeight = 32.sp
                        )
                        Spacer(modifier = Modifier.height(12.dp))
                        Text(
                            text = toArabicDigits(state.tasbihSessionCount),
                            color = Color.White,
                            fontSize = 44.sp,
                            fontWeight = FontWeight.Bold
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = if (state.tasbihRoundTarget > 0)
                                "اضغط للتسبيح · الدورة كل ${toArabicDigits(state.tasbihRoundTarget)}"
                            else "اضغط للتسبيح · عداد مفتوح",
                            color = Color.White.copy(alpha = 0.82f),
                            fontSize = 12.sp
                        )
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf(33 to "دورة ٣٣", 100 to "دورة ١٠٠", 0 to "مفتوح").forEach { (valTarget, label) ->
                            FilterChip(
                                selected = state.tasbihRoundTarget == valTarget,
                                onClick = { onUpdateRoundTarget(valTarget) },
                                label = { Text(label, fontSize = 12.sp) }
                            )
                        }
                    }
                    TextButton(onClick = onResetSession) {
                        Icon(Icons.Default.Refresh, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("تصفير", fontSize = 12.sp)
                    }
                }
            }
        }

        // Add Custom Dhikr
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                OutlinedTextField(
                    value = customDhikrText,
                    onValueChange = { customDhikrText = it },
                    placeholder = { Text("أضف ذكرًا خاصًا...", fontSize = 13.sp) },
                    singleLine = true,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.weight(1f)
                )
                Button(
                    onClick = {
                        val cleaned = customDhikrText.trim()
                        if (cleaned.isNotEmpty()) {
                            onAddCustomDhikr(cleaned)
                            customDhikrText = ""
                        }
                    },
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Icon(Icons.Default.Add, contentDescription = "إضافة")
                }
            }
        }

        // Most Repeated Adhkar Log
        item {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    text = "سجل الأذكار الأكثر تكرارًا",
                    fontSize = 19.sp,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = "مرتبة تنازليًا حسب إجمالي التسبيحات المسجلة",
                    fontSize = 12.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }

        itemsIndexed(sortedEntries, key = { _, e -> e.id }) { index, entry ->
            val ratio = (entry.totalCount.toFloat() / maxTotal.toFloat()).coerceIn(0f, 1f)
            Surface(
                shape = RoundedCornerShape(12.dp),
                color = if (entry.id == activeEntry.id) primaryColor.copy(alpha = 0.08f)
                else MaterialTheme.colorScheme.surface,
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(12.dp))
                    .clickable { onSelectDhikr(entry.id) }
            ) {
                Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "${toArabicDigits(index + 1)}. ${entry.text}",
                            fontWeight = FontWeight.SemiBold,
                            fontSize = 14.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier.weight(1f)
                        )
                        Text(
                            text = toArabicDigits(entry.totalCount),
                            fontWeight = FontWeight.Bold,
                            color = primaryColor,
                            fontSize = 15.sp
                        )
                    }
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .height(6.dp)
                                .clip(RoundedCornerShape(3.dp))
                                .background(MaterialTheme.colorScheme.outline)
                        ) {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth(if (entry.totalCount > 0) ratio.coerceAtLeast(0.05f) else 0f)
                                    .fillMaxHeight()
                                    .background(primaryColor)
                            )
                        }
                        Text(
                            text = "اليوم: ${toArabicDigits(entry.todayCount)}",
                            fontSize = 11.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        }

        // Daily & Weekly Goals Statistics Card
        item {
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = MaterialTheme.colorScheme.surface,
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(16.dp))
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text(
                                text = "متابعة الأهداف اليومية والأسبوعية",
                                fontSize = 11.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Text(
                                text = "إحصائيات الأهداف والتقدم",
                                fontSize = 19.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            FilterChip(
                                selected = statsWeeklyMode,
                                onClick = { statsWeeklyMode = true },
                                label = { Text("الأسبوع", fontSize = 11.sp) }
                            )
                            FilterChip(
                                selected = !statsWeeklyMode,
                                onClick = { statsWeeklyMode = false },
                                label = { Text("اليوم", fontSize = 11.sp) }
                            )
                        }
                    }

                    // 4 KPI Summary Tiles (2x2)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        StatMiniBox(
                            label = "إنجاز اليوم",
                            value = "${toArabicDigits(progressPct)}٪",
                            sub = "${toArabicDigits(todayTotal)} / ${toArabicDigits(state.tasbihDailyGoal)}",
                            modifier = Modifier.weight(1f)
                        )
                        StatMiniBox(
                            label = "مجموع الأسبوع",
                            value = toArabicDigits(weekTotalCount),
                            sub = "المتوسط: ${toArabicDigits(weekTotalCount / 7)}",
                            modifier = Modifier.weight(1f)
                        )
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        StatMiniBox(
                            label = "أيام تحقيق الهدف",
                            value = "${toArabicDigits(weekGoalsMet)} / ${toArabicDigits(7)}",
                            sub = "آخر ٧ أيام",
                            modifier = Modifier.weight(1f)
                        )
                        StatMiniBox(
                            label = "سلسلة الالتزام",
                            value = "${toArabicDigits(streakDays)} يوم",
                            sub = "أيام متتالية",
                            modifier = Modifier.weight(1f)
                        )
                    }

                    // Chart Box
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = MaterialTheme.colorScheme.surfaceVariant,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        if (statsWeeklyMode) {
                            Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                                Text(
                                    text = "التقدم الأسبوعي مقارنة بالهدف (${toArabicDigits(state.tasbihDailyGoal)})",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.SemiBold
                                )
                                Row(
                                    modifier = Modifier.fillMaxWidth().height(150.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.Bottom
                                ) {
                                    weekDaysStats.forEach { d ->
                                        val hFrac = (d.count.toFloat() / weekMaxScale.toFloat()).coerceIn(0f, 1f)
                                        Column(
                                            modifier = Modifier.weight(1f),
                                            horizontalAlignment = Alignment.CenterHorizontally,
                                            verticalArrangement = Arrangement.Bottom
                                        ) {
                                            Text(
                                                text = toArabicDigits(d.count),
                                                fontSize = 10.sp,
                                                fontWeight = FontWeight.Bold
                                            )
                                            Spacer(modifier = Modifier.height(4.dp))
                                            Box(
                                                modifier = Modifier
                                                    .width(22.dp)
                                                    .height(92.dp)
                                                    .clip(RoundedCornerShape(8.dp))
                                                    .background(MaterialTheme.colorScheme.outline),
                                                contentAlignment = Alignment.BottomCenter
                                            ) {
                                                Box(
                                                    modifier = Modifier
                                                        .fillMaxWidth()
                                                        .fillMaxHeight(if (d.count > 0) hFrac.coerceAtLeast(0.08f) else 0f)
                                                        .background(
                                                            if (d.achieved) primaryColor
                                                            else primaryColor.copy(alpha = 0.45f)
                                                        )
                                                )
                                            }
                                            Spacer(modifier = Modifier.height(4.dp))
                                            Text(
                                                text = d.label,
                                                fontSize = 10.sp,
                                                fontWeight = if (d.isToday) FontWeight.Bold else FontWeight.Normal,
                                                color = if (d.isToday) primaryColor else MaterialTheme.colorScheme.onSurfaceVariant,
                                                maxLines = 1
                                            )
                                        }
                                    }
                                }
                            }
                        } else {
                            Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Text("توزيع تسبيحات اليوم", fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                                    Text("${toArabicDigits(progressPct)}٪", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = primaryColor)
                                }
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(10.dp)
                                        .clip(RoundedCornerShape(5.dp))
                                        .background(MaterialTheme.colorScheme.outline)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .fillMaxWidth(progressRatio)
                                            .fillMaxHeight()
                                            .background(primaryColor)
                                    )
                                }
                                if (todayBreakdown.isEmpty()) {
                                    Text(
                                        text = "لم تُسجَّل تسبيحات اليوم بعد — ابدأ بالضغط على زر التسبيح.",
                                        fontSize = 12.sp,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                } else {
                                    todayBreakdown.forEach { item ->
                                        val share = (item.todayCount.toFloat() / todayTotal.coerceAtLeast(1).toFloat()).coerceIn(0f, 1f)
                                        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                            Row(
                                                modifier = Modifier.fillMaxWidth(),
                                                horizontalArrangement = Arrangement.SpaceBetween
                                            ) {
                                                Text(item.text, fontSize = 12.sp, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.weight(1f))
                                                Text("${toArabicDigits(item.todayCount)} (${toArabicDigits((share * 100).toInt())}٪)", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = primaryColor)
                                            }
                                            Box(
                                                modifier = Modifier
                                                    .fillMaxWidth()
                                                    .height(6.dp)
                                                    .clip(RoundedCornerShape(3.dp))
                                                    .background(MaterialTheme.colorScheme.outline)
                                            ) {
                                                Box(
                                                    modifier = Modifier
                                                        .fillMaxWidth(share.coerceAtLeast(0.05f))
                                                        .fillMaxHeight()
                                                        .background(primaryColor)
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    if (showGoalDialog) {
        var goalInput by remember { mutableStateOf(state.tasbihDailyGoal.toString()) }
        AlertDialog(
            onDismissRequest = { showGoalDialog = false },
            title = { Text("تحديد الهدف اليومي") },
            text = {
                OutlinedTextField(
                    value = goalInput,
                    onValueChange = { goalInput = it.filter { ch -> ch.isDigit() } },
                    label = { Text("عدد التسبيحات اليومي") },
                    singleLine = true
                )
            },
            confirmButton = {
                Button(onClick = {
                    val v = (goalInput.toIntOrNull() ?: 300).coerceIn(10, 100000)
                    onUpdateDailyGoal(v)
                    showGoalDialog = false
                }) { Text("حفظ") }
            },
            dismissButton = {
                TextButton(onClick = { showGoalDialog = false }) { Text("إلغاء") }
            }
        )
    }
}

@Composable
private fun StatMiniBox(
    label: String,
    value: String,
    sub: String,
    modifier: Modifier = Modifier
) {
    Surface(
        shape = RoundedCornerShape(12.dp),
        color = MaterialTheme.colorScheme.surfaceVariant,
        modifier = modifier
    ) {
        Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(label, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(value, fontSize = 18.sp, fontWeight = FontWeight.Bold)
            Text(sub, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}
