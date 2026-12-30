import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Columns2,
  MapPin,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import type { AnalysisRecord } from '../../types/aisat';
import { ComparisonSlider } from '../common/ComparisonSlider';

export function HistoryPage() {
  const {
    analyses,
    clearHistory,
    setSelectedAnalysisId,
    setSelectedMapLocation,
    setDashboardPage,
    language,
    theme,
  } = useApp();

  const isAr = language === 'ar';
  const isDark = theme === 'dark';

  const [confirmClear, setConfirmClear] = useState(false);
  const [sliderIds, setSliderIds] = useState<Record<string, boolean>>({});

  const toggleSlider = (id: string) => {
    setSliderIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleViewOnMap = (record: AnalysisRecord) => {
    setSelectedMapLocation({ lat: record.latitude, lng: record.longitude });
    setSelectedAnalysisId(record.id);
    setDashboardPage('new-analysis');
  };

  const areaGroups = useMemo(() => {
    const map = new Map<string, { key: string; lat: number; lng: number; items: AnalysisRecord[] }>();
    for (const item of analyses) {
      const key = `${item.latitude.toFixed(5)}, ${item.longitude.toFixed(5)}`;
      const existing = map.get(key);
      if (existing) {
        existing.items.push(item);
      } else {
        map.set(key, {
          key,
          lat: item.latitude,
          lng: item.longitude,
          items: [item],
        });
      }
    }
    return Array.from(map.values()).map((group) => {
      const ordered = [...group.items].sort((a, b) => a.number - b.number);
      const values = ordered.map((i) => i.changePercentage);
      const avg = values.reduce((s, v) => s + v, 0) / values.length;
      const high = Math.max(...values);
      const low = Math.min(...values);
      return {
        ...group,
        items: ordered,
        total: ordered.length,
        avg,
        high,
        low,
        chartData: ordered.map((i) => ({
          label: `#${String(i.number).padStart(3, '0')} (${i.shortDate})`,
          change: i.changePercentage,
        })),
      };
    });
  }, [analyses]);

  const gridColor = isDark ? 'rgba(148,163,184,0.14)' : '#e2e8f0';
  const axisColor = isDark ? '#94a3b8' : '#64748b';
  const tooltipBg = isDark ? '#0f172a' : '#ffffff';
  const tooltipBorder = isDark ? 'rgba(148,163,184,0.2)' : '#e2e8f0';

  const classificationLabel = (c: AnalysisRecord['classification']) => {
    if (c === 'High Change') return isAr ? 'تغير مرتفع' : 'High Change';
    if (c === 'Moderate Change') return isAr ? 'تغير متوسط' : 'Moderate Change';
    return isAr ? 'تغير منخفض' : 'Low Change';
  };

  const classificationTone = (c: AnalysisRecord['classification']) => {
    if (c === 'High Change')
      return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/25';
    if (c === 'Moderate Change')
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/25';
    return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/25';
  };

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="space-y-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-600 dark:text-sky-400">
          {isAr ? 'سجلات التحليل' : 'ANALYSIS RECORDS'}
        </p>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {isAr ? 'السجل' : 'History'}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {isAr
            ? 'عرض تحليلات صور الأقمار الصناعية السابقة.'
            : 'View previous satellite image analyses.'}
        </p>
      </div>

      {/* Previous Analyses Section */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0d1424] sm:p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {isAr ? 'التحليلات السابقة' : 'Previous Analyses'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {isAr
                ? `${analyses.length} سجل محفوظ`
                : `${analyses.length} saved records`}
            </p>
          </div>

          {analyses.length > 0 && (
            <div className="flex items-center gap-2">
              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 whitespace-nowrap shrink-0 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {isAr ? 'مسح السجل' : 'Clear History'}
                </button>
              ) : (
                <div className="flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 dark:border-rose-500/40 dark:bg-rose-950/50">
                  <span className="text-xs font-medium text-rose-700 dark:text-rose-300 whitespace-nowrap">
                    {isAr ? 'تأكيد المسح؟' : 'Clear all records?'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      clearHistory();
                      setConfirmClear(false);
                    }}
                    className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700 whitespace-nowrap shrink-0"
                  >
                    {isAr ? 'نعم' : 'Confirm'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  >
                    {isAr ? 'إلغاء' : 'Cancel'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {analyses.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 py-14 text-center dark:border-slate-700">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              {isAr ? 'لا توجد تحليلات محفوظة' : 'No analysis history yet'}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {isAr
                ? 'ابدأ تحليلاً جديداً لإضافة سجلات إلى هذا الأرشيف.'
                : 'Run a new satellite change analysis to populate this archive.'}
            </p>
            <button
              type="button"
              onClick={() => setDashboardPage('new-analysis')}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
            >
              {isAr ? 'تحليل جديد' : 'Run New Analysis'}
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {analyses.map((record) => {
              const useSlider = Boolean(sliderIds[record.id]);
              return (
                <article
                  key={record.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900/50"
                >
                  {/* Top Analysis Banner */}
                  <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-center dark:border-slate-800 dark:bg-slate-900/90">
                    <span className="font-mono text-xs font-bold tracking-[0.2em] text-slate-700 dark:text-slate-200">
                      {isAr
                        ? `تحليل #${String(record.number).padStart(3, '0')}`
                        : `ANALYSIS #${String(record.number).padStart(3, '0')}`}
                    </span>
                  </div>

                  <div className="p-5 sm:p-6">
                    {/* Header row */}
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-600 dark:text-sky-400">
                          {isAr
                            ? 'كشف تغيرات الأقمار الصناعية'
                            : 'SATELLITE CHANGE DETECTION'}
                        </p>
                        <h3 className="mt-0.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                          {isAr ? record.titleAr : record.title}
                        </h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 whitespace-nowrap dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300">
                          {record.detectionStatus === 'Change Detected'
                            ? isAr
                              ? 'تم رصد تغير'
                              : 'Change Detected'
                            : isAr
                            ? 'لا يوجد تغير مهم'
                            : 'No Significant Change'}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${classificationTone(
                            record.classification
                          )}`}
                        >
                          {classificationLabel(record.classification)}
                        </span>
                      </div>
                    </div>

                    {/* Date Window Bar */}
                    <div className="mt-4 flex flex-wrap items-center gap-2 rounded-lg border border-slate-200/80 bg-slate-50/70 px-3.5 py-2 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      <span className="font-mono tabular-nums">{record.beforeDate}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-blue-500 rtl:rotate-180" />
                      <span className="font-mono tabular-nums">{record.afterDate}</span>
                    </div>

                    {/* 7 Metadata Tiles */}
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
                      <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-900/50 lg:col-span-2">
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {isAr ? 'تاريخ التحليل' : 'Analysis Date'}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-white leading-snug">
                          {record.analysisDateTime}
                        </p>
                      </div>
                      <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {isAr ? 'تاريخ قبل' : 'Before Date'}
                        </p>
                        <p className="mt-1 font-mono text-xs font-semibold text-slate-900 dark:text-white tabular-nums">
                          {record.beforeDate}
                        </p>
                      </div>
                      <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {isAr ? 'تاريخ بعد' : 'After Date'}
                        </p>
                        <p className="mt-1 font-mono text-xs font-semibold text-slate-900 dark:text-white tabular-nums">
                          {record.afterDate}
                        </p>
                      </div>
                      <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {isAr ? 'التغير المكتشف' : 'Detected Change'}
                        </p>
                        <p className="mt-1 font-mono text-sm font-bold text-blue-600 dark:text-sky-400 tabular-nums">
                          {record.changePercentage.toFixed(2)}%
                        </p>
                      </div>
                      <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {isAr ? 'خط العرض' : 'Latitude'}
                        </p>
                        <p className="mt-1 font-mono text-xs font-semibold text-slate-900 dark:text-white tabular-nums">
                          {record.latitude.toFixed(5)}
                        </p>
                      </div>
                      <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {isAr ? 'خط الطول' : 'Longitude'}
                        </p>
                        <p className="mt-1 font-mono text-xs font-semibold text-slate-900 dark:text-white tabular-nums">
                          {record.longitude.toFixed(5)}
                        </p>
                      </div>
                    </div>

                    {/* Visual Mode Toggle + Plates */}
                    <div className="mt-5">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          {isAr ? 'مقارنة صور الأقمار الصناعية' : 'Satellite Image Comparison'}
                        </span>
                        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-900">
                          <button
                            type="button"
                            onClick={() => useSlider && toggleSlider(record.id)}
                            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              !useSlider
                                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                            }`}
                          >
                            <Columns2 className="h-3.5 w-3.5" />
                            {isAr ? 'جنباً إلى جنب' : 'Side by Side'}
                          </button>
                          <button
                            type="button"
                            onClick={() => !useSlider && toggleSlider(record.id)}
                            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              useSlider
                                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                            }`}
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                            {isAr ? 'شريط مقارنة' : 'Swipe Slider'}
                          </button>
                        </div>
                      </div>

                      {!useSlider ? (
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-950 dark:border-slate-800">
                            <div className="flex items-center justify-between border-b border-slate-800/80 bg-slate-900 px-3 py-1.5 text-[11px] font-semibold tracking-wider text-slate-200">
                              <span>{isAr ? 'قبل' : 'BEFORE'}</span>
                              <span className="font-mono font-normal text-slate-400 tabular-nums">
                                {record.beforeDate}
                              </span>
                            </div>
                            <img
                              src={record.beforeImage}
                              alt={`Before ${record.id}`}
                              className="h-52 w-full object-cover sm:h-56"
                            />
                          </div>
                          <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-950 dark:border-slate-800">
                            <div className="flex items-center justify-between border-b border-slate-800/80 bg-slate-900 px-3 py-1.5 text-[11px] font-semibold tracking-wider text-slate-200">
                              <span>{isAr ? 'بعد' : 'AFTER'}</span>
                              <span className="font-mono font-normal text-slate-400 tabular-nums">
                                {record.afterDate}
                              </span>
                            </div>
                            <img
                              src={record.afterImage}
                              alt={`After ${record.id}`}
                              className="h-52 w-full object-cover sm:h-56"
                            />
                          </div>
                        </div>
                      ) : (
                        <ComparisonSlider
                          beforeSrc={record.beforeImage}
                          afterSrc={record.afterImage}
                          beforeLabel={`${isAr ? 'قبل' : 'BEFORE'} · ${record.beforeDate}`}
                          afterLabel={`${isAr ? 'بعد' : 'AFTER'} · ${record.afterDate}`}
                          className="h-64 rounded-lg border border-slate-200 dark:border-slate-800 sm:h-72"
                        />
                      )}
                    </div>

                    {/* Footer Action */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {isAr ? 'التصنيف:' : 'Change Classification:'}{' '}
                        <strong className="font-semibold text-slate-800 dark:text-slate-200">
                          {classificationLabel(record.classification)}
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleViewOnMap(record)}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        {isAr ? 'عرض على خريطة GIS' : 'View on GIS Map'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Multi-Temporal Analysis Section */}
      <section className="space-y-5">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-600 dark:text-sky-400">
            {isAr ? 'تحليل زمني' : 'TIME ANALYSIS'}
          </p>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {isAr ? 'التحليل متعدد الفترات الزمنية' : 'Multi-Temporal Analysis'}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {isAr
              ? 'تتبع التغير في كل منطقة عبر تواريخ مختلفة.'
              : 'Track satellite change for each area across different dates.'}
          </p>
        </div>

        {areaGroups.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#0d1424] dark:text-slate-400">
            {isAr
              ? 'لا توجد بيانات زمنية متاحة بعد.'
              : 'No multi-temporal groups available yet.'}
          </div>
        ) : (
          <div className="space-y-5">
            {areaGroups.map((group) => (
              <div
                key={group.key}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0d1424] sm:p-6"
              >
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-blue-600 dark:text-sky-400" />
                    <h3 className="font-mono text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                      {isAr ? `المنطقة: ${group.key}` : `Area: ${group.key}`}
                    </h3>
                  </div>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                    {isAr
                      ? `${group.total} ${group.total === 1 ? 'تحليل' : 'تحليلات'}`
                      : `${group.total} ${group.total === 1 ? 'analysis' : 'analyses'}`}
                  </span>
                </div>

                <div className="grid gap-6 lg:grid-cols-12">
                  {/* Left Timeline List */}
                  <div className="space-y-2.5 lg:col-span-7">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {isAr ? 'الخط الزمني للمنطقة' : 'Area Timeline'}
                    </p>
                    <div className="space-y-2">
                      {group.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/50"
                        >
                          <div className="space-y-0.5">
                            <p className="flex items-center gap-1.5 font-mono text-xs font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                              <span>{item.beforeDate}</span>
                              <ArrowRight className="h-3 w-3 text-blue-500 rtl:rotate-180" />
                              <span>{item.afterDate}</span>
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {item.analysisDateTime}
                            </p>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                              {item.changePercentage.toFixed(2)}%
                            </span>
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${classificationTone(
                                item.classification
                              )}`}
                            >
                              {classificationLabel(item.classification)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Statistics Table */}
                  <div className="space-y-2.5 lg:col-span-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {isAr ? 'الإحصاءات' : 'Statistics'}
                    </p>
                    <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
                      <table className="w-full text-sm">
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          <tr className="bg-white dark:bg-slate-900/40">
                            <td className="px-4 py-2.5 text-slate-600 dark:text-slate-400">
                              {isAr ? 'إجمالي التحليلات' : 'Total Analyses'}
                            </td>
                            <td className="px-4 py-2.5 text-end font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                              {group.total}
                            </td>
                          </tr>
                          <tr className="bg-slate-50/50 dark:bg-slate-900/20">
                            <td className="px-4 py-2.5 text-slate-600 dark:text-slate-400">
                              {isAr ? 'متوسط التغير' : 'Average Change'}
                            </td>
                            <td className="px-4 py-2.5 text-end font-mono font-bold text-blue-600 dark:text-sky-400 tabular-nums">
                              {group.avg.toFixed(2)}%
                            </td>
                          </tr>
                          <tr className="bg-white dark:bg-slate-900/40">
                            <td className="px-4 py-2.5 text-slate-600 dark:text-slate-400">
                              {isAr ? 'أعلى تغير' : 'Highest Change'}
                            </td>
                            <td className="px-4 py-2.5 text-end font-mono font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                              {group.high.toFixed(2)}%
                            </td>
                          </tr>
                          <tr className="bg-slate-50/50 dark:bg-slate-900/20">
                            <td className="px-4 py-2.5 text-slate-600 dark:text-slate-400">
                              {isAr ? 'أدنى تغير' : 'Lowest Change'}
                            </td>
                            <td className="px-4 py-2.5 text-end font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                              {group.low.toFixed(2)}%
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* Change Trend Chart or single-analysis note */}
                <div className="mt-5">
                  {group.total === 1 ? (
                    <div className="rounded-lg border border-blue-200/80 bg-blue-50/60 px-4 py-3 text-xs text-blue-800 dark:border-blue-500/25 dark:bg-blue-500/10 dark:text-blue-200">
                      {isAr
                        ? 'يتوفر تحليل واحد لهذه المنطقة. قم بإجراء تحليل آخر بنفس الموقع لبناء الخط الزمني متعدد الفترات.'
                        : 'One analysis is available for this area. Run another analysis using the same location to build the multi-temporal timeline.'}
                    </div>
                  ) : (
                    <div>
                      <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {isAr ? 'اتجاه التغير' : 'Change Trend'}
                      </p>
                      <div className="h-[200px] w-full rounded-lg border border-slate-100 bg-slate-50/40 p-3 dark:border-slate-800 dark:bg-slate-900/30">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart
                            data={group.chartData}
                            margin={{ top: 8, right: 16, left: 0, bottom: 2 }}
                          >
                            <CartesianGrid
                              strokeDasharray="3 3"
                              stroke={gridColor}
                              vertical={false}
                            />
                            <XAxis
                              dataKey="label"
                              tick={{ fill: axisColor, fontSize: 11 }}
                              axisLine={{ stroke: gridColor }}
                              tickLine={false}
                            />
                            <YAxis
                              tickFormatter={(v) => `${v}%`}
                              tick={{ fill: axisColor, fontSize: 11 }}
                              axisLine={false}
                              tickLine={false}
                              width={44}
                            />
                            <Tooltip
                              formatter={(value: unknown) => [
                                `${Number(value ?? 0).toFixed(2)}%`,
                                isAr ? 'التغير' : 'Change',
                              ]}
                              contentStyle={{
                                backgroundColor: tooltipBg,
                                borderColor: tooltipBorder,
                                borderRadius: '0.625rem',
                                fontSize: '12px',
                              }}
                            />
                            <Line
                              type="monotone"
                              dataKey="change"
                              stroke="#2563eb"
                              strokeWidth={2.5}
                              dot={{ r: 4, fill: '#2563eb', strokeWidth: 0 }}
                              activeDot={{ r: 6 }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
