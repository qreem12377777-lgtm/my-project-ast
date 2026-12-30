import { useState } from 'react';
import { Download, Eye, FileText, Printer, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { SavedReport } from '../../types/aisat';

export function ReportsPage() {
  const { reports, deleteReport, settings, language } = useApp();
  const isAr = language === 'ar';

  const [activeReport, setActiveReport] = useState<SavedReport | null>(null);

  const handleDownload = (report: SavedReport) => {
    setActiveReport(report);
    window.setTimeout(() => {
      window.print();
    }, 150);
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="space-y-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-600 dark:text-sky-400">
          {isAr ? 'المستندات' : 'DOCUMENTS'}
        </p>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {isAr ? 'التقارير' : 'Reports'}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {isAr
            ? 'الوصول إلى تقارير PDF المُنشأة وعرضها وإدارتها.'
            : 'Access, view, and manage your generated PDF reports.'}
        </p>
      </div>

      {/* Main Card */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-[#0d1424]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 dark:border-slate-800 sm:p-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-600 dark:text-sky-400">
              {isAr ? 'مستند' : 'DOCUMENT'}
            </p>
            <h2 className="mt-0.5 font-display text-lg font-bold text-slate-900 dark:text-white">
              {isAr ? 'تقارير PDF' : 'PDF Reports'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isAr
                ? 'تقارير كشف تغيرات الأقمار الصناعية المحفوظة.'
                : 'Your saved satellite change detection reports.'}
            </p>
          </div>
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-semibold text-slate-700 whitespace-nowrap tabular-nums dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            {isAr
              ? `${reports.length} تقارير محفوظة`
              : `${reports.length} Saved Reports`}
          </span>
        </div>

        {reports.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <FileText className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-600" />
            <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
              {isAr ? 'لا توجد تقارير محفوظة' : 'No saved PDF reports'}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {isAr
                ? 'قم بإنشاء تقرير من صفحة التحليل الجديد.'
                : 'Generate a report from the New Analysis page to see it here.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {reports.map((report) => (
              <div
                key={report.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/35 sm:px-6"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-600 dark:border-blue-500/25 dark:bg-blue-500/10 dark:text-sky-400">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-mono text-sm font-bold text-slate-900 dark:text-white">
                      {report.id}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {isAr ? `تاريخ الإنشاء: ${report.createdAt}` : `Created: ${report.createdAt}`}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveReport(report)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    {isAr ? 'عرض PDF' : 'View PDF'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload(report)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {isAr ? 'تحميل' : 'Download'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteReport(report.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 whitespace-nowrap shrink-0 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {isAr ? 'حذف' : 'Delete'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Printable PDF Preview Modal */}
      {activeReport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setActiveReport(null)}
        >
          <div
            className="printable-report max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#0d1424]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal toolbar */}
            <div className="print:hidden flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-blue-600 dark:text-sky-400" />
                <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                  {activeReport.id}.pdf
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
                >
                  <Printer className="h-3.5 w-3.5" />
                  {isAr ? 'طباعة / حفظ PDF' : 'Print / Save PDF'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveReport(null)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                  aria-label="Close preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Executive Report Body */}
            <div className="space-y-6 p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600 dark:text-sky-400">
                    AI SAT
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
                    {isAr
                      ? 'تقرير كشف تغيرات صور الأقمار الصناعية'
                      : 'Satellite Change Detection Report'}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Siamese U-Net Deep Learning Engine · {activeReport.analysisId}
                  </p>
                </div>
                <div className="text-end font-mono text-xs text-slate-600 dark:text-slate-300">
                  <p className="font-bold text-slate-900 dark:text-white">{activeReport.id}</p>
                  <p className="mt-0.5 tabular-nums">{activeReport.createdAt}</p>
                </div>
              </div>

              {/* Key metrics grid */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {isAr ? 'نسبة التغير' : 'Change Ratio'}
                  </p>
                  <p className="mt-1 font-mono text-lg font-bold text-blue-600 dark:text-sky-400 tabular-nums">
                    {activeReport.changePercentage.toFixed(2)}%
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {isAr ? 'المساحة المتغيرة' : 'Changed Area'}
                  </p>
                  <p className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                    {activeReport.areaSqKm.toFixed(2)} km²
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {isAr ? 'التصنيف' : 'Classification'}
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                    {activeReport.classification}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {isAr ? 'الفترة الزمنية' : 'Observation Window'}
                  </p>
                  <p className="mt-1 font-mono text-xs font-semibold text-slate-900 dark:text-white tabular-nums">
                    {activeReport.beforeDate} → {activeReport.afterDate}
                  </p>
                </div>
              </div>

              {/* Coordinates summary */}
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
                <span className="font-semibold text-slate-800 dark:text-white">
                  {isAr ? 'الإحداثيات الجغرافية:' : 'Coordinates:'}
                </span>{' '}
                <span className="font-mono tabular-nums">
                  {activeReport.latitude.toFixed(5)}° N, {activeReport.longitude.toFixed(5)}° E
                </span>
              </div>

              {/* Plates respecting settings */}
              {settings.includeBeforeAfter && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {isAr ? 'صور قبل وبعد' : 'Before / After Imagery Plates'}
                  </h4>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
                      <img
                        src={activeReport.beforeImage}
                        alt="Before satellite plate"
                        className="h-44 w-full object-cover"
                      />
                      <p className="bg-slate-50 px-3 py-1.5 font-mono text-[11px] text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                        BEFORE · {activeReport.beforeDate}
                      </p>
                    </div>
                    <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
                      <img
                        src={activeReport.afterImage}
                        alt="After satellite plate"
                        className="h-44 w-full object-cover"
                      />
                      <p className="bg-slate-50 px-3 py-1.5 font-mono text-[11px] text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                        AFTER · {activeReport.afterDate}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {settings.includeChangeMap && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {isAr ? 'خريطة تغير الذكاء الاصطناعي' : 'AI Change Map Overlay'}
                  </h4>
                  <div className="relative h-48 overflow-hidden rounded-lg border border-slate-200 bg-slate-950 dark:border-slate-800">
                    <img
                      src={activeReport.afterImage}
                      alt="AI change overlay plate"
                      className="h-full w-full object-cover opacity-85"
                    />
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        opacity: settings.defaultOverlayOpacity / 100,
                        background:
                          'radial-gradient(circle at 38% 45%, rgba(239,68,68,0.68) 0%, rgba(245,158,11,0.38) 26%, transparent 54%), radial-gradient(circle at 68% 60%, rgba(239,68,68,0.55) 0%, rgba(239,68,68,0.2) 22%, transparent 45%)',
                      }}
                    />
                    <div className="absolute bottom-2.5 start-3 rounded-md bg-slate-950/80 px-2.5 py-1 font-mono text-[11px] text-slate-100">
                      Overlay Opacity: {settings.defaultOverlayOpacity}%
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
