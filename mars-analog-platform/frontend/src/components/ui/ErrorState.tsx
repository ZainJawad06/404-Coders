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
    <div className={`p-8 bg-white rounded-[10px] border border-red-200 max-w-xl mx-auto shadow-sm ${className}`}>
      <div className="flex items-center gap-3 text-mars-red mb-3">
        <AlertCircle size={24} />
        <h3 className="text-lg font-bold text-navy">{title}</h3>
      </div>
      <div className="font-mono text-xs text-mars-red bg-red-50 border border-red-100 rounded px-2.5 py-1 mb-4 inline-block">
        Code: {errorCode}
      </div>
      <p className="text-sm text-gray-700 mb-4">{message}</p>

      {whatToDo && whatToDo.length > 0 && (
        <div className="bg-cream/70 border border-gray-200 rounded-lg p-4 mb-4 text-xs">
          <p className="font-semibold text-navy uppercase tracking-wider mb-2">Recommended resolution:</p>
          <ul className="list-disc list-inside space-y-1 text-gray-700">
            {whatToDo.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ul>
        </div>
      )}

      {onAction && (
        <button
          onClick={onAction}
          className="bg-navy hover:bg-mars-red text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          {actionText}
        </button>
      )}
    </div>
  )
}

export default ErrorState
