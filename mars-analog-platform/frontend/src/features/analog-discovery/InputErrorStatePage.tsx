import { useNavigate, useSearchParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, RefreshCw, Terminal, Layers } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'

export function InputErrorStatePage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const errorMsg = searchParams.get('msg') || ''
  const filename = searchParams.get('filename') || 'uploaded_earth_file.tif'

  const isBandMismatch = errorMsg.toLowerCase().includes('band') || errorMsg.toLowerCase().includes('optical') || errorMsg.toLowerCase().includes('imagery')
  const isNoData = errorMsg.toLowerCase().includes('nodata')

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        eyebrow="PRE-FLIGHT VALIDATION"
        title="Input Validation Failure"
        subtitle="Actionable diagnostics and remediation instructions for raster DEM inputs."
      />

      <Card className="p-6 md:p-8 space-y-6 border-t-4 border-t-mars-red bg-white">
        {/* Error Header */}
        <div className="flex items-start gap-4 border-b border-gray-100 pb-5">
          <div className="w-12 h-12 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-mars-red shrink-0">
            <AlertTriangle size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-lg font-bold text-navy">Input Raster Validation Failed</h2>
              <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-red-100 text-mars-red">
                {isBandMismatch ? 'ERR_BAND_COUNT_MISMATCH' : isNoData ? 'ERR_NODATA_UNDEFINED' : 'ERR_INPUT_REJECTED'}
              </span>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              The uploaded raster <span className="font-mono font-semibold text-gray-800">{filename}</span>{' '}
              did not meet the structural requirements for the terrain retrieval pipeline.
            </p>
          </div>
        </div>

        {/* Server Diagnostic Message */}
        {errorMsg && (
          <div className="p-4 rounded-lg bg-red-50/70 border border-red-200 text-xs">
            <span className="font-bold text-mars-red block uppercase font-mono text-[10px] mb-1">
              Backend Diagnostic Response:
            </span>
            <p className="font-mono text-gray-800 leading-relaxed whitespace-pre-wrap">
              {errorMsg}
            </p>
          </div>
        )}

        {/* Why this happened */}
        <div className="space-y-3">
          <h3 className="text-xs uppercase font-semibold text-gray-500 tracking-wider">
            Critical Scientific Requirement: Elevation Model vs Optical Imagery
          </h3>

          <div className="p-4 rounded-lg border-l-4 border-l-mars-red border border-red-200 bg-red-50/30 space-y-2 text-xs">
            <div className="flex items-center gap-2 font-bold text-navy">
              <Layers size={15} className="text-mars-red" />
              <span>Digital Elevation Model (DEM) Required — Not Optical/Satellite Imagery</span>
            </div>
            <p className="text-gray-700 leading-relaxed">
              The Mars Analog Intelligence model compares <strong>topographic landforms</strong> (slope angles, elevation relief, surface curvature, and elevation texture).
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              <div className="p-2.5 bg-white rounded border border-red-200 text-gray-600">
                <span className="font-bold text-mars-red block text-[11px] mb-0.5">❌ Optical / Satellite Imagery (e.g. RGB)</span>
                <span>Contains 3 or 4 color bands (Red, Green, Blue, Alpha) representing surface reflectance/colors, not elevation in meters.</span>
              </div>
              <div className="p-2.5 bg-white rounded border border-emerald-300 text-gray-600">
                <span className="font-bold text-emerald-700 block text-[11px] mb-0.5">✅ Digital Elevation Model (DEM)</span>
                <span>Contains exactly 1 floating-point band where each pixel value is physical elevation in meters above sea level (e.g. ASTER GDEM, SRTM).</span>
              </div>
            </div>
          </div>
        </div>

        {/* Actionable Resolution Guide */}
        <Card className="p-5 bg-cream/70 border border-cream space-y-3">
          <div className="flex items-center gap-2 text-navy text-xs font-bold uppercase tracking-wider">
            <Terminal size={15} className="text-navy" />
            <span>Remediation Instructions &amp; CLI Recipes</span>
          </div>

          <div className="text-xs text-gray-700 space-y-2">
            <p className="leading-relaxed">
              1. <strong>Use Free Elevation Datasets:</strong> Download single-channel elevation models from OpenTopography, USGS EarthExplorer, or Copernicus:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-gray-600">
              <li><strong>ASTER GDEM v3:</strong> 30 m/px global coverage (GeoTIFF)</li>
              <li><strong>SRTM:</strong> 30 m/px shuttle radar topography (GeoTIFF)</li>
              <li><strong>Copernicus DEM (GLO-30):</strong> 30 m/px high-precision global elevation</li>
            </ul>

            <p className="leading-relaxed pt-2">
              2. <strong>Extract Elevation Band (if file has multiple bands):</strong> If your GeoTIFF stores elevation in Band 1:
            </p>
            <div className="bg-gray-900 text-emerald-400 p-2.5 rounded font-mono text-[11px]">
              # Extract elevation band #1 with GDAL:<br />
              gdal_translate -b 1 {filename} {filename.replace('.tif', '_singleband_dem.tif')}
            </div>

            <p className="leading-relaxed pt-2">
              3. <strong>Set Nodata tag &amp; CRS:</strong> Ensure nodata and coordinate reference tags are set:
            </p>
            <div className="bg-gray-900 text-emerald-400 p-2.5 rounded font-mono text-[11px]">
              gdal_edit.py -a_nodata -9999 -a_srs EPSG:4326 {filename}
            </div>
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={() => navigate('/analyze')}
            className="bg-navy hover:bg-earth-blue text-white text-xs font-semibold px-5 py-2.5 rounded-lg transition-colors inline-flex items-center gap-2 shadow-sm"
          >
            <RefreshCw size={14} /> Try Another DEM File
          </button>

          <button
            onClick={() => navigate('/analyze')}
            className="border border-navy text-navy hover:bg-navy/5 text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors inline-flex items-center gap-1.5"
          >
            <ArrowLeft size={14} /> Back to Analyze Dashboard
          </button>
        </div>
      </Card>
    </div>
  )
}

export default InputErrorStatePage
