import { useState } from 'react';
import {
  Check,
  Cpu,
  Eye,
  EyeOff,
  FileText,
  Globe,
  KeyRound,
  Map,
  RotateCcw,
  Save,
  Sliders,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function SettingsPage() {
  const { settings, updateSettings, resetSettings, language, setLanguage, theme, setTheme } =
    useApp();
  const isAr = language === 'ar';

  const [username, setUsername] = useState(settings.username);
  const [email, setEmail] = useState(settings.email);
  const [accountSaved, setAccountSaved] = useState(false);

  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [pwMessage, setPwMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(
    null
  );

  const [resetSaved, setResetSaved] = useState(false);

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({ username: username.trim() || settings.username, email: email.trim() || settings.email });
    setAccountSaved(true);
    window.setTimeout(() => setAccountSaved(false), 2600);
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPw) {
      setPwMessage({
        type: 'error',
        text: isAr ? 'يرجى إدخال كلمة المرور الحالية.' : 'Please enter your current password.',
      });
      return;
    }
    if (newPw.length < 8) {
      setPwMessage({
        type: 'error',
        text: isAr
          ? 'يجب أن تكون كلمة المرور الجديدة 8 أحرف على الأقل.'
          : 'New password must be at least 8 characters.',
      });
      return;
    }
    setCurrentPw('');
    setNewPw('');
    setPwMessage({
      type: 'success',
      text: isAr ? 'تم تحديث كلمة المرور بنجاح.' : 'Password updated successfully.',
    });
    window.setTimeout(() => setPwMessage(null), 3000);
  };

  const handleReset = () => {
    resetSettings();
    setUsername('satellite_admin');
    setEmail('admin@satelliteproject.com');
    setResetSaved(true);
    window.setTimeout(() => setResetSaved(false), 2600);
  };

  const systemModules = [
    {
      kicker: isAr ? 'محرك الذكاء الاصطناعي' : 'AI ENGINE',
      title: isAr ? 'كشف تغيرات الذكاء الاصطناعي' : 'AI Change Detection',
      desc: isAr ? 'نموذج Siamese U-Net' : 'Siamese U-Net model',
      icon: Cpu,
    },
    {
      kicker: isAr ? 'الخرائط' : 'MAPPING',
      title: isAr ? 'خرائط نظم المعلومات الجغرافية' : 'GIS Mapping',
      desc: isAr ? 'خريطة Leaflet التفاعلية' : 'Interactive Leaflet map',
      icon: Map,
    },
    {
      kicker: isAr ? 'التقارير' : 'REPORTING',
      title: isAr ? 'تقارير PDF' : 'PDF Reports',
      desc: isAr ? 'إنشاء تقارير ReportLab' : 'ReportLab report generation',
      icon: FileText,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-600 dark:text-sky-400">
          {isAr ? 'النظام' : 'SYSTEM'}
        </p>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {isAr ? 'الإعدادات' : 'Settings'}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {isAr
            ? 'إعداد وتكوين نظام تحليل صور الأقمار الصناعية.'
            : 'Configure the satellite analysis system.'}
        </p>
      </div>

      {/* Top 3 System Status Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {systemModules.map((mod) => {
          const Icon = mod.icon;
          return (
            <div
              key={mod.kicker}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0d1424]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-600 dark:border-blue-500/25 dark:bg-blue-500/10 dark:text-sky-400">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="inline-flex items-center rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 whitespace-nowrap dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300">
                  {isAr ? 'نشط' : 'Active'}
                </span>
              </div>
              <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                {mod.kicker}
              </p>
              <h2 className="mt-0.5 font-display text-base font-bold text-slate-900 dark:text-white">
                {mod.title}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{mod.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Map & Report Preferences */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Map Preferences */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0d1424] sm:p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <Sliders className="h-4 w-4 text-blue-600 dark:text-sky-400" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {isAr ? 'تفضيلات الخريطة' : 'Map Preferences'}
            </h2>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-medium">
              <label htmlFor="default-opacity" className="text-slate-700 dark:text-slate-300">
                {isAr ? 'شفافية الطبقة الافتراضية' : 'Default Overlay Transparency'}
              </label>
              <span className="font-mono font-bold text-blue-600 dark:text-sky-400 tabular-nums">
                {settings.defaultOverlayOpacity}%
              </span>
            </div>
            <input
              id="default-opacity"
              type="range"
              min={0}
              max={100}
              value={settings.defaultOverlayOpacity}
              onChange={(e) => updateSettings({ defaultOverlayOpacity: Number(e.target.value) })}
              className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-blue-600 dark:bg-slate-700"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isAr
                ? 'يُطبق تلقائياً على خريطة التغير في صفحة التحليل الجديد ومعاينة التقارير.'
                : 'Applied automatically to the AI Change Map overlay and PDF report previews.'}
            </p>
          </div>
        </section>

        {/* Report Preferences */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0d1424] sm:p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <FileText className="h-4 w-4 text-blue-600 dark:text-sky-400" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {isAr ? 'تفضيلات التقارير' : 'Report Preferences'}
            </h2>
          </div>
          <div className="space-y-3">
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-200">
              <input
                type="checkbox"
                checked={settings.includeBeforeAfter}
                onChange={(e) => updateSettings({ includeBeforeAfter: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="font-medium">
                {isAr ? 'صور قبل / بعد' : 'Before/After Images'}
              </span>
            </label>
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-200">
              <input
                type="checkbox"
                checked={settings.includeChangeMap}
                onChange={(e) => updateSettings({ includeChangeMap: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="font-medium">
                {isAr ? 'خريطة تغير الذكاء الاصطناعي' : 'AI Change Map'}
              </span>
            </label>
          </div>
        </section>
      </div>

      {/* Account Settings & Password */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Account Settings */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0d1424] sm:p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <User className="h-4 w-4 text-blue-600 dark:text-sky-400" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {isAr ? 'إعدادات الحساب' : 'Account Settings'}
            </h2>
          </div>
          <form onSubmit={handleSaveAccount} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="settings-username"
                className="text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {isAr ? 'اسم المستخدم' : 'Username'}
              </label>
              <input
                id="settings-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="settings-email"
                className="text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {isAr ? 'البريد الإلكتروني' : 'Email Address'}
              </label>
              <input
                id="settings-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
              >
                <Save className="h-3.5 w-3.5" />
                {isAr ? 'حفظ بيانات الحساب' : 'Save Account Details'}
              </button>
              {accountSaved && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <Check className="h-3.5 w-3.5" />
                  {isAr ? 'تم الحفظ' : 'Saved'}
                </span>
              )}
            </div>
          </form>
        </section>

        {/* Change Password */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0d1424] sm:p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <KeyRound className="h-4 w-4 text-blue-600 dark:text-sky-400" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {isAr ? 'تغيير كلمة المرور' : 'Change Password'}
            </h2>
          </div>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="current-pw"
                className="text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {isAr ? 'كلمة المرور الحالية' : 'Current Password'}
              </label>
              <div className="relative">
                <input
                  id="current-pw"
                  type={showCurrent ? 'text' : 'password'}
                  value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 ps-3.5 pe-10 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((p) => !p)}
                  className="absolute inset-y-0 end-2.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  aria-label="Toggle current password visibility"
                >
                  {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="new-pw"
                className="text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {isAr ? 'كلمة المرور الجديدة (8 أحرف على الأقل)' : 'New Password (min 8 chars)'}
              </label>
              <div className="relative">
                <input
                  id="new-pw"
                  type={showNew ? 'text' : 'password'}
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 ps-3.5 pe-10 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((p) => !p)}
                  className="absolute inset-y-0 end-2.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  aria-label="Toggle new password visibility"
                >
                  {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
              >
                {isAr ? 'تغيير كلمة المرور' : 'Change Password'}
              </button>
              {pwMessage && (
                <span
                  className={`text-xs font-semibold ${
                    pwMessage.type === 'success'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {pwMessage.text}
                </span>
              )}
            </div>
          </form>
        </section>
      </div>

      {/* Language & Appearance + Reset */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0d1424] sm:p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <Globe className="h-4 w-4 text-blue-600 dark:text-sky-400" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {isAr ? 'اللغة والمظهر' : 'Language & Appearance'}
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="settings-lang"
                className="text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {isAr ? 'اللغة' : 'Language'}
              </label>
              <select
                id="settings-lang"
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'en' | 'ar')}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="en">English</option>
                <option value="ar">العربية</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="settings-theme"
                className="text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {isAr ? 'المظهر' : 'Appearance'}
              </label>
              <select
                id="settings-theme"
                value={theme}
                onChange={(e) => setTheme(e.target.value as 'light' | 'dark')}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="light">{isAr ? 'الوضع الفاتح' : 'Light Mode'}</option>
                <option value="dark">{isAr ? 'الوضع الداكن' : 'Dark Mode'}</option>
              </select>
            </div>
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0d1424] sm:p-6">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {isAr ? 'حفظ وإعادة ضبط الإعدادات' : 'Save & Reset Settings'}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {isAr
                ? 'يتم حفظ تفضيلات الخريطة والتقارير تلقائياً. استخدم الزر أدناه للعودة للقيم الافتراضية.'
                : 'Map and report preferences save automatically. Reset below to restore factory defaults.'}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {isAr ? 'إعادة ضبط للإعدادات الافتراضية' : 'Reset to Default Settings'}
            </button>
            {resetSaved && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <Check className="h-3.5 w-3.5" />
                {isAr ? 'تمت إعادة الضبط' : 'Defaults restored'}
              </span>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
