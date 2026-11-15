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
    name: 'Utopia Planitia Basin (R01)',
    lat: 60.0,
    lon: 105.0,
    instrument: 'MOLA',
    referenceType: 'Periglacial patterned ground / degraded craters',
    bounds: [[50.0, 90.0], [70.0, 120.0]],
    imageUrl: '/static/previews/mars_region_01_hillshade.png',
  },
  {
    id: 'mars_region_02',
    name: 'Utopia Rim Scarp (R02)',
    lat: 73.0,
    lon: 110.0,
    instrument: 'MOLA',
    referenceType: 'High-latitude scalloped depressions / polygon plains',
    bounds: [[65.0, 95.0], [80.0, 125.0]],
    imageUrl: '/static/previews/mars_region_02_hillshade.png',
  },
  {
    id: 'mars_region_03',
    name: 'Vastitas Borealis Interior (R03)',
    lat: 67.0,
    lon: 145.0,
    instrument: 'MOLA',
    referenceType: 'Vast low-relief northern plains',
    bounds: [[58.0, 130.0], [76.0, 160.0]],
    imageUrl: '/static/previews/mars_region_03_hillshade.png',
  },
  {
    id: 'mars_region_04',
    name: 'Arcadia Planitia Smooth Plains (R04)',
    lat: 60.0,
    lon: 195.0,
    instrument: 'MOLA',
    referenceType: 'Subsurface sheet-ice candidates / flow lobes',
    bounds: [[50.0, 180.0], [70.0, 210.0]],
    imageUrl: '/static/previews/mars_region_04_hillshade.png',
  },
  {
    id: 'mars_region_05',
    name: 'Arcadia Northern Scarp (R05)',
    lat: 73.0,
    lon: 200.0,
    instrument: 'MOLA',
    referenceType: 'Transition scarps / polygonally fractured mantle',
    bounds: [[65.0, 185.0], [80.0, 215.0]],
    imageUrl: '/static/previews/mars_region_05_hillshade.png',
  },
  {
    id: 'mars_region_06',
    name: 'Vastitas Borealis Eastern Margin (R06)',
    lat: 67.0,
    lon: 235.0,
    instrument: 'MOLA',
    referenceType: 'Dune corridors / degraded knobby terrain',
    bounds: [[58.0, 220.0], [76.0, 250.0]],
    imageUrl: '/static/previews/mars_region_06_hillshade.png',
  },
]

export function MapExplorerPage() {
  const [viewMode, setViewMode] = useState<'both' | 'earth' | 'mars'>('both')
  const [scoreThreshold, setScoreThreshold] = useState<number>(50)
  const [showHillshades, setShowHillshades] = useState<boolean>(true)
  const [showEarthLayer, setShowEarthLayer] = useState<boolean>(true)
  const [showMarsLayer, setShowMarsLayer] = useState<boolean>(true)

  const filteredEarth = EARTH_CANDIDATES.filter((c) => c.score >= scoreThreshold)
  const marsTileUrl = (import.meta as any).env?.VITE_MARS_TILE_URL || null

  return (
    <div className="max-w-7xl mx-auto space-y-6 font-mono">
      <PageHeader
        eyebrow="GEOSPATIAL INTELLIGENCE"
        title="Map Explorer"
        subtitle="Independent planetary cartographic viewers showing Earth analog sites and sampled Mars reference regions."
      />

      {/* Control Bar */}
      <Card className="p-4 bg-[#FFFFFF] border-2 border-[#0D0D0D] shadow-[3px_3px_0_#0D0D0D]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-bold text-[#4B5563] tracking-widest mr-1">
              View:
            </span>
            <div className="flex bg-[#EEEDE8] p-1 border-2 border-[#0D0D0D]">
              {(['both', 'earth', 'mars'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={`px-3 py-1 text-xs font-bold uppercase tracking-widest transition-colors ${
                    viewMode === mode
                      ? 'bg-[#2563EB] text-[#FFFFFF] border border-[#0D0D0D]'
                      : 'text-[#4B5563] hover:text-[#0D0D0D] hover:bg-[#FFFFFF]'
                  }`}
                >
                  {mode === 'both' ? 'Dual View' : mode === 'earth' ? 'Earth Only' : 'Mars Only'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[10px] uppercase font-bold text-[#4B5563] tracking-widest">
              Threshold:
            </span>
            <input
              type="range"
              min="0"
              max="95"
              step="5"
              value={scoreThreshold}
              onChange={(e) => setScoreThreshold(Number(e.target.value))}
              className="w-28 accent-[#2563EB]"
            />
            <span className="text-xs font-bold text-[#2563EB] w-12 text-right">
              ≥{scoreThreshold}%
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <label className="flex items-center gap-1.5 cursor-pointer font-bold text-[#0D0D0D]">
              <input
                type="checkbox"
                checked={showEarthLayer}
                onChange={(e) => setShowEarthLayer(e.target.checked)}
                className="accent-[#2563EB]"
              />
              <span className="inline-block w-2.5 h-2.5 bg-[#2563EB] border border-[#0D0D0D]" />
              Earth Patches
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer font-bold text-[#0D0D0D]">
              <input
                type="checkbox"
                checked={showMarsLayer}
                onChange={(e) => setShowMarsLayer(e.target.checked)}
                className="accent-[#2563EB]"
              />
              <span className="inline-block w-2.5 h-2.5 bg-[#0D0D0D] border border-[#0D0D0D]" />
              Mars Regions
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer font-bold text-[#4B5563]">
              <input
                type="checkbox"
                checked={showHillshades}
                onChange={(e) => setShowHillshades(e.target.checked)}
                className="accent-[#2563EB]"
              />
              <Layers size={13} className="text-[#0D0D0D]" />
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
          <Card className="flex flex-col border-2 border-[#0D0D0D] bg-[#FFFFFF] shadow-[3px_3px_0_#0D0D0D] h-[560px]">
            <div className="p-3 border-b-2 border-[#0D0D0D] flex items-center justify-between bg-[#EEEDE8]">
              <div className="flex items-center gap-2">
                <Globe size={15} className="text-[#2563EB]" />
                <span className="font-black text-xs uppercase tracking-widest text-[#0D0D0D]">
                  Earth Candidates Map
                </span>
              </div>
              <span className="text-[10px] text-[#0D0D0D] font-bold bg-[#FFFFFF] px-2 py-0.5 border border-[#0D0D0D] uppercase tracking-widest">
                CRS: EPSG:4326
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
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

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
                        color: '#0D0D0D',
                        fillColor: '#2563EB',
                        fillOpacity: Math.min(1, Math.max(0.5, cand.score / 100)),
                        weight: 2,
                      }}
                    >
                      <Popup>
                        <div className="font-mono text-xs space-y-1 p-1 bg-[#FFFFFF] text-[#0D0D0D]">
                          <p className="font-black text-[#0D0D0D] uppercase">{cand.name}</p>
                          <p className="text-[#4B5563]">
                            {cand.lat.toFixed(2)}°, {cand.lon.toFixed(2)}°
                          </p>
                          <div className="flex items-center justify-between gap-3 pt-1">
                            <span className="text-[#4B5563]">Percentile:</span>
                            <span className="font-bold text-[#2563EB] bg-[#EFF6FF] px-1.5 py-0.5 border border-[#0D0D0D]">
                              {cand.score.toFixed(1)}%ile
                            </span>
                          </div>
                          <p className="text-[10px] text-[#4B5563]">Resolution: {cand.resolution}</p>
                        </div>
                      </Popup>
                    </CircleMarker>
                  ))}
              </MapContainer>

              {/* Earth map legend overlay */}
              <div className="absolute bottom-3 left-3 bg-[#FFFFFF] p-2.5 border-2 border-[#0D0D0D] text-xs shadow-[2px_2px_0_#0D0D0D] z-[1000] pointer-events-auto">
                <span className="font-black text-[#0D0D0D] block text-[9px] uppercase tracking-widest mb-1">
                  Earth Similarity %ile
                </span>
                <div className="flex items-center gap-2 text-[10px] text-[#0D0D0D] font-bold">
                  <span>60%</span>
                  <div className="w-20 h-2 border border-[#0D0D0D] bg-gradient-to-r from-[#EFF6FF] to-[#2563EB]" />
                  <span>100%</span>
                </div>
              </div>
            </div>

            <div className="p-2.5 text-[10px] text-[#0D0D0D] font-bold bg-[#EEEDE8] border-t-2 border-[#0D0D0D] flex items-center justify-between uppercase tracking-widest">
              <span>Showing {filteredEarth.length} candidate patches</span>
              <span>ASTER GDEM v3 (463m)</span>
            </div>
          </Card>
        )}

        {/* MARS MAP PANEL */}
        {(viewMode === 'both' || viewMode === 'mars') && (
          <Card className="flex flex-col border-2 border-[#0D0D0D] bg-[#FFFFFF] shadow-[3px_3px_0_#0D0D0D] h-[560px]">
            <div className="p-3 border-b-2 border-[#0D0D0D] flex items-center justify-between bg-[#EEEDE8]">
              <div className="flex items-center gap-2">
                <Compass size={15} className="text-[#2563EB]" />
                <span className="font-black text-xs uppercase tracking-widest text-[#0D0D0D]">
                  Mars Reference Regions (MOLA)
                </span>
              </div>
              <span className="text-[10px] text-[#0D0D0D] font-bold bg-[#FFFFFF] px-2 py-0.5 border border-[#0D0D0D] uppercase tracking-widest">
                CRS: IAU2000:49900
              </span>
            </div>

            <div className="flex-1 relative z-0">
              <MapContainer
                center={[70, 160]}
                zoom={2}
                minZoom={1}
                maxZoom={6}
                style={{ height: '100%', width: '100%', backgroundColor: '#FAF9F6' }}
                scrollWheelZoom={true}
              >
                {marsTileUrl ? (
                  <TileLayer
                    attribution='&copy; NASA/JPL/GSFC MOLA Science Team'
                    url={marsTileUrl}
                  />
                ) : null}

                {showHillshades &&
                  MARS_REGIONS.map((region) => (
                    <ImageOverlay
                      key={region.id}
                      url={region.imageUrl}
                      bounds={region.bounds}
                      opacity={0.9}
                    />
                  ))}

                {MARS_REGIONS.map((region) => (
                  <Rectangle
                    key={`box_${region.id}`}
                    bounds={region.bounds}
                    pathOptions={{
                      color: '#0D0D0D',
                      weight: 2,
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
                        color: '#0D0D0D',
                        fillColor: '#2563EB',
                        fillOpacity: 0.95,
                        weight: 2,
                      }}
                    >
                      <Popup>
                        <div className="font-mono text-xs space-y-1 p-1 bg-[#FFFFFF] text-[#0D0D0D]">
                          <p className="font-black text-[#2563EB] uppercase">{mars.name}</p>
                          <p className="text-[#4B5563]">
                            {mars.lat.toFixed(2)}°N, {mars.lon.toFixed(2)}°E
                          </p>
                          <p className="text-[#0D0D0D]">Unit: {mars.referenceType}</p>
                          <p className="text-[10px] text-[#4B5563]">Instrument: {mars.instrument} (463m)</p>
                          <p className="text-[10px] font-bold text-[#0D0D0D]">
                            Bounds: [{mars.bounds[0][0]}°–{mars.bounds[1][0]}°N, {mars.bounds[0][1]}°–{mars.bounds[1][1]}°E]
                          </p>
                        </div>
                      </Popup>
                    </CircleMarker>
                  ))}
              </MapContainer>

              <div className="absolute bottom-3 right-3 bg-[#FFFFFF] px-2.5 py-1 text-[9px] text-[#0D0D0D] font-bold border-2 border-[#0D0D0D] shadow-[1px_1px_0_#0D0D0D] uppercase tracking-widest z-[1000] pointer-events-none">
                Convention: 0–360°E (IAU 2000)
              </div>

              {/* Mars legend overlay */}
              <div className="absolute bottom-3 left-3 bg-[#FFFFFF] p-2.5 border-2 border-[#0D0D0D] text-xs shadow-[2px_2px_0_#0D0D0D] z-[1000] pointer-events-auto">
                <span className="font-black text-[#0D0D0D] block text-[9px] uppercase tracking-widest mb-1">
                  Mars Corpus (6 Regions)
                </span>
                <div className="space-y-1 text-[10px]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-[#2563EB] border border-[#0D0D0D] inline-block" />
                    <span className="text-[#0D0D0D] font-bold">MOLA Centers</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-2 border-2 border-[#0D0D0D] border-dashed bg-[#EEEDE8] inline-block" />
                    <span className="text-[#4B5563]">MOLA Footprints</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-2.5 text-[10px] text-[#0D0D0D] font-bold bg-[#EEEDE8] border-t-2 border-[#0D0D0D] flex items-center justify-between uppercase tracking-widest">
              <span>Leave-One-Region-Out Baseline</span>
              <span className="font-bold text-[#2563EB]">MOLA MEGDR v2 (463m)</span>
            </div>
          </Card>
        )}
      </div>

      {/* Planetary Separability Notice */}
      <div className="flex items-start gap-3 p-4 bg-[#EEEDE8] border-2 border-[#0D0D0D] shadow-[3px_3px_0_#0D0D0D] text-xs text-[#0D0D0D] leading-relaxed">
        <Info size={16} className="text-[#2563EB] shrink-0 mt-0.5" />
        <div>
          <span className="font-black uppercase tracking-widest text-[10px] text-[#0D0D0D] mr-1 block mb-0.5">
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
