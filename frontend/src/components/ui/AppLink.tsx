import type { MouseEvent, ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

interface AppLinkProps {
  to: string
  className?: string
  children: ReactNode
  onClick?: () => void
}

/**
 * Handles both React Router routes (`/catalog?country=japan`) and
 * same-page or cross-page hash anchors (`#contacts`, `/#about`).
 */
export function AppLink({ to, className, children, onClick }: AppLinkProps) {
  const location = useLocation()
  const navigate = useNavigate()

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.()

    const hashIdx = to.indexOf('#')
    if (hashIdx === -1) return

    const targetPath = to.slice(0, hashIdx) || location.pathname
    const targetId = to.slice(hashIdx + 1)

    if (targetId && targetPath === location.pathname) {
      e.preventDefault()
      const el = document.getElementById(targetId)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
      }
      if (location.hash !== `#${targetId}`) {
        navigate(`${targetPath}${location.search}#${targetId}`, { replace: true })
      }
    }
  }

  return (
    <Link to={to} onClick={handleClick} className={className}>
      {children}
    </Link>
  )
}
