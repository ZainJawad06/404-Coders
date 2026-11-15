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
    coverage: 'Near-global land surfaces',
    version: 'v3.0',
    licence: 'Public Domain (NASA / METI)',
    status: 'planned',
  },
  {
    id: 'ds_004',
    planet: 'Earth',
    instrument: 'Copernicus DEM',
    fullName: 'Copernicus European Topographic Service (GLO-30)',
    resolution: '30 m/px',
    crs: 'EPSG:4258',
    coverage: 'Global landmasses',
    version: '2021 Release',
    licence: 'Copernicus Open Access',
    status: 'planned',
  },
  {
    id: 'ds_005',
    planet: 'Mars',
    instrument: 'HiRISE DTM',
    fullName: 'High Resolution Imaging Science Experiment Stereo DTM',
    resolution: '1–2 m/px',
    crs: 'Projected (Equirectangular)',
    coverage: 'Targeted science locations (<1% Mars surface)',
    version: 'Site-variable',
    licence: 'Public Domain (NASA / UArizona)',
    status: 'planned',
  },
  {
    id: 'ds_006',
    planet: 'Mars',
    instrument: 'HRSC DTM',
    fullName: 'High Resolution Stereo Camera Topography',
    resolution: '50–100 m/px',
    crs: 'Sinusoidal / IAU2000',
    coverage: 'Regional swaths (~70% Mars surface)',
    version: 'ESA PSA v2023',
    licence: 'ESA Open Access',
    status: 'planned',
  },
  {
    id: 'ds_007',
    planet: 'Earth',
    instrument: 'TanDEM-X',
    fullName: 'TerraSAR-X add-on for Digital Elevation Measurement',
    resolution: '12 m/px',
    crs: 'EPSG:4326',
    coverage: 'Global Earth coverage',
    version: '2016 Science Release',
    licence: 'DLR Commercial / Scientific License',
    status: 'planned',
  },
  {
    id: 'ds_008',
    planet: 'Mars',
    instrument: 'CTX DTM',
    fullName: 'Context Camera Stereo Terrain Models',
    resolution: '6 m/px',
    crs: 'Equirectangular',
    coverage: 'Selected valleys, crater rims, deltaic deposits',
    version: 'PDS Release 18',
    licence: 'Public Domain (NASA / MSSS)',
    status: 'planned',
  },
]

export function DatasetsPage() {
  const [filterPlanet, setFilterPlanet] = useState<'All' | 'Earth' | 'Mars'>('All')
  const [searchQuery, setSearchQuery] = useState('')

  const filtered = DATASETS.filter((item) => {
    const matchesPlanet = filterPlanet === 'All' || item.planet === filterPlanet
    const matchesQuery =
      item.instrument.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.licence.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.crs.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesPlanet && matchesQuery
  })

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <PageHeader
        eyebrow="DATA SOURCES"
        title="Datasets"
        subtitle="Digital elevation models and remote sensing data sources catalogued for terrain analog synthesis."
      />

      {/* Info Callout */}
      <div className="bg-cream border border-cream rounded-[10px] p-4 text-xs text-navy flex items-start gap-3">
        <Info size={18} className="text-navy shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <span className="font-bold">Active Configuration:</span> This platform currently indexes{' '}
          <strong>1 Earth reference dataset (SRTM v3.0)</strong> and{' '}
          <strong>1 Mars global topographic baseline (MOLA MEGDR v2)</strong>. Higher-resolution stereo elevation
          products (HiRISE, HRSC, Copernicus) are prepared for upcoming multi-scale feature releases.
        </div>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase font-semibold text-gray-500 tracking-wider mr-1">
              Planet:
            </span>
            <div className="flex bg-gray-100 p-1 rounded-lg border border-gray-200">
              {(['All', 'Earth', 'Mars'] as const).map((planet) => (
                <button
                  key={planet}
                  onClick={() => setFilterPlanet(planet)}
                  className={`px-3 py-1 text-xs rounded-md font-medium transition-colors ${
                    filterPlanet === planet
                      ? 'bg-navy text-white shadow-sm'
                      : 'text-gray-600 hover:text-navy'
                  }`}
                >
                  {planet}
                </button>
              ))}
            </div>
          </div>

          <div className="relative min-w-[260px] flex-1 max-w-md">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Filter by instrument, name, CRS, or licence..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy/20"
            />
          </div>
        </div>
      </Card>

      {/* Datasets Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 uppercase tracking-wider text-gray-500 font-mono text-[11px]">
                <th className="py-3.5 px-4 font-semibold">Planet</th>
                <th className="py-3.5 px-4 font-semibold">Instrument / Source</th>
                <th className="py-3.5 px-4 font-semibold">Resolution</th>
                <th className="py-3.5 px-4 font-semibold">CRS</th>
                <th className="py-3.5 px-4 font-semibold">Coverage</th>
                <th className="py-3.5 px-4 font-semibold">Version</th>
                <th className="py-3.5 px-4 font-semibold">Licence</th>
                <th className="py-3.5 px-4 font-semibold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((d) => (
                <tr key={d.id} className="hover:bg-gray-50/70 transition-colors">
                  {/* Planet Pill */}
                  <td className="py-3 px-4">
                    {d.planet === 'Earth' ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-[11px] px-2 py-0.5 rounded-full bg-blue-50 text-earth-blue border border-blue-200">
                        🌍 Earth
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-semibold text-[11px] px-2 py-0.5 rounded-full bg-red-50 text-mars-red border border-red-200">
                        🔴 Mars
                      </span>
                    )}
                  </td>

                  {/* Instrument */}
                  <td className="py-3 px-4">
                    <span className="font-bold text-navy block text-xs">{d.instrument}</span>
                    <span className="text-[11px] text-gray-500 truncate max-w-xs block">{d.fullName}</span>
                  </td>

                  {/* Resolution */}
                  <td className="py-3 px-4 font-mono font-medium text-gray-800">
                    {d.resolution}
                  </td>

                  {/* CRS */}
                  <td className="py-3 px-4 font-mono text-gray-600">
                    {d.crs}
                  </td>

                  {/* Coverage */}
                  <td className="py-3 px-4 text-gray-600">
                    {d.coverage}
                  </td>

                  {/* Version */}
                  <td className="py-3 px-4 font-mono text-gray-600">
                    {d.version}
                  </td>

                  {/* Licence */}
                  <td className="py-3 px-4 text-gray-600 max-w-[200px] truncate">
                    {d.licence}
                  </td>

                  {/* Status Badge */}
                  <td className="py-3 px-4 text-center">
                    <StatusBadge status={d.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="py-12 text-center text-xs text-gray-400">
            No datasets matched your filter criteria.
          </div>
        )}
      </Card>

      {/* Open Source / Compliance Footer */}
      <div className="flex items-center justify-between text-xs text-gray-500 p-2">
        <div className="flex items-center gap-1.5">
          <ShieldCheck size={14} className="text-emerald-600" />
          <span>All datasets are used under their respective open-data licences. No proprietary data is used in this system.</span>
        </div>
        <span className="font-mono text-[11px] text-gray-400">ISO-19115 Geospatial Metadata Standard</span>
      </div>
    </div>
  )
}

export default DatasetsPage
