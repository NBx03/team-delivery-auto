import { useState, type FormEvent } from 'react'
import deliveryContainerCar from '../../assets/images/delivery-container-car.png'
import russiaMapBg from '../../assets/images/russia-map-bg.png'
import pinIcon from '../../assets/icons/pin.svg'
import carIcon from '../../assets/icons/car.svg'
import whatsappIcon from '../../assets/icons/whatsapp.svg'
import { useSiteContent } from '../../context/SiteContentContext'
import {
  CAR_TYPES,
  DELIVERY_REGIONS,
  DELIVERY_SECTION_CONTENT,
} from '../../data/sections'
import { SelectField } from '../ui/SelectField'

interface DeliverySectionProps {
  onConsult: (subject: string) => void
}

export function DeliverySection({ onConsult }: DeliverySectionProps) {
  const { socials } = useSiteContent()
  const [region, setRegion] = useState('')
  const [carType, setCarType] = useState('')

  const selectedRegion = DELIVERY_REGIONS.find((r) => r.value === region)
  const selectedType = CAR_TYPES.find((c) => c.value === carType)

  const computedPrice = selectedRegion
    ? `от ${Math.round(selectedRegion.minPrice * (selectedType?.multiplier ?? 1)).toLocaleString('ru-RU')} ₽`
    : DELIVERY_SECTION_CONTENT.defaultPrice

  const computedTerm = selectedRegion
    ? `Срок доставки: ${selectedRegion.days}`
    : DELIVERY_SECTION_CONTENT.defaultTerm

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const rLabel = selectedRegion?.label || 'Не указан'
    const tLabel = selectedType?.label || 'Не указан'
    onConsult(`Доставка (регион: ${rLabel}, тип: ${tLabel}, ${computedPrice})`)
  }

  return (
    <section
      id="delivery"
      className="scroll-mt-20 relative bg-[#F2EFF2] py-12 sm:py-16 md:py-20 overflow-hidden"
    >
      {/* Russia map backdrop */}
      <img
        src={russiaMapBg}
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center opacity-90"
      />

      {/* 3D container & car illustration */}
      <img
        src={deliveryContainerCar}
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none hidden md:block absolute left-1/2 translate-x-[15px] bottom-10 w-[440px] lg:w-[540px] object-contain opacity-95"
      />

      <div className="container-page relative z-10">
        <div className="text-center max-w-[420px] mx-auto">
          <h2 className="font-display-italic text-[28px] sm:text-[32px] md:text-[38px] leading-tight uppercase text-[#161E2E]">
            {DELIVERY_SECTION_CONTENT.title}
          </h2>
          <p className="mt-2 text-[14px] md:text-[15px] leading-snug">
            <span className="text-[#6E7485]">
              {DELIVERY_SECTION_CONTENT.subtitleMuted}
            </span>
            <span className="text-[#161E2E]">
              {DELIVERY_SECTION_CONTENT.subtitleDark1}
            </span>
            <br />
            <span className="text-[#6E7485]">
              {DELIVERY_SECTION_CONTENT.subtitleLine2Muted1}
            </span>
            <span className="text-[#161E2E]">
              {DELIVERY_SECTION_CONTENT.subtitleLine2Dark}
            </span>
            <span className="text-[#6E7485]">
              {DELIVERY_SECTION_CONTENT.subtitleLine2Muted2}
            </span>
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-7 sm:mt-8 mx-auto w-full max-w-[376px] rounded-[22px] bg-white/75 backdrop-blur-md border border-white/70 p-4 sm:p-5 shadow-sm"
        >
          <div className="space-y-2.5">
            <SelectField
              icon={pinIcon}
              placeholder={DELIVERY_SECTION_CONTENT.regionPlaceholder}
              value={region}
              onChange={setRegion}
              options={DELIVERY_REGIONS.map((r) => ({
                value: r.value,
                label: r.label,
              }))}
            />

            <SelectField
              icon={carIcon}
              placeholder={DELIVERY_SECTION_CONTENT.carTypePlaceholder}
              value={carType}
              onChange={setCarType}
              options={CAR_TYPES.map((c) => ({
                value: c.value,
                label: c.label,
              }))}
            />
          </div>

          <div className="mt-5">
            <div className="text-[22px] font-semibold text-[#161E2E] leading-tight">
              {computedPrice}
            </div>
            <div className="text-[13px] text-[#6E7485] mt-1">{computedTerm}</div>
          </div>

          <div className="mt-5 flex items-center gap-2.5">
            <button
              type="submit"
              className="flex-1 h-[46px] rounded-[12px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white text-[14px] font-medium transition-colors cursor-pointer"
            >
              {DELIVERY_SECTION_CONTENT.ctaLabel}
            </button>

            <a
              href={socials.whatsapp}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              className="w-[46px] h-[46px] rounded-[12px] bg-white hover:bg-[#F4F0F4] border border-[#E7E4EA] flex items-center justify-center transition-colors shrink-0"
            >
              <span className="w-7 h-7 rounded-[7px] bg-[#25D366] flex items-center justify-center p-1">
                <img src={whatsappIcon} alt="" className="w-full h-full" />
              </span>
            </a>
          </div>
        </form>
      </div>
    </section>
  )
}
