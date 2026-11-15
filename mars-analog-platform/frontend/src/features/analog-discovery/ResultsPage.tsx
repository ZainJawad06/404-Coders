import { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Loader2, Download, ArrowRight } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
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
  let cls = 'bg-gray-100 text-gray-600';
  if (value >= 80) cls = 'bg-green-100 text-green-700';
  else if (value >= 60) cls = 'bg-amber-100 text-amber-700';

  return (
    <span className={`inline-block font-mono text-xs font-semibold px-2 py-0.5 rounded-full ${cls}`}>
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

  // Simulate initial data-load: start as 'loaded' for the mock; change to
  // 'loading' | 'empty' | 'error' via the dev controls below.
  const [pageState, setPageState] = useState<PageState>('loaded');

  // Filters
  const [regionFilter, setRegionFilter] = useState('All');
  const [scoreThreshold, setScoreThreshold] = useState(0);

  // Map API candidates or fallback to mock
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

  // Filtered candidates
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
      <div className="max-w-5xl mx-auto px-4 py-16 flex flex-col items-center gap-4 text-gray-500">
        <Loader2 className="animate-spin" size={36} />
        <p className="text-sm">Loading results…</p>
      </div>
    );
  }

  // ── Error state ───────────────────────────────────────────────────────────
  if (pageState === 'error') {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center space-y-3">
        <p className="text-lg font-semibold text-red-700">Failed to load results</p>
        <p className="font-mono text-sm text-gray-400">ERR_RESULTS_404</p>
        <button
          onClick={() => navigate('/analyze')}
          className="mt-4 bg-navy text-white px-5 py-2 rounded-lg text-sm hover:bg-mars-red transition"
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
        <p className="text-sm text-gray-500 text-center py-16">
          No candidates found — adjust filters
        </p>
      </div>
    );
  }

  // ── Loaded state ──────────────────────────────────────────────────────────
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <PageHeader eyebrow="ANALYSIS COMPLETE" title="Terrain Analog Ranking" />

      {/* ── Dev state switcher (remove in production) ───────────────────── */}
      <div className="flex gap-2 text-xs">
        {(['loaded', 'loading', 'empty', 'error'] as PageState[]).map(s => (
          <button
            key={s}
            onClick={() => setPageState(s)}
            className={`px-2 py-1 rounded border ${pageState === s ? 'bg-navy text-white border-navy' : 'border-gray-300 text-gray-500 hover:border-gray-400'}`}
          >
            {s}
          </button>
        ))}
        <span className="text-gray-400 italic ml-1 self-center">dev state switcher</span>
      </div>

      {/* ── Meta bar ─────────────────────────────────────────────────────── */}
      <Card>
        <div className="p-4 flex flex-wrap items-center gap-4">
          <div className="flex flex-col">
            <span className="text-xs text-gray-400 uppercase tracking-wide">Run ID</span>
            <span className="font-mono text-sm text-gray-800">{effectiveRunId}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-gray-400 uppercase tracking-wide">Model</span>
            <span className="font-mono text-sm text-gray-800">earth_mars_terrain_knn v1.0.0</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-gray-400 uppercase tracking-wide">Dataset</span>
            <span className="font-mono text-sm text-gray-800">ASTER GDEM v3 + MOLA v2024.1</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-gray-400 uppercase tracking-wide">Status</span>
            <StatusBadge status="complete" label="Complete" />
          </div>

          <div className="flex gap-2 ml-auto flex-wrap">
            <button
              onClick={() => navigate('/analyze')}
              className="border border-navy text-navy px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-navy hover:text-white transition"
            >
              Analyze another
            </button>
            <button
              onClick={() => window.open(`/api/v1/analyses/${effectiveRunId}/export?format=csv`, '_blank')}
              className="flex items-center gap-1.5 bg-navy text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-mars-red transition"
            >
              <Download size={14} />
              Export CSV
            </button>
            <button
              onClick={() => window.open(`/api/v1/analyses/${effectiveRunId}/export?format=geojson`, '_blank')}
              className="flex items-center gap-1.5 bg-navy text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-mars-red transition"
            >
              <Download size={14} />
              Export GeoJSON
            </button>
          </div>
        </div>
      </Card>

      {/* ── Filters bar ──────────────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-4 items-end">
        {/* Earth region */}
        <div className="flex flex-col gap-1">
          <label className="text-xs text-gray-500 uppercase tracking-wide font-medium">Earth region</label>
          <select
            value={regionFilter}
            onChange={e => setRegionFilter(e.target.value)}
            className="border border-gray-200 rounded-md px-3 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-navy/30"
          >
            {allRegions.map(r => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>

        {/* Score threshold */}
        <div className="flex flex-col gap-1 flex-1 min-w-48">
          <label className="text-xs text-gray-500 uppercase tracking-wide font-medium">
            Score threshold: <span className="font-semibold text-gray-700">{scoreThreshold}</span>
          </label>
          <input
            type="range"
            min={0}
            max={100}
            value={scoreThreshold}
            onChange={e => setScoreThreshold(Number(e.target.value))}
            className="accent-navy w-full"
          />
        </div>

        {/* Model version readonly */}
        <div className="flex flex-col gap-1">
          <label className="text-xs text-gray-500 uppercase tracking-wide font-medium">Model version</label>
          <input
            readOnly
            value="v1.0.0"
            className="border border-gray-100 rounded-md px-3 py-2 text-sm text-gray-400 bg-gray-50 font-mono cursor-not-allowed"
          />
        </div>
      </div>

      {/* ── Results table ─────────────────────────────────────────────────── */}
      <div className="overflow-x-auto rounded-[10px] border border-gray-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-left text-xs uppercase tracking-wide text-gray-500">
              <th className="px-4 py-3 font-semibold w-12">#</th>
              <th className="px-4 py-3 font-semibold">Earth Region</th>
              <th className="px-4 py-3 font-semibold">Lat / Lon</th>
              <th className="px-4 py-3 font-semibold text-right">Agg. Similarity</th>
              <th className="px-4 py-3 font-semibold text-right">σ=1</th>
              <th className="px-4 py-3 font-semibold text-right">σ=2</th>
              <th className="px-4 py-3 font-semibold text-right">σ=4</th>
              <th className="px-4 py-3 font-semibold text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c, idx) => (
              <tr
                key={c.id}
                onClick={() => navigate(`/results/${effectiveRunId}/candidates/${c.id}`)}
                className={`border-b border-gray-100 cursor-pointer hover:bg-blue-50/40 transition-colors ${idx % 2 === 0 ? '' : 'bg-gray-50/30'}`}
              >
                {/* Rank */}
                <td className="px-4 py-3 text-gray-400 font-mono">{c.rank}</td>

                {/* Earth region – earth-blue */}
                <td className="px-4 py-3 font-medium text-earth-blue">{c.earthRegion}</td>

                {/* Lat / Lon */}
                <td className="px-4 py-3 font-mono text-gray-500 whitespace-nowrap">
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
                    onClick={e => { e.stopPropagation(); navigate(`/results/mock-run-001/candidates/${c.id}`); }}
                    className="inline-flex items-center gap-1 text-navy hover:text-mars-red text-xs font-semibold transition-colors"
                  >
                    View <ArrowRight size={12} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="py-16 text-center text-sm text-gray-400">
            No candidates found — adjust filters
          </div>
        )}
      </div>

      {/* Row count */}
      <p className="text-xs text-gray-400">
        Showing {filtered.length} of {MOCK_CANDIDATES.length} candidates
      </p>
    </div>
  );
}

export default ResultsPage;

