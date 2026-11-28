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
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.zakkirni.app.R
import com.zakkirni.app.audio.PrayerTone
import com.zakkirni.app.data.*
import com.zakkirni.app.state.AppState
import com.zakkirni.app.utils.NextPrayerInfo
import com.zakkirni.app.utils.PrayerDisplayItem
import com.zakkirni.app.utils.PrayerKey

@Composable
fun RemindersScreen(
    state: AppState,
    prayerList: List<PrayerDisplayItem>,
    nextPrayer: NextPrayerInfo,
    salawatCountdownText: String,
    onSelectCity: (CityPreset) -> Unit,
    onSelectMethod: (CalculationMethod) -> Unit,
    onDetectGps: () -> Unit,
    onTogglePrayer: (PrayerKey) -> Unit,
    onSetPrayerTone: (PrayerKey, String) -> Unit,
    onTogglePrayerSound: () -> Unit,
    onPreviewPrayerTone: (String) -> Unit,
    onSetPreMinutes: (Int) -> Unit,
    onTestPrayerAlert: () -> Unit,
    onToggleSalawat: () -> Unit,
    onSetSalawatInterval: (Int) -> Unit,
    onIncrementSalawat: () -> Unit,
    onResetSalawat: () -> Unit,
    onTestSalawatAlert: () -> Unit,
    onToggleAdhkarReminder: (AdhkarPeriod) -> Unit,
    onTestAdhkarAlert: (AdhkarPeriod) -> Unit
) {
    var showCityPicker by remember { mutableStateOf(false) }
    var tonePickerPrayer by remember { mutableStateOf<PrayerKey?>(null) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Header Banner
        item {
            Card(
                shape = RoundedCornerShape(18.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(18.dp))
            ) {
                Box(modifier = Modifier.fillMaxWidth().height(170.dp)) {
                    Image(
                        painter = painterResource(id = R.drawable.prayer_times_arch),
                        contentDescription = "مواقيت الصلاة",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize()
                    )
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(
                                Brush.verticalGradient(
                                    listOf(Color.Black.copy(alpha = 0.25f), Color.Black.copy(alpha = 0.85f))
                                )
                            )
                    )
                    Row(
                        modifier = Modifier
                            .align(Alignment.BottomStart)
                            .fillMaxWidth()
                            .padding(16.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.Bottom
                    ) {
                        Column {
                            Text(state.currentLocationName(), fontSize = 12.sp, color = Color.White.copy(alpha = 0.85f))
                            Text(
                                text = "القادمة: ${nextPrayer.nameAr}",
                                fontSize = 22.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color.White
                            )
                        }
                        Text(
                            text = nextPrayer.countdownText,
                            fontSize = 22.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White
                        )
                    }
                }
            }
        }

        // City & Method + Prayer List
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
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        OutlinedButton(
                            onClick = { showCityPicker = true },
                            modifier = Modifier.weight(1f),
                            shape = RoundedCornerShape(10.dp)
                        ) {
                            Text("المدينة: ${state.currentLocationName()}", maxLines = 1)
                        }
                        FilledTonalButton(
                            onClick = onDetectGps,
                            shape = RoundedCornerShape(10.dp)
                        ) {
                            Icon(Icons.Default.MyLocation, contentDescription = "GPS", modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("موقعي", fontSize = 12.sp)
                        }
                    }

                    Row(
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        CalculationMethod.entries.forEach { method ->
                            FilterChip(
                                selected = state.currentMethod() == method,
                                onClick = { onSelectMethod(method) },
                                label = { Text(method.titleAr, fontSize = 11.sp) }
                            )
                        }
                    }

                    HorizontalDivider(color = MaterialTheme.colorScheme.outline)

                    prayerList.forEach { item ->
                        val isNext = nextPrayer.key == item.key
                        val enabled = state.enabledPrayers[item.key] ?: false
                        val selectedTone = PrayerTone.fromId(
                            state.prayerTones[item.key] ?: PrayerTone.defaultFor(item.key).id
                        )
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .background(
                                    if (isNext) MaterialTheme.colorScheme.primary.copy(alpha = 0.08f)
                                    else Color.Transparent,
                                    RoundedCornerShape(10.dp)
                                )
                                .padding(horizontal = 8.dp, vertical = 10.dp),
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = if (isNext) "${item.key.nameAr} · القادمة" else item.key.nameAr,
                                    fontWeight = if (isNext) FontWeight.Bold else FontWeight.Medium
                                )
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Text(item.formattedTime, fontWeight = FontWeight.Bold)
                                    if (item.key.isObligatory) {
                                        IconButton(onClick = { onTogglePrayer(item.key) }) {
                                            Icon(
                                                if (enabled) Icons.Default.NotificationsActive else Icons.Default.NotificationsOff,
                                                contentDescription = "تنبيه الصلاة",
                                                tint = if (enabled) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant
                                            )
                                        }
                                    }
                                }
                            }

                            if (item.key.isObligatory) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    FilledTonalButton(
                                        onClick = { tonePickerPrayer = item.key },
                                        shape = RoundedCornerShape(8.dp),
                                        contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                                        modifier = Modifier.height(32.dp)
                                    ) {
                                        Icon(Icons.Default.MusicNote, contentDescription = null, modifier = Modifier.size(14.dp))
                                        Spacer(modifier = Modifier.width(6.dp))
                                        Text("نغمة التنبيه: ${selectedTone.labelAr} ▾", fontSize = 11.sp)
                                    }
                                    IconButton(
                                        enabled = selectedTone != PrayerTone.SILENT,
                                        onClick = { onPreviewPrayerTone(selectedTone.id) },
                                        modifier = Modifier.size(32.dp)
                                    ) {
                                        Icon(
                                            Icons.Default.VolumeUp,
                                            contentDescription = "معاينة النغمة",
                                            modifier = Modifier.size(18.dp),
                                            tint = if (selectedTone == PrayerTone.SILENT) {
                                                MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.4f)
                                            } else {
                                                MaterialTheme.colorScheme.primary
                                            }
                                        )
                                    }
                                }
                            }
                        }
                    }

                    HorizontalDivider(color = MaterialTheme.colorScheme.outline)

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "تشغيل نغمة التنبيه عند الأذان",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Medium
                        )
                        Switch(
                            checked = state.prayerSoundEnabled,
                            onCheckedChange = { onTogglePrayerSound() }
                        )
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            listOf(0, 5, 10, 15).forEach { mins ->
                                FilterChip(
                                    selected = state.prePrayerMinutes == mins,
                                    onClick = { onSetPreMinutes(mins) },
                                    label = {
                                        Text(if (mins == 0) "عند الوقت" else "-${toArabicDigits(mins)}د", fontSize = 11.sp)
                                    }
                                )
                            }
                        }
                        TextButton(onClick = onTestPrayerAlert) {
                            Text("تجربة الأذان", fontSize = 12.sp)
                        }
                    }
                }
            }
        }

        // Hourly Salawat Section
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
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("التذكير كل ساعة بالصلاة على النبي ﷺ", fontWeight = FontWeight.Bold, fontSize = 16.sp)
                            Text(
                                text = if (state.salawatEnabled) "التذكير القادم بعد: $salawatCountdownText" else "متوقف",
                                fontSize = 12.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        Switch(checked = state.salawatEnabled, onCheckedChange = { onToggleSalawat() })
                    }

                    Row(
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        listOf(60 to "كل ساعة", 30 to "كل ٣٠ د", 15 to "كل ١٥ د", 120 to "كل ساعتين").forEach { (mins, label) ->
                            FilterChip(
                                selected = state.salawatIntervalMins == mins,
                                onClick = { onSetSalawatInterval(mins) },
                                label = { Text(label, fontSize = 12.sp) }
                            )
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("الرصيد اليومي: ${toArabicDigits(state.salawatCountToday)} ﷺ", fontWeight = FontWeight.Bold)
                        Row {
                            TextButton(onClick = onResetSalawat) { Text("تصفير") }
                            OutlinedButton(onClick = onTestSalawatAlert) { Text("تجربة التنبيه") }
                        }
                    }

                    Button(
                        onClick = onIncrementSalawat,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Icon(Icons.Default.Favorite, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ ﷺ (+١)")
                    }
                }
            }
        }

        // Morning & Evening Adhkar Reminder Card
        item {
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = MaterialTheme.colorScheme.surface,
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(16.dp))
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Icon(Icons.Default.Book, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                        Text("تذكير أذكار الصباح والمساء", fontWeight = FontWeight.Bold, fontSize = 16.sp)
                    }
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("أذكار الصباح (${state.adhkarSabahTime})")
                        Row {
                            IconButton(onClick = { onToggleAdhkarReminder(AdhkarPeriod.SABAH) }) {
                                Icon(
                                    if (state.adhkarSabahEnabled) Icons.Default.NotificationsActive else Icons.Default.NotificationsOff,
                                    contentDescription = null
                                )
                            }
                            TextButton(onClick = { onTestAdhkarAlert(AdhkarPeriod.SABAH) }) { Text("تجربة") }
                        }
                    }
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("أذكار المساء (${state.adhkarMasaTime})")
                        Row {
                            IconButton(onClick = { onToggleAdhkarReminder(AdhkarPeriod.MASA) }) {
                                Icon(
                                    if (state.adhkarMasaEnabled) Icons.Default.NotificationsActive else Icons.Default.NotificationsOff,
                                    contentDescription = null
                                )
                            }
                            TextButton(onClick = { onTestAdhkarAlert(AdhkarPeriod.MASA) }) { Text("تجربة") }
                        }
                    }
                }
            }
        }

        // About App Section
        item {
            AboutAppSectionCard()
        }
    }

    if (showCityPicker) {
        AlertDialog(
            onDismissRequest = { showCityPicker = false },
            title = { Text("اختر المدينة") },
            text = {
                LazyColumn(modifier = Modifier.height(380.dp)) {
                    items(CITIES.size) { idx ->
                        val city = CITIES[idx]
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    onSelectCity(city)
                                    showCityPicker = false
                                }
                                .padding(vertical = 10.dp),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(city.name, fontWeight = FontWeight.Medium)
                            Text(city.country, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                        HorizontalDivider(color = MaterialTheme.colorScheme.outline)
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { showCityPicker = false }) { Text("إغلاق") }
            }
        )
    }

    val activeTonePrayer = tonePickerPrayer
    if (activeTonePrayer != null) {
        val currentToneId = state.prayerTones[activeTonePrayer] ?: PrayerTone.defaultFor(activeTonePrayer).id
        AlertDialog(
            onDismissRequest = { tonePickerPrayer = null },
            title = { Text("نغمة تنبيه صلاة ${activeTonePrayer.nameAr}", fontSize = 16.sp) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    PrayerTone.entries.forEach { tone ->
                        val selected = tone.id == currentToneId
                        Surface(
                            shape = RoundedCornerShape(10.dp),
                            color = if (selected) {
                                MaterialTheme.colorScheme.primary.copy(alpha = 0.12f)
                            } else {
                                MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.45f)
                            },
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    onSetPrayerTone(activeTonePrayer, tone.id)
                                    if (tone != PrayerTone.SILENT) {
                                        onPreviewPrayerTone(tone.id)
                                    }
                                    tonePickerPrayer = null
                                }
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = tone.labelAr,
                                        fontSize = 13.sp,
                                        fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                                        color = if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurface
                                    )
                                    Text(
                                        text = tone.descriptionAr,
                                        fontSize = 11.sp,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                                if (tone != PrayerTone.SILENT) {
                                    IconButton(
                                        onClick = { onPreviewPrayerTone(tone.id) },
                                        modifier = Modifier.size(32.dp)
                                    ) {
                                        Icon(
                                            Icons.Default.VolumeUp,
                                            contentDescription = "معاينة",
                                            modifier = Modifier.size(18.dp),
                                            tint = MaterialTheme.colorScheme.primary
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { tonePickerPrayer = null }) { Text("إغلاق") }
            }
        )
    }
}

@Composable
fun AboutAppSectionCard() {
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = MaterialTheme.colorScheme.surface,
        modifier = Modifier
            .fillMaxWidth()
            .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(16.dp))
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Icon(
                    Icons.Default.Info,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.primary
                )
                Text(
                    text = "حول التطبيق",
                    fontWeight = FontWeight.Bold,
                    fontSize = 18.sp
                )
            }

            Surface(
                shape = RoundedCornerShape(14.dp),
                color = MaterialTheme.colorScheme.surfaceVariant,
                modifier = Modifier
                    .fillMaxWidth()
                    .border(
                        1.dp,
                        MaterialTheme.colorScheme.primary.copy(alpha = 0.25f),
                        RoundedCornerShape(14.dp)
                    )
            ) {
                Column(
                    modifier = Modifier.padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(44.dp)
                                .clip(RoundedCornerShape(12.dp))
                                .background(MaterialTheme.colorScheme.primary),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                Icons.Default.Code,
                                contentDescription = "أيقونة المطور",
                                tint = Color.White,
                                modifier = Modifier.size(22.dp)
                            )
                        }
                        Column {
                            Text(
                                text = "تم تطوير التطبيق بواسطة",
                                fontSize = 11.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Text(
                                text = "هشام عنتر",
                                fontSize = 21.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Serif,
                                color = MaterialTheme.colorScheme.primary
                            )
                        }
                    }

                    HorizontalDivider(color = MaterialTheme.colorScheme.outline)

                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(
                            text = "تم تطوير التطبيق بواسطة هشام عنتر",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Medium
                        )
                        Text(
                            text = "صاحب ومطور تطبيق ذكّرني © 2026",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        }
    }
}
