import { Link } from 'react-router-dom'
import logoDark from '../../assets/images/logo-avtren-dark.png'
import { useSiteContent } from '../../context/SiteContentContext'
import { FOOTER_CONTENT } from '../../data/bottomSections'
import { AppLink } from '../ui/AppLink'
import type { LegalDocType } from '../ui/InfoModal'
import { SocialButtons } from '../ui/SocialButtons'

interface FooterProps {
  onOpenLegal: (doc: LegalDocType) => void
}

export function Footer({ onOpenLegal }: FooterProps) {
  const { phonesHeader, legalName } = useSiteContent()
  return (
    <footer className="relative z-20 -mt-7 rounded-t-[28px] bg-white pt-10 pb-20 sm:pb-8 text-[#161E2E]">
      <div className="container-page">
        <div className="grid grid-cols-2 sm:grid-cols-12 gap-x-6 gap-y-8 items-start">
          <div className="col-span-2 lg:col-span-2">
            <Link to="/" className="inline-block">
              <img
                src={logoDark}
                alt="AVTREN"
                className="h-[30px] sm:h-[34px] w-auto object-contain"
              />
            </Link>
          </div>

          <div className="col-span-1 sm:col-span-3 lg:col-span-2">
            <div className="text-[13px] font-medium text-[#161E2E]">
              Каталог
            </div>
            <ul className="mt-2 sm:mt-3 space-y-0 sm:space-y-2">
              {FOOTER_CONTENT.catalogLinks.map((link) => (
                <li key={link.label}>
                  <AppLink
                    to={link.href}
                    className="inline-flex items-center min-h-[44px] sm:min-h-0 text-[13px] text-[#6E7485] hover:text-[#161E2E] transition-colors"
                  >
                    {link.label}
                  </AppLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-1 sm:col-span-3 lg:col-span-2">
            <div className="text-[13px] font-medium text-[#161E2E]">
              Навигация
            </div>
            <ul className="mt-2 sm:mt-3 space-y-0 sm:space-y-2">
              {FOOTER_CONTENT.navLinks.map((link) => (
                <li key={link.label}>
                  <AppLink
                    to={link.href}
                    className="inline-flex items-center min-h-[44px] sm:min-h-0 text-[13px] text-[#6E7485] hover:text-[#161E2E] transition-colors"
                  >
                    {link.label}
                  </AppLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-6 lg:col-span-6 flex flex-col items-start sm:items-end justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 sm:gap-8">
              {phonesHeader.map((item) => (
                <a key={item.region} href={item.href} className="block group">
                  <div className="text-[12px] text-[#8C92A2]">{item.region}</div>
                  <div className="text-[18px] sm:text-[20px] font-medium text-[#161E2E] group-hover:text-[#0D3EA8] transition-colors mt-0.5 whitespace-nowrap">
                    {item.phone}
                  </div>
                </a>
              ))}
            </div>

            <SocialButtons variant="circle" size="sm" />
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#E7E4EA] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[12px] text-[#8C92A2]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>{legalName}</span>
            <a
              href="#requisites"
              onClick={(e) => {
                e.preventDefault()
                onOpenLegal('requisites')
              }}
              className="inline-flex items-center min-h-[44px] sm:min-h-0 hover:text-[#161E2E] transition-colors"
            >
              {FOOTER_CONTENT.requisites}
            </a>
            <a
              href="#privacy"
              onClick={(e) => {
                e.preventDefault()
                onOpenLegal('privacy')
              }}
              className="inline-flex items-center min-h-[44px] sm:min-h-0 hover:text-[#161E2E] transition-colors"
            >
              {FOOTER_CONTENT.privacy}
            </a>
          </div>

          <div>{FOOTER_CONTENT.credit}</div>
        </div>
      </div>
    </footer>
  )
}
