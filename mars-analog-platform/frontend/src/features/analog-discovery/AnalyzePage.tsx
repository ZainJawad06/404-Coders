import React, { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CloudUpload,
  CheckCircle,
  AlertTriangle,
  X,
  Loader2,
  Info,
} from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import { apiClient } from '../../lib/api/client';

// ─── Types ──────────────────────────────────────────────────────────────────

interface EarthSample {
  id: string;
  name: string;
  lat: number;
  lon: number;
  resolution: string;
}

interface MarsSample {
  id: string;
  name: string;
  lat: number;
  lon: number;
  resolution: string;
  instrument: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const EARTH_SAMPLES: EarthSample[] = [
  { id: 'earth_arctic', name: 'Canadian High Arctic (DEM)', lat: 75.1, lon: -110.9, resolution: '463 m/px · ASTER' },
  { id: 'earth_lut', name: 'Dasht-e Lut Desert (DEM)', lat: 30.3, lon: 58.1, resolution: '463 m/px · ASTER' },
  { id: 'atacama-07', name: 'Atacama Desert (Reference)', lat: -23.5, lon: -67.8, resolution: '30 m/px · Planned' },
];

const MARS_SAMPLES: MarsSample[] = [
  { id: 'mars_region_01', name: 'Utopia Basin South (R01)', lat: 60.0, lon: 105.0, resolution: '463 m/px', instrument: 'MOLA' },
  { id: 'mars_region_04', name: 'Arcadia Plains (R04)', lat: 60.0, lon: 195.0, resolution: '463 m/px', instrument: 'MOLA' },
  { id: 'mars_region_02', name: 'Utopia Rim Scarp (R02)', lat: 73.0, lon: 110.0, resolution: '463 m/px', instrument: 'MOLA' },
];

const ANALYSIS_SCALES = [1, 2, 4] as const;

// ─── Helper: format lat/lon ───────────────────────────────────────────────────

function formatCoord(lat: number, lon: number): string {
  const latStr = `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? 'N' : 'S'}`;
  const lonStr = `${Math.abs(lon).toFixed(1)}°${lon >= 0 ? 'E' : 'W'}`;
  return `${latStr} ${lonStr}`;
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function EarthSampleCard({ sample, onRun }: { sample: EarthSample; onRun: () => void }) {
  return (
    <div className="rounded-[10px] border border-gray-200 overflow-hidden bg-white hover:shadow-md transition-shadow">
      <div className="w-full h-16 rounded-t-lg bg-gradient-to-br from-[#3a7bd5] to-[#00d2d3]" />
      <div className="p-3">
        <p className="font-semibold text-sm text-gray-900">{sample.name}</p>
        <p className="font-mono text-xs text-gray-500 mt-0.5">{formatCoord(sample.lat, sample.lon)}</p>
        <p className="text-xs text-gray-400 mt-0.5">{sample.resolution}</p>
        <button
          onClick={onRun}
          className="mt-2 text-xs text-earth-blue hover:underline font-medium"
        >
          Run analysis →
        </button>
      </div>
    </div>
  );
}

function MarsSampleCard({ sample, onRun }: { sample: MarsSample; onRun: () => void }) {
  return (
    <div className="rounded-[10px] border border-gray-200 overflow-hidden bg-white hover:shadow-md transition-shadow">
      <div className="w-full h-16 rounded-t-lg bg-gradient-to-br from-[#C11720] to-[#ff8c42]" />
      <div className="p-3">
        <p className="font-semibold text-sm text-gray-900">{sample.name}</p>
        <p className="font-mono text-xs text-gray-500 mt-0.5">{formatCoord(sample.lat, sample.lon)}</p>
        <p className="text-xs text-gray-400 mt-0.5">{sample.resolution} · {sample.instrument}</p>
        <button
          onClick={onRun}
          className="mt-2 text-xs text-mars-red hover:underline font-medium"
        >
          Run analysis →
        </button>
      </div>
    </div>
  );
}


// ─── Main Page ────────────────────────────────────────────────────────────────

export function AnalyzePage() {

  const navigate = useNavigate();

  // File state
  const [earthFile, setEarthFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const earthFileInputRef = useRef<HTMLInputElement>(null);

  // Validation banner & error state
  const [showBanner, setShowBanner] = useState(true);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Run controls
  const [scales, setScales] = useState<Set<number>>(new Set([1, 2, 4]));
  const [isRunning, setIsRunning] = useState(false);

  // ── Drag & drop handlers ─────────────────────────────────────────────────

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setUploadError(null);
    const file = e.dataTransfer.files[0];
    if (file) setEarthFile(file);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (file) setEarthFile(file);
  };

  // ── Scale toggle ──────────────────────────────────────────────────────────

  const toggleScale = (s: number) => {
    setScales(prev => {
      const next = new Set(prev);
      if (next.has(s)) {
        if (next.size === 1) return prev; // keep at least one
        next.delete(s);
      } else {
        next.add(s);
      }
      return next;
    });
  };

  // ── Run analysis ──────────────────────────────────────────────────────────

  const handleRun = async () => {
    setIsRunning(true);
    setUploadError(null);
    try {
      if (earthFile) {
        const formData = new FormData();
        formData.append('file', earthFile);
        const res = await apiClient.post('/analyses/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        navigate(`/results/${res.data.run_id}`);
      } else {
        const res = await apiClient.post('/analyses', {
          earth_region: 'earth_arctic',
          scales: Array.from(scales),
        });
        navigate(`/results/${res.data.run_id}`);
      }
    } catch (err: any) {
      console.error(err);
      setIsRunning(false);
      const detail = err.response?.data?.detail || err.message || 'Validation error';
      setUploadError(detail);
    }
  };

  const handleSampleRun = (sampleId: string) => {
    if (sampleId === 'earth_lut') {
      navigate('/results/run_precomputed_earth_lut');
    } else {
      navigate('/results/run_precomputed_earth_arctic');
    }
  };

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      <PageHeader eyebrow="NEW ANALYSIS" title="Find Mars analogs for an Earth terrain" />

      {/* ── Section C: Validation Banner ─────────────────────────────────── */}
      {showBanner && (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-300 rounded-lg px-4 py-3">
          <AlertTriangle className="text-amber-500 mt-0.5 shrink-0" size={18} />
          <p className="text-sm text-amber-800 flex-1">
            <span className="font-semibold">Input validation notice:</span> file has 3 bands — only 1-band (elevation) DEMs are supported.
          </p>
          <button
            onClick={() => setShowBanner(false)}
            className="text-amber-500 hover:text-amber-700 ml-2"
            aria-label="Dismiss"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ── Inline Error Alert ────────────────────────────────────────── */}
      {uploadError && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-300 rounded-lg p-4 text-xs shadow-sm">
          <AlertTriangle className="text-mars-red mt-0.5 shrink-0" size={18} />
          <div className="flex-1 space-y-1">
            <p className="font-bold text-navy text-sm">Input Validation Error</p>
            <p className="text-gray-800 leading-relaxed font-mono">{uploadError}</p>
            <p className="text-gray-500 text-[11px] pt-1">
              Note: The pipeline requires a 1-channel Digital Elevation Model (DEM) with elevation values in meters, not optical RGB satellite imagery.
            </p>
          </div>
          <button
            onClick={() => setUploadError(null)}
            className="text-gray-400 hover:text-gray-700 font-bold ml-2 text-sm"
            aria-label="Dismiss error"
          >
            ✕
          </button>
        </div>
      )}

      {/* ── Section A: Earth DEM Drop Zone ───────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Drop zone */}
        <div className="md:col-span-2 space-y-2">
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Earth DEM</h2>
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl min-h-48 p-8 transition-colors cursor-pointer
              ${isDragging ? 'border-earth-blue bg-blue-50' : 'border-gray-300 bg-white hover:border-gray-400'}`}
            onClick={() => !earthFile && earthFileInputRef.current?.click()}
          >
            {earthFile ? (
              <div className="flex flex-col items-center gap-2">
                <CheckCircle className="text-green-500" size={40} />
                <p className="font-medium text-gray-800 text-sm">{earthFile.name}</p>
                <button
                  onClick={e => { e.stopPropagation(); setEarthFile(null); }}
                  className="text-xs text-gray-400 hover:text-gray-600 underline"
                >
                  Remove file
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 text-center">
                <CloudUpload className="text-gray-400" size={40} />
                <p className="text-gray-500 text-sm">Drop an Earth DEM (GeoTIFF) here</p>
                <span className="text-gray-400 text-xs">or</span>
                <button
                  onClick={e => { e.stopPropagation(); earthFileInputRef.current?.click(); }}
                  className="bg-navy text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition"
                >
                  Choose file
                </button>
              </div>
            )}
            <input
              ref={earthFileInputRef}
              type="file"
              accept=".tif,.tiff"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
        </div>

        {/* Accepted inputs panel */}
        <div>
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-2">Accepted inputs</h2>
          <Card>
            <dl className="text-sm space-y-2 p-1">
              {[
                ['Format', '.tif / .tiff'],
                ['Content', 'Elevation raster / DEM'],
                ['Resolution', '5–100 m/px recommended'],
                ['CRS', 'Projected or geographic (auto-detected)'],
                ['Nodata', 'Auto-detected from metadata'],
                ['Max size', '500 MB'],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-col">
                  <dt className="text-xs text-gray-400 uppercase tracking-wide">{label}</dt>
                  <dd className="text-gray-700 font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>
      </div>

      {/* ── Section B: Mars DEM Drop Zone (disabled / experimental) ─────── */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Mars DEM (optional)</h2>
          <span className="text-xs bg-amber-100 text-amber-700 border border-amber-300 rounded px-2 py-0.5 font-semibold uppercase tracking-wide">
            Experimental
          </span>
        </div>
        <div
          className="relative pointer-events-none opacity-50"
          title="Pairwise comparison mode is not yet enabled — toggle backend flag to activate"
        >
          <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl min-h-28 p-6 bg-white">
            <CloudUpload className="text-gray-400 mb-2" size={28} />
            <p className="text-gray-500 text-sm">Drop a Mars DEM (GeoTIFF) here</p>
            <p className="text-xs text-gray-400 mt-1">Pairwise comparison mode — coming soon</p>
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-1 italic">
          Pairwise comparison mode is not yet enabled — toggle backend flag to activate.
        </p>
      </div>

      {/* ── Section D: Recommended Samples ───────────────────────────────── */}
      <div>
        <h2 className="text-base font-semibold text-gray-800 mb-4">Recommended from dataset</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Earth samples */}
          <div className="border-l-4 border-earth-blue pl-4 space-y-3">
            <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Earth samples</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {EARTH_SAMPLES.map(s => (
                <EarthSampleCard key={s.id} sample={s} onRun={() => handleSampleRun(s.id)} />
              ))}
            </div>
          </div>

          {/* Mars samples */}
          <div className="border-l-4 border-mars-red pl-4 space-y-3">
            <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Mars samples</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {MARS_SAMPLES.map(s => (
                <MarsSampleCard key={s.id} sample={s} onRun={() => handleSampleRun('earth_arctic')} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Section E: Run Controls ───────────────────────────────────────── */}
      <Card>
        <div className="p-4 space-y-5">
          <h2 className="text-base font-semibold text-gray-800">Run configuration</h2>

          {/* Scales */}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-2">Analysis scales (σ)</label>
            <div className="flex gap-4">
              {ANALYSIS_SCALES.map(s => (
                <label key={s} className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={scales.has(s)}
                    onChange={() => toggleScale(s)}
                    className="w-4 h-4 accent-navy rounded"
                  />
                  <span className="text-sm text-gray-700">σ={s}</span>
                </label>
              ))}
            </div>
          </div>

          {/* K */}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">
              K <span className="text-gray-400 text-xs font-normal">(nearest neighbors)</span>
            </label>
            <div className="flex items-center gap-3">
              <input
                type="text"
                readOnly
                value="5"
                className="w-16 text-center bg-gray-100 border border-gray-200 rounded-md px-2 py-1.5 text-sm text-gray-500 font-mono cursor-not-allowed"
              />
              <span className="text-xs text-gray-400 italic">Fixed — not configurable</span>
            </div>
          </div>

          {/* Model version */}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Model version</label>
            <select
              className="w-full md:w-80 border border-gray-200 rounded-md px-3 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-navy/30"
              defaultValue="v1.0.0"
            >
              <option value="v1.0.0">earth_mars_terrain_knn v1.0.0 (Active)</option>
            </select>
          </div>

          {/* Run button */}
          <button
            onClick={handleRun}
            disabled={isRunning}
            className={`w-full md:w-auto flex items-center justify-center gap-2 px-8 py-3 rounded-lg text-white font-semibold text-sm transition-colors
              ${isRunning ? 'bg-navy/60 cursor-not-allowed' : 'bg-navy hover:bg-mars-red'}`}
          >
            {isRunning ? (
              <>
                <Loader2 className="animate-spin" size={16} />
                Submitting analysis…
              </>
            ) : (
              'Run Analysis'
            )}
          </button>
        </div>
      </Card>

      {/* ── Section F: Coverage notice ────────────────────────────────────── */}
      <div className="flex items-start gap-2 bg-cream rounded-lg px-4 py-3">
        <Info className="text-navy shrink-0 mt-0.5" size={16} />
        <p className="text-sm text-navy">
          Current analysis covers <strong>2 Earth study regions</strong> and <strong>6 sampled Mars regions</strong>.
        </p>
      </div>
    </div>
  );
}

export default AnalyzePage;

