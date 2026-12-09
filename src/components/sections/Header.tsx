import { Link, useLocation } from 'react-router-dom'
import logoLight from '../../assets/images/logo-avtren-light.png'
import { HEADER_PHONES, NAV_ITEMS } from '../../data/navigation'
import { AppLink } from '../ui/AppLink'
import { SocialButtons } from '../ui/SocialButtons'

export function Header() {
  const { pathname, search } = useLocation()
  const currentUrl = `${pathname}${search}`

  return (
    <header className="relative z-20 pt-5 pb-3">
      <div className="container-page flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0 block">
          <img
            src={logoLight}
            alt="AVTREN"
            className="h-[34px] w-auto object-contain"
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
                className={`px-4 py-1.5 rounded-full text-[13px] transition-colors whitespace-nowrap ${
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

        <div className="flex items-center gap-5 shrink-0">
          <div className="hidden xl:flex items-center gap-6 text-right">
            {HEADER_PHONES.map((item) => (
              <a key={item.phone} href={item.href} className="block group">
                <div className="text-[14px] font-medium text-white group-hover:text-white/80 transition-colors whitespace-nowrap">
                  {item.phone}
                </div>
                <div className="text-[11px] text-white/55">{item.region}</div>
              </a>
            ))}
          </div>

          <SocialButtons variant="glass" size="sm" />
        </div>
      </div>
    </header>
  )
}
