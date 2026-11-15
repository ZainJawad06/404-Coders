import { useState } from 'react'
import { MapContainer, TileLayer, ImageOverlay, CircleMarker, Rectangle, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { Globe, Compass, Info, Layers } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'

// Fix default Leaflet icon paths in bundlers
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

interface EarthPoint {
  id: string
  name: string
  lat: number
  lon: number
  score: number
  resolution: string
}

interface MarsRegionData {
  id: string
  name: string
  lat: number
  lon: number
  instrument: string
  referenceType: string
  bounds: [[number, number], [number, number]]
  imageUrl: string
}

const EARTH_CANDIDATES: EarthPoint[] = [
  { id: 'cand_arctic_01', name: 'Canadian High Arctic (ASTER 463m)', lat: 75.067, lon: -110.932, score: 65.5, resolution: '463 m/px' },
  { id: 'cand_arctic_02', name: 'Arctic North Margin', lat: 76.285, lon: -109.248, score: 44.1, resolution: '463 m/px' },
  { id: 'cand_lut_01', name: 'Dasht-e Lut Desert Yardangs', lat: 30.271, lon: 58.081, score: 81.0, resolution: '463 m/px' },
  { id: 'cand_lut_02', name: 'Dasht-e Lut Central Dunes', lat: 31.541, lon: 58.173, score: 81.3, resolution: '463 m/px' },
  { id: 'cand_lut_03', name: 'Dasht-e Lut East Basin', lat: 31.808, lon: 58.176, score: 80.0, resolution: '463 m/px' },
]

const EARTH_REGIONS = [
  {
    id: 'earth_arctic',
    name: 'Canadian High Arctic (ASTER GDEM)',
    bounds: [[74.5, -113.5], [77.0, -108.5]] as [[number, number], [number, number]],
    imageUrl: '/static/previews/earth_arctic_463m_hillshade.png',
  },
  {
    id: 'earth_lut',
    name: 'Dasht-e Lut Desert (ASTER GDEM)',
    bounds: [[29.5, 57.0], [32.5, 59.0]] as [[number, number], [number, number]],
    imageUrl: '/static/previews/earth_lut_463m_hillshade.png',
  },
]

const MARS_REGIONS: MarsRegionData[] = [
  {
    id: 'mars_region_01',
    name: 'Utopia Basin South',
    lat: 60.0,
    lon: 105.0,
    instrument: 'MOLA MEGDR',
    referenceType: 'Northern Lowlands Plains',
    bounds: [[55.0, 90.0], [65.0, 120.0]],
    imageUrl: '/static/previews/mars_region_01_hillshade.png',
  },
  {
    id: 'mars_region_02',
    name: 'Utopia Rim Scarp',
    lat: 73.0,
    lon: 110.0,
    instrument: 'MOLA MEGDR',
    referenceType: 'Basin Rim / Scarp Terrain',
    bounds: [[68.0, 100.0], [78.0, 120.0]],
    imageUrl: '/static/previews/mars_region_02_hillshade.png',
  },
  {
    id: 'mars_region_03',
    name: 'Vastitas Borealis A',
    lat: 82.0,
    lon: 120.0,
    instrument: 'MOLA MEGDR',
    referenceType: 'Polar Margin / Polygons',
    bounds: [[78.0, 100.0], [87.0, 140.0]],
    imageUrl: '/static/previews/mars_region_03_hillshade.png',
  },
  {
    id: 'mars_region_04',
    name: 'Arcadia Plains',
    lat: 60.0,
    lon: 195.0,
    instrument: 'MOLA MEGDR',
    referenceType: 'Smooth Volcanic Plains',
    bounds: [[55.0, 185.0], [65.0, 210.0]],
    imageUrl: '/static/previews/mars_region_04_hillshade.png',
  },
  {
    id: 'mars_region_05',
    name: 'Arcadia Scarp',
    lat: 73.0,
    lon: 210.0,
    instrument: 'MOLA MEGDR',
    referenceType: 'Degraded Flow Scarp',
    bounds: [[68.0, 195.0], [78.0, 225.0]],
    imageUrl: '/static/previews/mars_region_05_hillshade.png',
  },
  {
    id: 'mars_region_06',
    name: 'Vastitas Borealis B',
    lat: 82.0,
    lon: 230.0,
    instrument: 'MOLA MEGDR',
    referenceType: 'Circumpolar Vastitas Unit',
    bounds: [[78.0, 205.0], [87.0, 255.0]],
    imageUrl: '/static/previews/mars_region_06_hillshade.png',
  },
]

export function MapExplorerPage() {
  const [viewMode, setViewMode] = useState<'both' | 'earth' | 'mars'>('both')
  const [scoreThreshold, setScoreThreshold] = useState<number>(60)
  const [showEarthLayer, setShowEarthLayer] = useState<boolean>(true)
  const [showMarsLayer, setShowMarsLayer] = useState<boolean>(true)
  const [showHillshades, setShowHillshades] = useState<boolean>(true)

  // Optional external Mars tile URL from environment (e.g. real MOLA tile service)
  const marsTileUrl = (import.meta as any).env?.VITE_MARS_TILE_URL || ''

  const filteredEarth = EARTH_CANDIDATES.filter((c) => c.score >= scoreThreshold)

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <PageHeader
        eyebrow="SPATIAL VIEW"
        title="Map Explorer"
        subtitle="Independent planetary coordinate projections. Earth candidate patches and Mars analog references are rendered on distinct planetary surfaces using real dataset imagery."
      />

      {/* Controls & Filter Header */}
      <Card className="p-4 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Mode switch */}
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase font-semibold text-gray-500 tracking-wider mr-2">
              Display:
            </span>
            <div className="flex bg-gray-100 p-1 rounded-lg border border-gray-200">
              <button
                onClick={() => setViewMode('both')}
                className={`px-3 py-1 text-xs rounded-md font-medium transition-colors ${
                  viewMode === 'both' ? 'bg-navy text-white shadow-sm' : 'text-gray-600 hover:text-navy'
                }`}
              >
                Side by Side
              </button>
              <button
                onClick={() => setViewMode('earth')}
                className={`px-3 py-1 text-xs rounded-md font-medium transition-colors ${
                  viewMode === 'earth' ? 'bg-earth-blue text-white shadow-sm' : 'text-gray-600 hover:text-navy'
                }`}
              >
                Earth Only
              </button>
              <button
                onClick={() => setViewMode('mars')}
                className={`px-3 py-1 text-xs rounded-md font-medium transition-colors ${
                  viewMode === 'mars' ? 'bg-mars-red text-white shadow-sm' : 'text-gray-600 hover:text-navy'
                }`}
              >
                Mars Only
              </button>
            </div>
          </div>

          {/* Threshold slider */}
          <div className="flex items-center gap-3 min-w-[260px] flex-1 max-w-md">
            <span className="text-xs font-semibold text-gray-700 whitespace-nowrap">
              Min Percentile: <span className="font-mono text-navy">{scoreThreshold}</span>
            </span>
            <input
              type="range"
              min={0}
              max={95}
              step={5}
              value={scoreThreshold}
              onChange={(e) => setScoreThreshold(Number(e.target.value))}
              className="accent-navy flex-1"
            />
            <span className="text-xs text-gray-400 font-mono">
              ({filteredEarth.length}/{EARTH_CANDIDATES.length} shown)
            </span>
          </div>

          {/* Layer toggles */}
          <div className="flex items-center gap-4 text-xs">
            <label className="flex items-center gap-1.5 cursor-pointer font-medium text-navy">
              <input
                type="checkbox"
                checked={showEarthLayer}
                onChange={(e) => setShowEarthLayer(e.target.checked)}
                className="accent-earth-blue rounded"
              />
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-earth-blue" />
              Earth Patches
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer font-medium text-navy">
              <input
                type="checkbox"
                checked={showMarsLayer}
                onChange={(e) => setShowMarsLayer(e.target.checked)}
                className="accent-mars-red rounded"
              />
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-mars-red" />
              Mars Sample Regions
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer font-medium text-gray-600">
              <input
                type="checkbox"
                checked={showHillshades}
                onChange={(e) => setShowHillshades(e.target.checked)}
                className="accent-navy rounded"
              />
              <Layers size={13} className="text-gray-500" />
              DEM Overlays
            </label>
          </div>
        </div>
      </Card>

      {/* Map Panels Grid */}
      <div
        className={`grid gap-6 ${
          viewMode === 'both' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
        }`}
      >
        {/* EARTH MAP PANEL */}
        {(viewMode === 'both' || viewMode === 'earth') && (
          <Card className="flex flex-col border-t-4 border-t-earth-blue h-[560px]">
            <div className="p-3 border-b border-gray-100 flex items-center justify-between bg-blue-50/20">
              <div className="flex items-center gap-2">
                <Globe size={16} className="text-earth-blue" />
                <span className="font-bold text-xs uppercase tracking-wide text-navy">
                  Earth Candidates Map
                </span>
              </div>
              <span className="font-mono text-[11px] text-gray-500 bg-white px-2 py-0.5 rounded border">
                CRS: EPSG:4326 (WGS 84)
              </span>
            </div>

            <div className="flex-1 relative z-0">
              <MapContainer
                center={[35, 10]}
                zoom={2}
                minZoom={1}
                maxZoom={10}
                style={{ height: '100%', width: '100%' }}
                scrollWheelZoom={true}
              >
                {/* Earth world basemap is appropriate for Earth candidates */}
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* Real DEM hillshade overlays positioned by bounds */}
                {showHillshades &&
                  EARTH_REGIONS.map((region) => (
                    <ImageOverlay
                      key={region.id}
                      url={region.imageUrl}
                      bounds={region.bounds}
                      opacity={0.8}
                    />
                  ))}

                {showEarthLayer &&
                  filteredEarth.map((cand) => (
                    <CircleMarker
                      key={cand.id}
                      center={[cand.lat, cand.lon]}
                      radius={9}
                      pathOptions={{
                        color: '#0C324A',
                        fillColor: '#679CBC',
                        fillOpacity: Math.min(1, Math.max(0.4, cand.score / 100)),
                        weight: 2,
                      }}
                    >
                      <Popup>
                        <div className="font-sans text-xs space-y-1 p-1">
                          <p className="font-bold text-navy">{cand.name}</p>
                          <p className="font-mono text-gray-600">
                            {cand.lat.toFixed(2)}°, {cand.lon.toFixed(2)}°
                          </p>
                          <div className="flex items-center justify-between gap-3 pt-1">
                            <span className="text-gray-500">Percentile:</span>
                            <span className="font-mono font-bold text-navy bg-cream px-1.5 py-0.5 rounded">
                              {cand.score.toFixed(1)}%ile
                            </span>
                          </div>
                          <p className="text-[10px] text-gray-400">Resolution: {cand.resolution}</p>
                        </div>
                      </Popup>
                    </CircleMarker>
                  ))}
              </MapContainer>

              {/* Earth map legend overlay */}
              <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-sm p-2.5 rounded-lg border border-gray-200 text-xs shadow-md z-[1000] pointer-events-auto">
                <span className="font-semibold text-navy block text-[10px] uppercase mb-1">
                  Earth Similarity Percentile
                </span>
                <div className="flex items-center gap-2 text-[11px] font-mono">
                  <span>60%</span>
                  <div className="w-20 h-2 rounded bg-gradient-to-r from-[#679CBC]/40 to-[#679CBC]" />
                  <span>100%</span>
                </div>
              </div>
            </div>

            <div className="p-2.5 text-[11px] text-gray-500 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
              <span>Showing {filteredEarth.length} candidate patches meeting threshold</span>
              <span className="font-mono">ASTER GDEM v3 (463m resampled)</span>
            </div>
          </Card>
        )}

        {/* MARS MAP PANEL — Neutral graticule-only frame with real MOLA hillshade overlays (NEVER Earth basemap) */}
        {(viewMode === 'both' || viewMode === 'mars') && (
          <Card className="flex flex-col border-t-4 border-t-mars-red h-[560px]">
            <div className="p-3 border-b border-gray-100 flex items-center justify-between bg-red-50/20">
              <div className="flex items-center gap-2">
                <Compass size={16} className="text-mars-red" />
                <span className="font-bold text-xs uppercase tracking-wide text-navy">
                  Mars Reference Regions (MOLA Corpus)
                </span>
              </div>
              <span className="font-mono text-[11px] text-mars-red bg-red-50 px-2 py-0.5 rounded border border-red-200">
                CRS: IAU2000:49900 (Mars Planetocentric)
              </span>
            </div>

            <div className="flex-1 relative z-0">
              <MapContainer
                center={[70, 160]}
                zoom={2}
                minZoom={1}
                maxZoom={6}
                style={{ height: '100%', width: '100%', backgroundColor: '#140c0a' }}
                scrollWheelZoom={true}
              >
                {/* Optional real Mars tile service if configured in environment */}
                {marsTileUrl ? (
                  <TileLayer
                    attribution='&copy; NASA/JPL/GSFC MOLA Science Team'
                    url={marsTileUrl}
                  />
                ) : null}

                {/* Real MOLA regional DEM hillshades positioned by actual bounds */}
                {showHillshades &&
                  MARS_REGIONS.map((region) => (
                    <ImageOverlay
                      key={region.id}
                      url={region.imageUrl}
                      bounds={region.bounds}
                      opacity={0.9}
                    />
                  ))}

                {/* Region boundary boxes */}
                {MARS_REGIONS.map((region) => (
                  <Rectangle
                    key={`box_${region.id}`}
                    bounds={region.bounds}
                    pathOptions={{
                      color: '#C11720',
                      weight: 1,
                      dashArray: '4, 4',
                      fillOpacity: 0.05,
                    }}
                  />
                ))}

                {showMarsLayer &&
                  MARS_REGIONS.map((mars) => (
                    <CircleMarker
                      key={mars.id}
                      center={[mars.lat, mars.lon]}
                      radius={10}
                      pathOptions={{
                        color: '#FEF1D5',
                        fillColor: '#C11720',
                        fillOpacity: 0.95,
                        weight: 2,
                      }}
                    >
                      <Popup>
                        <div className="font-sans text-xs space-y-1 p-1">
                          <p className="font-bold text-mars-red">{mars.name}</p>
                          <p className="font-mono text-gray-600">
                            {mars.lat.toFixed(2)}°N, {mars.lon.toFixed(2)}°E
                          </p>
                          <p className="text-gray-700">Geomorphic Unit: {mars.referenceType}</p>
                          <p className="text-[10px] text-gray-400">Instrument: {mars.instrument} (463m)</p>
                          <p className="text-[10px] font-mono text-navy">
                            Bounds: [{mars.bounds[0][0]}°–{mars.bounds[1][0]}°N, {mars.bounds[0][1]}°–{mars.bounds[1][1]}°E]
                          </p>
                        </div>
                      </Popup>
                    </CircleMarker>
                  ))}
              </MapContainer>

              {/* Mars graticule / coordinate notice watermark */}
              <div className="absolute bottom-3 right-3 bg-black/85 backdrop-blur-sm px-2.5 py-1 rounded text-[10px] font-mono text-cream/90 border border-white/10 z-[1000] pointer-events-none">
                Longitude Convention: 0–360°E (IAU 2000)
              </div>

              {/* Mars legend overlay */}
              <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-sm p-2.5 rounded-lg border border-gray-200 text-xs shadow-md z-[1000] pointer-events-auto">
                <span className="font-semibold text-navy block text-[10px] uppercase mb-1">
                  Mars Corpus (6 Regions)
                </span>
                <div className="space-y-1 text-[11px]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-mars-red inline-block" />
                    <span className="text-gray-700">MOLA Regional Centers</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-2 border border-mars-red border-dashed bg-mars-red/10 inline-block" />
                    <span className="text-gray-500 text-[10px]">MOLA Regional Footprints</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-2.5 text-[11px] text-gray-500 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
              <span>Mars Global Reference Corpus (Leave-One-Region-Out Baseline)</span>
              <span className="font-mono text-mars-red">MOLA MEGDR v2 (463m resampled)</span>
            </div>
          </Card>
        )}
      </div>

      {/* Planetary Separability Notice */}
      <div className="flex items-start gap-3 p-4 bg-cream/70 rounded-[10px] border border-cream text-xs text-navy leading-relaxed">
        <Info size={16} className="text-navy shrink-0 mt-0.5" />
        <div>
          <span className="font-bold uppercase tracking-wider text-[11px] mr-1">
            Astronomical Reference Note:
          </span>
          Earth and Mars are distinct celestial bodies with disparate gravitational, geologic, and coordinate
          frameworks. The retrieval model maps patches into an abstract 10-dimensional geomorphometric feature space;
          there is no spatial trajectory, geodesic route, or continuous cartographic projection between Earth and Mars
          coordinates.
        </div>
      </div>
    </div>
  )
}

export default MapExplorerPage
