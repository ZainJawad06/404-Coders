import type { HTMLAttributes, ReactNode, CSSProperties } from 'react'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  className?: string
  style?: CSSProperties
}

export function Card({ children, className = '', style, ...props }: CardProps) {
  return (
    <div
      className={`bg-white rounded-[10px] border border-gray-200 shadow-sm overflow-hidden ${className}`}
      style={style}
      {...props}
    >
      {children}
    </div>
  )
}

export default Card
