# ProGuard / R8 keep rules for ذكّرني (Zakkirni)
-keepattributes *Annotation*
-keep class com.zakkirni.app.notifications.** { *; }
-keep class com.zakkirni.app.data.** { *; }
-keep class com.zakkirni.app.state.** { *; }
-dontwarn kotlinx.coroutines.**
