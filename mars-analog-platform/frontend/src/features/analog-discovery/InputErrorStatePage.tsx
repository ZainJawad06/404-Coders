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
    <div className="max-w-4xl mx-auto space-y-6 font-mono">
      <PageHeader
        eyebrow="PRE-FLIGHT VALIDATION"
        title="Input Validation Failure"
        subtitle="Actionable diagnostics and remediation instructions for raster DEM inputs."
      />

      <Card className="p-6 md:p-8 space-y-6 border-2 border-[#0D0D0D] bg-[#FFFFFF] shadow-[4px_4px_0_#B91C1C]">
        {/* Error Header */}
        <div className="flex items-start gap-4 border-b-2 border-[#0D0D0D] pb-5">
          <div className="w-10 h-10 bg-[#FEE2E2] border-2 border-[#0D0D0D] shadow-[2px_2px_0_#0D0D0D] flex items-center justify-center text-[#B91C1C] shrink-0">
            <AlertTriangle size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h2 className="text-sm font-black text-[#0D0D0D] uppercase tracking-widest">
                Input Raster Validation Failed
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 bg-[#FEE2E2] text-[#B91C1C] border border-[#0D0D0D] uppercase tracking-widest">
                {isBandMismatch ? 'ERR_BAND_COUNT_MISMATCH' : isNoData ? 'ERR_NODATA_UNDEFINED' : 'ERR_INPUT_REJECTED'}
              </span>
            </div>
            <p className="text-xs text-[#4B5563] leading-relaxed">
              The uploaded raster <span className="text-[#0D0D0D] font-bold">{filename}</span>{' '}
              did not meet structural requirements for the terrain retrieval pipeline.
            </p>
          </div>
        </div>

        {/* Server Diagnostic Message */}
        {errorMsg && (
          <div className="p-4 bg-[#FEE2E2] border-2 border-[#0D0D0D] text-xs">
            <span className="font-bold text-[#B91C1C] block uppercase text-[10px] tracking-widest mb-1">
              Backend Diagnostic Response:
            </span>
            <p className="text-[#0D0D0D] leading-relaxed whitespace-pre-wrap">
              {errorMsg}
            </p>
          </div>
        )}

        {/* Remediation Guide */}
        <div className="space-y-3 text-xs">
          <div className="flex items-center gap-2 text-[#0D0D0D] font-bold uppercase tracking-widest text-xs">
            <Layers size={14} className="text-[#2563EB]" />
            <h3>Required Specification for Single-Band DEM</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3 bg-[#EEEDE8] border-2 border-[#0D0D0D]">
              <span className="font-bold text-[#0D0D0D] block uppercase tracking-wide text-[11px] mb-1">1. Band Count: Exactly 1</span>
              <p className="text-[11px] text-[#4B5563]">
                Optical satellite photos (RGB/RGBA, 3–4 bands) cannot be used. Pipeline requires single-band elevation (meters).
              </p>
            </div>
            <div className="p-3 bg-[#EEEDE8] border-2 border-[#0D0D0D]">
              <span className="font-bold text-[#0D0D0D] block uppercase tracking-wide text-[11px] mb-1">2. Data Type: Float32 / Int16</span>
              <p className="text-[11px] text-[#4B5563]">
                Elevation cells should encode real-world geopotential heights relative to EGM96 / WGS84 ellipsoid.
              </p>
            </div>
            <div className="p-3 bg-[#EEEDE8] border-2 border-[#0D0D0D]">
              <span className="font-bold text-[#0D0D0D] block uppercase tracking-wide text-[11px] mb-1">3. Spatial Projection</span>
              <p className="text-[11px] text-[#4B5563]">
                Raster must have embedded GeoTIFF tags for EPSG:4326 or projected UTM coordinate system.
              </p>
            </div>
            <div className="p-3 bg-[#EEEDE8] border-2 border-[#0D0D0D]">
              <span className="font-bold text-[#0D0D0D] block uppercase tracking-wide text-[11px] mb-1">4. Resolution</span>
              <p className="text-[11px] text-[#4B5563]">
                Recommended ground sampling distance between 5 m/px and 500 m/px.
              </p>
            </div>
          </div>
        </div>

        {/* GDAL Remediation Snippet */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#0D0D0D] uppercase tracking-widest">
            <Terminal size={14} className="text-[#2563EB]" />
            <span>Remediation CLI Command (GDAL / Rasterio)</span>
          </div>
          <div className="bg-[#EEEDE8] border-2 border-[#0D0D0D] p-3 text-xs text-[#0D0D0D] overflow-x-auto font-bold">
            <code>gdal_translate -b 1 -ot Float32 input_multiband.tif output_singleband_dem.tif</code>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-3 border-t-2 border-[#0D0D0D]">
          <button
            onClick={() => navigate('/analyze')}
            className="inline-flex items-center gap-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFFFF] text-xs font-black uppercase tracking-widest px-5 py-2.5 border-2 border-[#0D0D0D] shadow-[2px_2px_0_#0D0D0D] transition-colors"
          >
            <RefreshCw size={13} /> Upload Valid Single-Band DEM
          </button>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-[#0D0D0D] hover:bg-[#EEEDE8] border-2 border-[#0D0D0D] bg-[#FFFFFF] transition-colors"
          >
            <ArrowLeft size={13} /> Go Back
          </button>
        </div>
      </Card>
    </div>
  )
}

export default InputErrorStatePage
