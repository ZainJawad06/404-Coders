import type { ReactNode } from 'react'

export interface PageHeaderProps {
  eyebrow: string
  title: string
  subtitle?: string
  className?: string
  action?: ReactNode
}

export function PageHeader({ eyebrow, title, subtitle, className = '', action }: PageHeaderProps) {
  return (
    <div className={`mb-8 ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono font-bold tracking-widest text-[#2563EB] uppercase mb-1.5 block">
            {eyebrow}
          </span>
          <h1 className="text-2xl lg:text-3xl font-black tracking-tight text-[#0D0D0D] uppercase font-mono">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1.5 text-xs text-[#4B5563] max-w-3xl leading-relaxed font-mono">
              {subtitle}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  )
}

export default PageHeader
