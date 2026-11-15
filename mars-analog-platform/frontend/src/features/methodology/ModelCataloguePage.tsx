import { Link } from 'react-router-dom'
import { Cpu, Lock, ArrowRight, CheckCircle2 } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { StatusBadge } from '../../components/ui/StatusBadge'

const ACTIVE_FEATURES = [
  'relief',
  'elev_std',
  'roughness',
  'slope_p50',
  'slope_p90',
  'slope_p99',
  'curvature_std',
  'glcm_contrast',
  'glcm_homogeneity',
  'glcm_energy',
]

const PLANNED_MODELS = [
  {
    id: 'mdl_crater_cnn',
    name: 'CNN Crater Detection & Morphometry',
    version: 'v0.1.0-alpha',
    status: 'planned',
    inputModalities: 'DEM + Panchromatic Optical',
    description:
      'Deep convolutional neural network trained on martian crater catalogues to detect rim degradation, ejecta blankets, and crater density curves for geological age analog ranking.',
    milestone: 'Target Q3 release',
  },
  {
    id: 'mdl_thermal_inertia',
    name: 'Thermal Inertia & Thermophysical Matching',
    version: 'v0.1.0-alpha',
    status: 'planned',
    inputModalities: 'THEMIS Thermal IR (Mars) + MODIS LST (Earth)',
    description:
      'Thermophysical surface material retrieval matching nighttime thermal inertia profiles to differentiate loose regolith, duricrust, bedrock exposures, and basaltic sand dunes.',
    milestone: 'Target Q4 release',
  },
  {
    id: 'mdl_illumination',
    name: 'Solar Illumination & Topographic Shadow Dynamics',
    version: 'v0.1.0-alpha',
    status: 'planned',
    inputModalities: 'DEM + Orbital Ephemerides (SPICE)',
    description:
      'Time-series shadow cast simulation across diurnal cycles to correlate cold trap micro-environments and polar volatile preservation zones.',
    milestone: 'In design review',
  },
  {
    id: 'mdl_suitability_ensemble',
    name: 'Composite Terrain Suitability Index',
    version: 'v0.1.0-alpha',
    status: 'planned',
    inputModalities: 'Multi-modal Ensemble (DEM + Thermal + Spectral)',
    description:
      'Multi-objective ranking combining surface slope hazard, trafficability, and texture similarity into an integrated analog suitability score. Contains no habitability or life claims.',
    milestone: 'Architecture specification',
  },
]

export function ModelCataloguePage() {
  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <PageHeader
        eyebrow="MODEL REGISTRY"
        title="Model Catalogue"
        subtitle="Catalog of active retrieval architectures, feature extractors, and future multi-modal planetary analog pipelines."
      />

      {/* ACTIVE MODEL SECTION */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-navy flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-600" /> Currently Deployed Architecture
          </h2>
          <span className="text-xs text-gray-500 font-mono">Production Service Endpoint</span>
        </div>

        <Card className="border-l-4 border-l-navy p-6 bg-white shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-100 pb-4 mb-4">
            <div>
              <div className="flex items-center gap-2.5 mb-1.5">
                <span className="font-mono text-xl font-bold text-navy">
                  earth_mars_terrain_knn
                </span>
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-700 font-semibold border">
                  v1.0.0
                </span>
                <StatusBadge status="active" label="Active" />
                <span className="text-[11px] font-semibold uppercase tracking-wider bg-blue-50 text-navy border border-blue-200 px-2 py-0.5 rounded-full">
                  Implemented
                </span>
              </div>
              <p className="text-xs text-gray-600 max-w-3xl leading-relaxed">
                K-Nearest Neighbours terrain analog retrieval engine. Computes 10 scale-invariant geomorphometric
                and GLCM texture descriptors at 3 Gaussian smoothing scales (σ=1, 2, 4) and ranks Earth candidate
                patches by similarity percentile against the leave-one-region-out Mars MOLA corpus.
              </p>
            </div>

            <Link
              to="/performance"
              className="inline-flex items-center gap-1.5 bg-navy hover:bg-mars-red text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors shrink-0"
            >
              View Performance Telemetry <ArrowRight size={14} />
            </Link>
          </div>

          {/* Model Specification Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs mb-5">
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
              <span className="text-[10px] uppercase font-semibold text-gray-400 block tracking-wider">
                Smoothing Scales (σ)
              </span>
              <span className="font-mono font-bold text-navy text-sm mt-0.5 block">
                σ = 1, σ = 2, σ = 4
              </span>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
              <span className="text-[10px] uppercase font-semibold text-gray-400 block tracking-wider">
                Nearest Neighbors (K)
              </span>
              <span className="font-mono font-bold text-navy text-sm mt-0.5 block">
                K = 5 Matches
              </span>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
              <span className="text-[10px] uppercase font-semibold text-gray-400 block tracking-wider">
                Reference Corpora
              </span>
              <span className="font-mono text-gray-800 text-xs mt-0.5 block">
                SRTM v3.0 / MOLA MEGDR v2
              </span>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
              <span className="text-[10px] uppercase font-semibold text-gray-400 block tracking-wider">
                Registry Release Date
              </span>
              <span className="font-mono text-gray-800 text-xs mt-0.5 block">
                2024-01-15 (v1.0.0 freeze)
              </span>
            </div>
          </div>

          {/* 10 Feature Chips */}
          <div>
            <span className="text-xs uppercase font-semibold text-gray-500 tracking-wider block mb-2">
              Extracted Feature Vector (10 Dimensions):
            </span>
            <div className="flex flex-wrap gap-2">
              {ACTIVE_FEATURES.map((feat) => (
                <span
                  key={feat}
                  className="inline-flex items-center font-mono text-[11px] bg-slate-100 text-slate-800 px-2.5 py-1 rounded-md border border-slate-200"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-navy mr-1.5" />
                  {feat}
                </span>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* PLANNED MODELS SECTION */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-gray-600 flex items-center gap-2">
            <Lock size={15} className="text-gray-400" /> Planned Multi-Modal Models
          </h2>
          <span className="text-xs text-gray-400">Roadmap targets — disabled in preview build</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PLANNED_MODELS.map((m) => (
            <Card
              key={m.id}
              className="p-5 border-gray-200 bg-white/70 opacity-75 hover:opacity-100 transition-opacity relative group"
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-md bg-gray-100 flex items-center justify-center text-gray-500">
                    <Cpu size={15} />
                  </div>
                  <div>
                    <h3 className="font-bold text-xs text-gray-900 group-hover:text-navy transition-colors">
                      {m.name}
                    </h3>
                    <span className="font-mono text-[10px] text-gray-400">{m.version}</span>
                  </div>
                </div>
                <StatusBadge status="planned" label="Planned" />
              </div>

              <p className="text-xs text-gray-600 mb-3 leading-relaxed">{m.description}</p>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-[11px]">
                <span className="text-gray-500 font-mono">Inputs: {m.inputModalities}</span>
                <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 text-[10px] font-medium">
                  {m.milestone}
                </span>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* STATUS BADGES LEGEND */}
      <Card className="p-4 bg-cream/50 border border-cream">
        <h3 className="text-xs font-bold uppercase tracking-wider text-navy mb-2">
          Model Release Lifecycle Badges
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="flex items-start gap-2">
            <StatusBadge status="active" label="Active" />
            <span className="text-gray-600 text-[11px]">
              Validated for live inference, reproducible against baseline parity datasets.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <StatusBadge status="experimental" label="Experimental" />
            <span className="text-gray-600 text-[11px]">
              Available under feature flag; subject to signature variations and parameter tuning.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <StatusBadge status="planned" label="Planned" />
            <span className="text-gray-600 text-[11px]">
              Scheduled in architecture roadmap; specifications defined but runtime not deployed.
            </span>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default ModelCataloguePage
