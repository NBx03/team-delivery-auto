import { useState, type FormEvent } from 'react'
import heroBg from '../../assets/images/hero-bg.png'
import pinIcon from '../../assets/icons/pin.svg'
import carIcon from '../../assets/icons/car.svg'
import { CAR_TYPES, DELIVERY_REGIONS, HERO_CONTENT } from '../../data/sections'
import { SelectField } from '../ui/SelectField'
import { Header } from './Header'

interface HeroSectionProps {
  onCalculate: (subject: string) => void
}

export function HeroSection({ onCalculate }: HeroSectionProps) {
  const [region, setRegion] = useState('')
  const [carType, setCarType] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const regionLabel =
      DELIVERY_REGIONS.find((r) => r.value === region)?.label || 'Не указан'
    const typeLabel =
      CAR_TYPES.find((c) => c.value === carType)?.label || 'Не указан'
    onCalculate(`Расчёт стоимости (регион: ${regionLabel}, тип: ${typeLabel})`)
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

      <div className="container-page relative z-10 pt-12 md:pt-16 pb-8">
        <div className="max-w-[780px]">
          <h1 className="font-display-italic text-[34px] sm:text-[42px] lg:text-[48px] leading-[1.12] uppercase text-white">
            {HERO_CONTENT.titleLine1}
            <br />
            {HERO_CONTENT.titleLine2}
          </h1>

          <p className="mt-4 text-[16px] md:text-[18px] leading-[1.45] text-white/85 max-w-[520px]">
            {HERO_CONTENT.subtitleLine1}
            <br />
            {HERO_CONTENT.subtitleLine2}
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-8 p-2.5 rounded-[16px] bg-[#1A2F5C]/90 border border-white/10 inline-flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full max-w-[770px]"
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
              className="flex-1 min-w-[200px]"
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
              className="flex-1 min-w-[200px]"
            />

            <button
              type="submit"
              className="h-[46px] px-7 rounded-[12px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white text-[14px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {HERO_CONTENT.ctaLabel}
            </button>
          </form>

          <div className="mt-12 flex flex-wrap items-stretch">
            {HERO_CONTENT.stats.map((stat, idx) => (
              <div
                key={stat.label}
                className={`text-center ${
                  idx === 0
                    ? 'pr-8 md:pr-10'
                    : 'px-8 md:px-10 border-l border-white/15'
                }`}
              >
                <div className="font-display-italic text-[30px] md:text-[36px] leading-tight text-white">
                  {stat.value}
                </div>
                <div className="text-[13px] text-white/65 mt-1">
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
