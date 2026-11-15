import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';

// ─── Design tokens ────────────────────────────────────────────────────────────
const NAVY = '#0C324A';
const EARTH_BLUE = '#679CBC';
const CREAM = '#FEF1D5';

// ─── Data ─────────────────────────────────────────────────────────────────────

const PIPELINE_STEPS = [
  { step: 1, name: 'Validate', description: 'Check DEM integrity: nodata coverage, CRS, resolution, bounding box.' },
  { step: 2, name: 'Window', description: 'Tile the DEM into overlapping patches using a fixed stride.' },
  { step: 3, name: 'Smooth (σ1/σ2/σ4)', description: 'Apply Gaussian smoothing at three scales to capture multi-resolution topography.' },
  { step: 4, name: 'Extract Features', description: 'Compute the 10 terrain descriptors per patch per scale.' },
  { step: 5, name: 'KNN Retrieval', description: 'Query the Mars feature index with each Earth patch vector.' },
  { step: 6, name: 'Score & Rank', description: 'Convert distances to similarity percentiles and rank candidates.' },
];

const FEATURES = [
  { name: 'relief', definition: 'Elevation range (max − min) within the patch. High relief = rugged terrain.' },
  { name: 'elev_std', definition: 'Standard deviation of elevation values. Measures vertical variability.' },
  { name: 'roughness', definition: 'Mean absolute difference between adjacent pixels — surface texture.' },
  { name: 'slope_p50', definition: 'Median slope angle (°). Typical steepness of the patch.' },
  { name: 'slope_p90', definition: '90th-percentile slope — captures the steepness of the steeper flanks.' },
  { name: 'slope_p99', definition: '99th-percentile slope — extreme slopes such as cliff faces.' },
  { name: 'curvature_std', definition: 'Standard deviation of surface curvature. High = complex, bowl/ridge-rich terrain.' },
  { name: 'glcm_contrast', definition: 'GLCM texture contrast: local intensity variation between pixel pairs.' },
  { name: 'glcm_homogeneity', definition: 'GLCM homogeneity (inverse difference moment): how uniform the texture is.' },
  { name: 'glcm_energy', definition: 'GLCM energy (angular second moment): regularity / repetitiveness of texture.' },
];

const GLOSSARY_TERMS = [
  { term: 'DEM', definition: 'Digital Elevation Model — a raster grid where each cell stores an elevation value above a reference surface.' },
  { term: 'MOLA', definition: 'Mars Orbiter Laser Altimeter — the instrument aboard Mars Global Surveyor that produced the primary Mars topography dataset used here.' },
  { term: 'KNN', definition: 'K-Nearest Neighbours — the retrieval algorithm that finds the K most similar Mars patches to a query Earth patch in feature space.' },
  { term: 'Percentile', definition: 'A score from 0 to 100 that indicates how a patch ranks relative to all other patches in the Mars reference database (higher = more similar).' },
  { term: 'Sigma (σ)', definition: 'The standard deviation of the Gaussian smoothing kernel. Larger σ suppresses fine detail and emphasises broad-scale terrain shape.' },
  { term: 'GLCM', definition: 'Grey-Level Co-occurrence Matrix — a statistical texture descriptor computed on the elevation raster to capture spatial patterns.' },
  { term: 'Patch', definition: 'A fixed-size rectangular window of the DEM used as the atomic unit of feature extraction and retrieval.' },
  { term: 'Stride', definition: 'The step size (in pixels) between successive patch centres. Smaller stride = more patches, more overlap.' },
  { term: 'CRS', definition: 'Coordinate Reference System — the geodetic datum and projection used to define spatial coordinates (e.g. EPSG:4326, IAU 2015).' },
  { term: 'Nodata', definition: 'A sentinel value (often −9999 or NaN) marking pixels with no valid elevation measurement; excluded from all statistics.' },
  { term: 'Relief', definition: 'The difference between the highest and lowest elevation within a patch — a simple but powerful measure of vertical range.' },
  { term: 'Feature space', definition: 'The abstract mathematical space formed by the 10 terrain features; each patch maps to one point, and similarity is distance in this space.' },
];

const LIMITATIONS = [
  'No ground-truth label set exists for confirmed Earth–Mars analog pairs; similarity percentiles cannot be converted to recall or precision estimates.',
  'The system operates on topography alone — lithology, atmospheric conditions, thermal inertia, and biological context are not modelled.',
  'Gaussian smoothing introduces edge artefacts near patch boundaries; patches within one σ of a nodata region may have inflated smoothing artefacts.',
  'The Mars reference database is limited to the six major regions; under-sampled biomes (polar, volcanic, equatorial plains) may not appear as candidates.',
  'SRTM Earth data and MOLA Mars data differ in acquisition method, resolution, and vertical datum; residual systematic offsets remain after normalisation.',
  'KNN retrieval scales as O(n) in the reference database size; for very large Earth inputs, retrieval latency may become prohibitive without approximate methods.',
];

const SECTIONS = [
  { id: 'pipeline', label: 'Processing Pipeline' },
  { id: 'features', label: 'The 10 Features' },
  { id: 'scoring', label: 'Scoring' },
  { id: 'glossary', label: 'Glossary' },
  { id: 'limitations', label: 'Known Limitations' },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionAnchor({ id }: { id: string }) {
  return <span id={id} className="block" style={{ scrollMarginTop: '1rem' }} />;
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xl font-semibold mb-5" style={{ color: NAVY }}>
      {children}
    </h2>
  );
}

function PipelineSection() {
  return (
    <section className="mb-12">
      <SectionAnchor id="pipeline" />
      <SectionTitle>Processing Pipeline</SectionTitle>
      <div className="relative">
        {PIPELINE_STEPS.map((s, idx) => (
          <div key={s.step} className="flex items-start gap-4 mb-4">
            {/* Number badge + connector */}
            <div className="flex flex-col items-center shrink-0">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
                style={{ backgroundColor: NAVY }}
              >
                {s.step}
              </div>
              {idx < PIPELINE_STEPS.length - 1 && (
                <div className="w-0.5 flex-1 mt-1" style={{ backgroundColor: EARTH_BLUE, minHeight: '1.25rem' }} />
              )}
            </div>
            {/* Content */}
            <div className="pb-4">
              <p className="font-semibold text-gray-800">{s.name}</p>
              <p className="text-sm text-gray-500 mt-0.5">{s.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function FeaturesSection() {
  return (
    <section className="mb-12">
      <SectionAnchor id="features" />
      <SectionTitle>The 10 Features</SectionTitle>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {FEATURES.map((f) => (
          <Card key={f.name} className="p-4">
            <code className="text-sm font-bold" style={{ color: NAVY }}>{f.name}</code>
            <p className="text-sm text-gray-600 mt-1">{f.definition}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}

function ScoringSection() {
  return (
    <section className="mb-12">
      <SectionAnchor id="scoring" />
      <SectionTitle>Scoring</SectionTitle>
      <Card className="p-6 prose prose-sm max-w-none">
        <p className="text-gray-700 leading-relaxed mb-3">
          After KNN retrieval, each Earth patch receives a raw <strong>feature-space distance</strong> for every Mars
          candidate. A lower distance indicates greater topographic similarity.
        </p>
        <p className="text-gray-700 leading-relaxed mb-3">
          To make distances interpretable, the system converts them into <strong>similarity percentiles</strong>. The
          distances between all Mars patches in the reference database are pre-computed to form a null distribution.
          A patch whose distance sits at the 80th percentile of that distribution is{' '}
          <em>more similar than 80% of random Mars-to-Mars comparisons</em>.
        </p>
        <p className="text-gray-700 leading-relaxed mb-3">
          Scores are computed independently for each smoothing scale (σ=1, σ=2, σ=4) and then aggregated by taking
          the arithmetic mean. The resulting <strong>aggregate similarity percentile</strong> provides a single
          sortable value per candidate.
        </p>
        <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded p-3">
          ⚠️ Similarity percentile is a <strong>rank</strong>, not a probability. A score of 90 does not mean the
          Earth site has a 90% chance of being geologically equivalent to the Mars location.
        </p>
      </Card>
    </section>
  );
}

function GlossarySection() {
  const [query, setQuery] = useState('');
  const filtered = GLOSSARY_TERMS.filter(
    (t) =>
      t.term.toLowerCase().includes(query.toLowerCase()) ||
      t.definition.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <section className="mb-12">
      <SectionAnchor id="glossary" />
      <SectionTitle>Glossary</SectionTitle>
      <input
        type="search"
        placeholder="Search terms…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full mb-5 px-4 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2"
        style={{ '--tw-ring-color': EARTH_BLUE } as React.CSSProperties}
      />
      {filtered.length === 0 ? (
        <p className="text-sm text-gray-400 italic">No matching terms.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((t) => (
            <div key={t.term} className="border border-gray-200 rounded-lg p-3 bg-white">
              <code className="font-bold text-sm" style={{ color: NAVY }}>{t.term}</code>
              <p className="text-xs text-gray-600 mt-1 leading-relaxed">{t.definition}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function LimitationsSection() {
  return (
    <section className="mb-12">
      <SectionAnchor id="limitations" />
      <SectionTitle>Known Limitations</SectionTitle>
      <Card className="p-6" style={{ backgroundColor: CREAM }}>
        <ol className="space-y-3 list-none">
          {LIMITATIONS.map((item, idx) => (
            <li key={idx} className="flex items-start gap-3 text-sm text-gray-800">
              <span
                className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold mt-0.5"
                style={{ backgroundColor: NAVY }}
              >
                {idx + 1}
              </span>
              <span className="leading-relaxed">{item}</span>
            </li>
          ))}
        </ol>
      </Card>
    </section>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function MethodologyPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <PageHeader eyebrow="DOCUMENTATION" title="Methodology & Glossary" />
          <button
            onClick={() => alert('Technical Note PDF download — not yet implemented in this preview build.')}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-medium shrink-0 self-end mb-1 transition-opacity hover:opacity-90"
            style={{ backgroundColor: NAVY }}
          >
            <Download size={15} />
            Technical Note
          </button>
        </div>

        <div className="flex gap-8">
          {/* ── Left nav ── */}
          <nav className="hidden lg:block w-56 shrink-0">
            <div className="sticky top-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">On this page</p>
              <ul className="space-y-1">
                {SECTIONS.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="block text-sm py-1 px-2 rounded transition-colors hover:bg-blue-50"
                      style={{ color: NAVY }}
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          {/* ── Main content ── */}
          <main className="flex-1 min-w-0">
            <PipelineSection />
            <FeaturesSection />
            <ScoringSection />
            <GlossarySection />
            <LimitationsSection />
          </main>
        </div>
      </div>
    </div>
  );
}

export default MethodologyPage;

