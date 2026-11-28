package com.zakkirni.app

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.location.LocationManager
import android.os.Build
import android.os.Bundle
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import androidx.lifecycle.lifecycleScope
import com.zakkirni.app.audio.PlayerUiState
import com.zakkirni.app.audio.PrayerTone
import com.zakkirni.app.audio.PrayerTonePlayer
import com.zakkirni.app.audio.RecitationPlayer
import com.zakkirni.app.data.AdhkarPeriod
import com.zakkirni.app.data.CustomFavoriteDhikr
import com.zakkirni.app.data.SALAWAT_FORMULAS
import com.zakkirni.app.data.SURAHS
import com.zakkirni.app.notifications.ReminderScheduler
import com.zakkirni.app.state.AppState
import com.zakkirni.app.state.DailyGoalRecord
import com.zakkirni.app.state.DhikrLogEntry
import com.zakkirni.app.state.ZakkirniStorage
import com.zakkirni.app.ui.screens.*
import com.zakkirni.app.ui.theme.ZakkirniTheme
import com.zakkirni.app.utils.PrayerKey
import com.zakkirni.app.utils.PrayerTimesCalculator
import kotlinx.coroutines.delay
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

class MainActivity : ComponentActivity() {
    private lateinit var player: RecitationPlayer

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        player = RecitationPlayer(lifecycleScope)
        ReminderScheduler.scheduleAll(this)

        setContent {
            CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                val context = LocalContext.current
                var appState by remember { mutableStateOf(ZakkirniStorage.load(context)) }
                var selectedTab by remember { mutableIntStateOf(0) }
                var showSettingsDialog by remember { mutableStateOf(false) }
                var nowMillis by remember { mutableLongStateOf(System.currentTimeMillis()) }
                val playerState by player.state.collectAsState()

                // Request notification permission on Android 13+
                val notifPermissionLauncher = rememberLauncherForActivityResult(
                    ActivityResultContracts.RequestPermission()
                ) { granted ->
                    if (granted) ReminderScheduler.scheduleAll(context)
                }

                // Location permission launcher
                val locationPermissionLauncher = rememberLauncherForActivityResult(
                    ActivityResultContracts.RequestPermission()
                ) { granted ->
                    if (granted) {
                        detectLocation(context) { lat, lng, tz ->
                            appState = appState.copy(
                                hasCustomCoords = true,
                                customLat = lat,
                                customLng = lng,
                                customTz = tz,
                                customLabel = "موقعي الحالي (GPS)"
                            )
                        }
                    }
                }

                LaunchedEffect(Unit) {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
                        ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS)
                        != PackageManager.PERMISSION_GRANTED
                    ) {
                        notifPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                    }
                }

                // Save state & reschedule alarms whenever state updates
                LaunchedEffect(appState) {
                    ZakkirniStorage.save(context, appState)
                    ReminderScheduler.scheduleAll(context)
                }

                // 1-second live clock for countdowns
                LaunchedEffect(Unit) {
                    while (true) {
                        nowMillis = System.currentTimeMillis()
                        delay(1000L)
                    }
                }

                val (lat, lng, tz) = appState.currentCoords()
                val method = appState.currentMethod()
                val todaysTimings = remember(nowMillis / 60_000L, lat, lng, tz, method) {
                    PrayerTimesCalculator.calculateDay(nowMillis, lat, lng, tz, method)
                }
                val prayerList = remember(todaysTimings) {
                    PrayerTimesCalculator.getDisplayList(todaysTimings)
                }
                val nextPrayer = remember(nowMillis, lat, lng, tz, method) {
                    PrayerTimesCalculator.getNextPrayer(nowMillis, lat, lng, tz, method)
                }
                val salawatRemaining = (appState.nextSalawatAtMillis - nowMillis).coerceAtLeast(0L)
                val salawatCountdownText = PrayerTimesCalculator.formatCountdown(salawatRemaining)

                ZakkirniTheme(darkTheme = appState.isDark) {
                    Scaffold(
                        topBar = {
                            TopBarHeader(
                                isDark = appState.isDark,
                                onToggleDark = { appState = appState.copy(isDark = !appState.isDark) },
                                onOpenSettings = { showSettingsDialog = true },
                                onOpenReminders = { selectedTab = 4 }
                            )
                        },
                        bottomBar = {
                            Column {
                                if (playerState.reciter != null) {
                                    PersistentAudioBar(
                                        playerState = playerState,
                                        onTogglePlay = { player.togglePlayPause() },
                                        onPrevSurah = { player.stepSurah(-1) },
                                        onNextSurah = { player.stepSurah(1) },
                                        onClose = { player.close() }
                                    )
                                }
                                NavigationBar {
                                    val tabs = listOf(
                                        Triple(0, "الرئيسية", Icons.Default.Home),
                                        Triple(1, "المصحف", Icons.Default.MenuBook),
                                        Triple(2, "الخاشعة", Icons.Default.Headphones),
                                        Triple(3, "المسبحة", Icons.Default.RadioButtonChecked),
                                        Triple(4, "المواقيت", Icons.Default.Explore)
                                    )
                                    tabs.forEach { (idx, label, icon) ->
                                        NavigationBarItem(
                                            selected = selectedTab == idx,
                                            onClick = { selectedTab = idx },
                                            icon = { Icon(icon, contentDescription = label) },
                                            label = { Text(label, fontSize = 11.sp, maxLines = 1) }
                                        )
                                    }
                                }
                            }
                        }
                    ) { innerPadding ->
                        Box(modifier = Modifier.padding(innerPadding).fillMaxSize()) {
                            when (selectedTab) {
                                0 -> HomeScreen(
                                    state = appState,
                                    nowMillis = nowMillis,
                                    nextPrayer = nextPrayer,
                                    prayerList = prayerList,
                                    salawatCountdownText = salawatCountdownText,
                                    playerState = playerState,
                                    onOpenSurah = { sId ->
                                        appState = appState.copy(selectedSurahId = sId)
                                        selectedTab = 1
                                    },
                                    onNavigate = { selectedTab = it },
                                    onPlayTrack = { reciter, sId, note -> player.playOrToggle(reciter, sId, note) },
                                    onIncrementSalawat = {
                                        appState = appState.copy(salawatCountToday = appState.salawatCountToday + 1)
                                    },
                                    onIncrementDhikr = { key, maxRepeat ->
                                        val cur = appState.adhkarCounts[key] ?: 0
                                        val nextVal = (cur + 1).coerceAtMost(maxRepeat)
                                        appState = appState.copy(
                                            adhkarCounts = appState.adhkarCounts + (key to nextVal)
                                        )
                                    },
                                    onResetAdhkarPeriod = { period ->
                                        val filtered = appState.adhkarCounts.filterKeys { !it.startsWith("${period.name}_") }
                                        appState = appState.copy(adhkarCounts = filtered)
                                    },
                                    onToggleAdhkarReminder = { period ->
                                        appState = if (period == AdhkarPeriod.SABAH) {
                                            appState.copy(adhkarSabahEnabled = !appState.adhkarSabahEnabled)
                                        } else {
                                            appState.copy(adhkarMasaEnabled = !appState.adhkarMasaEnabled)
                                        }
                                    },
                                    onUpdateAdhkarTime = { period, hhmm ->
                                        appState = if (period == AdhkarPeriod.SABAH) {
                                            appState.copy(adhkarSabahTime = hhmm)
                                        } else {
                                            appState.copy(adhkarMasaTime = hhmm)
                                        }
                                    },
                                    onTestAdhkarAlert = { period ->
                                        val isSabah = period == AdhkarPeriod.SABAH
                                        ReminderScheduler.showImmediateNotification(
                                            context,
                                            if (isSabah) ReminderScheduler.TYPE_ADHKAR_SABAH else ReminderScheduler.TYPE_ADHKAR_MASA,
                                            if (isSabah) "ذكّرني · موعد أذكار الصباح" else "ذكّرني · موعد أذكار المساء",
                                            if (isSabah) "أصبحنا وأصبح الملك لله — حان وقت أذكار الصباح." else "أمسينا وأمسى الملك لله — حان وقت أذكار المساء."
                                        )
                                    },
                                    onToggleFavoriteMiscDhikr = { dhikrId ->
                                        val nextFavs = if (appState.favoriteMiscAdhkarIds.contains(dhikrId)) {
                                            appState.favoriteMiscAdhkarIds - dhikrId
                                        } else {
                                            appState.favoriteMiscAdhkarIds + dhikrId
                                        }
                                        appState = appState.copy(favoriteMiscAdhkarIds = nextFavs)
                                    },
                                    onAddCustomDhikr = { title, text, repeat, virtue ->
                                        val item = CustomFavoriteDhikr(
                                            id = "custom_${System.currentTimeMillis()}",
                                            title = title,
                                            text = text,
                                            repeat = repeat.coerceAtLeast(1),
                                            virtue = virtue
                                        )
                                        appState = appState.copy(
                                            customAdhkar = listOf(item) + appState.customAdhkar
                                        )
                                    },
                                    onDeleteCustomDhikr = { customId ->
                                        appState = appState.copy(
                                            customAdhkar = appState.customAdhkar.filterNot { it.id == customId }
                                        )
                                    }
                                )

                                1 -> MushafScreen(
                                    state = appState,
                                    playerState = playerState,
                                    onSelectSurah = { sId ->
                                        appState = appState.copy(selectedSurahId = sId)
                                    },
                                    onSaveReadPosition = { sId, ayahNum ->
                                        appState = appState.copy(lastReadSurahId = sId, lastReadAyah = ayahNum)
                                    },
                                    onMarkAyahRead = { sId, ayahNum ->
                                        val maxAyah = SURAHS.find { it.id == sId }?.ayahCount ?: ayahNum
                                        val clamped = ayahNum.coerceIn(1, maxAyah)
                                        val prev = appState.khatmahProgress[sId] ?: 0
                                        if (clamped > prev) {
                                            appState = appState.copy(
                                                khatmahProgress = appState.khatmahProgress + (sId to clamped)
                                            )
                                        }
                                    },
                                    onUpdateKhatmahTargetDate = { iso ->
                                        appState = appState.copy(khatmahTargetDate = iso)
                                    },
                                    onResetKhatmah = {
                                        appState = appState.copy(khatmahProgress = emptyMap())
                                    },
                                    onToggleBookmark = { sId ->
                                        val nextSet = if (appState.bookmarkedSurahs.contains(sId))
                                            appState.bookmarkedSurahs - sId
                                        else appState.bookmarkedSurahs + sId
                                        appState = appState.copy(bookmarkedSurahs = nextSet)
                                    },
                                    onToggleDark = { appState = appState.copy(isDark = !appState.isDark) },
                                    onPlayTrack = { reciter, sId, note -> player.playOrToggle(reciter, sId, note) }
                                )

                                2 -> KhashiaScreen(
                                    playerState = playerState,
                                    onPlayTrack = { reciter, sId, note -> player.playOrToggle(reciter, sId, note) },
                                    onOpenSurahInMushaf = { sId ->
                                        appState = appState.copy(selectedSurahId = sId)
                                        selectedTab = 1
                                    }
                                )

                                3 -> TasbihScreen(
                                    state = appState,
                                    onTapTasbih = {
                                        val updatedEntries = appState.tasbihEntries.map { e ->
                                            if (e.id == appState.tasbihActiveDhikrId) {
                                                e.copy(totalCount = e.totalCount + 1, todayCount = e.todayCount + 1)
                                            } else e
                                        }
                                        val todayKey = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
                                        val todayTotal = updatedEntries.sumOf { it.todayCount }
                                        appState = appState.copy(
                                            tasbihSessionCount = appState.tasbihSessionCount + 1,
                                            tasbihEntries = updatedEntries,
                                            tasbihDailyHistory = appState.tasbihDailyHistory + (
                                                todayKey to DailyGoalRecord(todayTotal, appState.tasbihDailyGoal)
                                            )
                                        )
                                    },
                                    onSelectDhikr = { id ->
                                        appState = appState.copy(tasbihActiveDhikrId = id, tasbihSessionCount = 0)
                                    },
                                    onAddCustomDhikr = { text ->
                                        val existing = appState.tasbihEntries.find { it.text == text }
                                        if (existing != null) {
                                            appState = appState.copy(tasbihActiveDhikrId = existing.id, tasbihSessionCount = 0)
                                        } else {
                                            val newId = "custom_${System.currentTimeMillis()}"
                                            appState = appState.copy(
                                                tasbihActiveDhikrId = newId,
                                                tasbihSessionCount = 0,
                                                tasbihEntries = appState.tasbihEntries + DhikrLogEntry(newId, text, 0, 0)
                                            )
                                        }
                                    },
                                    onResetSession = {
                                        appState = appState.copy(tasbihSessionCount = 0)
                                    },
                                    onUpdateDailyGoal = { g ->
                                        val todayKey = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
                                        val todayTotal = appState.tasbihEntries.sumOf { it.todayCount }
                                        appState = appState.copy(
                                            tasbihDailyGoal = g,
                                            tasbihDailyHistory = appState.tasbihDailyHistory + (
                                                todayKey to DailyGoalRecord(todayTotal, g)
                                            )
                                        )
                                    },
                                    onUpdateRoundTarget = { t ->
                                        appState = appState.copy(tasbihRoundTarget = t)
                                    },
                                    onToggleSound = {
                                        appState = appState.copy(tasbihSoundMilestone = !appState.tasbihSoundMilestone)
                                    }
                                )

                                4 -> RemindersScreen(
                                    state = appState,
                                    prayerList = prayerList,
                                    nextPrayer = nextPrayer,
                                    salawatCountdownText = salawatCountdownText,
                                    onSelectCity = { city ->
                                        appState = appState.copy(
                                            cityId = city.id,
                                            hasCustomCoords = false,
                                            methodId = city.defaultMethod.id
                                        )
                                    },
                                    onSelectMethod = { m ->
                                        appState = appState.copy(methodId = m.id)
                                    },
                                    onDetectGps = {
                                        if (ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION)
                                            == PackageManager.PERMISSION_GRANTED
                                        ) {
                                            detectLocation(context) { cLat, cLng, cTz ->
                                                appState = appState.copy(
                                                    hasCustomCoords = true,
                                                    customLat = cLat,
                                                    customLng = cLng,
                                                    customTz = cTz,
                                                    customLabel = "موقعي الحالي (GPS)"
                                                )
                                            }
                                        } else {
                                            locationPermissionLauncher.launch(Manifest.permission.ACCESS_FINE_LOCATION)
                                        }
                                    },
                                    onTogglePrayer = { pKey ->
                                        val cur = appState.enabledPrayers[pKey] ?: true
                                        appState = appState.copy(
                                            enabledPrayers = appState.enabledPrayers + (pKey to !cur)
                                        )
                                    },
                                    onSetPrayerTone = { pKey, toneId ->
                                        appState = appState.copy(
                                            prayerTones = appState.prayerTones + (pKey to toneId)
                                        )
                                    },
                                    onTogglePrayerSound = {
                                        appState = appState.copy(
                                            prayerSoundEnabled = !appState.prayerSoundEnabled
                                        )
                                    },
                                    onPreviewPrayerTone = { toneId ->
                                        PrayerTonePlayer.playToneAsync(toneId)
                                    },
                                    onSetPreMinutes = { mins ->
                                        appState = appState.copy(prePrayerMinutes = mins)
                                    },
                                    onTestPrayerAlert = {
                                        val targetKey = if (nextPrayer.key.isObligatory) nextPrayer.key else PrayerKey.DHUHR
                                        val toneId = appState.prayerTones[targetKey] ?: PrayerTone.defaultFor(targetKey).id
                                        ReminderScheduler.showImmediateNotification(
                                            context,
                                            ReminderScheduler.TYPE_PRAYER,
                                            "حان الآن موعد صلاة ${targetKey.nameAr}",
                                            "حَيَّ عَلَى الصَّلَاةِ — حسب توقيت ${appState.currentLocationName()}",
                                            toneId
                                        )
                                    },
                                    onToggleSalawat = {
                                        val nextEnabled = !appState.salawatEnabled
                                        appState = appState.copy(
                                            salawatEnabled = nextEnabled,
                                            nextSalawatAtMillis = System.currentTimeMillis() + appState.salawatIntervalMins * 60_000L
                                        )
                                    },
                                    onSetSalawatInterval = { mins ->
                                        appState = appState.copy(
                                            salawatIntervalMins = mins,
                                            nextSalawatAtMillis = System.currentTimeMillis() + mins * 60_000L
                                        )
                                    },
                                    onIncrementSalawat = {
                                        appState = appState.copy(salawatCountToday = appState.salawatCountToday + 1)
                                    },
                                    onResetSalawat = {
                                        appState = appState.copy(salawatCountToday = 0)
                                    },
                                    onTestSalawatAlert = {
                                        val formula = SALAWAT_FORMULAS.random()
                                        ReminderScheduler.showImmediateNotification(
                                            context,
                                            ReminderScheduler.TYPE_SALAWAT,
                                            "ذكّرني · تذكير الساعة بالصلاة على النبي ﷺ",
                                            formula.text
                                        )
                                    },
                                    onToggleAdhkarReminder = { period ->
                                        appState = if (period == AdhkarPeriod.SABAH) {
                                            appState.copy(adhkarSabahEnabled = !appState.adhkarSabahEnabled)
                                        } else {
                                            appState.copy(adhkarMasaEnabled = !appState.adhkarMasaEnabled)
                                        }
                                    },
                                    onTestAdhkarAlert = { period ->
                                        val isSabah = period == AdhkarPeriod.SABAH
                                        ReminderScheduler.showImmediateNotification(
                                            context,
                                            if (isSabah) ReminderScheduler.TYPE_ADHKAR_SABAH else ReminderScheduler.TYPE_ADHKAR_MASA,
                                            if (isSabah) "ذكّرني · موعد أذكار الصباح" else "ذكّرني · موعد أذكار المساء",
                                            if (isSabah) "أصبحنا وأصبح الملك لله — حان وقت أذكار الصباح." else "أمسينا وأمسى الملك لله — حان وقت أذكار المساء."
                                        )
                                    }
                                )
                            }
                        }
                    }

                    if (showSettingsDialog) {
                        SettingsDialog(
                            state = appState,
                            onDismiss = { showSettingsDialog = false },
                            onToggleDark = { appState = appState.copy(isDark = !appState.isDark) },
                            onToggleSalawat = {
                                appState = appState.copy(
                                    salawatEnabled = !appState.salawatEnabled,
                                    nextSalawatAtMillis = System.currentTimeMillis() + appState.salawatIntervalMins * 60_000L
                                )
                            },
                            onToggleAdhkar = {
                                val next = !(appState.adhkarSabahEnabled && appState.adhkarMasaEnabled)
                                appState = appState.copy(
                                    adhkarSabahEnabled = next,
                                    adhkarMasaEnabled = next
                                )
                            },
                            onOpenReminders = {
                                showSettingsDialog = false
                                selectedTab = 4
                            }
                        )
                    }
                }
            }
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        player.releasePlayer()
    }

    @SuppressLint("MissingPermission")
    private fun detectLocation(context: Context, onFound: (Double, Double, Double) -> Unit) {
        val lm = context.getSystemService(Context.LOCATION_SERVICE) as LocationManager
        val loc = lm.getLastKnownLocation(LocationManager.GPS_PROVIDER)
            ?: lm.getLastKnownLocation(LocationManager.NETWORK_PROVIDER)
        if (loc != null) {
            val tzHours = TimeZone.getDefault().rawOffset / 3600_000.0
            onFound(loc.latitude, loc.longitude, tzHours)
            Toast.makeText(context, "تم تحديد موقعك بنجاح", Toast.LENGTH_SHORT).show()
        } else {
            Toast.makeText(context, "تعذر قراءة الموقع، اختر أقرب مدينة", Toast.LENGTH_SHORT).show()
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun TopBarHeader(
    isDark: Boolean,
    onToggleDark: () -> Unit,
    onOpenSettings: () -> Unit,
    onOpenReminders: () -> Unit
) {
    TopAppBar(
        title = {
            Text(
                text = "ذكّرني",
                fontWeight = FontWeight.Bold,
                fontSize = 22.sp,
                color = MaterialTheme.colorScheme.primary
            )
        },
        actions = {
            IconButton(onClick = onToggleDark) {
                Icon(
                    if (isDark) Icons.Default.LightMode else Icons.Default.DarkMode,
                    contentDescription = "تبديل المظهر"
                )
            }
            IconButton(onClick = onOpenSettings) {
                Icon(
                    Icons.Default.Settings,
                    contentDescription = "الإعدادات"
                )
            }
            FilledTonalButton(
                onClick = onOpenReminders,
                shape = RoundedCornerShape(10.dp),
                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                modifier = Modifier.padding(end = 8.dp)
            ) {
                Icon(Icons.Default.Notifications, contentDescription = null, modifier = Modifier.size(16.dp))
                Spacer(modifier = Modifier.width(4.dp))
                Text("التنبيهات", fontSize = 12.sp)
            }
        }
    )
}

@Composable
private fun SettingsDialog(
    state: AppState,
    onDismiss: () -> Unit,
    onToggleDark: () -> Unit,
    onToggleSalawat: () -> Unit,
    onToggleAdhkar: () -> Unit,
    onOpenReminders: () -> Unit
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Icon(Icons.Default.Settings, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                Text("الإعدادات", fontWeight = FontWeight.Bold)
            }
        },
        text = {
            Column(
                modifier = Modifier.verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("الوضع الليلي للقراءة", fontSize = 14.sp)
                    Switch(checked = state.isDark, onCheckedChange = { onToggleDark() })
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("التذكير بالصلاة على النبي ﷺ", fontSize = 14.sp)
                    Switch(checked = state.salawatEnabled, onCheckedChange = { onToggleSalawat() })
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("تذكير أذكار الصباح والمساء", fontSize = 14.sp)
                    Switch(
                        checked = state.adhkarSabahEnabled || state.adhkarMasaEnabled,
                        onCheckedChange = { onToggleAdhkar() }
                    )
                }
                OutlinedButton(
                    onClick = onOpenReminders,
                    shape = RoundedCornerShape(10.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("فتح إعدادات المواقيت والمدينة")
                }

                AboutAppSectionCard()
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss) { Text("إغلاق") }
        }
    )
}

@Composable
private fun PersistentAudioBar(
    playerState: PlayerUiState,
    onTogglePlay: () -> Unit,
    onPrevSurah: () -> Unit,
    onNextSurah: () -> Unit,
    onClose: () -> Unit
) {
    val reciter = playerState.reciter ?: return
    val surahName = SURAHS.find { it.id == playerState.surahId }?.name ?: ""
    Surface(
        color = MaterialTheme.colorScheme.surface,
        tonalElevation = 3.dp,
        modifier = Modifier
            .fillMaxWidth()
            .border(1.dp, MaterialTheme.colorScheme.outline)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = "سورة $surahName · ${reciter.name}",
                    fontWeight = FontWeight.Bold,
                    fontSize = 13.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Text(
                    text = when {
                        playerState.hasError -> "تعذر تشغيل الصوت"
                        playerState.isLoading -> "جاري التحميل..."
                        else -> playerState.note ?: reciter.riwaya
                    },
                    fontSize = 11.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = onPrevSurah) {
                    Icon(Icons.Default.SkipNext, contentDescription = "السابقة")
                }
                IconButton(
                    onClick = onTogglePlay,
                    colors = IconButtonDefaults.iconButtonColors(
                        containerColor = MaterialTheme.colorScheme.primary,
                        contentColor = Color.White
                    )
                ) {
                    if (playerState.isLoading) {
                        CircularProgressIndicator(modifier = Modifier.size(18.dp), color = Color.White, strokeWidth = 2.dp)
                    } else {
                        Icon(
                            if (playerState.isPlaying) Icons.Default.Pause else Icons.Default.PlayArrow,
                            contentDescription = "تشغيل"
                        )
                    }
                }
                IconButton(onClick = onNextSurah) {
                    Icon(Icons.Default.SkipPrevious, contentDescription = "التالية")
                }
                IconButton(onClick = onClose) {
                    Icon(Icons.Default.Close, contentDescription = "إغلاق")
                }
            }
        }
    }
}
