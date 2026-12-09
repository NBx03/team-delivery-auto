import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useSiteLayout } from '../components/layout/SiteLayout'
import { COUNTRY_META, getCarById } from '../data/cars'

export function CarDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { openModal } = useSiteLayout()
  const car = id ? getCarById(id) : undefined
  const [activeIndex, setActiveIndex] = useState(0)

  if (!car) {
    return (
      <main className="py-16 pb-24 bg-white">
        <div className="container-page text-center">
          <h1 className="font-display-italic text-[30px] uppercase text-[#161E2E]">
            АВТОМОБИЛЬ НЕ НАЙДЕН
          </h1>
          <p className="mt-2 text-[14px] text-[#6E7485]">
            Возможно, карточка была перемещена или удалена.
          </p>
          <Link
            to="/catalog"
            className="mt-6 inline-flex h-[44px] px-7 rounded-[12px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white text-[14px] font-medium items-center transition-colors"
          >
            Перейти в каталог
          </Link>
        </div>
      </main>
    )
  }

  const safeIndex = Math.min(activeIndex, car.gallery.length - 1)
  const countryMeta = COUNTRY_META[car.country]

  return (
    <main className="py-10 md:py-12 pb-20 bg-white">
      <div className="container-page">
        <nav
          aria-label="Хлебные крошки"
          className="text-[13px] text-[#8C92A2] flex flex-wrap items-center gap-2"
        >
          <Link to="/" className="hover:text-[#161E2E] transition-colors">
            Главная
          </Link>
          <span>/</span>
          <Link to="/catalog" className="hover:text-[#161E2E] transition-colors">
            Каталог
          </Link>
          <span>/</span>
          <Link
            to={`/catalog?country=${car.country}`}
            className="hover:text-[#161E2E] transition-colors"
          >
            {countryMeta.catalogTitle}
          </Link>
          <span>/</span>
          <span className="text-[#161E2E]">
            {car.title}, {car.year} г.
          </span>
        </nav>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6">
            <div className="rounded-[20px] overflow-hidden aspect-[16/10] bg-[#F4F0F4]">
              <img
                src={car.gallery[safeIndex]}
                alt={car.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="mt-3 grid grid-cols-4 sm:grid-cols-5 gap-2.5">
              {car.gallery.map((photo, idx) => (
                <button
                  key={`${car.id}-thumb-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`rounded-[12px] overflow-hidden aspect-[16/10] border-2 transition-colors cursor-pointer ${
                    idx === safeIndex
                      ? 'border-[#0D3EA8]'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={photo}
                    alt={`${car.title} — фото ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div>
              <h1 className="font-display-italic text-[28px] md:text-[34px] leading-tight uppercase text-[#161E2E]">
                {car.title}, {car.year} Г.
              </h1>
              <p className="mt-1 text-[14px] text-[#6E7485]">{car.trim}</p>
            </div>

            <div className="rounded-[20px] bg-[#F4F0F4] p-6">
              <div className="text-[26px] font-semibold text-[#161E2E]">
                от {car.priceFormatted}
              </div>
              <div className="text-[13px] text-[#6E7485] mt-1">
                Срок доставки — {car.deliveryDays}
              </div>
              <button
                type="button"
                onClick={() =>
                  openModal(`${car.title} (${car.year}, ${car.priceFormatted})`)
                }
                className="mt-5 w-full h-[46px] rounded-[12px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white text-[14px] font-medium transition-colors cursor-pointer"
              >
                Оставить заявку
              </button>
            </div>

            <div className="rounded-[20px] bg-[#F4F0F4] p-6 grid grid-cols-2 gap-x-6 gap-y-3 text-[13px]">
              <div className="flex justify-between gap-2">
                <span className="text-[#8C92A2]">Страна</span>
                <span className="text-[#161E2E] font-medium">{countryMeta.label}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#8C92A2]">Источник</span>
                <span className="text-[#161E2E] font-medium">{car.source}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#8C92A2]">Пробег</span>
                <span className="text-[#161E2E] font-medium">{car.mileage}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#8C92A2]">Двигатель</span>
                <span className="text-[#161E2E] font-medium">
                  {car.engineVolumeLabel} · {car.powerHp} л.с.
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#8C92A2]">Топливо</span>
                <span className="text-[#161E2E] font-medium">{car.fuel}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#8C92A2]">КПП</span>
                <span className="text-[#161E2E] font-medium">{car.transmission}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#8C92A2]">Привод</span>
                <span className="text-[#161E2E] font-medium">{car.drive}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#8C92A2]">Цвет</span>
                <span className="text-[#161E2E] font-medium">{car.color}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
