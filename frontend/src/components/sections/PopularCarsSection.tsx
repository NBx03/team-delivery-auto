import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import flagCn from '../../assets/icons/flag-cn.svg'
import flagJp from '../../assets/icons/flag-jp.svg'
import flagKr from '../../assets/icons/flag-kr.svg'
import {
  PRICE_CHIPS,
  type CarItem,
  type CountryCatalog,
} from '../../data/cars'
import { CarCard } from '../ui/CarCard'
import { Reveal } from '../ui/Reveal'

const FLAG_MAP = {
  jp: flagJp,
  cn: flagCn,
  kr: flagKr,
} as const

interface PopularCarsSectionProps {
  catalog: CountryCatalog
  onRequestCar: (car: CarItem) => void
}

export function PopularCarsSection({
  catalog,
  onRequestCar,
}: PopularCarsSectionProps) {
  const [selectedMaxPrice, setSelectedMaxPrice] = useState<number | null>(null)
  const [pageIndex, setPageIndex] = useState(0)

  const filteredCars = useMemo(() => {
    if (selectedMaxPrice === null) return catalog.cars
    return catalog.cars.filter((car) => car.price <= selectedMaxPrice)
  }, [catalog.cars, selectedMaxPrice])

  const pageSize = 3
  const totalPages = Math.max(1, Math.ceil(filteredCars.length / pageSize))
  const safePage = Math.min(pageIndex, totalPages - 1)
  const visibleCars = filteredCars.slice(
    safePage * pageSize,
    safePage * pageSize + pageSize,
  )

  const handleSelectPrice = (maxPrice: number) => {
    setSelectedMaxPrice((prev) => (prev === maxPrice ? null : maxPrice))
    setPageIndex(0)
  }

  const handlePrev = () => {
    setPageIndex((prev) => (prev > 0 ? prev - 1 : totalPages - 1))
  }

  const handleNext = () => {
    setPageIndex((prev) => (prev + 1 < totalPages ? prev + 1 : 0))
  }

  const catalogParams = new URLSearchParams({ country: catalog.key })
  if (selectedMaxPrice !== null) {
    catalogParams.set('maxPrice', String(selectedMaxPrice))
  }

  return (
    <section id={catalog.anchorId} className="scroll-mt-20 py-8 md:py-10 bg-white">
      <div className="container-page">
        <div className="flex items-center gap-3 flex-wrap">
          <h2 className="font-display-italic text-[26px] md:text-[32px] leading-tight uppercase">
            <span className="text-[#6E7485]">{catalog.headingMuted} </span>
            <span className="text-[#161E2E]">{catalog.headingAccent}</span>
          </h2>
          <img
            src={FLAG_MAP[catalog.flagKey]}
            alt=""
            className="w-[34px] h-[24px] rounded-[5px] shadow-xs border border-[#E7E4EA] object-cover"
          />
        </div>

        <div className="relative mt-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar snap-x snap-proximity scroll-smooth pb-1 pr-6 lg:pr-0 lg:flex-wrap lg:overflow-visible lg:pb-0">
            {PRICE_CHIPS.map((chip) => {
              const active = selectedMaxPrice === chip.maxPrice
              return (
                <button
                  key={chip.maxPrice}
                  type="button"
                  onClick={() => handleSelectPrice(chip.maxPrice)}
                  className={`min-h-[44px] sm:min-h-0 sm:h-[36px] px-3.5 rounded-[10px] sm:rounded-[8px] text-[13px] font-medium transition-all duration-200 cursor-pointer shrink-0 snap-start whitespace-nowrap ${
                    active
                      ? 'bg-[#0D3EA8] text-white'
                      : 'bg-[#F4F0F4] text-[#161E2E] hover:bg-[#E7E2E8]'
                  }`}
                >
                  {chip.label}
                </button>
              )
            })}
          </div>
          <div
            aria-hidden="true"
            className="lg:hidden pointer-events-none absolute right-0 top-0 bottom-1 w-8 bg-gradient-to-l from-white to-transparent"
          />
        </div>

        {visibleCars.length === 0 ? (
          <div className="mt-6 rounded-[20px] bg-[#F4F0F4] py-10 px-6 text-center">
            <p className="text-[15px] text-[#6E7485]">
              В этом ценовом диапазоне автомобили подбираются индивидуально под заказ.
            </p>
            <button
              type="button"
              onClick={() => setSelectedMaxPrice(null)}
              className="mt-3 text-[14px] font-medium text-[#0D3EA8] hover:underline cursor-pointer"
            >
              Сбросить фильтр цены
            </button>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleCars.map((car, idx) => (
              <Reveal key={car.id} delayMs={idx * 50}>
                <CarCard car={car} onRequest={onRequestCar} />
              </Reveal>
            ))}
          </div>
        )}

        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Предыдущие авто"
            className="w-[44px] h-[44px] rounded-[12px] border border-[#0D3EA8]/40 text-[#0D3EA8] hover:bg-[#0D3EA8] hover:text-white flex items-center justify-center transition-all duration-200 cursor-pointer shrink-0"
          >
            <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4">
              <path
                d="M15.833 10H4.167m0 0L8.75 5.417M4.167 10l4.583 4.583"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <Link
            to={`/catalog?${catalogParams.toString()}`}
            className="h-[44px] w-full max-w-[420px] rounded-[12px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white text-[14px] font-medium transition-colors flex items-center justify-center"
          >
            Смотреть все
          </Link>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Следующие авто"
            className="w-[44px] h-[44px] rounded-[12px] border border-[#0D3EA8]/40 text-[#0D3EA8] hover:bg-[#0D3EA8] hover:text-white flex items-center justify-center transition-all duration-200 cursor-pointer shrink-0"
          >
            <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4">
              <path
                d="M4.167 10h11.666m0 0L11.25 5.417M15.833 10l-4.583 4.583"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </section>
  )
}
