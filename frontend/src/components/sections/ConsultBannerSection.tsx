import bannerCoupe from '../../assets/images/banner-coupe.png'
import { useSiteContent } from '../../context/SiteContentContext'
import { CONSULT_BANNER_CONTENT } from '../../data/sections'
import { SocialButtons } from '../ui/SocialButtons'

interface ConsultBannerSectionProps {
  onConsult: () => void
}

export function ConsultBannerSection({ onConsult }: ConsultBannerSectionProps) {
  const { consultTitleLine1, consultTitleLine2, consultSubtitle } =
    useSiteContent()

  return (
    <section className="py-8 md:py-10 bg-white">
      <div className="container-page">
        <div
          className="relative rounded-[24px] sm:rounded-[28px] overflow-hidden px-5 py-8 sm:px-10 sm:py-12 lg:px-14 lg:py-14 text-white"
          style={{
            background:
              'linear-gradient(110deg, #123888 0%, #133275 52%, #091A3F 100%)',
          }}
        >
          <img
            src={bannerCoupe}
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 w-[58%] max-w-[800px] object-contain opacity-40 mix-blend-luminosity"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(18,56,136,0.94) 0%, rgba(19,50,117,0.7) 50%, rgba(9,26,63,0.28) 100%)',
            }}
          />

          <div className="relative z-10 max-w-[600px]">
            <h2 className="font-display-italic text-[22px] min-[390px]:text-[24px] sm:text-[32px] md:text-[36px] leading-[1.15] uppercase break-words">
              {consultTitleLine1}
              {consultTitleLine2 && (
                <>
                  <br />
                  {consultTitleLine2}
                </>
              )}
            </h2>

            <p className="mt-3 text-[14px] md:text-[15px] text-white/80 max-w-[360px] leading-relaxed">
              {consultSubtitle}
            </p>

            <div className="mt-7 flex items-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={onConsult}
                className="w-full sm:w-auto h-[46px] px-7 rounded-[12px] bg-white text-[#161E2E] hover:bg-white/90 text-[14px] font-medium transition-colors cursor-pointer"
              >
                {CONSULT_BANNER_CONTENT.ctaLabel}
              </button>

              <SocialButtons variant="glass" showVk={false} size="md" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
