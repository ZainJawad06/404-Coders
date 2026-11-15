import { AlertCircle } from 'lucide-react'

export interface ErrorStateProps {
  title?: string
  errorCode?: string
  message?: string
  actionText?: string
  onAction?: () => void
  whatToDo?: string[]
  className?: string
}

export function ErrorState({
  title = 'An error occurred',
  errorCode = 'ERR_UNKNOWN',
  message = 'Failed to load requested resource from the server.',
  actionText = 'Retry',
  onAction,
  whatToDo,
  className = '',
}: ErrorStateProps) {
  return (
    <div
      className={`p-8 bg-[#FFFFFF] border-2 border-[#0D0D0D] shadow-[4px_4px_0_#B91C1C] max-w-xl mx-auto ${className}`}
    >
      <div className="flex items-center gap-3 mb-4">
        <AlertCircle size={20} className="text-[#B91C1C]" />
        <h3 className="text-sm font-black text-[#0D0D0D] uppercase tracking-widest font-mono">{title}</h3>
      </div>
      <div className="font-mono text-xs text-[#B91C1C] bg-[#FEE2E2] border border-[#0D0D0D] px-2.5 py-1 mb-4 inline-block uppercase tracking-widest font-bold">
        {errorCode}
      </div>
      <p className="text-sm text-[#4B5563] mb-5 leading-relaxed font-mono">{message}</p>

      {whatToDo && whatToDo.length > 0 && (
        <div className="bg-[#EEEDE8] border-2 border-[#0D0D0D] p-4 mb-5 text-xs font-mono">
          <p className="font-bold text-[#0D0D0D] uppercase tracking-widest mb-2">Resolution steps:</p>
          <ul className="space-y-1.5 text-[#4B5563]">
            {whatToDo.map((step, idx) => (
              <li key={idx} className="flex gap-2">
                <span className="text-[#0D0D0D] font-bold shrink-0">{String(idx + 1).padStart(2, '0')}.</span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {onAction && (
        <button
          onClick={onAction}
          className="bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFFFF] text-xs font-black px-5 py-2.5 uppercase tracking-widest border-2 border-[#0D0D0D] shadow-[2px_2px_0_#0D0D0D] transition-colors"
        >
          {actionText}
        </button>
      )}
    </div>
  )
}

export default ErrorState
