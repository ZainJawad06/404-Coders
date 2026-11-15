import { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Loader2, Download, ArrowRight } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import StatusBadge from '../../components/ui/StatusBadge';
import { useAnalysisResults } from '../../lib/api/hooks';

// ─── Types ───────────────────────────────────────────────────────────────────

interface ScaleScores {
  1: number;
  2: number;
  4: number;
}

interface Candidate {
  id: string;
  rank: number;
  earthRegion: string;
  lat: number;
  lon: number;
  latDir: 'N' | 'S';
  lonDir: 'E' | 'W';
  aggregateSimilarity: number;
  scaleScores: ScaleScores;
}

type PageState = 'loading' | 'loaded' | 'empty' | 'error';

// ─── Mock data ────────────────────────────────────────────────────────────────

const MOCK_CANDIDATES: Candidate[] = [
  { id: 'cand_001', rank: 1,  earthRegion: 'Arctic Patch 01',          lat: 71.2, lon: 25.6,  latDir: 'N', lonDir: 'W', aggregateSimilarity: 87.3, scaleScores: { 1: 85.1, 2: 88.2, 4: 88.6 } },
  { id: 'cand_002', rank: 2,  earthRegion: 'Iceland Plateau 02',        lat: 64.1, lon: 19.3,  latDir: 'N', lonDir: 'W', aggregateSimilarity: 82.1, scaleScores: { 1: 79.3, 2: 83.1, 4: 83.9 } },
  { id: 'cand_003', rank: 3,  earthRegion: 'Tibetan Plateau 04',        lat: 32.7, lon: 88.4,  latDir: 'N', lonDir: 'E', aggregateSimilarity: 76.4, scaleScores: { 1: 74.2, 2: 77.1, 4: 77.9 } },
  { id: 'cand_004', rank: 4,  earthRegion: 'Namib Dune Field 01',       lat: 24.8, lon: 15.2,  latDir: 'S', lonDir: 'E', aggregateSimilarity: 71.8, scaleScores: { 1: 69.1, 2: 72.3, 4: 74.0 } },
  { id: 'cand_005', rank: 5,  earthRegion: 'Lut Desert Patch 03',       lat: 30.4, lon: 59.1,  latDir: 'N', lonDir: 'E', aggregateSimilarity: 68.2, scaleScores: { 1: 65.3, 2: 69.8, 4: 69.5 } },
  { id: 'cand_006', rank: 6,  earthRegion: 'Atacama Patch 07',          lat: 23.5, lon: 67.8,  latDir: 'S', lonDir: 'W', aggregateSimilarity: 65.7, scaleScores: { 1: 62.1, 2: 66.4, 4: 68.6 } },
  { id: 'cand_007', rank: 7,  earthRegion: 'Arctic Patch 01 (σ-only)',  lat: 71.3, lon: 25.7,  latDir: 'N', lonDir: 'W', aggregateSimilarity: 61.3, scaleScores: { 1: 58.2, 2: 62.4, 4: 63.3 } },
  { id: 'cand_008', rank: 8,  earthRegion: 'Lut Desert Patch 03 (fine)',lat: 30.5, lon: 59.2,  latDir: 'N', lonDir: 'E', aggregateSimilarity: 57.9, scaleScores: { 1: 55.1, 2: 58.3, 4: 60.3 } },
  { id: 'cand_009', rank: 9,  earthRegion: 'Namib Dune Field 01 (B)',   lat: 24.9, lon: 15.3,  latDir: 'S', lonDir: 'E', aggregateSimilarity: 52.4, scaleScores: { 1: 49.3, 2: 53.1, 4: 54.8 } },
  { id: 'cand_010', rank: 10, earthRegion: 'Atacama Patch 07 (B)',      lat: 23.6, lon: 67.9,  latDir: 'S', lonDir: 'W', aggregateSimilarity: 44.1, scaleScores: { 1: 41.2, 2: 44.8, 4: 46.3 } },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatLatLon(c: Candidate): string {
  return `${c.lat.toFixed(1)}°${c.latDir} ${c.lon.toFixed(1)}°${c.lonDir}`;
}

function ScoreBadge({ value }: { value: number }) {
  let cls = 'bg-[#EEEDE8] text-[#4B5563] border border-[#0D0D0D]';
  if (value >= 80) cls = 'bg-[#DCFCE7] text-[#15803D] border border-[#0D0D0D]';
  else if (value >= 60) cls = 'bg-[#FEF9C3] text-[#854D0E] border border-[#0D0D0D]';

  return (
    <span className={`inline-block font-mono text-[10px] font-bold px-2 py-0.5 uppercase ${cls}`}>
      {value.toFixed(1)}
    </span>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function ResultsPage() {
  const navigate = useNavigate();
  const { runId } = useParams<{ runId?: string }>();
  const effectiveRunId = runId || 'run_precomputed_earth_arctic';

  const { data: apiResults } = useAnalysisResults(effectiveRunId);

  const [pageState, setPageState] = useState<PageState>('loaded');
  const [regionFilter, setRegionFilter] = useState('All');
  const [scoreThreshold, setScoreThreshold] = useState(0);

  const candidates: Candidate[] = useMemo(() => {
    if (apiResults && apiResults.length > 0) {
      return apiResults.map((c, idx) => ({
        id: c.candidate_id,
        rank: idx + 1,
        earthRegion: c.earth_region === 'earth_arctic' ? 'Canadian High Arctic' : c.earth_region === 'earth_lut' ? 'Dasht-e Lut Desert' : c.earth_region,
        lat: c.latitude,
        lon: c.longitude,
        latDir: c.latitude >= 0 ? 'N' : 'S',
        lonDir: c.longitude >= 0 ? 'E' : 'W',
        aggregateSimilarity: c.aggregate_similarity_percentile,
        scaleScores: {
          1: c.scale_scores['1'] ?? c.scale_scores['sigma_1'] ?? 0,
          2: c.scale_scores['2'] ?? c.scale_scores['sigma_2'] ?? 0,
          4: c.scale_scores['4'] ?? c.scale_scores['sigma_4'] ?? 0,
        },
      }));
    }
    return MOCK_CANDIDATES;
  }, [apiResults]);

  const allRegions = useMemo(() => {
    const set = new Set<string>();
    candidates.forEach(c => set.add(c.earthRegion));
    return ['All', ...Array.from(set)];
  }, [candidates]);

  const filtered = useMemo(() => {
    return candidates.filter(c => {
      const regionMatch =
        regionFilter === 'All' ||
        c.earthRegion.startsWith(regionFilter) ||
        c.earthRegion.toLowerCase().includes(regionFilter.toLowerCase());
      const scoreMatch = c.aggregateSimilarity >= scoreThreshold;
      return regionMatch && scoreMatch;
    });
  }, [candidates, regionFilter, scoreThreshold]);

  // ── Loading state ─────────────────────────────────────────────────────────
  if (pageState === 'loading') {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 flex flex-col items-center gap-4 text-[#0D0D0D]">
        <Loader2 className="animate-spin text-[#2563EB]" size={36} />
        <p className="text-sm font-mono uppercase tracking-widest font-bold">Loading results…</p>
      </div>
    );
  }

  // ── Error state ───────────────────────────────────────────────────────────
  if (pageState === 'error') {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center space-y-3 font-mono">
        <p className="text-lg font-bold text-[#B91C1C] uppercase tracking-wide">Failed to load results</p>
        <p className="text-xs text-[#4B5563]">ERR_RESULTS_404</p>
        <button
          onClick={() => navigate('/analyze')}
          className="mt-4 bg-[#2563EB] text-[#FFFFFF] border-2 border-[#0D0D0D] shadow-[2px_2px_0_#0D0D0D] px-5 py-2 text-xs font-bold uppercase tracking-widest hover:bg-[#1D4ED8] transition"
        >
          Back to Analyze
        </button>
      </div>
    );
  }

  // ── Empty state ───────────────────────────────────────────────────────────
  if (pageState === 'loaded' && filtered.length === 0) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <PageHeader eyebrow="ANALYSIS COMPLETE" title="Terrain Analog Ranking" />
        <div className="border-2 border-[#0D0D0D] bg-[#FFFFFF] shadow-[3px_3px_0_#0D0D0D] py-16 text-center">
          <p className="text-sm font-mono text-[#4B5563] uppercase tracking-widest font-bold">
            No candidates found — adjust filters
          </p>
        </div>
      </div>
    );
  }

  // ── Loaded state ──────────────────────────────────────────────────────────
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6 font-mono">
      <PageHeader eyebrow="ANALYSIS COMPLETE" title="Terrain Analog Ranking" />

      {/* ── Dev state switcher ─────────────────────────────────────────── */}
      <div className="flex gap-2 text-xs">
        {(['loaded', 'loading', 'empty', 'error'] as PageState[]).map(s => (
          <button
            key={s}
            onClick={() => setPageState(s)}
            className={`px-2 py-1 border-2 text-[9px] uppercase tracking-widest font-bold transition-colors
              ${pageState === s
                ? 'bg-[#2563EB] text-[#FFFFFF] border-[#0D0D0D] shadow-[1px_1px_0_#0D0D0D]'
                : 'border-[#0D0D0D] bg-[#FFFFFF] text-[#4B5563] hover:text-[#0D0D0D]'}`}
          >
            {s}
          </button>
        ))}
        <span className="text-[#4B5563] italic ml-1 self-center text-[9px]">dev state switcher</span>
      </div>

      {/* ── Meta bar ─────────────────────────────────────────────────────── */}
      <div className="bg-[#FFFFFF] border-2 border-[#0D0D0D] shadow-[3px_3px_0_#0D0D0D]">
        <div className="p-4 flex flex-wrap items-center gap-4">
          <div className="flex flex-col">
            <span className="text-[9px] text-[#4B5563] uppercase tracking-widest font-bold">Run ID</span>
            <span className="text-xs text-[#0D0D0D] font-bold">{effectiveRunId}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] text-[#4B5563] uppercase tracking-widest font-bold">Model</span>
            <span className="text-xs text-[#0D0D0D] font-bold">earth_mars_terrain_knn v1.0.0</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] text-[#4B5563] uppercase tracking-widest font-bold">Dataset</span>
            <span className="text-xs text-[#0D0D0D] font-bold">ASTER GDEM v3 + MOLA v2024.1</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] text-[#4B5563] uppercase tracking-widest font-bold">Status</span>
            <StatusBadge status="complete" label="Complete" />
          </div>

          <div className="flex gap-2 ml-auto flex-wrap">
            <button
              onClick={() => navigate('/analyze')}
              className="border-2 border-[#0D0D0D] bg-[#FFFFFF] text-[#0D0D0D] px-4 py-1.5 text-xs font-bold uppercase tracking-widest hover:bg-[#EEEDE8] transition-all"
            >
              Analyze another
            </button>
            <button
              onClick={() => window.open(`/api/v1/analyses/${effectiveRunId}/export?format=csv`, '_blank')}
              className="flex items-center gap-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFFFF] border-2 border-[#0D0D0D] shadow-[2px_2px_0_#0D0D0D] px-4 py-1.5 text-xs font-bold uppercase tracking-widest transition-colors"
            >
              <Download size={13} />
              Export CSV
            </button>
            <button
              onClick={() => window.open(`/api/v1/analyses/${effectiveRunId}/export?format=geojson`, '_blank')}
              className="flex items-center gap-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFFFF] border-2 border-[#0D0D0D] shadow-[2px_2px_0_#0D0D0D] px-4 py-1.5 text-xs font-bold uppercase tracking-widest transition-colors"
            >
              <Download size={13} />
              Export GeoJSON
            </button>
          </div>
        </div>
      </div>

      {/* ── Filters bar ──────────────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-4 items-end">
        {/* Earth region */}
        <div className="flex flex-col gap-1">
          <label className="text-[9px] text-[#4B5563] uppercase tracking-widest font-bold">Earth region</label>
          <select
            value={regionFilter}
            onChange={e => setRegionFilter(e.target.value)}
            className="bg-[#FFFFFF] border-2 border-[#0D0D0D] text-[#0D0D0D] font-mono text-xs px-3 py-2 font-bold focus:outline-none focus:border-[#2563EB]"
          >
            {allRegions.map(r => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>

        {/* Score threshold */}
        <div className="flex flex-col gap-1 flex-1 min-w-48">
          <label className="text-[9px] text-[#4B5563] uppercase tracking-widest font-bold">
            Score threshold: <span className="font-bold text-[#0D0D0D]">≥{scoreThreshold}</span>
          </label>
          <input
            type="range"
            min={0}
            max={100}
            value={scoreThreshold}
            onChange={e => setScoreThreshold(Number(e.target.value))}
            className="accent-[#2563EB] w-full"
          />
        </div>

        {/* Model version readonly */}
        <div className="flex flex-col gap-1">
          <label className="text-[9px] text-[#4B5563] uppercase tracking-widest font-bold">Model version</label>
          <input
            readOnly
            value="v1.0.0"
            className="bg-[#EEEDE8] border-2 border-[#0D0D0D] text-[#4B5563] text-xs px-3 py-2 cursor-not-allowed font-bold"
          />
        </div>
      </div>

      {/* ── Results table ─────────────────────────────────────────────────── */}
      <div className="overflow-x-auto border-2 border-[#0D0D0D] bg-[#FFFFFF] shadow-[3px_3px_0_#0D0D0D]">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#EEEDE8] border-b-2 border-[#0D0D0D] text-left text-[9px] uppercase tracking-widest font-bold text-[#0D0D0D]">
              <th className="px-4 py-3 w-12">#</th>
              <th className="px-4 py-3">Earth Region</th>
              <th className="px-4 py-3">Lat / Lon</th>
              <th className="px-4 py-3 text-right">Agg. Similarity</th>
              <th className="px-4 py-3 text-right">σ=1</th>
              <th className="px-4 py-3 text-right">σ=2</th>
              <th className="px-4 py-3 text-right">σ=4</th>
              <th className="px-4 py-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c, idx) => (
              <tr
                key={c.id}
                onClick={() => navigate(`/results/${effectiveRunId}/candidates/${c.id}`)}
                className={`border-b border-[#EEEDE8] cursor-pointer hover:bg-[#EFF6FF] transition-colors ${idx % 2 === 0 ? 'bg-[#FFFFFF]' : 'bg-[#FAF9F6]'}`}
              >
                {/* Rank */}
                <td className="px-4 py-3 text-[#4B5563] text-xs font-bold">{c.rank}</td>

                {/* Earth region */}
                <td className="px-4 py-3 font-bold text-xs text-[#0D0D0D]">{c.earthRegion}</td>

                {/* Lat / Lon */}
                <td className="px-4 py-3 text-[#4B5563] whitespace-nowrap text-xs">
                  {formatLatLon(c)}
                </td>

                {/* Aggregate similarity */}
                <td className="px-4 py-3 text-right">
                  <ScoreBadge value={c.aggregateSimilarity} />
                </td>

                {/* Scale scores */}
                <td className="px-4 py-3 text-right"><ScoreBadge value={c.scaleScores[1]} /></td>
                <td className="px-4 py-3 text-right"><ScoreBadge value={c.scaleScores[2]} /></td>
                <td className="px-4 py-3 text-right"><ScoreBadge value={c.scaleScores[4]} /></td>

                {/* Action */}
                <td className="px-4 py-3 text-center">
                  <button
                    onClick={e => { e.stopPropagation(); navigate(`/results/${effectiveRunId}/candidates/${c.id}`); }}
                    className="inline-flex items-center gap-1 text-[#2563EB] hover:text-[#0D0D0D] text-xs font-bold uppercase tracking-wider transition-colors"
                  >
                    View <ArrowRight size={12} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="py-16 text-center text-xs text-[#4B5563] uppercase tracking-widest font-bold">
            No candidates found — adjust filters
          </div>
        )}
      </div>

      {/* Row count */}
      <p className="text-[10px] text-[#4B5563] font-bold uppercase tracking-widest">
        Showing {filtered.length} of {candidates.length} candidates
      </p>
    </div>
  );
}

export default ResultsPage;
