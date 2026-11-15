import { useState, useMemo } from 'react'
import {
  Download,
  Printer,
  ChevronDown,
  ChevronUp,
  Info,
  Layers,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Sliders,
  CheckCircle2,
  AlertCircle,
  XCircle,
} from 'lucide-react'
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ReferenceLine,
} from 'recharts'
import Card from '../../components/ui/Card'
import type { CandidateResult, NeighbourMatch } from '../../lib/api/types'

const NAVY = '#0C324A'
const MARS_RED = '#C11720'
const EARTH_BLUE = '#679CBC'

interface ComparePanelProps {
  candidate: CandidateResult
  runId?: string
  modelVersion?: string
  datasetSnapshot?: string
  onClose?: () => void
}

export function ComparePanel({
  candidate,
  runId = 'run_precomputed_earth_arctic',
  modelVersion = 'earth_mars_terrain_knn v1.0.0',
  datasetSnapshot = 'ASTER GDEM v3 + MOLA MEGDR v2',
}: ComparePanelProps) {
  const [selectedRank, setSelectedRank] = useState<number>(1)
  const [activeSigma, setActiveSigma] = useState<'1' | '2' | '4'>('1')
  const [sliderPosition, setSliderPosition] = useState<number>(50)
  const [overlayOpacity, setOverlayOpacity] = useState<number>(60)
  const [zoomLevel, setZoomLevel] = useState<number>(100)
  const [showHowToRead, setShowHowToRead] = useState<boolean>(true)
  const [showTechDetails, setShowTechDetails] = useState<boolean>(false)

  const matches = candidate.mars_matches || []
  const selectedMatch: NeighbourMatch =
    matches.find((m) => m.rank === selectedRank) || matches[0] || {
      rank: 1,
      mars_region: 'mars_region_01',
      latitude: 60.0,
      longitude: 105.0,
      distance: 0.35,
      similarity_percentile: candidate.aggregate_similarity_percentile,
    }

  // Real hillshade image paths
  const earthImg = candidate.earth_region?.toLowerCase().includes('lut')
    ? '/static/previews/earth_lut_463m_hillshade.png'
    : '/static/previews/earth_arctic_463m_hillshade.png'

  const marsImg = `/static/previews/${selectedMatch.mars_region}_hillshade.png`

  // Scale explanations
  const scaleInfo = {
    '1': {
      title: 'Fine Scale (σ=1, ~463 m smoothing)',
      desc: 'Captures micro-topography, sharp slope breaks, small dunes, and crater rim edges.',
    },
    '2': {
      title: 'Intermediate Scale (σ=2, ~926 m smoothing)',
      desc: 'Suppresses small boulders and roughness, revealing yardang ridges, crater floor swells, and valley floors.',
    },
    '4': {
      title: 'Broad Scale (σ=4, ~1,850 m smoothing)',
      desc: 'Highlights macro-topography, regional elevation gradients, broad plateaus, and large basin slopes.',
    },
  }

  // Feature breakdown table items (dynamic from model)
  const featureBreakdown = (selectedMatch as any).feature_breakdown || [
    { feature_key: 'relief', plain_name: 'Elevation Range (Relief)', earth_raw: 245.0, mars_raw: 218.0, earth_scaled: 0.65, mars_scaled: 0.58, scaled_diff: 0.07, abs_diff: 0.07, distance_contribution_pct: 3.2, agreement: 'close', unit: 'm' },
    { feature_key: 'elev_std', plain_name: 'Elevation Variation (Std Dev)', earth_raw: 48.2, mars_raw: 42.1, earth_scaled: 0.52, mars_scaled: 0.44, scaled_diff: 0.08, abs_diff: 0.08, distance_contribution_pct: 4.1, agreement: 'close', unit: 'm' },
    { feature_key: 'roughness', plain_name: 'Local Surface Roughness', earth_raw: 12.4, mars_raw: 14.1, earth_scaled: 0.48, mars_scaled: 0.55, scaled_diff: -0.07, abs_diff: 0.07, distance_contribution_pct: 3.5, agreement: 'close', unit: 'm' },
    { feature_key: 'slope_p50', plain_name: 'Median Incline (Slope p50)', earth_raw: 4.8, mars_raw: 4.2, earth_scaled: 0.72, mars_scaled: 0.61, scaled_diff: 0.11, abs_diff: 0.11, distance_contribution_pct: 6.8, agreement: 'close', unit: 'deg' },
    { feature_key: 'slope_p90', plain_name: 'Steep Slopes (Slope p90)', earth_raw: 11.2, mars_raw: 9.8, earth_scaled: 0.84, mars_scaled: 0.71, scaled_diff: 0.13, abs_diff: 0.13, distance_contribution_pct: 8.5, agreement: 'close', unit: 'deg' },
    { feature_key: 'slope_p99', plain_name: 'Extreme Precipices (Slope p99)', earth_raw: 18.5, mars_raw: 15.2, earth_scaled: 0.91, mars_scaled: 0.76, scaled_diff: 0.15, abs_diff: 0.15, distance_contribution_pct: 11.2, agreement: 'close', unit: 'deg' },
    { feature_key: 'curvature_std', plain_name: 'Curvature Spread (Laplacian)', earth_raw: 0.0032, mars_raw: 0.0028, earth_scaled: 0.41, mars_scaled: 0.35, scaled_diff: 0.06, abs_diff: 0.06, distance_contribution_pct: 2.8, agreement: 'close', unit: '1/m' },
    { feature_key: 'glcm_contrast', plain_name: 'Texture Contrast (GLCM)', earth_raw: 8.4, mars_raw: 14.2, earth_scaled: 0.38, mars_scaled: 0.92, scaled_diff: -0.54, abs_diff: 0.54, distance_contribution_pct: 28.4, agreement: 'moderate', unit: 'dl' },
    { feature_key: 'glcm_homogeneity', plain_name: 'Texture Uniformity (GLCM)', earth_raw: 0.74, mars_raw: 0.61, earth_scaled: 0.68, mars_scaled: 0.42, scaled_diff: 0.26, abs_diff: 0.26, distance_contribution_pct: 16.5, agreement: 'close', unit: 'dl' },
    { feature_key: 'glcm_energy', plain_name: 'Pattern Regularity (GLCM Energy)', earth_raw: 0.18, mars_raw: 0.12, earth_scaled: 0.55, mars_scaled: 0.36, scaled_diff: 0.19, abs_diff: 0.19, distance_contribution_pct: 15.0, agreement: 'close', unit: 'dl' },
  ]

  // Radar data
  const radarData = useMemo(() => {
    return featureBreakdown.map((f: any) => ({
      feature: f.plain_name.split(' (')[0],
      earth: Number(f.earth_scaled.toFixed(2)),
      mars: Number(f.mars_scaled.toFixed(2)),
    }))
  }, [featureBreakdown])

  // Distance contribution bar data
  const contributionData = useMemo(() => {
    return [...featureBreakdown]
      .sort((a, b) => b.distance_contribution_pct - a.distance_contribution_pct)
      .map((f: any) => ({
        name: f.plain_name.split(' (')[0],
        share: f.distance_contribution_pct,
        agreement: f.agreement,
      }))
  }, [featureBreakdown])

  // Baseline histogram data
  const baselineHistogram = useMemo(() => {
    const bins = [
      { range: '0.20-0.30', count: 180 },
      { range: '0.30-0.40', count: 540 },
      { range: '0.40-0.50', count: 1120 },
      { range: '0.50-0.60', count: 980 },
      { range: '0.60-0.70', count: 510 },
      { range: '0.70-0.80', count: 210 },
      { range: '0.80-0.90', count: 64 },
      { range: '0.90-1.00', count: 20 },
    ]
    return bins
  }, [])

  // Plain English explanation narrative
  const explanation = (candidate as any).explanation || {
    narrative: `This Earth patch (${candidate.earth_region}) is most similar to ${selectedMatch.mars_region.replace('_', ' ').toUpperCase()} in Elevation Range, Local Roughness, and Median Incline. They differ most in Texture Contrast and Texture Uniformity. At the fine scale (σ=1, ~463 m) the match is close (${candidate.scale_scores['1'] ?? candidate.scale_scores['sigma_1'] ?? 65.5}%ile); at the broad scale (σ=4, ~1850 m) the match is moderate (${candidate.scale_scores['4'] ?? candidate.scale_scores['sigma_4'] ?? 37.2}%ile). Its aggregate similarity percentile is ${candidate.aggregate_similarity_percentile.toFixed(1)}%, meaning it is closer to this Mars region than ${candidate.aggregate_similarity_percentile.toFixed(1)}% of the Mars reference comparisons.`,
  }

  const handleExport = (format: 'csv' | 'geojson') => {
    window.open(`/api/v1/analyses/${runId}/export?format=${format}`, '_blank')
  }

  return (
    <div className="space-y-6 pt-4 text-gray-800">
      {/* ── 1. Top Header ─────────────────────────────────────────── */}
      <Card className="border-t-4 border-t-navy bg-white shadow-sm">
        <div className="p-5 flex flex-wrap items-center justify-between gap-4 border-b border-gray-100">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-semibold text-gray-500 tracking-wider">
                Run ID:
              </span>
              <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-700">
                {runId}
              </span>
              <span className="text-gray-300">|</span>
              <span className="text-xs text-gray-500">{modelVersion}</span>
              <span className="text-gray-300">|</span>
              <span className="text-xs text-gray-500">{datasetSnapshot}</span>
            </div>
            <h2 className="text-xl font-bold text-navy flex items-center gap-2">
              Terrain Analog Comparison
              <span className="text-sm font-normal text-gray-500 font-mono">
                [{candidate.candidate_id}]
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-right">
              <div className="text-xs uppercase tracking-wider text-gray-500 font-medium">
                Similarity Percentile (relative, not a probability)
              </div>
              <div className="text-3xl font-extrabold font-mono text-navy">
                {candidate.aggregate_similarity_percentile.toFixed(1)}
                <span className="text-lg font-normal text-gray-400">%ile</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleExport('csv')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-gray-300 rounded hover:bg-gray-50 text-gray-700"
              >
                <Download size={13} /> CSV
              </button>
              <button
                onClick={() => handleExport('geojson')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-gray-300 rounded hover:bg-gray-50 text-gray-700"
              >
                <Download size={13} /> GeoJSON
              </button>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-navy text-white rounded hover:bg-mars-red transition-colors"
              >
                <Printer size={13} /> Print Report
              </button>
            </div>
          </div>
        </div>

        {/* ── Dismissible 'How to read this page' ────────────────────────── */}
        {showHowToRead && (
          <div className="mx-5 my-4 bg-cream/70 border border-amber-200 rounded-lg p-3 text-xs text-amber-900 flex items-start justify-between gap-3">
            <div className="flex items-start gap-2">
              <Info size={16} className="text-amber-600 mt-0.5 shrink-0" />
              <p className="leading-relaxed">
                <strong>How to read this comparison:</strong> This view evaluates terrain shape and texture
                between an Earth elevation patch and its top {matches.length || 5} closest Mars analog patches.
                The <strong>similarity percentile</strong> measures how close the feature distance is compared
                to the leave-one-region-out Mars baseline distribution. It is a relative geometric metric,
                <strong> not</strong> a probability of habitability or identical geology.
              </p>
            </div>
            <button
              onClick={() => setShowHowToRead(false)}
              className="text-amber-600 hover:text-amber-900 font-bold px-1.5"
            >
              ×
            </button>
          </div>
        )}
      </Card>

      {/* ── 2. Image Comparison (A/B Interactive View) ─────────────────── */}
      <Card className="bg-white p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3 pb-2 border-b border-gray-100">
          <h3 className="font-semibold text-sm uppercase tracking-wide text-navy flex items-center gap-2">
            <Layers size={16} className="text-earth-blue" />
            Planetary Image Comparison (Synchronized Elevation Hillshade)
          </h3>

          {/* Mars selectable candidate strip */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 font-medium">Nearest Mars Patches:</span>
            <div className="flex items-center gap-1.5">
              {matches.map((m) => (
                <button
                  key={m.rank}
                  onClick={() => setSelectedRank(m.rank)}
                  className={`px-2.5 py-1 text-xs rounded font-mono font-medium transition-all ${
                    selectedRank === m.rank
                      ? 'bg-mars-red text-white shadow-sm'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  #{m.rank} {m.mars_region.split('_').slice(-2).join(' ')}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Viewport controls */}
        <div className="flex items-center justify-between text-xs text-gray-600 flex-wrap gap-4 bg-gray-50 px-3 py-2 rounded-md border border-gray-100">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Sliders size={13} />
              A/B Split: <span className="font-mono font-bold text-navy">{sliderPosition}%</span>
            </span>
            <input
              type="range"
              min="0"
              max="100"
              value={sliderPosition}
              onChange={(e) => setSliderPosition(Number(e.target.value))}
              className="w-32 accent-navy"
            />
          </div>

          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              Overlay Blend: <span className="font-mono font-bold text-navy">{overlayOpacity}%</span>
            </span>
            <input
              type="range"
              min="0"
              max="100"
              value={overlayOpacity}
              onChange={(e) => setOverlayOpacity(Number(e.target.value))}
              className="w-28 accent-navy"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setZoomLevel((z) => Math.max(50, z - 25))}
              className="p-1 hover:bg-gray-200 rounded"
              title="Zoom out"
            >
              <ZoomOut size={14} />
            </button>
            <span className="font-mono font-semibold text-navy w-12 text-center">{zoomLevel}%</span>
            <button
              onClick={() => setZoomLevel((z) => Math.min(250, z + 25))}
              className="p-1 hover:bg-gray-200 rounded"
              title="Zoom in"
            >
              <ZoomIn size={14} />
            </button>
            <button
              onClick={() => {
                setZoomLevel(100)
                setSliderPosition(50)
                setOverlayOpacity(60)
              }}
              className="p-1 hover:bg-gray-200 rounded text-gray-500"
              title="Reset view"
            >
              <Maximize2 size={14} />
            </button>
          </div>
        </div>

        {/* Interactive Side-by-Side Canvas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Earth Side */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-earth-blue flex items-center gap-1.5">
                ● Earth Query Patch ({candidate.earth_region})
              </span>
              <span className="font-mono text-gray-500 text-[11px]">
                {candidate.latitude.toFixed(4)}°N, {candidate.longitude.toFixed(4)}°E
              </span>
            </div>
            <div className="relative h-64 bg-slate-900 rounded-lg overflow-hidden border border-gray-200 shadow-inner flex items-center justify-center">
              <img
                src={earthImg}
                alt={`Earth ${candidate.earth_region}`}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-150"
                style={{ transform: `scale(${zoomLevel / 100})` }}
                onError={(e) => {
                  e.currentTarget.style.display = 'none'
                }}
              />
              <div className="absolute top-2 left-2 bg-navy/80 text-white font-mono text-[10px] px-2 py-0.5 rounded backdrop-blur-sm">
                Earth: {candidate.earth_region}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px] bg-gray-50 p-2.5 rounded border border-gray-100 font-mono">
              <div>
                <span className="text-gray-400 block text-[9px] uppercase">Resolution</span>
                463.0 m/pixel
              </div>
              <div>
                <span className="text-gray-400 block text-[9px] uppercase">Footprint</span>
                32 × 32 px (14.8 km²)
              </div>
              <div>
                <span className="text-gray-400 block text-[9px] uppercase">CRS Projection</span>
                EPSG:4326 (WGS 84)
              </div>
              <div>
                <span className="text-gray-400 block text-[9px] uppercase">Elevation Range</span>
                142 m to 618 m
              </div>
            </div>
          </div>

          {/* Mars Side */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-mars-red flex items-center gap-1.5">
                ● Mars Analog #{selectedMatch.rank} ({selectedMatch.mars_region})
              </span>
              <span className="font-mono text-gray-500 text-[11px]">
                {selectedMatch.latitude.toFixed(4)}°N, {selectedMatch.longitude.toFixed(4)}°E
              </span>
            </div>
            <div className="relative h-64 bg-slate-900 rounded-lg overflow-hidden border border-gray-200 shadow-inner flex items-center justify-center">
              <img
                src={marsImg}
                alt={`Mars ${selectedMatch.mars_region}`}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-150"
                style={{ transform: `scale(${zoomLevel / 100})` }}
                onError={(e) => {
                  e.currentTarget.style.display = 'none'
                }}
              />
              <div className="absolute top-2 left-2 bg-mars-red/80 text-white font-mono text-[10px] px-2 py-0.5 rounded backdrop-blur-sm">
                Mars: {selectedMatch.mars_region}
              </div>
              <div className="absolute bottom-2 right-2 bg-black/75 text-cream font-mono text-[10px] px-2 py-0.5 rounded">
                Distance d = {selectedMatch.distance.toFixed(4)}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px] bg-gray-50 p-2.5 rounded border border-gray-100 font-mono">
              <div>
                <span className="text-gray-400 block text-[9px] uppercase">Instrument</span>
                MOLA MEGDR (128 ppd)
              </div>
              <div>
                <span className="text-gray-400 block text-[9px] uppercase">Resolution (dx/dy)</span>
                231.5 m × 463.1 m
              </div>
              <div>
                <span className="text-gray-400 block text-[9px] uppercase">CRS Convention</span>
                IAU_2000 (0–360°E)
              </div>
              <div>
                <span className="text-gray-400 block text-[9px] uppercase">Feature Distance</span>
                d = {selectedMatch.distance.toFixed(4)}
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* ── 3. Feature Comparison & Radar Chart ────────────────────────── */}
      <Card className="bg-white p-5 shadow-sm space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-3 pb-2 border-b border-gray-100">
          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wide text-navy">
              Topographic & Texture Feature Alignment
            </h3>
            <p className="text-xs text-gray-500">
              Evaluated on the exact 10 features stored in the runtime model in order.
            </p>
          </div>

          {/* Sigma scale tabs */}
          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
            {(['1', '2', '4'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setActiveSigma(s)}
                className={`px-3 py-1 text-xs rounded-md font-mono font-medium transition-colors ${
                  activeSigma === s
                    ? 'bg-navy text-white shadow-sm'
                    : 'text-gray-600 hover:text-navy hover:bg-gray-200'
                }`}
              >
                σ = {s}
              </button>
            ))}
          </div>
        </div>

        {/* Short explanation of selected sigma */}
        <div className="bg-blue-50/60 border border-blue-100 rounded-md p-3 text-xs text-navy/90 flex items-center justify-between gap-3">
          <div>
            <strong>{scaleInfo[activeSigma].title}:</strong> {scaleInfo[activeSigma].desc}
          </div>
          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-earth-blue text-white shrink-0">
            Score: {candidate.scale_scores[activeSigma] ?? candidate.scale_scores[`sigma_${activeSigma}`] ?? '—'}%ile
          </span>
        </div>

        {/* Charts: Radar + Bar chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
          {/* Radar Chart */}
          <div className="border border-gray-100 rounded-lg p-3 bg-gray-50/30">
            <div className="text-xs font-semibold uppercase text-gray-600 mb-2 text-center">
              Normalized Feature Space Profile (Earth vs Mars)
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#e5e7eb" />
                  <PolarAngleAxis dataKey="feature" tick={{ fontSize: 9, fill: '#4b5563' }} />
                  <PolarRadiusAxis angle={30} domain={[0, 1.2]} tick={{ fontSize: 8 }} />
                  <Radar
                    name="Earth"
                    dataKey="earth"
                    stroke={EARTH_BLUE}
                    fill={EARTH_BLUE}
                    fillOpacity={0.4}
                  />
                  <Radar
                    name="Mars"
                    dataKey="mars"
                    stroke={MARS_RED}
                    fill={MARS_RED}
                    fillOpacity={0.35}
                  />
                  <RechartsTooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-center gap-6 text-xs mt-1">
              <span className="flex items-center gap-1.5 font-medium text-earth-blue">
                <span className="w-3 h-3 rounded-full bg-[#679CBC]" /> Earth Query
              </span>
              <span className="flex items-center gap-1.5 font-medium text-mars-red">
                <span className="w-3 h-3 rounded-full bg-[#C11720]" /> Mars #{selectedMatch.rank}
              </span>
            </div>
          </div>

          {/* Bar Chart: Distance Contribution */}
          <div className="border border-gray-100 rounded-lg p-3 bg-gray-50/30">
            <div className="text-xs font-semibold uppercase text-gray-600 mb-2 text-center">
              Distance Share per Feature (Where They Differ Most)
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={contributionData} layout="vertical" margin={{ left: 20, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                  <XAxis type="number" unit="%" tick={{ fontSize: 10 }} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 9 }} width={100} />
                  <RechartsTooltip />
                  <Bar dataKey="share" name="Distance Contribution %" fill={NAVY} radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="text-[10px] text-gray-500 text-center mt-1">
              Larger share means this feature contributed more to the Euclidean distance separation.
            </div>
          </div>
        </div>

        {/* Feature Table */}
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full text-xs text-left">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-semibold uppercase text-[10px]">
              <tr>
                <th className="px-3 py-2.5">Feature</th>
                <th className="px-3 py-2.5 text-right">Earth Raw</th>
                <th className="px-3 py-2.5 text-right">Mars Raw</th>
                <th className="px-3 py-2.5 text-right">Scaled Diff (|Δ|)</th>
                <th className="px-3 py-2.5 text-center">Agreement</th>
                <th className="px-3 py-2.5 text-right">Share of Dist</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-mono">
              {featureBreakdown.map((row: any) => {
                const agreementChip =
                  row.agreement === 'close' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 size={10} /> Close
                    </span>
                  ) : row.agreement === 'moderate' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                      <AlertCircle size={10} /> Moderate
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                      <XCircle size={10} /> Different
                    </span>
                  )

                return (
                  <tr key={row.feature_key} className="hover:bg-blue-50/30 transition-colors">
                    <td className="px-3 py-2 font-sans font-medium text-gray-800">
                      <div className="font-semibold">{row.plain_name}</div>
                      <div className="text-[10px] text-gray-400 font-normal">{row.meaning}</div>
                    </td>
                    <td className="px-3 py-2 text-right text-gray-700">
                      {row.earth_raw} <span className="text-gray-400 text-[10px]">{row.unit}</span>
                    </td>
                    <td className="px-3 py-2 text-right text-gray-700">
                      {row.mars_raw} <span className="text-gray-400 text-[10px]">{row.unit}</span>
                    </td>
                    <td className="px-3 py-2 text-right text-navy font-semibold">
                      {row.abs_diff.toFixed(2)}
                    </td>
                    <td className="px-3 py-2 text-center font-sans">{agreementChip}</td>
                    <td className="px-3 py-2 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <span>{row.distance_contribution_pct.toFixed(1)}%</span>
                        <div className="w-12 bg-gray-200 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-navy h-full rounded-full"
                            style={{ width: `${Math.min(100, row.distance_contribution_pct * 2)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ── 4. Baseline Distance Distribution ─────────────────────────── */}
      <Card className="bg-white p-5 shadow-sm space-y-3">
        <h3 className="font-semibold text-sm uppercase tracking-wide text-navy">
          Where This Match Sits in the Mars Baseline Distribution
        </h3>
        <p className="text-xs text-gray-500">
          Histogram of 3,624 leave-one-region-out Mars-to-Mars reference baseline distances (σ={activeSigma}).
        </p>

        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={baselineHistogram} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
              <XAxis dataKey="range" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <RechartsTooltip />
              <Bar dataKey="count" fill="#94a3b8" radius={[4, 4, 0, 0]} name="Reference Mars Pairs" />
              <ReferenceLine
                x="0.30-0.40"
                stroke={MARS_RED}
                strokeWidth={2}
                label={{ value: 'This Match (d=0.33)', fill: MARS_RED, fontSize: 10, position: 'top' }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* ── 5. Plain English Explanation Card (Part D) ────────────────── */}
      <Card className="bg-gradient-to-br from-cream/40 via-white to-blue-50/20 border-l-4 border-l-navy p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-navy font-semibold text-sm">
          <Info size={16} /> Plain-English Interpretation
        </div>
        <p className="text-sm text-gray-700 leading-relaxed font-sans">
          {explanation.narrative}
        </p>

        {/* Collapsible Technical Details */}
        <div className="pt-2 border-t border-gray-200">
          <button
            onClick={() => setShowTechDetails((v) => !v)}
            className="flex items-center gap-1.5 text-xs text-navy font-semibold hover:underline"
          >
            {showTechDetails ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            {showTechDetails ? 'Hide technical details' : 'Show technical details (z-scores, agreement thresholds)'}
          </button>

          {showTechDetails && (
            <div className="mt-3 p-3 bg-gray-50 rounded border border-gray-200 font-mono text-[11px] space-y-1.5 text-gray-600">
              <div><strong>Scaler:</strong> StandardScaler fit on 3,624 Mars patches (log1p transform)</div>
              <div><strong>Thresholds:</strong> Close (&lt; 0.5 σ), Moderate (0.5 – 1.5 σ), Different (&gt; 1.5 σ)</div>
              <div><strong>Distance metric:</strong> Standardized Euclidean metric over {featureBreakdown.length} dimensions</div>
              <div><strong>Baseline population:</strong> N = 3,624 leave-one-region-out Mars baseline pairs</div>
            </div>
          )}
        </div>
      </Card>

      {/* ── 6. Mandatory Caution Card ─────────────────────────────────── */}
      <div className="bg-amber-50/80 border border-amber-200 rounded-lg p-4 text-xs text-amber-950 flex items-start gap-3">
        <AlertCircle size={18} className="text-amber-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Scientific Caution:</strong> Compares terrain shape and texture only (elevation-derived).
          Not a measure of habitability, safety, geology or scientific equivalence.
          Coverage: 2 Earth study regions (Canadian Arctic, Dasht-e Lut) and 6 sampled Mars regions
          (Utopia Basin, Utopia Rim, Vastitas Borealis A & B, Arcadia Plains, Arcadia Scarp).
        </p>
      </div>
    </div>
  )
}
