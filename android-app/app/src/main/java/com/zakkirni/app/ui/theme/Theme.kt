package com.zakkirni.app.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val ParchmentBg = Color(0xFFF9F6F0)
val ParchmentCard = Color(0xFFFFFFFF)
val ParchmentBorder = Color(0xFFE7E5E4)
val EmeraldPrimary = Color(0xFF14532D)
val BronzeAccent = Color(0xFF854D0E)
val InkCharcoal = Color(0xFF1C1917)
val MutedStone = Color(0xFF78716C)

val NightBg = Color(0xFF0D1110)
val NightCard = Color(0xFF151B19)
val NightBorder = Color(0xFF292524)
val AmberGold = Color(0xFFD97706)
val SoftGoldText = Color(0xFFFCD34D)
val IvoryText = Color(0xFFF3EFE6)
val MutedIvory = Color(0xFFA8A29E)

private val ZakkirniLightColors = lightColorScheme(
    primary = EmeraldPrimary,
    onPrimary = Color.White,
    secondary = BronzeAccent,
    onSecondary = Color.White,
    background = ParchmentBg,
    onBackground = InkCharcoal,
    surface = ParchmentCard,
    onSurface = InkCharcoal,
    surfaceVariant = Color(0xFFF3EEE5),
    onSurfaceVariant = MutedStone,
    outline = ParchmentBorder
)

private val ZakkirniDarkColors = darkColorScheme(
    primary = AmberGold,
    onPrimary = Color.White,
    secondary = SoftGoldText,
    onSecondary = Color(0xFF1C1917),
    background = NightBg,
    onBackground = IvoryText,
    surface = NightCard,
    onSurface = IvoryText,
    surfaceVariant = Color(0xFF1E2623),
    onSurfaceVariant = MutedIvory,
    outline = NightBorder
)

@Composable
fun ZakkirniTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) ZakkirniDarkColors else ZakkirniLightColors
    MaterialTheme(
        colorScheme = colorScheme,
        content = content
    )
}
