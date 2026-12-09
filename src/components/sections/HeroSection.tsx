import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import carIcon from '../../assets/icons/car.svg'
import pinIcon from '../../assets/icons/pin.svg'
import heroBg from '../../assets/images/hero-bg.png'
import { CAR_TYPES, DELIVERY_REGIONS, HERO_CONTENT } from '../../data/sections'
import { SelectField } from '../ui/SelectField'
import { Header } from './Header'

export function HeroSection() {
  const navigate = useNavigate()
  const [region, setRegion] = useState('')
  const [carType, setCarType] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (carType) params.set('type', carType)
    if (region) params.set('region', region)
    const qs = params.toString()
    navigate(qs ? `/catalog?${qs}` : '/catalog')
  }

  return (
    <section
      className="relative overflow-hidden text-white pb-20 md:pb-28"
      style={{
        background:
          'linear-gradient(125deg, #071E4F 0%, #092051 45%, #16336F 100%)',
      }}
    >
      {/* Background beam image */}
      <img
        src={heroBg}
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-right opacity-55 mix-blend-screen"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(7,30,79,0.92) 0%, rgba(7,30,79,0.58) 46%, rgba(7,30,79,0.12) 100%)',
        }}
      />

      <Header />

      <div className="container-page relative z-10 pt-8 sm:pt-12 md:pt-16 pb-6 sm:pb-8">
        <div className="max-w-[780px]">
          <h1 className="font-display-italic text-[26px] sm:text-[36px] md:text-[42px] lg:text-[48px] leading-[1.12] uppercase text-white">
            {HERO_CONTENT.titleLine1}
            <br />
            {HERO_CONTENT.titleLine2}
          </h1>

          <p className="mt-3.5 sm:mt-4 text-[14px] sm:text-[16px] md:text-[18px] leading-[1.45] text-white/85 max-w-[520px]">
            {HERO_CONTENT.subtitleLine1}{' '}
            <br className="hidden sm:inline" />
            {HERO_CONTENT.subtitleLine2}
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-6 sm:mt-8 p-2.5 rounded-[16px] bg-[#1A2F5C]/90 border border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full max-w-[770px]"
          >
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
            />

            <button
              type="submit"
              className="h-[46px] px-6 sm:px-7 rounded-[12px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white text-[14px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {HERO_CONTENT.ctaLabel}
            </button>
          </form>

          <div className="mt-9 sm:mt-12 grid grid-cols-3 sm:flex sm:flex-wrap items-stretch">
            {HERO_CONTENT.stats.map((stat, idx) => (
              <div
                key={stat.label}
                className={`text-center ${
                  idx === 0
                    ? 'pr-2 sm:pr-8 md:pr-10'
                    : 'px-2 sm:px-8 md:px-10 border-l border-white/15'
                }`}
              >
                <div className="font-display-italic text-[22px] sm:text-[30px] md:text-[36px] leading-tight text-white whitespace-nowrap">
                  {stat.value}
                </div>
                <div className="text-[11px] sm:text-[13px] text-white/65 mt-1">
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
