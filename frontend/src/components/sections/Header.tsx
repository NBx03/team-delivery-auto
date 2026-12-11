import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation } from 'react-router-dom'
import logoLight from '../../assets/images/logo-avtren-light.png'
import { useSiteContent } from '../../context/SiteContentContext'
import { NAV_ITEMS } from '../../data/navigation'
import { AppLink } from '../ui/AppLink'
import { SocialButtons } from '../ui/SocialButtons'

interface HeaderProps {
  transparentOnTop?: boolean
}

export function Header({ transparentOnTop = false }: HeaderProps) {
  const { phonesHeader } = useSiteContent()
  const { pathname, search, hash } = useLocation()
  const currentUrl = `${pathname}${search}`
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const primaryPhone = phonesHeader[0]

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 16)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname, search, hash])

  useEffect(() => {
    if (!menuOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', handleKey)
    }
  }, [menuOpen])

  const headerBackgroundClass = scrolled
    ? 'bg-[#081F4F]/85 backdrop-blur-md shadow-[0_8px_24px_-12px_rgba(7,30,79,0.55)] border-b border-white/10'
    : transparentOnTop
      ? 'bg-transparent border-b border-transparent'
      : 'bg-[#071E4F] border-b border-transparent'

  const drawer = (
    <div
      className={`lg:hidden fixed inset-0 z-50 transition-opacity duration-200 ease-out ${
        menuOpen
          ? 'opacity-100 pointer-events-auto'
          : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden={!menuOpen}
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-xs"
        onClick={() => setMenuOpen(false)}
      />

      <aside
        id="mobile-nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Мобильное меню"
        className={`absolute inset-y-0 right-0 w-full max-w-[340px] flex flex-col justify-between p-6 text-white shadow-2xl transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          menuOpen
            ? 'translate-x-0 scale-100 opacity-100'
            : 'translate-x-6 scale-[0.97] opacity-0'
        }`}
        style={{
          background:
            'linear-gradient(155deg, #071E4F 0%, #092051 55%, #16336F 100%)',
        }}
      >
        <div>
          <div className="flex items-center justify-between">
            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className="block shrink-0"
            >
              <img
                src={logoLight}
                alt="AVTREN"
                className="h-[28px] w-auto object-contain"
              />
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Закрыть меню"
              className="w-11 h-11 rounded-[10px] bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
            >
              ✕
            </button>
          </div>

          <nav aria-label="Мобильная навигация" className="mt-8 space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href.startsWith('/catalog') && currentUrl === item.href
              return (
                <AppLink
                  key={item.href}
                  to={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`block px-4 py-3 rounded-[12px] text-[15px] font-medium transition-all duration-200 ${
                    active
                      ? 'bg-white/15 text-white border border-white/20'
                      : 'text-white/85 hover:text-white hover:bg-white/10 border border-transparent'
                  }`}
                >
                  {item.label}
                </AppLink>
              )
            })}
          </nav>
        </div>

        <div className="pt-6 border-t border-white/15 space-y-5">
          <div className="space-y-3">
            {phonesHeader.map((item) => (
              <a key={item.region} href={item.href} className="block group">
                <div className="text-[17px] font-medium text-white group-hover:text-white/80 transition-colors">
                  {item.phone}
                </div>
                <div className="text-[12px] text-white/60">{item.region}</div>
              </a>
            ))}
          </div>

          <div>
            <div className="text-[12px] text-white/60 mb-2.5">
              Мы в соцсетях
            </div>
            <SocialButtons variant="glass" size="md" />
          </div>
        </div>
      </aside>
    </div>
  )

  return (
    <>
      <header
        className={`sticky top-0 z-40 h-[62px] md:h-[74px] flex items-center transition-[background-color,box-shadow,border-color,backdrop-filter] duration-200 ${headerBackgroundClass}`}
      >
        <div className="container-page flex items-center justify-between gap-3 md:gap-4 flex-nowrap">
          <Link to="/" className="shrink-0 block">
            <img
              src={logoLight}
              alt="AVTREN"
              className="h-[26px] md:h-[34px] w-auto object-contain"
            />
          </Link>

          <nav
            aria-label="Основная навигация"
            className="hidden lg:flex items-center gap-0.5 px-1.5 py-1 rounded-full border border-white/15 bg-white/[0.04] backdrop-blur-xs"
          >
            {NAV_ITEMS.map((item) => {
              const active =
                item.href.startsWith('/catalog') && currentUrl === item.href
              return (
                <AppLink
                  key={item.href}
                  to={item.href}
                  className={`px-4 py-1.5 rounded-full text-[13px] transition-all duration-200 whitespace-nowrap ${
                    active
                      ? 'bg-white/10 border border-white/20 text-white'
                      : 'text-white/85 hover:text-white hover:bg-white/10 hover:border-white/20 border border-transparent'
                  }`}
                >
                  {item.label}
                </AppLink>
              )
            })}
          </nav>

          <div className="flex items-center gap-2 md:gap-4 shrink-0 flex-nowrap">
            <div className="hidden xl:flex items-center gap-6 text-right">
              {phonesHeader.map((item) => (
                <a key={item.region} href={item.href} className="block group">
                  <div className="text-[14px] font-medium text-white group-hover:text-white/80 transition-colors whitespace-nowrap">
                    {item.phone}
                  </div>
                  <div className="text-[11px] text-white/55">{item.region}</div>
                </a>
              ))}
            </div>

            <div className="hidden md:block shrink-0">
              <SocialButtons variant="glass" size="sm" />
            </div>

            {primaryPhone && (
              <a
                href={primaryPhone.href}
                aria-label={`Позвонить ${primaryPhone.phone}`}
                className="md:hidden w-11 h-11 rounded-[10px] bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors shrink-0"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="w-[18px] h-[18px]"
                  aria-hidden="true"
                >
                  <path
                    d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Открыть меню"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              className="lg:hidden w-11 h-11 rounded-[10px] bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-5 h-5"
                aria-hidden="true"
              >
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {typeof document !== 'undefined' ? createPortal(drawer, document.body) : drawer}
    </>
  )
}
