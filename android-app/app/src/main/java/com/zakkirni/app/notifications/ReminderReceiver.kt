package com.zakkirni.app.notifications

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class ReminderReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val type = intent.getStringExtra(ReminderScheduler.EXTRA_TYPE) ?: ReminderScheduler.TYPE_SALAWAT
        val title = intent.getStringExtra(ReminderScheduler.EXTRA_TITLE) ?: "ذكّرني"
        val body = intent.getStringExtra(ReminderScheduler.EXTRA_BODY) ?: "اللهم صل وسلم على نبينا محمد ﷺ"
        val toneId = intent.getStringExtra(ReminderScheduler.EXTRA_TONE_ID)

        ReminderScheduler.showImmediateNotification(context, type, title, body, toneId)
        // Re-schedule next occurrence automatically
        ReminderScheduler.scheduleAll(context)
    }
}

class BootCompletedReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == Intent.ACTION_BOOT_COMPLETED ||
            intent.action == Intent.ACTION_MY_PACKAGE_REPLACED
        ) {
            ReminderScheduler.scheduleAll(context)
        }
    }
}
