import { Award } from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { THRESHOLD_EVALUATION } from '../../data/initialData';

export function EvaluationPage() {
  const { language, theme } = useApp();
  const isAr = language === 'ar';
  const isDark = theme === 'dark';

  const bestRow = THRESHOLD_EVALUATION.find((r) => r.isBest) ?? THRESHOLD_EVALUATION[THRESHOLD_EVALUATION.length - 1];

  const metrics = [
    {
      label: isAr ? 'الدقة (Precision)' : 'Precision',
      value: bestRow.precision,
      desc: isAr ? 'التنبؤات الإيجابية الصحيحة' : 'Correct positive predictions',
      barColor: 'bg-blue-600',
      textColor: 'text-blue-600 dark:text-blue-400',
    },
    {
      label: isAr ? 'الاستدعاء (Recall)' : 'Recall',
      value: bestRow.recall,
      desc: isAr ? 'التغيرات الفعلية المكتشفة' : 'Actual changes detected',
      barColor: 'bg-cyan-500',
      textColor: 'text-cyan-600 dark:text-cyan-400',
    },
    {
      label: isAr ? 'درجة F1 (F1-Score)' : 'F1-Score',
      value: bestRow.f1Score,
      desc: isAr ? 'التوازن بين الدقة والاستدعاء' : 'Balance between precision and recall',
      barColor: 'bg-violet-600',
      textColor: 'text-violet-600 dark:text-violet-400',
    },
    {
      label: isAr ? 'التقاطع فوق الاتحاد (IoU)' : 'IoU',
      value: bestRow.iou,
      desc: isAr ? 'التداخل بين التغيرات المتوقعة والفعلية' : 'Overlap between predicted and actual changes',
      barColor: 'bg-amber-500',
      textColor: 'text-amber-600 dark:text-amber-400',
    },
  ];

  const chartData = THRESHOLD_EVALUATION.map((r) => ({
    threshold: r.threshold.toFixed(2),
    Precision: r.precision,
    Recall: r.recall,
    'F1-Score': r.f1Score,
    IoU: r.iou,
  }));

  const gridColor = isDark ? 'rgba(148,163,184,0.14)' : '#e2e8f0';
  const axisColor = isDark ? '#94a3b8' : '#64748b';
  const tooltipBg = isDark ? '#0f172a' : '#ffffff';
  const tooltipBorder = isDark ? 'rgba(148,163,184,0.2)' : '#e2e8f0';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-600 dark:text-sky-400">
          {isAr ? 'الميزة 11' : 'FEATURE 11'}
        </p>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {isAr ? 'تقييم نموذج الذكاء الاصطناعي' : 'AI Model Evaluation'}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {isAr
            ? 'قيّم أداء نموذج كشف التغيرات في صور الأقمار الصناعية.'
            : 'Evaluate the performance of the satellite change detection model.'}
        </p>
      </div>

      {/* Top Metrics Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0d1424] sm:p-6">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {isAr ? 'مؤشرات أداء النموذج' : 'Model Performance Metrics'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isAr
                ? 'نظرة عامة على نتائج التحقق من نموذج الذكاء الاصطناعي.'
                : 'Overview of the AI model validation results.'}
            </p>
          </div>
          <p className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-[11px] text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
            Model: siamese_unet_retrained_best.pth | Validation Images: 20
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((m) => (
            <div
              key={m.label}
              className="rounded-xl border border-slate-200/90 bg-slate-50/55 p-4 dark:border-slate-800 dark:bg-slate-900/50"
            >
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {m.label}
              </p>
              <p className={`mt-2 font-mono text-2xl font-bold tabular-nums ${m.textColor}`}>
                {m.value.toFixed(2)}%
              </p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${m.barColor}`}
                  style={{ width: `${Math.min(100, Math.max(0, m.value))}%` }}
                />
              </div>
              <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">{m.desc}</p>
            </div>
          ))}
        </div>

        {/* Best Threshold Callout */}
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-blue-200 bg-blue-50/75 px-4 py-3.5 dark:border-blue-500/30 dark:bg-blue-500/10">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
            <Award className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700 dark:text-sky-300">
              {isAr ? 'أفضل عتبة تصنيف' : 'BEST CLASSIFICATION THRESHOLD'}
            </p>
            <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">
              {isAr
                ? `أفضل عتبة: ${bestRow.threshold.toFixed(2)} (تم اختيارها حسب F1-score)`
                : `Best Threshold: ${bestRow.threshold.toFixed(2)} (Selected by F1-score)`}
            </p>
          </div>
        </div>
      </section>

      {/* Middle Chart Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0d1424] sm:p-6">
        <div className="mb-4">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {isAr ? 'رسوم تقييم النموذج' : 'Model Evaluation Charts'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isAr
              ? 'قارن أداء النموذج عبر عتبات تصنيف مختلفة.'
              : 'Compare model performance across different classification thresholds.'}
          </p>
        </div>

        <div className="h-[320px] w-full rounded-lg border border-slate-100 bg-slate-50/40 p-3 dark:border-slate-800 dark:bg-slate-900/30">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 14, right: 20, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="threshold"
                tick={{ fill: axisColor, fontSize: 12 }}
                axisLine={{ stroke: gridColor }}
                tickLine={false}
              />
              <YAxis
                domain={[20, 100]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fill: axisColor, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={46}
              />
              <Tooltip
                formatter={(value: unknown) => [`${Number(value ?? 0).toFixed(2)}%`, '']}
                contentStyle={{
                  backgroundColor: tooltipBg,
                  borderColor: tooltipBorder,
                  borderRadius: '0.625rem',
                  fontSize: '12px',
                }}
              />
              <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <ReferenceLine
                x="0.95"
                stroke="#8b5cf6"
                strokeDasharray="4 4"
                label={{
                  value: isAr ? 'الأفضل' : 'Best',
                  position: 'top',
                  fill: '#8b5cf6',
                  fontSize: 11,
                }}
              />
              <Line
                type="monotone"
                dataKey="Precision"
                name={isAr ? 'الدقة' : 'Precision'}
                stroke="#2563eb"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#2563eb', strokeWidth: 0 }}
              />
              <Line
                type="monotone"
                dataKey="Recall"
                name={isAr ? 'الاستدعاء' : 'Recall'}
                stroke="#06b6d4"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#06b6d4', strokeWidth: 0 }}
              />
              <Line
                type="monotone"
                dataKey="F1-Score"
                name="F1-Score"
                stroke="#8b5cf6"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#8b5cf6', strokeWidth: 0 }}
              />
              <Line
                type="monotone"
                dataKey="IoU"
                name="IoU"
                stroke="#f59e0b"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#f59e0b', strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Bottom Comparison Table */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0d1424] sm:p-6">
        <div className="mb-4">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {isAr ? 'مقارنة العتبات' : 'Threshold Comparison'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isAr
              ? 'مقارنة تفصيلية للدقة والاستدعاء ودرجة F1 وIoU.'
              : 'Detailed comparison of precision, recall, F1-score, and IoU.'}
          </p>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full min-w-[600px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400">
                <th className="px-4 py-3 text-start">{isAr ? 'العتبة' : 'Threshold'}</th>
                <th className="px-4 py-3 text-end">{isAr ? 'الدقة' : 'Precision'}</th>
                <th className="px-4 py-3 text-end">{isAr ? 'الاستدعاء' : 'Recall'}</th>
                <th className="px-4 py-3 text-end">F1-Score</th>
                <th className="px-4 py-3 text-end">IoU</th>
                <th className="px-4 py-3 text-start">{isAr ? 'ملاحظة' : 'Selection'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {THRESHOLD_EVALUATION.map((row) => (
                <tr
                  key={row.threshold}
                  className={
                    row.isBest
                      ? 'bg-violet-50/60 dark:bg-violet-500/10'
                      : 'transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/35'
                  }
                >
                  <td className="px-4 py-3.5 font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                    {row.threshold.toFixed(2)}
                  </td>
                  <td className="px-4 py-3.5 text-end font-mono text-blue-700 dark:text-blue-400 tabular-nums">
                    {row.precision.toFixed(2)}%
                  </td>
                  <td className="px-4 py-3.5 text-end font-mono text-cyan-700 dark:text-cyan-400 tabular-nums">
                    {row.recall.toFixed(2)}%
                  </td>
                  <td className="px-4 py-3.5 text-end font-mono font-semibold text-violet-700 dark:text-violet-300 tabular-nums">
                    {row.f1Score.toFixed(2)}%
                  </td>
                  <td className="px-4 py-3.5 text-end font-mono text-amber-700 dark:text-amber-400 tabular-nums">
                    {row.iou.toFixed(2)}%
                  </td>
                  <td className="px-4 py-3.5">
                    {row.isBest ? (
                      <span className="inline-flex items-center rounded-md border border-violet-200 bg-violet-100 px-2.5 py-0.5 text-xs font-semibold text-violet-800 whitespace-nowrap dark:border-violet-500/30 dark:bg-violet-500/20 dark:text-violet-200">
                        {isAr ? 'أفضل F1-score' : 'Best F1-score'}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
