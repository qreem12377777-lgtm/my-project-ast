import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Mail,
  Moon,
  Sun,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ASSETS } from '../../data/initialData';

export function AuthScreens() {
  const { route, setRoute, language, setLanguage, theme, toggleTheme, login } = useApp();
  const isAr = language === 'ar';

  const [identifier, setIdentifier] = useState('satellite_admin');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('aisat2026');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim()) {
      setError(isAr ? 'يرجى إدخال اسم المستخدم أو البريد الإلكتروني.' : 'Please enter your username or email.');
      return;
    }
    if (password.trim().length < 4) {
      setError(isAr ? 'كلمة المرور يجب أن تكون 4 أحرف على الأقل.' : 'Password must be at least 4 characters.');
      return;
    }
    login(identifier.trim());
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!username.trim()) {
      setError(isAr ? 'اسم المستخدم مطلوب.' : 'Username is required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(isAr ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.');
      return;
    }
    if (password.trim().length < 6) {
      setError(isAr ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.' : 'Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError(isAr ? 'كلمتا المرور غير متطابقتين.' : 'Passwords do not match.');
      return;
    }
    login(email.trim(), username.trim());
  };

  const handleForgot = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(isAr ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.');
      return;
    }
    setResetSent(true);
  };

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.trim().length < 6) {
      setError(isAr ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.' : 'Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError(isAr ? 'كلمتا المرور غير متطابقتين.' : 'Passwords do not match.');
      return;
    }
    setResetDone(true);
  };

  const switchRoute = (next: 'login' | 'register' | 'forgot-password' | 'reset-password') => {
    setError('');
    setResetSent(false);
    setResetDone(false);
    setRoute(next);
  };

  const inputCls =
    'w-full rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/80 dark:bg-slate-950/55 text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 text-sm py-3 ps-10 pe-10 focus:outline-none focus:bg-white dark:focus:bg-slate-950/80 focus:border-sky-500 dark:focus:border-sky-400 focus:ring-2 focus:ring-sky-500/25 transition-all';

  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-hidden bg-[#040a16] text-white">
      {/* Full-page living orbital Earth background */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <img
          src={ASSETS.authOrbitalEarth}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-95 animate-auth-drift"
        />
        <div
          className="absolute inset-0 animate-horizon-glow"
          style={{
            background:
              'radial-gradient(ellipse 75% 48% at 50% 52%, rgba(56, 189, 248, 0.22) 0%, rgba(37, 99, 235, 0.1) 48%, transparent 76%)',
          }}
        />
        <div className="absolute inset-0 orbital-dot-grid opacity-30" />
        {/* Balanced cosmic vignette so both hero copy and glass auth card stay crystal clear */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(4, 10, 22, 0.62) 0%, rgba(4, 10, 22, 0.24) 44%, rgba(4, 10, 22, 0.56) 100%), linear-gradient(180deg, rgba(4, 10, 22, 0.58) 0%, rgba(4, 10, 22, 0.15) 45%, rgba(4, 10, 22, 0.72) 100%)',
          }}
        />
      </div>

      {/* Full-width top navigation bar */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-10 pt-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => setRoute('landing')}
            className="text-start cursor-pointer"
          >
            <div className="font-display text-2xl font-bold tracking-tight text-white">AI SAT</div>
            <div className="text-[11px] font-medium tracking-[0.14em] text-sky-300/90 hidden sm:block">
              {isAr ? 'رصد الأرض الذكي' : 'Intelligent Earth Observation'}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setRoute('landing')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 bg-white/6 hover:bg-white/12 backdrop-blur-md text-xs font-medium text-slate-100 transition-colors cursor-pointer"
          >
            <ArrowLeft className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
            <span>{isAr ? 'الرئيسية' : 'Home'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/20 bg-slate-950/35 hover:bg-slate-950/55 backdrop-blur-md text-xs font-medium text-slate-100 transition-colors cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{language === 'en' ? 'العربية' : 'English'}</span>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-white/20 bg-slate-950/35 hover:bg-slate-950/55 backdrop-blur-md text-slate-100 transition-colors cursor-pointer"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main content floating seamlessly over the full-screen Earth horizon */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-6 sm:px-10 py-10 flex items-center">
        <div className="w-full grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left editorial headline directly over orbital Earth */}
          <div className="hidden lg:block lg:col-span-6 xl:col-span-7 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300 drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
              {isAr ? 'كشف التغيرات في صور الأقمار الصناعية' : 'Satellite Image Change Detection'}
            </p>
            <h2 className="font-display text-5xl xl:text-6xl font-bold tracking-tight text-white leading-[1.08] drop-shadow-[0_6px_28px_rgba(0,0,0,0.6)]">
              {isAr ? 'افهم كوكبنا المتغيّر.' : 'Understand Our Changing Planet.'}
            </h2>
            <p className="text-base text-slate-100/90 max-w-md leading-relaxed drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)]">
              {isAr
                ? 'اكتشف تغيرات الأرض من خلال التحليل الذكي لصور الأقمار الصناعية.'
                : "Discover Earth's changes through intelligent satellite image analysis."}
            </p>
          </div>

          {/* Right frosted-glass auth card revealing Earth behind it */}
          <div className="lg:col-span-6 xl:col-span-5 flex justify-center lg:justify-end">
            <div className="w-full max-w-[430px] rounded-2xl border border-white/35 dark:border-white/15 bg-white/82 dark:bg-[#071326]/66 backdrop-blur-xl shadow-2xl shadow-black/45 p-7 sm:p-9 text-slate-900 dark:text-slate-100">
          {route === 'login' && (
            <>
              <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {isAr ? 'مرحباً بعودتك!' : 'Welcome Back!'}
              </h1>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                {isAr ? 'سجّل الدخول للوصول إلى لوحة التحكم.' : 'Sign in to access your dashboard.'}
              </p>

              <form onSubmit={handleLogin} className="mt-8 space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {isAr ? 'اسم المستخدم أو البريد الإلكتروني' : 'Username or Email'}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
                    <input
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder={isAr ? 'أدخل اسم المستخدم أو البريد' : 'Enter your username or email'}
                      className={inputCls}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {isAr ? 'كلمة المرور' : 'Password'}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={isAr ? 'أدخل كلمة المرور' : 'Enter your password'}
                      className={inputCls}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 absolute top-1/2 -translate-y-1/2 end-3 cursor-pointer"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <label className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded accent-blue-600"
                    />
                    <span>{isAr ? 'تذكرني' : 'Remember me'}</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => switchRoute('forgot-password')}
                    className="font-semibold text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    {isAr ? 'نسيت كلمة المرور؟' : 'Forgot password?'}
                  </button>
                </div>

                {error && (
                  <p className="text-xs text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 text-white text-sm font-semibold shadow-md shadow-blue-600/20 transition-all cursor-pointer"
                >
                  {isAr ? 'تسجيل الدخول' : 'Sign In'}
                </button>
              </form>

              <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
                {isAr ? 'ليس لديك حساب؟ ' : "Don't have an account? "}
                <button
                  type="button"
                  onClick={() => switchRoute('register')}
                  className="font-semibold text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  {isAr ? 'إنشاء حساب' : 'Create Account'}
                </button>
              </p>
            </>
          )}

          {route === 'register' && (
            <>
              <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {isAr ? 'إنشاء حساب جديد' : 'Create Account'}
              </h1>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                {isAr ? 'ابدأ استخدام نظام AI SAT للتحليل الفضائي.' : 'Start analyzing satellite changes with AI SAT.'}
              </p>

              <form onSubmit={handleRegister} className="mt-7 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {isAr ? 'اسم المستخدم' : 'Username'}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="student_name"
                      className={inputCls}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {isAr ? 'البريد الإلكتروني' : 'Email'}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className={inputCls}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {isAr ? 'كلمة المرور' : 'Password'}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={inputCls}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="p-1 text-slate-400 absolute top-1/2 -translate-y-1/2 end-3 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {isAr ? 'تأكيد كلمة المرور' : 'Confirm Password'}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={inputCls}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((s) => !s)}
                      className="p-1 text-slate-400 absolute top-1/2 -translate-y-1/2 end-3 cursor-pointer"
                    >
                      {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <p className="text-xs text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 text-white text-sm font-semibold shadow-md transition-all cursor-pointer"
                >
                  {isAr ? 'إنشاء الحساب' : 'Create Account'}
                </button>
              </form>

              <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
                {isAr ? 'لديك حساب بالفعل؟ ' : 'Already have an account? '}
                <button
                  type="button"
                  onClick={() => switchRoute('login')}
                  className="font-semibold text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  {isAr ? 'تسجيل الدخول' : 'Sign In'}
                </button>
              </p>
            </>
          )}

          {route === 'forgot-password' && (
            <>
              <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {isAr ? 'نسيت كلمة المرور' : 'Forgot Password'}
              </h1>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                {isAr ? 'أدخل بريدك الإلكتروني لإعادة تعيين كلمة المرور.' : 'Enter your email address to reset your password.'}
              </p>

              {resetSent ? (
                <div className="mt-7 space-y-4">
                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-sm flex gap-3 items-start">
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                    <span>
                      {isAr
                        ? 'تم تجهيز رابط إعادة تعيين كلمة المرور لحسابك.'
                        : 'A password reset link has been prepared for your account.'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPassword('');
                      setConfirmPassword('');
                      switchRoute('reset-password');
                    }}
                    className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold cursor-pointer"
                  >
                    {isAr ? 'تعيين كلمة مرور جديدة' : 'Continue to Password Reset'}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgot} className="mt-7 space-y-5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {isAr ? 'البريد الإلكتروني' : 'Email Address'}
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@satelliteproject.com"
                        className={inputCls}
                        required
                      />
                    </div>
                  </div>
                  {error && (
                    <p className="text-xs text-rose-600 bg-rose-500/10 rounded-lg px-3 py-2">{error}</p>
                  )}
                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 text-white text-sm font-semibold cursor-pointer"
                  >
                    {isAr ? 'إرسال رابط الاستعادة' : 'Send Reset Link'}
                  </button>
                </form>
              )}

              <p className="mt-6 text-center text-xs">
                <button
                  type="button"
                  onClick={() => switchRoute('login')}
                  className="font-semibold text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  {isAr ? 'العودة لتسجيل الدخول' : 'Back to Sign In'}
                </button>
              </p>
            </>
          )}

          {route === 'reset-password' && (
            <>
              <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {isAr ? 'إعادة تعيين كلمة المرور' : 'Reset Password'}
              </h1>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                {isAr ? 'أدخل كلمة مرورك الجديدة.' : 'Enter your new password below.'}
              </p>

              {resetDone ? (
                <div className="mt-7 space-y-4">
                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-sm flex gap-3 items-start">
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                    <span>{isAr ? 'تم تحديث كلمة المرور بنجاح.' : 'Password updated successfully.'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => switchRoute('login')}
                    className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold cursor-pointer"
                  >
                    {isAr ? 'تسجيل الدخول' : 'Sign In'}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleReset} className="mt-7 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {isAr ? 'كلمة المرور الجديدة' : 'New Password'}
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className={inputCls}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {isAr ? 'تأكيد كلمة المرور' : 'Confirm Password'}
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
                      <input
                        type={showConfirm ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className={inputCls}
                        required
                      />
                    </div>
                  </div>
                  {error && (
                    <p className="text-xs text-rose-600 bg-rose-500/10 rounded-lg px-3 py-2">{error}</p>
                  )}
                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 text-white text-sm font-semibold cursor-pointer"
                  >
                    {isAr ? 'تحديث كلمة المرور' : 'Update Password'}
                  </button>
                </form>
              )}
            </>
          )}
            </div>
          </div>
        </div>
      </main>

      {/* Subtle full-width footer */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-10 pb-6 flex flex-wrap items-center justify-between gap-3 text-[11px] tracking-[0.14em] text-slate-300/80">
        <span>{isAr ? 'رصد الأرض بالذكاء الاصطناعي' : 'AI-Powered Earth Observation'}</span>
        <span>© {new Date().getFullYear()} AI SAT</span>
      </footer>
    </div>
  );
}
