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
]

export function ModelCataloguePage() {
  return (
    <div className="max-w-6xl mx-auto space-y-8 font-mono">
      <PageHeader
        eyebrow="MODEL REGISTRY & REPRODUCIBILITY"
        title="Model Catalogue"
        subtitle="Versioned retrieval pipelines, machine learning feature schemas, and experimental pipeline milestones."
      />

      {/* ACTIVE PRODUCTION MODEL SECTION */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Cpu size={16} className="text-[#2563EB]" />
          <h2 className="text-xs font-black uppercase tracking-widest text-[#0D0D0D]">
            Active Retrieval Pipeline
          </h2>
        </div>

        <Card className="border-2 border-[#0D0D0D] bg-[#FFFFFF] p-6 shadow-[3px_3px_0_#0D0D0D]">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#0D0D0D] pb-4 mb-4">
            <div>
              <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
                <span className="text-xl font-bold text-[#0D0D0D]">
                  earth_mars_terrain_knn
                </span>
                <span className="text-xs px-2 py-0.5 bg-[#EEEDE8] text-[#0D0D0D] font-bold border border-[#0D0D0D]">
                  v1.0.0
                </span>
                <StatusBadge status="active" label="Active" />
                <span className="text-[10px] font-bold uppercase tracking-widest bg-[#EFF6FF] text-[#2563EB] border border-[#0D0D0D] px-2 py-0.5">
                  Implemented
                </span>
              </div>
              <p className="text-xs text-[#4B5563] max-w-3xl leading-relaxed">
                K-Nearest Neighbours terrain analog retrieval engine. Computes 10 scale-invariant geomorphometric
                and GLCM texture descriptors at 3 Gaussian smoothing scales (σ=1, 2, 4) and ranks Earth candidate
                patches by similarity percentile against the leave-one-region-out Mars MOLA corpus.
              </p>
            </div>

            <Link
              to="/performance"
              className="inline-flex items-center gap-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFFFF] text-xs font-black uppercase tracking-widest px-4 py-2 border-2 border-[#0D0D0D] shadow-[2px_2px_0_#0D0D0D] transition-colors shrink-0"
            >
              View Telemetry <ArrowRight size={14} />
            </Link>
          </div>

          {/* Model Specification Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs mb-5">
            <div className="bg-[#EEEDE8] p-3 border-2 border-[#0D0D0D]">
              <span className="text-[9px] uppercase font-bold text-[#4B5563] block tracking-widest">
                Smoothing Scales (σ)
              </span>
              <span className="font-bold text-[#0D0D0D] text-sm mt-0.5 block">
                σ = 1, σ = 2, σ = 4
              </span>
            </div>
            <div className="bg-[#EEEDE8] p-3 border-2 border-[#0D0D0D]">
              <span className="text-[9px] uppercase font-bold text-[#4B5563] block tracking-widest">
                Nearest Neighbors (K)
              </span>
              <span className="font-bold text-[#0D0D0D] text-sm mt-0.5 block">
                K = 5 Matches
              </span>
            </div>
            <div className="bg-[#EEEDE8] p-3 border-2 border-[#0D0D0D]">
              <span className="text-[9px] uppercase font-bold text-[#4B5563] block tracking-widest">
                Reference Corpora
              </span>
              <span className="text-[#0D0D0D] text-xs font-bold mt-0.5 block">
                SRTM v3.0 / MOLA MEGDR v2
              </span>
            </div>
            <div className="bg-[#EEEDE8] p-3 border-2 border-[#0D0D0D]">
              <span className="text-[9px] uppercase font-bold text-[#4B5563] block tracking-widest">
                Release Date
              </span>
              <span className="text-[#0D0D0D] text-xs font-bold mt-0.5 block">
                2024-01-15 (freeze)
              </span>
            </div>
          </div>

          {/* 10 Feature Chips */}
          <div>
            <span className="text-[10px] uppercase font-bold text-[#0D0D0D] tracking-widest block mb-2">
              Extracted Feature Vector (10 Dimensions):
            </span>
            <div className="flex flex-wrap gap-2">
              {ACTIVE_FEATURES.map((feat) => (
                <span
                  key={feat}
                  className="inline-flex items-center text-[10px] bg-[#EFF6FF] text-[#0D0D0D] font-bold px-2.5 py-1 border border-[#0D0D0D]"
                >
                  <span className="w-1.5 h-1.5 bg-[#2563EB] mr-1.5" />
                  {feat}
                </span>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* PLANNED & ROADMAP PIPELINES */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Lock size={15} className="text-[#0D0D0D]" />
          <h2 className="text-xs font-black uppercase tracking-widest text-[#0D0D0D]">
            Pipeline Roadmap (Design Milestones)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PLANNED_MODELS.map((model) => (
            <Card
              key={model.id}
              className="p-5 flex flex-col justify-between border-2 border-[#0D0D0D] bg-[#FFFFFF] shadow-[3px_3px_0_#0D0D0D]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] text-[#2563EB] font-bold uppercase tracking-widest">
                    {model.id}
                  </span>
                  <StatusBadge status="planned" label="Planned" />
                </div>
                <h3 className="font-black text-sm text-[#0D0D0D] mb-1 uppercase tracking-wide">
                  {model.name}
                </h3>
                <span className="text-[10px] text-[#4B5563] font-bold block mb-3 uppercase tracking-widest">
                  Modalities: {model.inputModalities}
                </span>
                <p className="text-xs text-[#4B5563] leading-relaxed">
                  {model.description}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t-2 border-[#0D0D0D] flex items-center justify-between text-[10px]">
                <span className="text-[#0D0D0D] font-bold uppercase tracking-widest">{model.milestone}</span>
                <span className="text-[#4B5563] font-bold">{model.version}</span>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Model Integrity Footer Card */}
      <div className="p-4 bg-[#EEEDE8] border-2 border-[#0D0D0D] shadow-[3px_3px_0_#0D0D0D] flex items-start gap-3 text-xs text-[#0D0D0D]">
        <CheckCircle2 size={16} className="text-[#2563EB] shrink-0 mt-0.5" />
        <div>
          <span className="font-black uppercase tracking-widest text-[10px] text-[#0D0D0D] mr-1 block mb-0.5">
            Model Freezing &amp; Checksum Verification:
          </span>
          The operational model weights, PCA transformation matrices, and baseline distance distributions are locked
          in <code className="text-[#2563EB] font-bold">analog_model.joblib</code> with SHA-256 integrity verification. All ranking queries run deterministically
          without gradient updates or online retraining.
        </div>
      </div>
    </div>
  )
}

export default ModelCataloguePage
