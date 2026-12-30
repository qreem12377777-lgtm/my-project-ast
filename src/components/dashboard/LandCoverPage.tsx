import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { LAND_COVER_REGIONS } from '../../data/initialData';

interface MapTileProps {
  title: string;
  palette: 'blue' | 'rdylgn' | 'change-rb' | 'scl' | 'ndvi-change';
  seed: number;
}

/**
 * Generates crisp procedural remote-sensing spectral index heatmaps with calibrated colorbar.
 */
function SpectralMapCanvas({ title, palette, seed }: MapTileProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 320;
    const h = 190;
    canvas.width = w;
    canvas.height = h;
    const img = ctx.createImageData(w, h);
    const d = img.data;

    const noise = (x: number, y: number) => {
      const a = Math.sin(x * 0.04 + seed) * Math.cos(y * 0.055 + seed * 0.7);
      const b = Math.sin((x + y) * 0.028 + seed * 1.3);
      const c = Math.cos(x * 0.11 - y * 0.09 + seed * 0.3) * 0.3;
      return (a + b + c) / 2.3;
    };

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const coastLine = h * 0.34 - (x / w) * 32 + Math.sin(x * 0.045 + seed) * 10;
        const isSea = y < coastLine;
        const n = noise(x, y);

        let r = 200;
        let g = 220;
        let b = 235;

        if (palette === 'blue') {
          const t = isSea ? 0.72 + n * 0.22 : 0.22 + (n + 1) * 0.14;
          r = Math.round(230 - t * 200);
          g = Math.round(240 - t * 145);
          b = Math.round(248 - t * 65);
        } else if (palette === 'rdylgn') {
          if (isSea && y < coastLine - 4) {
            r = 250;
            g = 252;
            b = 255;
          } else {
            const t = Math.min(1, Math.max(0, 0.45 + n * 0.35));
            r = Math.round(t < 0.5 ? 245 : 245 - (t - 0.5) * 280);
            g = Math.round(t < 0.5 ? 185 + t * 110 : 240 - (t - 0.5) * 90);
            b = Math.round(115 - Math.abs(t - 0.5) * 60);
          }
        } else if (palette === 'change-rb') {
          const band = Math.exp(-Math.pow((y - coastLine) / 14, 2));
          const val = band * (0.6 + n * 0.5) + n * 0.25;
          if (val > 0.2) {
            r = 215;
            g = Math.round(110 - Math.min(85, val * 85));
            b = Math.round(95 - Math.min(70, val * 70));
          } else if (val < -0.15) {
            r = 55;
            g = 115;
            b = 195;
          } else {
            r = 250;
            g = 240;
            b = 195;
          }
        } else if (palette === 'scl') {
          if (isSea) {
            r = 12;
            g = 48;
            b = 102;
          } else {
            r = 246;
            g = 249;
            b = 252;
          }
        } else {
          // NDVI vegetation change map
          const c = n + Math.sin(x * 0.08 + y * 0.05) * 0.35;
          if (c > 0.42) {
            r = 220;
            g = 42;
            b = 42;
          } else if (c < -0.35) {
            r = 22;
            g = 163;
            b = 74;
          } else {
            r = 216;
            g = 222;
            b = 228;
          }
        }

        d[idx] = Math.min(255, Math.max(0, r));
        d[idx + 1] = Math.min(255, Math.max(0, g));
        d[idx + 2] = Math.min(255, Math.max(0, b));
        d[idx + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
  }, [palette, seed]);

  const barGradient =
    palette === 'blue' || palette === 'scl'
      ? 'from-blue-950 via-sky-500 to-slate-100'
      : palette === 'rdylgn'
      ? 'from-emerald-600 via-amber-200 to-rose-600'
      : palette === 'change-rb'
      ? 'from-blue-800 via-amber-100 to-red-700'
      : 'from-emerald-600 via-slate-200 to-red-600';

  return (
    <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1527]">
      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-3">
        {title}
      </div>
      <div className="flex items-stretch gap-3 bg-slate-50 dark:bg-slate-900/60 p-3 rounded-lg border border-slate-200/70 dark:border-slate-800">
        <canvas
          ref={canvasRef}
          className="flex-1 w-full h-36 rounded-md object-cover border border-slate-200/70 dark:border-slate-700"
        />
        <div className="flex flex-col items-center justify-between text-[9px] font-mono text-slate-500 shrink-0 py-0.5">
          <span>+1.0</span>
          <div className={`w-2.5 flex-1 my-1 rounded-full bg-gradient-to-b ${barGradient}`} />
          <span>-1.0</span>
        </div>
      </div>
    </div>
  );
}

export function LandCoverPage() {
  const { language } = useApp();
  const isAr = language === 'ar';

  const [regionName, setRegionName] = useState(LAND_COVER_REGIONS[0].region);
  const current =
    LAND_COVER_REGIONS.find((r) => r.region === regionName) ?? LAND_COVER_REGIONS[0];

  const maps: MapTileProps[] = [
    { title: 'MNDWI 2018', palette: 'blue', seed: current.seed + 1 },
    { title: 'MNDWI 2024', palette: 'blue', seed: current.seed + 4 },
    { title: 'MNDWI Change', palette: 'change-rb', seed: current.seed + 7 },
    { title: 'NDBI 2018', palette: 'rdylgn', seed: current.seed + 11 },
    { title: 'NDBI 2024', palette: 'rdylgn', seed: current.seed + 14 },
    { title: 'NDBI Change', palette: 'change-rb', seed: current.seed + 18 },
    { title: 'Water SCL 2018', palette: 'scl', seed: current.seed + 22 },
    { title: 'Water SCL 2024', palette: 'scl', seed: current.seed + 25 },
    { title: 'Water SCL Change', palette: 'change-rb', seed: current.seed + 29 },
    { title: `${current.region} Vegetation Change Map`, palette: 'ndvi-change', seed: current.seed + 33 },
  ];

  return (
    <div className="space-y-7 animate-fade-up">
      {/* Header matching Screenshot 10 */}
      <div>
        <div className="text-[11px] font-semibold tracking-[0.14em] text-blue-600 dark:text-sky-400 mb-1">
          FEATURE 08
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {isAr ? 'تحليل الغطاء الأرضي' : 'Land Cover Analysis'}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {isAr
            ? 'قارن تغيرات النباتات والمناطق المبنية والمياه بين عامي 2018 و 2024.'
            : 'Compare vegetation, built-up areas, and water changes between 2018 and 2024.'}
        </p>
      </div>

      {/* Region Selector Bar */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0d1527] border border-slate-200/90 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {isAr ? 'اختر المنطقة' : 'Select Region'}
          </span>
          <select
            value={regionName}
            onChange={(e) => setRegionName(e.target.value)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 min-w-[180px]"
          >
            {LAND_COVER_REGIONS.map((r) => (
              <option key={r.region} value={r.region}>
                {isAr ? r.regionAr : r.region}
              </option>
            ))}
          </select>
        </div>

        <div className="px-3.5 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-medium">
          {isAr ? `تم تحميل التحليل لمنطقة ${current.regionAr}.` : `Analysis loaded for ${current.region}.`}
        </div>
      </div>

      {/* 3 Change KPI Cards matching Screenshot 10 */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          {
            label: isAr ? 'تغيّر النباتات' : 'Vegetation Change',
            val: `${current.vegetationChangeKm2.toFixed(3)} km²`,
          },
          {
            label: isAr ? 'تغيّر المناطق المبنية' : 'Built-up Change',
            val: `${current.builtUpChangeKm2.toFixed(3)} km²`,
          },
          {
            label: isAr ? 'تغيّر المياه' : 'Water Change',
            val: `${current.waterChangeKm2.toFixed(3)} km²`,
          },
        ].map((k) => (
          <div
            key={k.label}
            className="p-6 rounded-2xl bg-white dark:bg-[#0d1527] border border-slate-200/90 dark:border-slate-800 shadow-sm"
          >
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">{k.label}</div>
            <div className="mt-2 font-mono tabular-nums text-2xl font-bold text-blue-600 dark:text-sky-400">
              {k.val}
            </div>
            <div className="mt-1 text-[11px] text-slate-400">2018–2024 (km²)</div>
          </div>
        ))}
      </div>

      {/* Regional Statistics Table */}
      <div className="rounded-2xl bg-white dark:bg-[#0d1527] border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {isAr ? 'الإحصاءات الإقليمية' : 'Regional Statistics'}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200/80 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <th className="py-3 px-6 text-start font-semibold">{isAr ? 'الفئة' : 'Category'}</th>
                <th className="py-3 px-4 text-start font-semibold">2018 (km²)</th>
                <th className="py-3 px-4 text-start font-semibold">2024 (km²)</th>
                <th className="py-3 px-4 text-start font-semibold">{isAr ? 'التغيّر (km²)' : 'Change (km²)'}</th>
                <th className="py-3 px-6 text-start font-semibold">{isAr ? 'التغيّر (%)' : 'Change (%)'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
              {current.rows.map((row) => (
                <tr key={row.category}>
                  <td className="py-3.5 px-6 font-medium text-slate-800 dark:text-slate-200">
                    {isAr ? row.categoryAr : row.category}
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    {row.val2018.toFixed(3)}
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-slate-900 dark:text-white">
                    {row.val2024.toFixed(3)}
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {row.changeKm2.toFixed(3)}
                  </td>
                  <td
                    className={`py-3.5 px-6 font-mono tabular-nums font-semibold ${
                      row.changePct > 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {row.changePct > 0 ? '+' : ''}
                    {row.changePct.toFixed(2)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Land Cover Spectral Maps Grid matching Screenshot 11 */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#0d1527] border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-5">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {isAr ? 'خرائط الغطاء الأرضي' : 'Land Cover Maps'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {isAr ? 'خرائط التحليل الفضائي المتاحة للمنطقة المحددة.' : 'Available satellite analysis maps for the selected region.'}
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {maps.map((m) => (
            <SpectralMapCanvas key={m.title} {...m} />
          ))}
        </div>
      </div>
    </div>
  );
}
