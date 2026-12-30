import { Fragment } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { REGION_TIMELINES } from '../../data/initialData';

export function TimelinePage() {
  const { language, theme } = useApp();
  const isAr = language === 'ar';
  const isDark = theme === 'dark';

  const gridColor = isDark ? 'rgba(148,163,184,0.14)' : '#e2e8f0';
  const axisColor = isDark ? '#94a3b8' : '#64748b';
  const tooltipBg = isDark ? '#0f172a' : '#ffffff';
  const tooltipBorder = isDark ? 'rgba(148,163,184,0.2)' : '#e2e8f0';

  const formatDelta = (val?: number) => {
    if (val === undefined) return '—';
    if (val === 0) return '0.00%';
    return `${val > 0 ? '+' : ''}${val.toFixed(2)}%`;
  };

  const deltaTone = (val?: number) => {
    if (!val || val === 0) return 'text-slate-500 dark:text-slate-400';
    return val > 0
      ? 'text-emerald-600 dark:text-emerald-400'
      : 'text-rose-600 dark:text-rose-400';
  };

  const qualityLabel = (q: 'High' | 'Moderate' | 'Low') => {
    if (q === 'High') return isAr ? 'عالية' : 'High';
    if (q === 'Moderate') return isAr ? 'متوسطة' : 'Moderate';
    return isAr ? 'منخفضة' : 'Low';
  };

  const qualityClass = (q: 'High' | 'Moderate' | 'Low') => {
    if (q === 'High')
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/25';
    if (q === 'Moderate')
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/25';
    return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/25';
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-600 dark:text-sky-400">
          {isAr ? 'الميزة 09' : 'FEATURE 09'}
        </p>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {isAr ? 'الخط الزمني للتغير التاريخي' : 'Historical Change Timeline'}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {isAr
            ? 'قارن الغطاء النباتي والمناطق المبنية والمياه عبر سنوات مختلفة.'
            : 'Compare vegetation, built-up areas, and water across different years.'}
        </p>
      </div>

      <div className="space-y-6">
        {REGION_TIMELINES.map((item) => {
          const chartData = item.rows
            .filter((r) => r.trend === 'Eligible')
            .map((r) => ({
              year: String(r.year),
              Vegetation: r.vegetationPct,
              'Built-up': r.builtUpPct,
              Water: r.waterPct,
            }));

          return (
            <section
              key={item.region}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0d1424] sm:p-6"
            >
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {isAr ? item.regionAr : item.region}
                </h2>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                  {isAr
                    ? `${chartData.length} سنوات مؤهلة للاتجاه`
                    : `${chartData.length} trend-eligible years`}
                </span>
              </div>

              <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full min-w-[680px] border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/90 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                      <th className="px-4 py-3 text-start">{isAr ? 'السنة' : 'Year'}</th>
                      <th className="px-4 py-3 text-end">{isAr ? 'التغطية' : 'Coverage'}</th>
                      <th className="px-4 py-3 text-start">{isAr ? 'الجودة' : 'Quality'}</th>
                      <th className="px-4 py-3 text-end">{isAr ? 'النباتات' : 'Vegetation'}</th>
                      <th className="px-4 py-3 text-end">{isAr ? 'المناطق المبنية' : 'Built-up'}</th>
                      <th className="px-4 py-3 text-end">{isAr ? 'المياه' : 'Water'}</th>
                      <th className="px-4 py-3 text-start">{isAr ? 'الاتجاه' : 'Trend'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {item.rows.map((row, idx) => (
                      <Fragment key={`${item.region}-${row.year}`}>
                        <tr className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/35">
                          <td className="px-4 py-3.5 font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                            {row.year}
                          </td>
                          <td className="px-4 py-3.5 text-end font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                            {row.coveragePct.toFixed(2)}%
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${qualityClass(
                                row.quality
                              )}`}
                            >
                              {qualityLabel(row.quality)}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-end font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">
                            {row.vegetationPct.toFixed(2)}%
                          </td>
                          <td className="px-4 py-3.5 text-end font-mono text-blue-700 dark:text-blue-400 tabular-nums">
                            {row.builtUpPct.toFixed(2)}%
                          </td>
                          <td className="px-4 py-3.5 text-end font-mono text-cyan-700 dark:text-cyan-400 tabular-nums">
                            {row.waterPct.toFixed(2)}%
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`text-xs font-medium whitespace-nowrap ${
                                row.trend === 'Eligible'
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-slate-400 dark:text-slate-500'
                              }`}
                            >
                              {row.trend === 'Eligible'
                                ? isAr
                                  ? 'مؤهل'
                                  : 'Eligible'
                                : isAr
                                ? 'غير مؤهل'
                                : 'Not eligible'}
                            </span>
                          </td>
                        </tr>
                        {idx > 0 && (
                          <tr className="bg-slate-50/55 text-xs dark:bg-slate-900/35">
                            <td
                              colSpan={3}
                              className="px-4 py-2 text-slate-500 dark:text-slate-400"
                            >
                              {isAr
                                ? 'التغير عن السنة السابقة'
                                : 'Change from previous year'}
                            </td>
                            <td
                              className={`px-4 py-2 text-end font-mono font-medium tabular-nums ${deltaTone(
                                row.deltaVeg
                              )}`}
                            >
                              {formatDelta(row.deltaVeg)}
                            </td>
                            <td
                              className={`px-4 py-2 text-end font-mono font-medium tabular-nums ${deltaTone(
                                row.deltaBuilt
                              )}`}
                            >
                              {formatDelta(row.deltaBuilt)}
                            </td>
                            <td
                              className={`px-4 py-2 text-end font-mono font-medium tabular-nums ${deltaTone(
                                row.deltaWater
                              )}`}
                            >
                              {formatDelta(row.deltaWater)}
                            </td>
                            <td className="px-4 py-2 text-slate-400">—</td>
                          </tr>
                        )}
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6">
                <h3 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {isAr ? 'اتجاه الغطاء الأرضي' : 'Land Cover Trend'}
                </h3>
                <div className="h-[260px] w-full rounded-lg border border-slate-100 bg-slate-50/40 p-3 dark:border-slate-800/80 dark:bg-slate-900/30">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 10, right: 18, left: 0, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                      <XAxis
                        dataKey="year"
                        tick={{ fill: axisColor, fontSize: 12 }}
                        axisLine={{ stroke: gridColor }}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 100]}
                        tickFormatter={(v) => `${v}%`}
                        tick={{ fill: axisColor, fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                        width={46}
                      />
                      <Tooltip
                        formatter={(value: unknown) => [
                          `${Number(value ?? 0).toFixed(2)}%`,
                          '',
                        ]}
                        contentStyle={{
                          backgroundColor: tooltipBg,
                          borderColor: tooltipBorder,
                          borderRadius: '0.625rem',
                          fontSize: '12px',
                        }}
                      />
                      <Legend
                        iconType="circle"
                        wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                      />
                      <Line
                        type="monotone"
                        dataKey="Vegetation"
                        name={isAr ? 'النباتات' : 'Vegetation'}
                        stroke="#16a34a"
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: '#16a34a', strokeWidth: 0 }}
                        activeDot={{ r: 6 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="Built-up"
                        name={isAr ? 'المناطق المبنية' : 'Built-up'}
                        stroke="#2563eb"
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: '#2563eb', strokeWidth: 0 }}
                        activeDot={{ r: 6 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="Water"
                        name={isAr ? 'المياه' : 'Water'}
                        stroke="#0891b2"
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: '#0891b2', strokeWidth: 0 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
