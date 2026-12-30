import { ArrowRight, Globe, Moon, Satellite, Sun } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ASSETS } from '../../data/initialData';
import { OrbitalHeroScene } from './OrbitalHeroScene';

export function LandingPage() {
  const { setRoute, currentUser, language, setLanguage, theme, toggleTheme } = useApp();
  const isAr = language === 'ar';

  const handleEnter = () => {
    setRoute(currentUser ? 'dashboard' : 'login');
  };

  return (
    <div className="min-h-screen bg-[#060f22] text-slate-100 overflow-x-hidden">
      {/* Top Navbar — exact 3-zone structure from screenshot */}
      <header className="fixed top-0 inset-x-0 z-50 bg-[#060f22]/82 border-b border-white/8">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Brand */}
          <a
            href="#top"
            className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">
              AI
            </span>
            <span>AI SAT</span>
          </a>

          {/* Navigation links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <a href="#about" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              {isAr ? 'عن النظام' : 'About'}
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              {isAr ? 'كيف يعمل' : 'How It Works'}
            </a>
            <a href="#features" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              {isAr ? 'المميزات' : 'Features'}
            </a>
          </nav>

          {/* Primary Action & compact language toggle */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
              className="px-2.5 py-1.5 rounded-lg border border-white/15 hover:border-sky-400/50 bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Switch language"
            >
              {language === 'en' ? 'العربية' : 'EN'}
            </button>
            <button
              type="button"
              onClick={handleEnter}
              className="px-4 py-1.5 rounded-lg border border-white/25 hover:border-cyan-400/70 bg-white/5 hover:bg-white/12 text-sm font-medium text-white transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              {currentUser ? (isAr ? 'لوحة التحكم' : 'Dashboard') : (isAr ? 'تسجيل الدخول' : 'Sign In')}
            </button>
          </div>
        </div>
      </header>

      {/* HERO SECTION — Live 3D rotating Earth + centered headline matching screenshot 1 */}
      <section
        id="top"
        className="relative min-h-screen flex flex-col justify-between pt-16 overflow-hidden"
      >
        {/* Photorealistic moving Earth horizon + live 3D scanning satellite */}
        <div className="absolute inset-0 z-0">
          <OrbitalHeroScene />
        </div>

        <div className="flex-1 flex items-center justify-center relative z-10 px-6 py-24">
          <div className="text-center max-w-3xl mx-auto animate-fade-up">
            <p className="text-xs sm:text-[13px] font-semibold uppercase tracking-[0.22em] text-sky-300/95 mb-5 drop-shadow-[0_2px_10px_rgba(3,9,22,0.85)]">
              {isAr ? 'مستقبل رصد كوكب الأرض' : 'The Future of Earth Observation'}
            </p>
            <h1 className="font-display text-5xl sm:text-7xl font-bold tracking-tight leading-[1.06] text-white [text-wrap:balance] drop-shadow-[0_6px_28px_rgba(3,9,22,0.72)]">
              {isAr ? 'كل تغيّر' : 'Every Change'}
              <br />
              <span className="bg-gradient-to-r from-sky-300 via-sky-200 to-blue-400 bg-clip-text text-transparent">
                {isAr ? 'يروي قصة.' : 'Tells a Story.'}
              </span>
            </h1>
            <p className="mt-6 text-base sm:text-lg text-slate-100/92 max-w-xl mx-auto leading-relaxed drop-shadow-[0_2px_14px_rgba(3,9,22,0.85)]">
              {isAr
                ? 'اكتشف كيف يكشف الذكاء الاصطناعي وصور الأقمار الصناعية عن التغيرات التي تحدث عبر كوكبنا.'
                : 'Discover how artificial intelligence and satellite imagery reveal the changes happening across our planet.'}
            </p>

            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={handleEnter}
                className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white text-sm font-semibold shadow-xl shadow-blue-950/60 ring-1 ring-white/15 transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                <span>{isAr ? 'استكشف المنصة' : 'Explore the Platform'}</span>
                <ArrowRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Quiet bottom hero caption matching screenshot 1 */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-6 pb-8">
          <div className="pt-4 border-t border-white/12 flex flex-wrap items-center justify-between gap-4 text-[11px] tracking-[0.14em] text-slate-300/80">
            <span>{isAr ? 'تحليل صور الأقمار الصناعية بالذكاء الاصطناعي' : 'AI-Powered Satellite Image Analysis'}</span>
            <span>{isAr ? 'رصد · تحليل · فهم' : 'Observe · Analyze · Understand'}</span>
          </div>
        </div>
      </section>

      {/* ABOUT SECTION — Exact split layout matching screenshot 2 */}
      <section id="about" className="py-28 px-6 bg-gradient-to-b from-[#060f22] to-[#08152e]">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-14 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-medium tracking-[0.16em] text-sky-400">
              {isAr ? 'تعرف على AI SAT' : 'Get to Know AI SAT'}
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight leading-[1.1] text-white">
              {isAr ? 'فهم' : 'Understanding'}
              <br />
              <span className="bg-gradient-to-r from-sky-300 to-blue-400 bg-clip-text text-transparent">
                {isAr ? 'كوكبنا المتغيّر.' : 'Our Changing Planet.'}
              </span>
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-lg">
              {isAr
                ? 'تستخدم منصة AI SAT الذكاء الاصطناعي وصور الأقمار الصناعية لاكتشاف كيف تتغير الأرض بمرور الوقت، وتساعد في رصد التغيرات في المناطق العمرانية والنباتات والمسطحات المائية.'
                : 'AI SAT uses artificial intelligence and satellite imagery to discover how Earth changes over time. It helps identify changes in urban areas, vegetation, water bodies, and landscapes.'}
            </p>

            <div className="pt-2 space-y-3">
              {[
                {
                  num: '01',
                  title: isAr ? 'مقارنة صور الأقمار الصناعية' : 'Compare Satellite Images',
                  desc: isAr ? 'قارن الصور الملتقطة في تواريخ مختلفة.' : 'Compare images captured on different dates.',
                },
                {
                  num: '02',
                  title: isAr ? 'اكتشاف تغيرات الأرض' : "Detect Earth's Changes",
                  desc: isAr ? 'حدد التغيرات في اليابسة والمناطق الطبيعية.' : 'Identify changes in land and natural areas.',
                },
                {
                  num: '03',
                  title: isAr ? 'استكشاف النتائج البصرية' : 'Explore Visual Results',
                  desc: isAr ? 'اعرض التغيرات المكتشفة بطريقة واضحة ومباشرة.' : 'View detected changes in a clear way.',
                },
              ].map((item) => (
                <div
                  key={item.num}
                  className="p-4 rounded-xl border border-slate-700/60 bg-slate-900/55 hover:border-sky-400/50 transition-colors flex items-start gap-4"
                >
                  <span className="font-mono text-sm font-semibold text-sky-400 mt-0.5 shrink-0">
                    {item.num}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-2xl overflow-hidden border border-sky-400/20 shadow-2xl shadow-blue-950/70 aspect-[4/3] bg-[#040b18]">
              <img
                src={ASSETS.authOrbitalEarth}
                alt="Planet Earth orbital observation view"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover animate-auth-drift"
              />
              {/* Subtle living orbital scan line */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 h-20 pointer-events-none animate-scan-sweep"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(56,189,248,0) 0%, rgba(56,189,248,0.18) 50%, rgba(186,230,253,0.45) 100%)',
                }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#060f22]/92 via-transparent to-transparent"
              />
              <div className="absolute bottom-5 inset-x-5 text-center">
                <div className="font-mono text-xs tracking-[0.16em] text-sky-300 font-semibold">
                  01 / EARTH OBSERVATION
                </div>
                <div className="text-[11px] tracking-[0.14em] text-slate-300/90 mt-1">
                  {isAr ? 'شاهد التغيير. افهم الكوكب.' : 'See the Change. Understand the Planet.'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW AI SAT WORKS — Exact 2x2 grid matching screenshot 3 */}
      <section id="how-it-works" className="py-28 px-6 bg-[#08152e] border-t border-white/6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-medium tracking-[0.16em] text-sky-400 mb-3">
              {isAr ? 'آلية العمل' : 'The Workflow'}
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white">
              {isAr ? 'كيف يعمل ' : 'How AI SAT '}
              <span className="text-sky-400">{isAr ? 'AI SAT.' : 'Works.'}</span>
            </h2>
            <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
              {isAr
                ? 'من صور الأقمار الصناعية إلى رؤى واضحة، اكتشف كيف تحلل منصة AI SAT التغيرات على الأرض.'
                : 'From satellite images to meaningful insights, discover how AI SAT analyzes changes on Earth.'}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            {[
              {
                num: '01',
                title: isAr ? 'رفع صور الأقمار الصناعية' : 'Upload Satellite Images',
                desc: isAr
                  ? 'اختر صورتين فضائيتين ملتقطتين في تاريخين مختلفين.'
                  : 'Select two satellite images captured on different dates.',
              },
              {
                num: '02',
                title: isAr ? 'معالجة الصور' : 'Image Processing',
                desc: isAr
                  ? 'تجهيز الصور لتحليل التغيرات بالذكاء الاصطناعي.'
                  : 'Prepare the images for AI-based change analysis.',
              },
              {
                num: '03',
                title: isAr ? 'اكتشاف التغيرات' : 'Detect Changes',
                desc: isAr
                  ? 'تحليل الفروقات بين صور الأقمار الصناعية المختارة.'
                  : 'Analyze differences between the selected satellite images.',
              },
              {
                num: '04',
                title: isAr ? 'عرض نتائج التحليل' : 'View Analysis Results',
                desc: isAr
                  ? 'استكشف التغيرات المكتشفة من خلال النتائج البصرية والتقارير المتاحة.'
                  : 'Explore the detected changes through visual results and available reports.',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="p-6 rounded-2xl border border-slate-700/65 bg-slate-900/55 hover:border-sky-400/50 transition-all hover:-translate-y-0.5 flex items-start gap-5"
              >
                <span className="font-mono text-lg font-bold text-sky-400 shrink-0 mt-0.5">
                  {step.num}
                </span>
                <div>
                  <h3 className="font-display text-base font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES SECTION — Exact 3-card pyramid matching screenshot 4 */}
      <section id="features" className="py-28 px-6 bg-gradient-to-b from-[#08152e] to-[#060f22] border-t border-white/6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-medium tracking-[0.16em] text-sky-400 mb-3">
              {isAr ? 'ما الذي تقدمه AI SAT' : 'What AI SAT Can Do'}
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight leading-[1.1] text-white">
              {isAr ? 'مزايا قوية.' : 'Powerful Features.'}
              <br />
              <span className="bg-gradient-to-r from-sky-300 to-blue-400 bg-clip-text text-transparent">
                {isAr ? 'رؤى أوضح.' : 'Clearer Insights.'}
              </span>
            </h2>
            <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
              {isAr
                ? 'استكشف القدرات الرئيسية لمنصة AI SAT واكتشف كيف تساعدنا الصور الفضائية على فهم التغيرات.'
                : 'Explore the main capabilities of AI SAT and discover how satellite imagery helps us understand changes on Earth.'}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-5 max-w-4xl mx-auto">
            <div className="p-7 rounded-2xl border border-slate-700/65 bg-slate-900/55 hover:border-sky-400/50 transition-all hover:-translate-y-0.5">
              <div className="font-mono text-lg font-bold text-sky-400 mb-3">01</div>
              <h3 className="font-display text-lg font-semibold text-white">
                {isAr ? 'مقارنة الصور' : 'Image Comparison'}
              </h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                {isAr
                  ? 'قارن صور الأقمار الصناعية الملتقطة في تواريخ مختلفة لملاحظة التغيرات بمرور الوقت.'
                  : 'Compare satellite images captured on different dates to observe changes over time.'}
              </p>
            </div>

            <div className="p-7 rounded-2xl border border-slate-700/65 bg-slate-900/55 hover:border-sky-400/50 transition-all hover:-translate-y-0.5">
              <div className="font-mono text-lg font-bold text-sky-400 mb-3">02</div>
              <h3 className="font-display text-lg font-semibold text-white">
                {isAr ? 'كشف التغيرات بالذكاء الاصطناعي' : 'AI Change Detection'}
              </h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                {isAr
                  ? 'استخدم الذكاء الاصطناعي لتحديد التغيرات بين صور الأقمار الصناعية بدقة عالية.'
                  : 'Use artificial intelligence to identify changes between satellite images.'}
              </p>
            </div>

            <div className="sm:col-span-2 max-w-md mx-auto w-full p-7 rounded-2xl border border-slate-700/65 bg-slate-900/55 hover:border-sky-400/50 transition-all hover:-translate-y-0.5">
              <div className="font-mono text-lg font-bold text-sky-400 mb-3">03</div>
              <h3 className="font-display text-lg font-semibold text-white">
                {isAr ? 'التحليل البصري' : 'Visual Analysis'}
              </h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                {isAr
                  ? 'استكشف النتائج البصرية لفهم التغيرات في المناطق المختلفة بوضوح.'
                  : 'Explore visual results to understand changes in different areas.'}
              </p>
            </div>
          </div>

          {/* Bottom CTA */}
          <div className="mt-16 text-center">
            <button
              type="button"
              onClick={handleEnter}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white text-sm font-semibold transition-all cursor-pointer"
            >
              <Satellite className="w-4 h-4" />
              <span>{isAr ? 'ابدأ استخدام AI SAT' : 'Explore the Platform'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Clean Footer */}
      <footer className="py-10 px-6 border-t border-white/8 bg-[#050c1b]">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-6 text-xs text-slate-400">
          <div className="flex items-center gap-2 font-display font-semibold text-white text-sm">
            <span>AI SAT</span>
            <span className="text-slate-600">·</span>
            <span className="font-sans font-normal text-xs text-slate-400">
              {isAr ? 'كشف التغيرات في صور الأقمار الصناعية' : 'Satellite Image Change Detection'}
            </span>
          </div>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{language === 'en' ? 'العربية' : 'English'}</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
            <span>© {new Date().getFullYear()} AI SAT</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
