import type { HTMLAttributes, ReactNode, CSSProperties } from 'react'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  className?: string
  style?: CSSProperties
}

export function Card({ children, className = '', style, ...props }: CardProps) {
  return (
    <div
      className={`bg-[#FFFFFF] border-2 border-[#0D0D0D] shadow-[3px_3px_0_#0D0D0D] overflow-hidden ${className}`}
      style={style}
      {...props}
    >
      {children}
    </div>
  )
}

export default Card
