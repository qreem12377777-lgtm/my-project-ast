import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Diameter,
  History,
  Layers,
  LayoutGrid,
  MapPin,
  Plus,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { ASSETS, DASHBOARD_TREND_SERIES } from '../../data/initialData';

export function OverviewPage() {
  const {
    language,
    theme,
    analyses,
    selectedAnalysisId,
    setSelectedAnalysisId,
    setDashboardPage,
    setSelectedMapLocation,
    currentUser,
  } = useApp();
  const isAr = language === 'ar';

  const [period, setPeriod] = useState<'all' | '30d' | '7d'>('all');
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markerRef = useRef<L.CircleMarker | null>(null);
  const [mapLayer, setMapLayer] = useState<'street' | 'satellite'>('satellite');

  const activeAnalysis =
    (selectedAnalysisId ? analyses.find((a) => a.id === selectedAnalysisId) : null) ??
    analyses[0] ??
    null;

  const recentThree = analyses.slice(0, 3);

  const totalCount = analyses.length;
  const detectedCount = analyses.filter((a) => a.detectionStatus === 'Change Detected').length;
  const latestChange = analyses[0]?.changePercentage ?? 0;
  const avgChange =
    totalCount > 0 ? analyses.reduce((sum, a) => sum + a.changePercentage, 0) / totalCount : 0;
  const highestChange =
    totalCount > 0 ? Math.max(...analyses.map((a) => a.changePercentage)) : 0;

  const trendData =
    period === '7d'
      ? DASHBOARD_TREND_SERIES.slice(-3)
      : period === '30d'
      ? DASHBOARD_TREND_SERIES
      : DASHBOARD_TREND_SERIES;

  // Initialize Leaflet Interactive Map
  useEffect(() => {
    if (!mapRef.current || leafletMapRef.current) return;
    const lat = activeAnalysis ? activeAnalysis.latitude : 25.1972;
    const lng = activeAnalysis ? activeAnalysis.longitude : 55.2744;

    const map = L.map(mapRef.current, {
      center: [lat, lng],
      zoom: 11,
      zoomControl: true,
    });

    tileLayerRef.current = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Tiles &copy; Esri',
        maxZoom: 18,
      }
    ).addTo(map);

    markerRef.current = L.circleMarker([lat, lng], {
      radius: 9,
      color: '#ffffff',
      weight: 2.5,
      fillColor: '#0ea5e9',
      fillOpacity: 1,
    }).addTo(map);

    leafletMapRef.current = map;
    setTimeout(() => map.invalidateSize(), 180);

    return () => {
      map.remove();
      leafletMapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pan map smoothly when user clicks a recent analysis card
  useEffect(() => {
    const map = leafletMapRef.current;
    const marker = markerRef.current;
    if (!map || !marker || !activeAnalysis) return;
    map.flyTo([activeAnalysis.latitude, activeAnalysis.longitude], 11, { duration: 0.7 });
    marker.setLatLng([activeAnalysis.latitude, activeAnalysis.longitude]);
    marker.bindPopup(
      `<strong>${activeAnalysis.id}</strong><br/>Change: ${activeAnalysis.changePercentage.toFixed(2)}%`
    );
  }, [activeAnalysis]);

  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map) return;
    if (tileLayerRef.current) map.removeLayer(tileLayerRef.current);
    const url =
      mapLayer === 'satellite'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    tileLayerRef.current = L.tileLayer(url, {
      attribution: mapLayer === 'satellite' ? 'Tiles &copy; Esri' : '&copy; OpenStreetMap',
      maxZoom: 18,
    }).addTo(map);
  }, [mapLayer]);

  const axisColor = theme === 'dark' ? '#94a3b8' : '#64748b';
  const gridColor = theme === 'dark' ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.22)';

  const kpis = [
    {
      label: isAr ? 'التحليلات' : 'Analyses',
      sub: isAr ? 'إجمالي العمليات' : 'Total runs',
      value: String(totalCount),
      icon: LayoutGrid,
      iconBg: 'bg-blue-500/12 text-blue-600 dark:text-blue-400',
    },
    {
      label: isAr ? 'التغيرات المكتشفة' : 'Changes Detected',
      sub: isAr ? 'مناطق مرصودة' : 'Flagged scenes',
      value: String(detectedCount),
      icon: CheckCircle2,
      iconBg: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
    },
    {
      label: isAr ? 'أحدث تغيّر' : 'Latest Change',
      sub: analyses[0]?.shortDate ?? '—',
      value: `${latestChange.toFixed(2)}%`,
      icon: TrendingUp,
      iconBg: 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400',
    },
    {
      label: isAr ? 'متوسط التغيّر' : 'Average Change',
      sub: isAr ? 'المعدل العام' : 'Mean change ratio',
      value: `${avgChange.toFixed(2)}%`,
      icon: Diameter,
      iconBg: 'bg-amber-500/12 text-amber-600 dark:text-amber-400',
    },
    {
      label: isAr ? 'أعلى تغيّر' : 'Highest Change',
      sub: isAr ? 'أكبر حدث مسجل' : 'Peak event',
      value: `${highestChange.toFixed(2)}%`,
      icon: ArrowUp,
      iconBg: 'bg-sky-500/12 text-sky-600 dark:text-sky-400',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Orbital Command Hero Banner matching the landing page aesthetic */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800/70 bg-[#071329] p-6 sm:p-8 text-white shadow-lg shadow-slate-900/10">
        <img
          src={ASSETS.authOrbitalEarth}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-[center_35%] opacity-40 animate-auth-drift"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#061126]/95 via-[#07152e]/82 to-[#071329]/45 rtl:bg-gradient-to-l"
        />
        <div aria-hidden="true" className="absolute inset-0 orbital-dot-grid opacity-25 pointer-events-none" />

        <div className="relative z-10 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sky-300">
              {isAr ? 'نظام الأقمار الصناعية بالذكاء الاصطناعي' : 'AI Satellite System'}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {isAr
                ? `مرحباً، ${currentUser?.username ?? 'satellite_admin'}`
                : `Welcome back, ${currentUser?.username ?? 'satellite_admin'}`}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              {isAr
                ? 'راقب التغيرات الجغرافية والبيئية عبر نموذج Siamese U-Net مع خرائط GIS التفاعلية وتقارير PDF.'
                : 'Monitor geographical and environmental changes with the Siamese U-Net model, interactive GIS maps, and automated PDF reports.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setDashboardPage('new-analysis')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white text-xs font-semibold shadow-lg shadow-blue-950/50 transition-all hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>{isAr ? 'تحليل جديد' : 'Start New Analysis'}</span>
            </button>
            <button
              type="button"
              onClick={() => setDashboardPage('history')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/20 bg-white/8 hover:bg-white/14 text-slate-100 text-xs font-semibold backdrop-blur-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <History className="w-3.5 h-3.5" />
              <span>{isAr ? 'عرض السجل' : 'Analysis History'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 5 Refined KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="group p-5 rounded-2xl bg-white dark:bg-[#0d1527] border border-slate-200/90 dark:border-slate-800 shadow-xs hover:shadow-md hover:border-blue-400/50 hover:-translate-y-0.5 transition-all"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {k.label}
                </span>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${k.iconBg}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3 font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-white">
                {k.value}
              </div>
              <div className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                {k.sub}
              </div>
            </div>
          );
        })}
      </div>

      {/* Change Trend Analysis Card */}
      <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#0d1527] border border-slate-200/90 dark:border-slate-800 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {isAr ? 'تحليل اتجاه التغير' : 'Change Trend Analysis'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isAr
                ? 'تتبع نسب التغيرات الفضائية عبر تحليلاتك.'
                : 'Track satellite change percentages across your analyses.'}
            </p>
          </div>
          <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-1">
            {(
              [
                { id: 'all', label: isAr ? 'الكل' : 'All Analyses' },
                { id: '30d', label: isAr ? '30 يوماً' : '30 Days' },
                { id: '7d', label: isAr ? '7 أيام' : '7 Days' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPeriod(opt.id)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  period === opt.id
                    ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-sky-400 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="dashBlueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
              <YAxis
                stroke={axisColor}
                fontSize={12}
                tickLine={false}
                axisLine={false}
                domain={[0, 10]}
                unit="%"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                  borderColor: theme === 'dark' ? '#1e293b' : '#e2e8f0',
                  borderRadius: 10,
                  fontSize: 12,
                }}
                formatter={(val: unknown) => [`${Number(val).toFixed(2)}%`, isAr ? 'التغيّر' : 'Change']}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#2563eb"
                strokeWidth={2.5}
                fill="url(#dashBlueGrad)"
                dot={{ r: 4, fill: '#2563eb', stroke: '#ffffff', strokeWidth: 2 }}
                activeDot={{ r: 6 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Satellite Analysis + Quick Switcher */}
      <div className="grid xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#0d1527] border border-slate-200/90 dark:border-slate-800 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-sky-400">
                {isAr ? 'أحدث تحليل' : 'Latest Analysis'}
              </div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                {isAr ? 'تحليل الأقمار الصناعية الأخير' : 'Recent Satellite Analysis'}
              </h2>
            </div>
            {activeAnalysis && (
              <span className="font-mono text-xs font-semibold text-blue-600 dark:text-sky-400 bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/25 rounded-lg px-2.5 py-1">
                {activeAnalysis.id}
              </span>
            )}
          </div>

          {activeAnalysis ? (
            <div className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950">
                  <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900/90 text-[11px] font-semibold text-slate-200">
                    <span>{isAr ? 'قبل' : 'BEFORE'}</span>
                    <span className="font-mono font-normal text-slate-400 tabular-nums">
                      {activeAnalysis.beforeDate}
                    </span>
                  </div>
                  <img
                    src={activeAnalysis.beforeImage}
                    alt="Before satellite scene"
                    referrerPolicy="no-referrer"
                    className="w-full h-44 object-cover"
                  />
                </div>
                <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950">
                  <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900/90 text-[11px] font-semibold text-slate-200">
                    <span>{isAr ? 'بعد' : 'AFTER'}</span>
                    <span className="font-mono font-normal text-slate-400 tabular-nums">
                      {activeAnalysis.afterDate}
                    </span>
                  </div>
                  <img
                    src={activeAnalysis.afterImage}
                    alt="After satellite scene"
                    referrerPolicy="no-referrer"
                    className="w-full h-44 object-cover"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 px-4 py-3.5">
                <div className="space-y-0.5 text-xs">
                  <div className="flex flex-wrap items-center gap-2 font-semibold text-slate-800 dark:text-slate-100">
                    <span className="font-mono text-base font-bold text-blue-600 dark:text-sky-400 tabular-nums">
                      {activeAnalysis.changePercentage.toFixed(2)}%
                    </span>
                    <span className="text-slate-400">·</span>
                    <span>{activeAnalysis.classification}</span>
                    <span className="text-slate-400">·</span>
                    <span className="font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                      {activeAnalysis.areaSqKm.toFixed(2)} km²
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    {activeAnalysis.latitude.toFixed(5)}, {activeAnalysis.longitude.toFixed(5)} · {activeAnalysis.analysisDateTime}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedMapLocation({
                      lat: activeAnalysis.latitude,
                      lng: activeAnalysis.longitude,
                    });
                    setDashboardPage('new-analysis');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{isAr ? 'عرض على خريطة GIS' : 'View on GIS Map'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 py-10 px-6 text-center space-y-2.5">
              <div className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                {isAr ? 'لا يوجد تحليل محدد بعد' : 'No analysis yet'}
              </div>
              <button
                type="button"
                onClick={() => setDashboardPage('new-analysis')}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
              >
                {isAr ? 'بدء تحليل جديد' : 'Start New Analysis'}
              </button>
            </div>
          )}
        </div>

        {/* Recent Queue Strip */}
        <div className="xl:col-span-4 p-6 rounded-2xl bg-white dark:bg-[#0d1527] border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {isAr ? 'آخر السجلات' : 'Recent Activity'}
            </h3>
            <button
              type="button"
              onClick={() => setDashboardPage('history')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
            >
              <span>{isAr ? 'الكل' : 'View all'}</span>
              <ArrowRight className={`w-3 h-3 ${isAr ? 'rotate-180' : ''}`} />
            </button>
          </div>

          <div className="space-y-2.5 flex-1">
            {recentThree.map((item) => {
              const isActive = activeAnalysis?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedAnalysisId(item.id)}
                  className={`w-full text-start p-3 rounded-xl border transition-all flex items-center gap-3 cursor-pointer ${
                    isActive
                      ? 'border-blue-500/60 bg-blue-50/70 dark:bg-blue-500/10'
                      : 'border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-900/40'
                  }`}
                >
                  <img
                    src={item.afterImage}
                    alt={item.id}
                    className="w-12 h-12 rounded-lg object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                        #{String(item.number).padStart(3, '0')}
                      </span>
                      <span className="font-mono text-xs font-bold text-blue-600 dark:text-sky-400 tabular-nums">
                        {item.changePercentage.toFixed(2)}%
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      {item.beforeDate} → {item.afterDate}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {item.classification}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Embedded GIS Interactive Map Card */}
      <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#0d1527] border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-sky-400 mb-0.5">
              GIS
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {isAr ? 'الخريطة التفاعلية' : 'Interactive Map'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isAr ? 'استكشف منطقة التحليل الجغرافية.' : 'Explore the geographical analysis area.'}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            {activeAnalysis && (
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                <MapPin className="w-3.5 h-3.5 text-blue-500" />
                {activeAnalysis.latitude.toFixed(5)}, {activeAnalysis.longitude.toFixed(5)}
              </span>
            )}
            <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-0.5">
              <button
                type="button"
                onClick={() => setMapLayer('satellite')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                  mapLayer === 'satellite'
                    ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-sky-400 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{isAr ? 'قمر صناعي' : 'Satellite'}</span>
              </button>
              <button
                type="button"
                onClick={() => setMapLayer('street')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                  mapLayer === 'street'
                    ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-sky-400 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <span>{isAr ? 'شوارع' : 'Street'}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="h-[380px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
          <div ref={mapRef} className="w-full h-full" />
        </div>
      </div>
    </div>
  );
}
