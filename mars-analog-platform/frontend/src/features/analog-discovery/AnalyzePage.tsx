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
    <div
      className="border-2 border-[#0D0D0D] bg-[#FFFFFF] shadow-[3px_3px_0_#0D0D0D] hover:translate-x-[1px] hover:translate-y-[1px] transition-transform overflow-hidden"
    >
      <div className="w-full h-12 bg-[#EFF6FF] border-b-2 border-[#0D0D0D] flex items-center px-3">
        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#2563EB]">Earth Candidate</span>
      </div>
      <div className="p-3">
        <p className="font-bold text-xs text-[#0D0D0D] font-mono uppercase tracking-wide">{sample.name}</p>
        <p className="font-mono text-[10px] text-[#4B5563] mt-0.5">{formatCoord(sample.lat, sample.lon)}</p>
        <p className="font-mono text-[10px] text-[#4B5563] mt-0.5">{sample.resolution}</p>
        <button
          onClick={onRun}
          className="mt-3 text-xs text-[#2563EB] hover:text-[#0D0D0D] font-bold font-mono uppercase tracking-widest inline-flex items-center gap-1"
        >
          Run analysis →
        </button>
      </div>
    </div>
  );
}

function MarsSampleCard({ sample, onRun }: { sample: MarsSample; onRun: () => void }) {
  return (
    <div
      className="border-2 border-[#0D0D0D] bg-[#FFFFFF] shadow-[3px_3px_0_#0D0D0D] hover:translate-x-[1px] hover:translate-y-[1px] transition-transform overflow-hidden"
    >
      <div className="w-full h-12 bg-[#EEEDE8] border-b-2 border-[#0D0D0D] flex items-center px-3">
        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0D0D0D]">Mars Reference</span>
      </div>
      <div className="p-3">
        <p className="font-bold text-xs text-[#0D0D0D] font-mono uppercase tracking-wide">{sample.name}</p>
        <p className="font-mono text-[10px] text-[#4B5563] mt-0.5">{formatCoord(sample.lat, sample.lon)}</p>
        <p className="font-mono text-[10px] text-[#4B5563] mt-0.5">{sample.resolution} · {sample.instrument}</p>
        <button
          onClick={onRun}
          className="mt-3 text-xs text-[#2563EB] hover:text-[#0D0D0D] font-bold font-mono uppercase tracking-widest inline-flex items-center gap-1"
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
        if (next.size === 1) return prev;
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

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8 font-mono">
      <PageHeader eyebrow="NEW ANALYSIS" title="Find Mars analogs for an Earth terrain" />

      {/* ── Section C: Validation Banner ─────────────────────────────────── */}
      {showBanner && (
        <div className="flex items-start gap-3 bg-[#FEF9C3] border-2 border-[#0D0D0D] shadow-[3px_3px_0_#0D0D0D] px-4 py-3">
          <AlertTriangle className="text-[#854D0E] mt-0.5 shrink-0" size={18} />
          <p className="text-xs text-[#0D0D0D] flex-1 leading-relaxed">
            <span className="font-bold text-[#854D0E] uppercase mr-1">Input validation notice:</span> file has 3 bands — only 1-band (elevation) DEMs are supported.
          </p>
          <button
            onClick={() => setShowBanner(false)}
            className="text-[#0D0D0D] hover:text-[#854D0E] ml-2 font-bold"
            aria-label="Dismiss"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ── Inline Error Alert ────────────────────────────────────────── */}
      {uploadError && (
        <div className="flex items-start gap-3 bg-[#FEE2E2] border-2 border-[#0D0D0D] shadow-[3px_3px_0_#B91C1C] p-4 text-xs">
          <AlertTriangle className="text-[#B91C1C] mt-0.5 shrink-0" size={18} />
          <div className="flex-1 space-y-1">
            <p className="font-bold text-[#B91C1C] text-sm uppercase">Input Validation Error</p>
            <p className="text-[#0D0D0D] leading-relaxed">{uploadError}</p>
            <p className="text-[#4B5563] text-[11px] pt-1">
              Note: The pipeline requires a 1-channel Digital Elevation Model (DEM) with elevation values in meters, not optical RGB satellite imagery.
            </p>
          </div>
          <button
            onClick={() => setUploadError(null)}
            className="text-[#0D0D0D] hover:text-[#B91C1C] font-bold ml-2 text-sm"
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
          <h2 className="text-[10px] font-bold text-[#2563EB] uppercase tracking-widest mb-2">Earth DEM</h2>
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center border-2 border-dashed min-h-48 p-8 transition-colors cursor-pointer shadow-[3px_3px_0_#0D0D0D]
              ${isDragging ? 'border-[#2563EB] bg-[#EFF6FF]' : 'border-[#0D0D0D] bg-[#FFFFFF] hover:bg-[#FAF9F6]'}`}
            onClick={() => !earthFile && earthFileInputRef.current?.click()}
          >
            {earthFile ? (
              <div className="flex flex-col items-center gap-2">
                <CheckCircle className="text-[#15803D]" size={40} />
                <p className="font-mono text-sm text-[#0D0D0D] font-bold">{earthFile.name}</p>
                <button
                  onClick={e => { e.stopPropagation(); setEarthFile(null); }}
                  className="text-xs text-[#B91C1C] hover:underline font-bold"
                >
                  Remove file
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 text-center">
                <CloudUpload className="text-[#0D0D0D]" size={38} />
                <p className="text-[#0D0D0D] text-sm font-bold">Drop an Earth DEM (GeoTIFF) here</p>
                <span className="text-[#4B5563] text-xs">or</span>
                <button
                  onClick={e => { e.stopPropagation(); earthFileInputRef.current?.click(); }}
                  className="bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFFFF] px-4 py-2 text-xs font-black uppercase tracking-widest border-2 border-[#0D0D0D] shadow-[2px_2px_0_#0D0D0D] transition-colors"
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
          <h2 className="text-[10px] font-bold text-[#2563EB] uppercase tracking-widest mb-2">Accepted inputs</h2>
          <div className="bg-[#FFFFFF] border-2 border-[#0D0D0D] shadow-[3px_3px_0_#0D0D0D] p-4">
            <dl className="text-sm space-y-2.5">
              {[
                ['Format', '.tif / .tiff'],
                ['Content', 'Elevation raster / DEM'],
                ['Resolution', '5–100 m/px recommended'],
                ['CRS', 'Projected or geographic (auto-detected)'],
                ['Nodata', 'Auto-detected from metadata'],
                ['Max size', '500 MB'],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-col">
                  <dt className="text-[#4B5563] text-[9px] uppercase tracking-widest font-bold">{label}</dt>
                  <dd className="text-[#0D0D0D] font-mono text-xs font-bold">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* ── Section B: Mars DEM Drop Zone (disabled / experimental) ─────── */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <h2 className="text-[10px] font-bold text-[#2563EB] uppercase tracking-widest">Mars DEM (optional)</h2>
          <span className="text-[9px] bg-[#FEF9C3] text-[#854D0E] border border-[#0D0D0D] px-2 py-0.5 font-bold uppercase tracking-widest">
            Experimental
          </span>
        </div>
        <div
          className="relative pointer-events-none opacity-60"
          title="Pairwise comparison mode is not yet enabled — toggle backend flag to activate"
        >
          <div className="flex flex-col items-center justify-center border-2 border-dashed border-[#0D0D0D] min-h-24 p-5 bg-[#EEEDE8]">
            <CloudUpload className="text-[#4B5563] mb-1" size={24} />
            <p className="text-[#0D0D0D] text-xs font-bold">Drop a Mars DEM (GeoTIFF) here</p>
            <p className="text-[10px] text-[#4B5563] mt-0.5">Pairwise comparison mode — coming soon</p>
          </div>
        </div>
        <p className="text-[11px] text-[#4B5563] mt-1 italic">
          Pairwise comparison mode is not yet enabled — toggle backend flag to activate.
        </p>
      </div>

      {/* ── Section D: Recommended Samples ───────────────────────────────── */}
      <div>
        <h2 className="text-xs font-black text-[#0D0D0D] uppercase tracking-widest mb-4">Recommended from dataset</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Earth samples */}
          <div className="border-l-4 border-[#2563EB] pl-4 space-y-3">
            <h3 className="text-[10px] font-bold text-[#2563EB] uppercase tracking-widest">Earth samples</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {EARTH_SAMPLES.map(s => (
                <EarthSampleCard key={s.id} sample={s} onRun={() => handleSampleRun(s.id)} />
              ))}
            </div>
          </div>

          {/* Mars samples */}
          <div className="border-l-4 border-[#0D0D0D] pl-4 space-y-3">
            <h3 className="text-[10px] font-bold text-[#0D0D0D] uppercase tracking-widest">Mars samples</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {MARS_SAMPLES.map(s => (
                <MarsSampleCard key={s.id} sample={s} onRun={() => handleSampleRun('earth_arctic')} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Section E: Run Controls ───────────────────────────────────────── */}
      <div className="bg-[#FFFFFF] border-2 border-[#0D0D0D] shadow-[3px_3px_0_#0D0D0D]">
        <div className="p-5 space-y-5">
          <h2 className="text-[10px] font-bold text-[#2563EB] uppercase tracking-widest border-b-2 border-[#0D0D0D] pb-2">Run configuration</h2>

          {/* Scales */}
          <div>
            <label className="text-xs font-bold text-[#0D0D0D] uppercase tracking-widest block mb-2">Analysis scales (σ)</label>
            <div className="flex gap-4">
              {ANALYSIS_SCALES.map(s => (
                <label key={s} className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={scales.has(s)}
                    onChange={() => toggleScale(s)}
                    className="w-4 h-4 accent-[#2563EB]"
                  />
                  <span className="text-xs font-bold text-[#0D0D0D]">σ={s}</span>
                </label>
              ))}
            </div>
          </div>

          {/* K */}
          <div>
            <label className="text-xs font-bold text-[#0D0D0D] uppercase tracking-widest block mb-1">
              K <span className="text-[#4B5563] text-xs font-normal">(nearest neighbors)</span>
            </label>
            <div className="flex items-center gap-3">
              <input
                type="text"
                readOnly
                value="5"
                className="w-16 text-center bg-[#EEEDE8] border-2 border-[#0D0D0D] text-[#0D0D0D] font-mono text-sm px-2 py-1.5 cursor-not-allowed font-bold"
              />
              <span className="text-xs text-[#4B5563] italic">Fixed — not configurable</span>
            </div>
          </div>

          {/* Model version */}
          <div>
            <label className="text-xs font-bold text-[#0D0D0D] uppercase tracking-widest block mb-1">Model version</label>
            <select
              className="w-full md:w-80 bg-[#FFFFFF] border-2 border-[#0D0D0D] text-[#0D0D0D] font-mono text-xs px-3 py-2 focus:outline-none focus:border-[#2563EB] font-bold"
              defaultValue="v1.0.0"
            >
              <option value="v1.0.0">earth_mars_terrain_knn v1.0.0 (Active)</option>
            </select>
          </div>

          {/* Run button */}
          <button
            onClick={handleRun}
            disabled={isRunning}
            className={`w-full md:w-auto flex items-center justify-center gap-2 font-black text-xs uppercase tracking-widest px-8 py-3.5 border-2 border-[#0D0D0D] transition-colors
              ${isRunning
                ? 'bg-[#EEEDE8] text-[#4B5563] cursor-not-allowed'
                : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFFFF] shadow-[3px_3px_0_#0D0D0D]'}`}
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
      </div>

      {/* ── Section F: Coverage notice ────────────────────────────────────── */}
      <div className="flex items-start gap-2 bg-[#EEEDE8] border-2 border-[#0D0D0D] shadow-[2px_2px_0_#0D0D0D] px-4 py-3">
        <Info className="text-[#2563EB] shrink-0 mt-0.5" size={16} />
        <p className="text-xs text-[#0D0D0D]">
          Current analysis covers <strong className="font-black text-[#0D0D0D]">2 Earth study regions</strong> and <strong className="font-black text-[#0D0D0D]">6 sampled Mars regions</strong>.
        </p>
      </div>
    </div>
  );
}

export default AnalyzePage;
