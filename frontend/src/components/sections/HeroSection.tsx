import { useEffect, useState, type FormEvent } from 'react'
import carIcon from '../../assets/icons/car.svg'
import pinIcon from '../../assets/icons/pin.svg'
import heroBg from '../../assets/images/hero-bg.png'
import { useSiteContent } from '../../context/SiteContentContext'
import { CAR_TYPES, DELIVERY_REGIONS, HERO_CONTENT } from '../../data/sections'
import { prefersReducedMotion } from '../../hooks/useReveal'
import { useSiteLayout } from '../layout/SiteLayout'
import { SelectField } from '../ui/SelectField'

function parseCountUpTarget(raw: string): {
  target: number
  suffix: string
  useGrouping: boolean
} | null {
  if (raw.includes('/')) return null
  const match = raw.match(/^\s*(\d[\d\s\u00A0]*)(.*)$/)
  if (!match) return null
  const digits = match[1].replace(/[\s\u00A0]/g, '')
  const target = Number.parseInt(digits, 10)
  if (!Number.isFinite(target) || target <= 0) return null
  const useGrouping = /[\s\u00A0]/.test(match[1].trim()) || target >= 1000
  return { target, suffix: match[2] ?? '', useGrouping }
}

function CountUpValue({ value }: { value: string }) {
  const normalized = value.replace(/\s+\+$/, '+')
  const parsed = parseCountUpTarget(normalized)
  const [display, setDisplay] = useState<string>(() => {
    if (!parsed || prefersReducedMotion()) return normalized
    return `0${parsed.suffix}`
  })

  useEffect(() => {
    if (!parsed || prefersReducedMotion()) {
      setDisplay(normalized)
      return
    }

    const durationMs = 1100
    let rafId = 0
    let startTime: number | null = null

    const tick = (now: number) => {
      if (startTime === null) startTime = now
      const progress = Math.min(1, (now - startTime) / durationMs)
      const eased = 1 - Math.pow(1 - progress, 3)

      if (progress >= 1) {
        setDisplay(normalized)
        return
      }

      const current = Math.round(parsed.target * eased)
      const formatted = parsed.useGrouping
        ? current.toLocaleString('ru-RU')
        : String(current)
      setDisplay(`${formatted}${parsed.suffix}`)
      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [normalized])

  return <>{display}</>
}

export function HeroSection() {
  const { openModal } = useSiteLayout()
  const {
    heroTitleLine1,
    heroTitleLine2,
    heroSubtitleLine1,
    heroSubtitleLine2,
    stats,
  } = useSiteContent()

  const [region, setRegion] = useState('')
  const [carType, setCarType] = useState('')
  const [website, setWebsite] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (website.trim()) return

    const selectedRegion = DELIVERY_REGIONS.find((r) => r.value === region)
    const selectedType = CAR_TYPES.find((c) => c.value === carType)

    const params = new URLSearchParams()
    if (carType) params.set('type', carType)
    if (region) params.set('region', region)
    const qs = params.toString()
    const catalogHref = qs ? `/catalog?${qs}` : '/catalog'

    const regionLabel = selectedRegion?.label ?? 'Не указан'
    const typeLabel = selectedType?.label ?? 'Любой'
    const estimatedPrice = selectedRegion
      ? `от ${Math.round(selectedRegion.minPrice * (selectedType?.multiplier ?? 1)).toLocaleString('ru-RU')} ₽, ${selectedRegion.days}`
      : 'индивидуальный расчёт'

    openModal({
      subject: `Расчёт стоимости (регион: ${regionLabel}, тип авто: ${typeLabel}, доставка: ${estimatedPrice})`,
      source: 'hero',
      catalogHref,
    })
  }

  return (
    <section
      className="relative text-white -mt-[62px] md:-mt-[74px] pt-[62px] md:pt-[74px] pb-20 md:pb-28"
      style={{
        background:
          'linear-gradient(125deg, #071E4F 0%, #092051 45%, #16336F 100%)',
      }}
    >
      {/* Background beam image */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden"
      >
        <img
          src={heroBg}
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover object-right opacity-55 mix-blend-screen"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(7,30,79,0.92) 0%, rgba(7,30,79,0.58) 46%, rgba(7,30,79,0.12) 100%)',
          }}
        />
      </div>

      <div className="container-page relative z-10 pt-8 sm:pt-12 md:pt-16 pb-6 sm:pb-8">
        <div className="max-w-[780px]">
          <h1 className="font-display-italic text-[23px] min-[390px]:text-[26px] sm:text-[36px] md:text-[42px] lg:text-[48px] leading-[1.12] uppercase text-white break-words">
            {heroTitleLine1}
            {heroTitleLine2 && (
              <>
                <br />
                {heroTitleLine2}
              </>
            )}
          </h1>

          <p className="mt-3.5 sm:mt-4 text-[14px] sm:text-[16px] md:text-[18px] leading-[1.45] text-white/85 max-w-[520px]">
            {heroSubtitleLine1}
            {heroSubtitleLine2 && (
              <>
                {' '}
                <br className="hidden sm:inline" />
                {heroSubtitleLine2}
              </>
            )}
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-6 sm:mt-8 p-2.5 rounded-[16px] bg-[#1A2F5C]/90 border border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full max-w-[770px]"
          >
            {/* Honeypot field */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="hero-calc-website">Website</label>
              <input
                id="hero-calc-website"
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <SelectField
              icon={pinIcon}
              placeholder={HERO_CONTENT.regionPlaceholder}
              value={region}
              onChange={setRegion}
              options={DELIVERY_REGIONS.map((r) => ({
                value: r.value,
                label: r.label,
              }))}
              className="w-full sm:flex-1 sm:min-w-[180px]"
              buttonClassName="min-h-[48px] px-3.5 rounded-[12px] bg-white border border-[#E7E4EA]"
            />

            <SelectField
              icon={carIcon}
              placeholder={HERO_CONTENT.carTypePlaceholder}
              value={carType}
              onChange={setCarType}
              options={CAR_TYPES.map((c) => ({
                value: c.value,
                label: c.label,
              }))}
              className="w-full sm:flex-1 sm:min-w-[180px]"
              buttonClassName="min-h-[48px] px-3.5 rounded-[12px] bg-white border border-[#E7E4EA]"
            />

            <button
              type="submit"
              className="min-h-[48px] px-6 sm:px-7 rounded-[12px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white text-[14px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {HERO_CONTENT.ctaLabel}
            </button>
          </form>

          <div className="mt-9 sm:mt-12 grid grid-cols-3 sm:flex sm:flex-wrap items-stretch">
            {stats.map((stat, idx) => (
              <div
                key={stat.label}
                className={`text-center ${
                  idx === 0
                    ? 'pr-1.5 min-[390px]:pr-2 sm:pr-8 md:pr-10'
                    : 'px-1.5 min-[390px]:px-2 sm:px-8 md:px-10 border-l border-white/15'
                }`}
              >
                <div className="font-display-italic text-[20px] min-[390px]:text-[22px] sm:text-[30px] md:text-[36px] leading-tight text-white whitespace-nowrap tabular-nums">
                  <CountUpValue value={stat.value} />
                </div>
                <div className="text-[11px] sm:text-[13px] leading-snug text-white/65 mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
