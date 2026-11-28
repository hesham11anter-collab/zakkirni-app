import React from 'react';
import {
  Bell,
  Book,
  Code2,
  Compass,
  Info,
  Moon,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { AdhkarReminderSettings, AppTab } from './HomeView';
import { SalawatSettings } from './RemindersView';

export const AboutAppCard: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  return (
    <section
      aria-label="حول التطبيق"
      className={`bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 rounded-2xl ${
        compact ? 'p-5' : 'p-6'
      } space-y-4`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-stone-100 dark:border-stone-800 pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#14532D]/10 dark:bg-[#D97706]/15 flex items-center justify-center text-[#14532D] dark:text-[#FCD34D] shrink-0">
            <Info className="w-4.5 h-4.5" />
          </div>
          <div>
            <h3 className="font-editorial text-xl font-bold text-stone-900 dark:text-stone-50">
              حول التطبيق
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              ذكّرني · رفيقك للقرآن الكريم والأذكار والمواقيت
            </p>
          </div>
        </div>
        <span className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-300">
          الإصدار ١.٠
        </span>
      </div>

      {/* Developer Highlight Card */}
      <div className="p-4 sm:p-5 rounded-xl bg-[#F9F6F0] dark:bg-[#0D1110] border border-[#14532D]/20 dark:border-[#D97706]/30 space-y-3">
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-xl bg-[#14532D] dark:bg-[#D97706] text-white flex items-center justify-center shadow-xs shrink-0"
            aria-hidden="true"
          >
            <Code2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-stone-500 dark:text-stone-400">
              تم تطوير التطبيق بواسطة
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="font-editorial text-2xl font-bold text-[#14532D] dark:text-[#FCD34D] tracking-wide">
                هشام عنتر
              </span>
            </div>
          </div>
        </div>

        <div className="pt-2.5 border-t border-stone-200/80 dark:border-stone-800 space-y-1">
          <p className="text-sm font-medium text-stone-800 dark:text-stone-200">
            تم تطوير التطبيق بواسطة هشام عنتر
          </p>
          <p className="text-xs font-semibold text-stone-600 dark:text-stone-300">
            صاحب ومطور تطبيق ذكّرني © 2026
          </p>
        </div>
      </div>
    </section>
  );
};

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
  onToggleDark: () => void;
  salawatSettings: SalawatSettings;
  onUpdateSalawatSettings: (patch: Partial<SalawatSettings>) => void;
  adhkarSettings: AdhkarReminderSettings;
  onUpdateAdhkarSettings: (patch: Partial<AdhkarReminderSettings>) => void;
  onNavigate: (tab: AppTab) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  isDark,
  onToggleDark,
  salawatSettings,
  onUpdateSalawatSettings,
  adhkarSettings,
  onUpdateAdhkarSettings,
  onNavigate,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={onClose}
    >
      <div
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[88vh] overflow-y-auto bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-800 rounded-2xl shadow-2xl p-5 sm:p-6 space-y-5"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#14532D] dark:bg-[#D97706] text-white flex items-center justify-center">
              <Settings className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2
                id="settings-modal-title"
                className="font-editorial text-2xl font-bold text-stone-900 dark:text-stone-50"
              >
                الإعدادات
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                تخصيص المظهر والتذكيرات ومعلومات التطبيق
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الإعدادات"
            className="p-2 rounded-xl text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-200/70 dark:hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Appearance & Reminders Controls */}
        <div className="bg-white dark:bg-[#151B19] border border-stone-200 dark:border-stone-800 rounded-2xl divide-y divide-stone-100 dark:divide-stone-800">
          {/* Theme */}
          <div className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {isDark ? (
                <Moon className="w-4.5 h-4.5 text-[#FCD34D]" />
              ) : (
                <Sun className="w-4.5 h-4.5 text-[#14532D]" />
              )}
              <div>
                <div className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                  مظهر القراءة
                </div>
                <div className="text-xs text-stone-500 dark:text-stone-400">
                  {isDark ? 'وضع القراءة الليلي' : 'وضع الورق النهاري'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleDark}
              className="px-3.5 py-2 text-xs font-medium rounded-xl bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              {isDark ? 'الوضع النهاري' : 'الوضع الليلي'}
            </button>
          </div>

          {/* Hourly Salawat */}
          <div className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Bell className="w-4.5 h-4.5 text-[#14532D] dark:text-[#FCD34D]" />
              <div>
                <div className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                  التذكير بالصلاة على النبي ﷺ
                </div>
                <div className="text-xs text-stone-500 dark:text-stone-400">
                  تذكير دوري كل ساعة
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateSalawatSettings({ enabled: !salawatSettings.enabled })
              }
              className={`px-3.5 py-2 text-xs font-medium rounded-xl transition-colors ${
                salawatSettings.enabled
                  ? 'bg-[#14532D] dark:bg-[#D97706] text-white'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300'
              }`}
            >
              {salawatSettings.enabled ? 'مفعّل' : 'متوقف'}
            </button>
          </div>

          {/* Morning & Evening Adhkar */}
          <div className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Book className="w-4.5 h-4.5 text-[#14532D] dark:text-[#FCD34D]" />
              <div>
                <div className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                  تذكير أذكار الصباح والمساء
                </div>
                <div className="text-xs text-stone-500 dark:text-stone-400">
                  الصباح {adhkarSettings.sabahTime} · المساء {adhkarSettings.masaTime}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = !(adhkarSettings.sabahEnabled && adhkarSettings.masaEnabled);
                onUpdateAdhkarSettings({
                  sabahEnabled: next,
                  masaEnabled: next,
                });
              }}
              className={`px-3.5 py-2 text-xs font-medium rounded-xl transition-colors ${
                adhkarSettings.sabahEnabled || adhkarSettings.masaEnabled
                  ? 'bg-[#14532D] dark:bg-[#D97706] text-white'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300'
              }`}
            >
              {adhkarSettings.sabahEnabled || adhkarSettings.masaEnabled
                ? 'مفعّل'
                : 'متوقف'}
            </button>
          </div>

          {/* Full Reminders Shortcut */}
          <div className="p-4">
            <button
              type="button"
              onClick={() => {
                onNavigate('reminders');
                onClose();
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-[#F9F6F0] dark:bg-[#0D1110] border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-medium text-stone-800 dark:text-stone-200 transition-colors flex items-center justify-center gap-2"
            >
              <Compass className="w-4 h-4 text-[#14532D] dark:text-[#FCD34D]" />
              <span>فتح إعدادات المواقيت والمدينة كاملة</span>
            </button>
          </div>
        </div>

        {/* About App Section inside Settings */}
        <AboutAppCard compact />
      </div>
    </div>
  );
};
