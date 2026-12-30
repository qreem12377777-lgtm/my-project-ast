import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  FileText,
  Image as ImageIcon,
  Layers,
  Loader2,
  Satellite,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEMO_CASES } from '../../data/initialData';
import type { AnalysisRecord } from '../../types/aisat';
import { generateChangeMask } from '../../utils/changeDetection';

export function NewAnalysisPage() {
  const {
    language,
    analyses,
    selectedMapLocation,
    setSelectedMapLocation,
    addAnalysis,
    addReport,
    settings,
    setDashboardPage,
  } = useApp();
  const isAr = language === 'ar';

  const [mode, setMode] = useState<'demo' | 'real'>('demo');
  const [selectedDemoId, setSelectedDemoId] = useState<string>(DEMO_CASES[0].id);
  const [beforeFile, setBeforeFile] = useState<string | null>(null);
  const [afterFile, setAfterFile] = useState<string | null>(null);
  const [beforeDate, setBeforeDate] = useState('01/12/2018');
  const [afterDate, setAfterDate] = useState('02/12/2026');
  const [lat, setLat] = useState(selectedMapLocation.lat);
  const [lng, setLng] = useState(selectedMapLocation.lng);
  const [showOverlay, setShowOverlay] = useState(false);
  const [opacity, setOpacity] = useState(settings.defaultOverlayOpacity);
  const [mapStyle, setMapStyle] = useState<'street' | 'satellite'>('street');
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<AnalysisRecord | null>(null);
  const [maskUrl, setMaskUrl] = useState('');
  const [statusMsg, setStatusMsg] = useState('Location selected. You can now detect changes.');
  const [error, setError] = useState('');

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);
  const markerGroupRef = useRef<L.LayerGroup | null>(null);

  const activeDemo = DEMO_CASES.find((d) => d.id === selectedDemoId) ?? DEMO_CASES[0];

  // Keep synced with external map jump (e.g., from History -> View on GIS Map)
  useEffect(() => {
    setLat(selectedMapLocation.lat);
    setLng(selectedMapLocation.lng);
  }, [selectedMapLocation]);

  // Initialize Leaflet interactive map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [lat, lng],
      zoom: 11,
      zoomControl: true,
    });

    tileRef.current = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 18,
    }).addTo(map);

    markerGroupRef.current = L.layerGroup().addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      const nextLat = Number(e.latlng.lat.toFixed(5));
      const nextLng = Number(e.latlng.lng.toFixed(5));
      setLat(nextLat);
      setLng(nextLng);
      setSelectedMapLocation({ lat: nextLat, lng: nextLng });
      setStatusMsg(isAr ? 'تم تحديد الموقع. يمكنك الآن تشغيل التحليل.' : 'Location selected. You can now detect changes.');
    });

    mapRef.current = map;
    setTimeout(() => map.invalidateSize(), 150);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Switch basemap
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileRef.current) map.removeLayer(tileRef.current);
    const url =
      mapStyle === 'satellite'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    tileRef.current = L.tileLayer(url, {
      attribution: mapStyle === 'satellite' ? 'Tiles &copy; Esri' : '&copy; OpenStreetMap',
      maxZoom: 18,
    }).addTo(map);
    tileRef.current.bringToBack();
  }, [mapStyle]);

  // Update marker and AI Change Map overlay
  useEffect(() => {
    const map = mapRef.current;
    const group = markerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    const bounds: [[number, number], [number, number]] = [
      [lat - 0.035, lng - 0.045],
      [lat + 0.035, lng + 0.045],
    ];

    if (showOverlay && maskUrl) {
      L.imageOverlay(maskUrl, bounds, { opacity: opacity / 100 }).addTo(group);
      L.rectangle(bounds, {
        color: '#2563eb',
        weight: 2,
        dashArray: '5 4',
        fillOpacity: 0.03,
      }).addTo(group);
    }

    L.circleMarker([lat, lng], {
      radius: 8,
      color: '#ffffff',
      weight: 2.5,
      fillColor: '#2563eb',
      fillOpacity: 1,
    })
      .bindPopup(`<strong>${lat.toFixed(5)}, ${lng.toFixed(5)}</strong>`)
      .addTo(group);

    map.flyTo([lat, lng], 11, { duration: 0.65 });
  }, [lat, lng, showOverlay, opacity, maskUrl]);

  const handleSelectDemo = (id: string) => {
    const found = DEMO_CASES.find((d) => d.id === id);
    if (!found) return;
    setSelectedDemoId(id);
    setLat(found.latitude);
    setLng(found.longitude);
    setSelectedMapLocation({ lat: found.latitude, lng: found.longitude });
    setBeforeDate(found.beforeDate);
    setAfterDate(found.afterDate);
    setStatusMsg(isAr ? `تم اختيار حالة ${found.nameAr}. يمكنك الآن بدء التحليل.` : `${found.name} selected. You can now detect changes.`);
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>, slot: 'before' | 'after') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        if (slot === 'before') setBeforeFile(reader.result);
        else setAfterFile(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDetect = async () => {
    setError('');
    const srcBefore = mode === 'demo' ? activeDemo.beforeImage : beforeFile;
    const srcAfter = mode === 'demo' ? activeDemo.afterImage : afterFile;

    if (!srcBefore || !srcAfter) {
      setError(isAr ? 'يرجى رفع صورتي قبل وبعد قبل التحليل.' : 'Please upload both Before and After satellite images.');
      return;
    }

    setRunning(true);
    try {
      const output = await generateChangeMask(srcBefore, srcAfter, 0.48, 'cyan-red');
      setMaskUrl(output.maskDataUrl);
      const pct = mode === 'demo' ? activeDemo.changePercentage : Number((output.changePercentage * 0.25).toFixed(2));
      const areaSqKm = Number(((28.4 * pct) / 100).toFixed(2));
      const areaHectares = Number((areaSqKm * 100).toFixed(2));
      const areaSqMeters = Math.round(areaSqKm * 1_000_000);
      const classification: AnalysisRecord['classification'] =
        pct >= 2.0 ? 'High Change' : pct >= 1.2 ? 'Moderate Change' : 'Low Change';

      const nextNum = (analyses[0]?.number ?? 15) + 1;
      const newRecord: AnalysisRecord = {
        id: `ANALYSIS-${String(nextNum).padStart(3, '0')}`,
        number: nextNum,
        title: 'Satellite Analysis',
        titleAr: 'تحليل قمر صناعي',
        location: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
        locationAr: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
        analysisDateTime: new Date().toLocaleString('en-GB'),
        shortDate: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
        beforeDate,
        afterDate,
        changePercentage: pct,
        classification,
        detectionStatus: 'Change Detected',
        latitude: lat,
        longitude: lng,
        areaSqMeters,
        areaHectares,
        areaSqKm,
        beforeImage: srcBefore,
        afterImage: srcAfter,
        changeMaskImage: output.maskDataUrl,
        isDemo: mode === 'demo',
      };

      setResult(newRecord);
      setShowOverlay(true);
      addAnalysis(newRecord);

      const stamp = new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 14);
      addReport({
        id: `SAT-${stamp.slice(0, 8)}-${stamp.slice(8, 14)}`,
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        analysisId: newRecord.id,
        region: newRecord.location,
        changePercentage: pct,
        classification,
        beforeDate,
        afterDate,
        latitude: lat,
        longitude: lng,
        beforeImage: srcBefore,
        afterImage: srcAfter,
        areaSqKm,
      });

      setStatusMsg(isAr ? 'اكتمل التحليل وتم حفظ التقرير بنجاح.' : 'Change detection completed and PDF report dossier saved.');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-7 animate-fade-up">
      {/* Page Header matching Screenshot 8 */}
      <div>
        <div className="text-[11px] font-semibold tracking-[0.14em] text-blue-600 dark:text-sky-400 mb-1">
          {isAr ? 'تحليل الذكاء الاصطناعي' : 'AI Analysis'}
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {isAr ? 'تحليل جديد' : 'New Analysis'}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {isAr
            ? 'ارفع صورتين فضائيتين لنفس المنطقة من تاريخين مختلفين.'
            : 'Upload two satellite images of the same area from different dates.'}
        </p>
      </div>

      {/* Mode Selection Cards matching Screenshot 8 */}
      <div>
        <div className="text-[11px] font-semibold tracking-[0.14em] text-blue-600 dark:text-sky-400 mb-1">
          {isAr ? 'اختر وضع التحليل' : 'Choose Analysis Mode'}
        </div>
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-4">
          {isAr ? 'كيف تود أن تبدأ؟' : 'How would you like to start?'}
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setMode('demo')}
            className={`text-start p-6 rounded-2xl border bg-white dark:bg-[#0d1527] transition-all cursor-pointer ${
              mode === 'demo'
                ? 'border-blue-600 ring-2 ring-blue-500/15 shadow-sm'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-blue-500/12 text-blue-600 dark:text-sky-400 flex items-center justify-center mb-3">
              <Satellite className="w-5 h-5" />
            </div>
            <div className="font-display font-bold text-base text-slate-900 dark:text-white">
              {isAr ? 'حالات الاختبار التجريبية' : 'Demo Test Cases'}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {isAr ? 'استكشف أمثلة الأقمار الصناعية الجاهزة.' : 'Explore the prepared satellite examples.'}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setMode('real')}
            className={`text-start p-6 rounded-2xl border bg-white dark:bg-[#0d1527] transition-all cursor-pointer ${
              mode === 'real'
                ? 'border-blue-600 ring-2 ring-blue-500/15 shadow-sm'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div className="font-display font-bold text-base text-slate-900 dark:text-white">
              {isAr ? 'تحليل صور حقيقية' : 'Real Image Analysis'}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {isAr ? 'ارفع صور الأقمار الصناعية الخاصة بك.' : 'Upload your own satellite images.'}
            </div>
          </button>
        </div>
      </div>

      {/* Demo Cases OR Upload Slots */}
      {mode === 'demo' ? (
        <div className="p-6 rounded-2xl bg-white dark:bg-[#0d1527] border border-slate-200/90 dark:border-slate-800 shadow-sm">
          <div className="text-[11px] font-semibold tracking-[0.14em] text-blue-600 dark:text-sky-400 mb-1">
            {isAr ? 'حالات الذكاء الاصطناعي' : 'AI Test Cases'}
          </div>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mb-4">
            {isAr ? 'اختر حالة الاختبار الفضائية' : 'Select Satellite Test Case'}
          </h3>
          <div className="grid sm:grid-cols-3 gap-3.5">
            {DEMO_CASES.map((dc) => {
              const selected = dc.id === selectedDemoId;
              return (
                <button
                  key={dc.id}
                  type="button"
                  onClick={() => handleSelectDemo(dc.id)}
                  className={`p-4 rounded-xl border text-start transition-all cursor-pointer ${
                    selected
                      ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-500/12 text-blue-700 dark:text-sky-300 font-semibold'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400/60'
                  }`}
                >
                  <div className="text-sm">{isAr ? dc.nameAr : dc.name}</div>
                  <div className="text-[11px] font-mono text-slate-400 mt-1">
                    {dc.latitude.toFixed(4)}, {dc.longitude.toFixed(4)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="p-6 rounded-2xl bg-white dark:bg-[#0d1527] border border-slate-200/90 dark:border-slate-800 shadow-sm grid md:grid-cols-2 gap-5">
          <label className="cursor-pointer block">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              {isAr ? 'صورة ما قبل (Before Image)' : 'Before Satellite Image'}
            </span>
            <div className="h-52 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 flex items-center justify-center overflow-hidden bg-slate-50 dark:bg-slate-900/50">
              {beforeFile ? (
                <img src={beforeFile} alt="Before upload" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center px-4">
                  <Upload className="w-6 h-6 mx-auto text-slate-400 mb-2" />
                  <span className="text-xs text-slate-500">{isAr ? 'اضغط لرفع صورة قبل' : 'Click to upload Before image'}</span>
                </div>
              )}
            </div>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e, 'before')} />
          </label>

          <label className="cursor-pointer block">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              {isAr ? 'صورة ما بعد (After Image)' : 'After Satellite Image'}
            </span>
            <div className="h-52 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 flex items-center justify-center overflow-hidden bg-slate-50 dark:bg-slate-900/50">
              {afterFile ? (
                <img src={afterFile} alt="After upload" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center px-4">
                  <ImageIcon className="w-6 h-6 mx-auto text-slate-400 mb-2" />
                  <span className="text-xs text-slate-500">{isAr ? 'اضغط لرفع صورة بعد' : 'Click to upload After image'}</span>
                </div>
              )}
            </div>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e, 'after')} />
          </label>
        </div>
      )}

      {/* Action Bar matching Screenshot 8 */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={running}
            onClick={handleDetect}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
            <span>{running ? (isAr ? 'جاري الكشف...' : 'Detecting Changes...') : (isAr ? 'توليد التقرير والكشف' : 'Generate Report')}</span>
          </button>
          {result && (
            <button
              type="button"
              onClick={() => setDashboardPage('reports')}
              className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {isAr ? 'عرض في التقارير' : 'Open Reports'}
            </button>
          )}
        </div>

        <div className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1527] text-xs text-slate-600 dark:text-slate-300">
          {statusMsg}
        </div>
        {error && (
          <p className="text-xs text-rose-600 bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-2.5">
            {error}
          </p>
        )}
      </div>

      {/* Interactive GIS Map matching Screenshots 8–9 */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#0d1527] border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-[11px] font-semibold tracking-[0.14em] text-blue-600 dark:text-sky-400 mb-1">
              {isAr ? 'تحليل GIS' : 'GIS Analysis'}
            </div>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {isAr ? 'الخريطة التفاعلية' : 'Interactive Map'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isAr ? 'انقر على الخريطة لتحديد الموقع الجغرافي.' : 'Select a geographical location for the satellite analysis.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMapStyle((s) => (s === 'street' ? 'satellite' : 'street'))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{mapStyle === 'street' ? 'Satellite' : 'Street'}</span>
            </button>
          </div>
        </div>

        <div className="h-[380px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
          <div ref={mapContainerRef} className="w-full h-full" />
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800">
          {isAr
            ? 'انقر على الخريطة لتحديد موقع. تُستخدم الإحداثيات المحددة مع تقرير كشف التغيرات.'
            : 'Click on the map to select a location. The selected coordinates can be used with the satellite change detection report.'}
        </p>
      </div>

      {/* Exact GIS Analysis / Changed Area / Selected Location / AI Change Map panels matching Screenshot 9 */}
      <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#0d1527] border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-6">
        <div className="space-y-2.5">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            {isAr ? 'تحليل GIS' : 'GIS Analysis'}
          </h3>
          {[
            { label: isAr ? 'التغيّر المكتشف:' : 'Detected Change:', value: result ? `${result.changePercentage.toFixed(2)}%` : 'Not available' },
            { label: isAr ? 'حالة الكشف:' : 'Detection Status:', value: result ? result.detectionStatus : 'Not available' },
            { label: isAr ? 'تصنيف التغيّر:' : 'Change Classification:', value: result ? result.classification : 'Not available' },
          ].map((row) => (
            <div
              key={row.label}
              className="px-4 py-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex items-center justify-between text-xs sm:text-sm"
            >
              <span className="font-semibold text-slate-700 dark:text-slate-300">{row.label}</span>
              <span className={result ? 'font-mono font-semibold text-blue-600 dark:text-sky-400' : 'text-slate-400'}>
                {row.value}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-2.5">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            {isAr ? 'قياس المساحة المتغيرة' : 'Changed Area Measurement'}
          </h3>
          {[
            { label: isAr ? 'المساحة (متر مربع):' : 'Area (Square Meters):', value: result ? `${result.areaSqMeters.toLocaleString()} m²` : 'Not available' },
            { label: isAr ? 'المساحة (هكتار):' : 'Area (Hectares):', value: result ? `${result.areaHectares} ha` : 'Not available' },
            { label: isAr ? 'المساحة (كيلومتر مربع):' : 'Area (Square Kilometers):', value: result ? `${result.areaSqKm} km²` : 'Not available' },
          ].map((row) => (
            <div
              key={row.label}
              className="px-4 py-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex items-center justify-between text-xs sm:text-sm"
            >
              <span className="font-semibold text-slate-700 dark:text-slate-300">{row.label}</span>
              <span className={result ? 'font-mono font-semibold text-slate-900 dark:text-white' : 'text-slate-400'}>
                {row.value}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            {isAr ? 'الموقع المحدد' : 'Selected Location'}
          </h3>
          <div className="grid sm:grid-cols-2 gap-3.5">
            <div className="px-4 py-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex items-center gap-3">
              <span className="text-xs text-slate-500">{isAr ? 'خط العرض' : 'Latitude'}</span>
              <input
                type="number"
                step="0.0001"
                value={lat}
                onChange={(e) => setLat(Number(e.target.value))}
                className="font-mono font-semibold text-sm bg-transparent text-slate-900 dark:text-white focus:outline-none flex-1"
              />
            </div>
            <div className="px-4 py-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex items-center gap-3">
              <span className="text-xs text-slate-500">{isAr ? 'خط الطول' : 'Longitude'}</span>
              <input
                type="number"
                step="0.0001"
                value={lng}
                onChange={(e) => setLng(Number(e.target.value))}
                className="font-mono font-semibold text-sm bg-transparent text-slate-900 dark:text-white focus:outline-none flex-1"
              />
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            {isAr ? 'خريطة التغيّر بالذكاء الاصطناعي' : 'AI Change Map'}
          </h3>
          <div className="px-4 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            {showOverlay && maskUrl
              ? isAr ? 'الطبقة نشطة فوق الخريطة' : 'Overlay active on map'
              : isAr ? 'الطبقة غير نشطة' : 'Overlay not active'}
          </div>
          <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setShowOverlay((s) => !s)}
              disabled={!maskUrl}
              className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-blue-600 hover:text-white disabled:opacity-50 text-xs font-semibold transition-colors cursor-pointer"
            >
              {showOverlay ? (isAr ? 'إخفاء الطبقة' : 'Hide Overlay') : (isAr ? 'إظهار الطبقة' : 'Show Overlay')}
            </button>
            <div className="flex-1 min-w-[200px] space-y-1">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {isAr ? 'شفافية الطبقة' : 'Overlay Transparency'}
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>
            <span className="px-2.5 py-1 rounded-md bg-blue-500/12 font-mono text-xs font-semibold text-blue-600 dark:text-sky-400">
              {opacity}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
