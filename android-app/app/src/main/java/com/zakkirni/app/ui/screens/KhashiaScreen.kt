package com.zakkirni.app.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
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

@Composable
fun KhashiaScreen(
    playerState: PlayerUiState,
    onPlayTrack: (Reciter, Int, String?) -> Unit,
    onOpenSurahInMushaf: (Int) -> Unit
) {
    var selectedSchool by remember { mutableStateOf(ReciterSchool.ALL) }
    var searchQuery by remember { mutableStateOf("") }
    var explorerReciter by remember { mutableStateOf<Reciter?>(null) }

    val norm = normalizeArabic(searchQuery)
    val filteredReciters = remember(selectedSchool, norm) {
        KHASHIA_RECITERS.filter { r ->
            val matchSchool = selectedSchool == ReciterSchool.ALL || r.school == selectedSchool
            val matchQuery = norm.isEmpty() ||
                normalizeArabic(r.name).contains(norm) ||
                normalizeArabic(r.title).contains(norm) ||
                normalizeArabic(r.country).contains(norm)
            matchSchool && matchQuery
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Banner Header
        item {
            Card(
                shape = RoundedCornerShape(18.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(18.dp))
            ) {
                Box(modifier = Modifier.fillMaxWidth().height(170.dp)) {
                    Image(
                        painter = painterResource(id = R.drawable.khashia_recitations_banner),
                        contentDescription = "قسم القراءات الخاشعة",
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
                    Column(
                        modifier = Modifier
                            .align(Alignment.BottomStart)
                            .padding(16.dp)
                    ) {
                        Text(
                            text = "${toArabicDigits(KHASHIA_RECITERS.size)} قارئًا مشهورًا · تلاوات خاشعة ومؤثرة",
                            fontSize = 11.sp,
                            color = Color.White.copy(alpha = 0.85f)
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = "قسم القراءات الخاشعة",
                            fontSize = 24.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White
                        )
                    }
                }
            }
        }

        // Search + School Filters
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    placeholder = { Text("ابحث باسم القارئ أو الدولة...") },
                    leadingIcon = { Icon(Icons.Default.Search, contentDescription = null) },
                    singleLine = true,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth()
                )

                Row(
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    ReciterSchool.entries.forEach { school ->
                        FilterChip(
                            selected = selectedSchool == school,
                            onClick = { selectedSchool = school },
                            label = { Text(school.labelAr, fontSize = 12.sp) }
                        )
                    }
                }
            }
        }

        // 36 Reciters List
        items(filteredReciters, key = { it.id }) { reciter ->
            val isReciterPlaying = playerState.isPlaying && playerState.reciter?.id == reciter.id
            val firstHighlight = reciter.highlights.first()

            Surface(
                shape = RoundedCornerShape(16.dp),
                color = MaterialTheme.colorScheme.surface,
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(16.dp))
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        text = "${reciter.country} · ${reciter.riwaya}",
                        fontSize = 11.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Text(reciter.name, fontSize = 17.sp, fontWeight = FontWeight.Bold)
                    Text(reciter.title, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)

                    HorizontalDivider(color = MaterialTheme.colorScheme.outline)

                    reciter.highlights.forEach { h ->
                        val surah = SURAHS.find { it.id == h.surahId } ?: return@forEach
                        val active = playerState.reciter?.id == reciter.id && playerState.surahId == surah.id
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(10.dp))
                                .background(
                                    if (active) MaterialTheme.colorScheme.primary.copy(alpha = 0.1f)
                                    else Color.Transparent
                                )
                                .clickable { onPlayTrack(reciter, surah.id, h.note) }
                                .padding(horizontal = 8.dp, vertical = 8.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "سورة ${surah.name} — ${h.note}",
                                fontSize = 12.sp,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                                modifier = Modifier.weight(1f)
                            )
                            Icon(
                                if (active && playerState.isPlaying) Icons.Default.Pause else Icons.Default.PlayArrow,
                                contentDescription = "تشغيل",
                                modifier = Modifier.size(18.dp),
                                tint = MaterialTheme.colorScheme.primary
                            )
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Button(
                            onClick = { onPlayTrack(reciter, firstHighlight.surahId, firstHighlight.note) },
                            shape = RoundedCornerShape(10.dp)
                        ) {
                            Icon(
                                if (isReciterPlaying) Icons.Default.Pause else Icons.Default.PlayArrow,
                                contentDescription = null,
                                modifier = Modifier.size(16.dp)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(if (isReciterPlaying) "إيقاف" else "استماع سريع", fontSize = 12.sp)
                        }

                        OutlinedButton(
                            onClick = { explorerReciter = reciter },
                            shape = RoundedCornerShape(10.dp)
                        ) {
                            Text("كل السور", fontSize = 12.sp)
                        }
                    }
                }
            }
        }
    }

    // Reciter Full Surah Explorer Dialog
    explorerReciter?.let { reciter ->
        var surahSearch by remember { mutableStateOf("") }
        val surahNorm = normalizeArabic(surahSearch)
        val availSurahs = SURAHS.filter { s ->
            reciter.isSurahAvailable(s.id) &&
                (surahNorm.isEmpty() || normalizeArabic(s.name).contains(surahNorm))
        }

        AlertDialog(
            onDismissRequest = { explorerReciter = null },
            title = { Text("مصحف ${reciter.name}") },
            text = {
                Column(modifier = Modifier.height(420.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = surahSearch,
                        onValueChange = { surahSearch = it },
                        placeholder = { Text("ابحث عن سورة...") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    LazyColumn(modifier = Modifier.weight(1f)) {
                        items(availSurahs, key = { it.id }) { surah ->
                            val isPlayingThis = playerState.isPlaying &&
                                playerState.reciter?.id == reciter.id &&
                                playerState.surahId == surah.id
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clickable { onPlayTrack(reciter, surah.id, null) }
                                    .padding(vertical = 8.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text("${toArabicDigits(surah.id)}. سورة ${surah.name}", modifier = Modifier.weight(1f))
                                Row {
                                    IconButton(onClick = {
                                        explorerReciter = null
                                        onOpenSurahInMushaf(surah.id)
                                    }) {
                                        Icon(Icons.Default.MenuBook, contentDescription = "قراءة", modifier = Modifier.size(18.dp))
                                    }
                                    IconButton(onClick = { onPlayTrack(reciter, surah.id, null) }) {
                                        Icon(
                                            if (isPlayingThis) Icons.Default.Pause else Icons.Default.PlayArrow,
                                            contentDescription = "تشغيل",
                                            tint = MaterialTheme.colorScheme.primary
                                        )
                                    }
                                }
                            }
                            HorizontalDivider(color = MaterialTheme.colorScheme.outline)
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { explorerReciter = null }) { Text("إغلاق") }
            }
        )
    }
}
