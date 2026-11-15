import { useState } from 'react'
import { Search, ShieldCheck, Info } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { StatusBadge } from '../../components/ui/StatusBadge'

interface DatasetRow {
  id: string
  planet: 'Earth' | 'Mars'
  instrument: string
  fullName: string
  resolution: string
  crs: string
  coverage: string
  version: string
  licence: string
  status: 'active' | 'planned'
}

const DATASETS: DatasetRow[] = [
  {
    id: 'ds_001',
    planet: 'Earth',
    instrument: 'SRTM',
    fullName: 'Shuttle Radar Topography Mission',
    resolution: '30 m/px',
    crs: 'EPSG:4326',
    coverage: 'Near-global (60°N – 56°S)',
    version: 'v3.0',
    licence: 'Public Domain (NASA / USGS)',
    status: 'active',
  },
  {
    id: 'ds_002',
    planet: 'Mars',
    instrument: 'MOLA',
    fullName: 'Mars Orbiter Laser Altimeter MEGDR',
    resolution: '463 m/px',
    crs: 'IAU2000:49900',
    coverage: 'Global planetary coverage (100%)',
    version: 'MEGDR v2',
    licence: 'Public Domain (NASA / PDS)',
    status: 'active',
  },
  {
    id: 'ds_003',
    planet: 'Earth',
    instrument: 'ASTER GDEM',
    fullName: 'Advanced Spaceborne Thermal Emission and Reflection Radiometer',
    resolution: '30 m/px',
    crs: 'EPSG:4326',
    coverage: 'Land surface (83°N – 83°S)',
    version: 'GDEM v3',
    licence: 'NASA / METI Open Data Policy',
    status: 'active',
  },
  {
    id: 'ds_004',
    planet: 'Mars',
    instrument: 'HRSC',
    fullName: 'High Resolution Stereo Camera DEMs',
    resolution: '50–125 m/px',
    crs: 'IAU2000:49900',
    coverage: 'Targeted quadrangles (~50% coverage)',
    version: 'Release 2023',
    licence: 'ESA Open Access / PSA',
    status: 'planned',
  },
  {
    id: 'ds_005',
    planet: 'Mars',
    instrument: 'CTX',
    fullName: 'Context Camera Stereo DEMs',
    resolution: '6 m/px',
    crs: 'IAU2000:49900',
    coverage: 'Selected landing sites & craters (<5%)',
    version: 'BETA-0.9',
    licence: 'Public Domain (NASA / JPL / MSSS)',
    status: 'planned',
  },
  {
    id: 'ds_006',
    planet: 'Earth',
    instrument: 'ArcticDEM',
    fullName: 'High-Resolution Polar Digital Elevation Model',
    resolution: '2 m/px',
    crs: 'EPSG:3413',
    coverage: 'Pan-Arctic (>60°N)',
    version: 'v4.1',
    licence: 'NSF / PGC Open Data',
    status: 'planned',
  },
  {
    id: 'ds_007',
    planet: 'Earth',
    instrument: 'Copernicus DEM',
    fullName: 'Copernicus Global Digital Elevation Model',
    resolution: '30 m/px (GLO-30)',
    crs: 'EPSG:4326',
    coverage: 'Global land mass (99.9%)',
    version: '2022_1',
    licence: 'Copernicus Open Access / ESA',
    status: 'planned',
  },
  {
    id: 'ds_008',
    planet: 'Mars',
    instrument: 'HiRISE',
    fullName: 'High Resolution Imaging Science Experiment DTMs',
    resolution: '1 m/px',
    crs: 'IAU2000:49900',
    coverage: 'Ultra-targeted sites (<0.5%)',
    version: 'PDS4',
    licence: 'Public Domain (NASA / JPL / UA)',
    status: 'planned',
  },
]

export function DatasetsPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterPlanet, setFilterPlanet] = useState<'All' | 'Earth' | 'Mars'>('All')

  const filtered = DATASETS.filter((d) => {
    const matchesPlanet = filterPlanet === 'All' || d.planet === filterPlanet
    const matchesSearch =
      d.instrument.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.crs.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.licence.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesPlanet && matchesSearch
  })

  return (
    <div className="max-w-6xl mx-auto space-y-8 font-mono">
      <PageHeader
        eyebrow="DATA PROVENANCE & REGISTRY"
        title="Datasets & Instruments"
        subtitle="Authoritative source catalogue for terrestrial and martian topography rasters, spatial resolutions, and geodetic reference datums."
      />

      {/* Snapshot Verification Banner */}
      <Card className="p-4 bg-[#FFFFFF] border-2 border-[#0D0D0D] shadow-[3px_3px_0_#0D0D0D]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#DCFCE7] border-2 border-[#0D0D0D] flex items-center justify-center text-[#15803D]">
              <ShieldCheck size={18} />
            </div>
            <div>
              <div className="text-xs font-black text-[#0D0D0D] uppercase tracking-widest">
                Active Corpus Snapshot: ASTER GDEM v3 + MOLA MEGDR v2
              </div>
              <div className="text-[10px] text-[#4B5563]">
                Pre-processed &amp; harmonised at 463 m/px common resolution for KNN v1.0.0 retrieval.
              </div>
            </div>
          </div>
          <span className="text-[10px] uppercase tracking-widest font-bold text-[#15803D] bg-[#DCFCE7] px-2.5 py-1 border border-[#0D0D0D]">
            Data Pipeline Verified
          </span>
        </div>
      </Card>

      {/* Filter and Search Bar */}
      <Card className="p-4 bg-[#FFFFFF] border-2 border-[#0D0D0D] shadow-[3px_3px_0_#0D0D0D]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-bold text-[#4B5563] tracking-widest mr-1">
              Planet:
            </span>
            <div className="flex bg-[#EEEDE8] p-1 border-2 border-[#0D0D0D]">
              {(['All', 'Earth', 'Mars'] as const).map((planet) => (
                <button
                  key={planet}
                  onClick={() => setFilterPlanet(planet)}
                  className={`px-3 py-1 text-xs font-bold uppercase tracking-widest transition-colors ${
                    filterPlanet === planet
                      ? 'bg-[#2563EB] text-[#FFFFFF] border border-[#0D0D0D]'
                      : 'text-[#4B5563] hover:text-[#0D0D0D]'
                  }`}
                >
                  {planet}
                </button>
              ))}
            </div>
          </div>

          <div className="relative min-w-[260px] flex-1 max-w-md">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4B5563]" />
            <input
              type="text"
              placeholder="FILTER BY INSTRUMENT, NAME, CRS..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-[#FFFFFF] border-2 border-[#0D0D0D] text-[#0D0D0D] uppercase tracking-wide focus:outline-none focus:border-[#2563EB] placeholder:text-[#9CA3AF] font-bold"
            />
          </div>
        </div>
      </Card>

      {/* Datasets Table */}
      <div className="overflow-hidden bg-[#FFFFFF] border-2 border-[#0D0D0D] shadow-[3px_3px_0_#0D0D0D]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="bg-[#EEEDE8] border-b-2 border-[#0D0D0D] uppercase tracking-widest text-[#0D0D0D] text-[10px] font-bold">
                <th className="py-3 px-4">Planet</th>
                <th className="py-3 px-4">Instrument / Source</th>
                <th className="py-3 px-4">Resolution</th>
                <th className="py-3 px-4">CRS</th>
                <th className="py-3 px-4">Coverage</th>
                <th className="py-3 px-4">Version</th>
                <th className="py-3 px-4">Licence</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEDE8]">
              {filtered.map((d) => (
                <tr key={d.id} className="hover:bg-[#EFF6FF] transition-colors">
                  <td className="py-3 px-4">
                    {d.planet === 'Earth' ? (
                      <span className="font-black text-[10px] px-2 py-0.5 uppercase tracking-widest bg-[#EFF6FF] text-[#2563EB] border border-[#0D0D0D]">
                        Earth
                      </span>
                    ) : (
                      <span className="font-black text-[10px] px-2 py-0.5 uppercase tracking-widest bg-[#EEEDE8] text-[#0D0D0D] border border-[#0D0D0D]">
                        Mars
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-bold text-[#0D0D0D] block text-xs">{d.instrument}</span>
                    <span className="text-[10px] text-[#4B5563] truncate max-w-xs block">{d.fullName}</span>
                  </td>
                  <td className="py-3 px-4 text-[#0D0D0D] font-bold">
                    {d.resolution}
                  </td>
                  <td className="py-3 px-4 text-[#4B5563]">
                    {d.crs}
                  </td>
                  <td className="py-3 px-4 text-[#0D0D0D]">
                    {d.coverage}
                  </td>
                  <td className="py-3 px-4 text-[#4B5563]">
                    {d.version}
                  </td>
                  <td className="py-3 px-4 text-[#4B5563] max-w-[200px] truncate">
                    {d.licence}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <StatusBadge
                      status={d.status}
                      label={d.status === 'active' ? 'Active' : 'Planned'}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cross-Body Disclaimer */}
      <div className="flex items-start gap-3 p-4 bg-[#EEEDE8] border-2 border-[#0D0D0D] shadow-[3px_3px_0_#0D0D0D] text-xs text-[#0D0D0D] leading-relaxed">
        <Info size={16} className="text-[#2563EB] shrink-0 mt-0.5" />
        <div>
          <span className="font-black uppercase tracking-widest text-[10px] text-[#0D0D0D] mr-1 block mb-0.5">
            Cartographic Harmonisation Protocol:
          </span>
          Terrestrial datasets (ASTER, SRTM) and martian orbital altimetry (MOLA MEGDR) undergo strict resolution resampling
          to a common 463 m/px grid cell scale before window tiling. Elevation values are standardised via zero-mean unit-variance
          scaling in the model runtime to neutralise absolute planetary geoid height disparities.
        </div>
      </div>
    </div>
  )
}

export default DatasetsPage
