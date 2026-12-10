import type { CSSProperties, ReactNode } from 'react'
import { useReveal } from '../../hooks/useReveal'

interface RevealProps {
  children: ReactNode
  delayMs?: number
  className?: string
  threshold?: number
  triggerOnce?: boolean
}

export function Reveal({
  children,
  delayMs = 0,
  className = '',
  threshold = 0.08,
  triggerOnce = true,
}: RevealProps) {
  const { ref, isVisible, reducedMotion } = useReveal<HTMLDivElement>({
    threshold,
    triggerOnce,
  })

  const style: CSSProperties | undefined = reducedMotion
    ? undefined
    : {
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(16px)',
        transitionProperty: 'opacity, transform',
        transitionDuration: '450ms',
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        transitionDelay: isVisible && delayMs > 0 ? `${delayMs}ms` : '0ms',
      }

  return (
    <div ref={ref} style={style} className={className}>
      {children}
    </div>
  )
}
