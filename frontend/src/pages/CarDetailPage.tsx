import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ApiError, fetchCarById, fetchCars } from '../api'
import { useSiteLayout } from '../components/layout/SiteLayout'
import { CarCard } from '../components/ui/CarCard'
import { PhotoSliderModal } from '../components/ui/PhotoSliderModal'
import { SocialButtons } from '../components/ui/SocialButtons'
import { CARS, COUNTRY_META, getCarById, type CarItem } from '../data/cars'
import { CAR_TYPES } from '../data/sections'

export function CarDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { openModal } = useSiteLayout()

  const localMatch = id ? getCarById(id) : undefined
  const [car, setCar] = useState<CarItem | undefined>(localMatch)
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(id))
  const [similarCars, setSimilarCars] = useState<CarItem[]>(CARS)

  const [activeIndex, setActiveIndex] = useState(0)
  const [sliderOpen, setSliderOpen] = useState(false)
  const [extraOpen, setExtraOpen] = useState(true)
  const [similarPage, setSimilarPage] = useState(0)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)
  const swipedRef = useRef(false)

  useEffect(() => {
    setActiveIndex(0)
    setSliderOpen(false)
    setSimilarPage(0)

    if (!id) {
      setCar(undefined)
      setIsLoading(false)
      return
    }

    const fallbackCar = getCarById(id)
    setCar(fallbackCar)
    setIsLoading(!fallbackCar)

    const controller = new AbortController()

    fetchCarById(id, controller.signal)
      .then((fetched) => {
        setCar(fetched)
        setIsLoading(false)
        return fetchCars({ limit: 24 }, controller.signal)
      })
      .then((res) => {
        if (res.items.length > 0) {
          setSimilarCars(res.items)
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setIsLoading(false)
        if (err instanceof ApiError && err.status === 404) {
          setCar(undefined)
          return
        }
        // Graceful fallback: keep local car & CARS on network/5xx/timeout
        if (fallbackCar) {
          setCar(fallbackCar)
        }
      })

    return () => controller.abort()
  }, [id])

  const similarPool = useMemo(() => {
    if (!car) return []
    const sameCountry = similarCars.filter(
      (item) => item.id !== car.id && item.country === car.country,
    )
    const others = similarCars.filter(
      (item) => item.id !== car.id && item.country !== car.country,
    )
    return [...sameCountry, ...others]
  }, [car, similarCars])

  if (isLoading && !car) {
    return (
      <main className="py-12 pb-20 bg-white">
        <div className="container-page">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 aspect-[16/10] rounded-[20px] bg-[#F4F0F4] animate-pulse" />
            <div className="lg:col-span-6 space-y-4">
              <div className="h-10 w-2/3 rounded-[12px] bg-[#F4F0F4] animate-pulse" />
              <div className="h-36 rounded-[20px] bg-[#F4F0F4] animate-pulse" />
              <div className="h-64 rounded-[20px] bg-[#F4F0F4] animate-pulse" />
            </div>
          </div>
        </div>
      </main>
    )
  }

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

  const totalPhotos = car.gallery.length
  const safeIndex = totalPhotos > 0 ? Math.min(activeIndex, totalPhotos - 1) : 0
  const countryMeta = COUNTRY_META[car.country]
  const bodyTypeLabel =
    CAR_TYPES.find((t) => t.value === car.bodyType)?.label ?? car.bodyType

  const similarPageSize = 3
  const similarTotalPages = Math.max(
    1,
    Math.ceil(similarPool.length / similarPageSize),
  )
  const safeSimilarPage = Math.min(similarPage, similarTotalPages - 1)
  const visibleSimilar = similarPool.slice(
    safeSimilarPage * similarPageSize,
    safeSimilarPage * similarPageSize + similarPageSize,
  )

  const handleRequestMain = () => {
    openModal({
      subject: `${car.title} (${car.year}, от ${car.priceFormatted})`,
      source: 'car_card',
      carId: car.numericId,
      carTitle: car.title,
    })
  }

  const handleRequestSimilar = (item: CarItem) => {
    openModal({
      subject: `${item.title} (${item.year}, ${item.priceFormatted})`,
      source: 'car_card',
      carId: item.numericId,
      carTitle: item.title,
    })
  }

  const mainSpecs = [
    { label: 'Страна-экспортёр', value: countryMeta.label },
    { label: 'Пробег', value: car.mileage },
    { label: 'Источник', value: car.source },
    { label: 'Мощность', value: `${car.powerHp} л.с.` },
    { label: 'Год выпуска', value: String(car.year) },
    { label: 'Привод', value: car.drive },
    { label: 'Двигатель', value: car.fuel },
    { label: 'КПП', value: car.transmission },
    { label: 'Объём двигателя', value: car.engineVolumeLabel },
    { label: 'Цвет', value: car.color },
  ]

  const extraSpecs = [
    { label: 'Руль', value: car.steering },
    { label: 'Тип кузова', value: bodyTypeLabel },
    { label: 'Комплектация', value: car.trim },
    { label: 'Срок доставки', value: car.deliveryDays },
    { label: 'Рейтинг', value: car.rating },
    { label: 'Состояние', value: 'Проверен перед покупкой' },
  ]

  const quickTags = [
    car.mileage,
    car.engineVolumeLabel,
    `${car.powerHp} л.с.`,
    car.transmission,
    car.drive,
  ]

  return (
    <main className="py-8 md:py-10 pb-16 bg-white">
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
          {/* Left: Gallery */}
          <div className="lg:col-span-6 min-w-0">
            <div
              onClick={() => {
                if (swipedRef.current) {
                  swipedRef.current = false
                  return
                }
                if (totalPhotos > 0) setSliderOpen(true)
              }}
              onTouchStart={(e) => {
                swipedRef.current = false
                const touch = e.touches[0]
                touchStartRef.current = touch
                  ? { x: touch.clientX, y: touch.clientY }
                  : null
              }}
              onTouchEnd={(e) => {
                if (!touchStartRef.current || totalPhotos <= 1) return
                const touch = e.changedTouches[0]
                if (!touch) return
                const dx = touch.clientX - touchStartRef.current.x
                const dy = touch.clientY - touchStartRef.current.y
                touchStartRef.current = null
                if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
                  swipedRef.current = true
                  if (dx < 0) {
                    setActiveIndex((safeIndex + 1) % totalPhotos)
                  } else {
                    setActiveIndex((safeIndex - 1 + totalPhotos) % totalPhotos)
                  }
                }
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && totalPhotos > 0) {
                  e.preventDefault()
                  setSliderOpen(true)
                }
              }}
              aria-label={`Открыть фото ${car.title} в полноэкранном режиме`}
              className="relative rounded-[20px] overflow-hidden aspect-[16/10] bg-[#F4F0F4] cursor-zoom-in group touch-pan-y"
            >
              {totalPhotos > 0 && (
                <img
                  src={car.gallery[safeIndex]}
                  alt={`${car.title} — фото ${safeIndex + 1}`}
                  className="w-full h-full object-cover select-none"
                />
              )}

              {totalPhotos > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setActiveIndex((safeIndex - 1 + totalPhotos) % totalPhotos)
                    }}
                    aria-label="Предыдущее фото"
                    className="w-11 h-11 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center absolute left-2.5 top-1/2 -translate-y-1/2 transition-colors cursor-pointer"
                  >
                    <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4">
                      <path
                        d="M12.5 15 7.5 10l5-5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setActiveIndex((safeIndex + 1) % totalPhotos)
                    }}
                    aria-label="Следующее фото"
                    className="w-11 h-11 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors cursor-pointer"
                  >
                    <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4">
                      <path
                        d="m7.5 15 5-5-5-5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </>
              )}
            </div>

            {totalPhotos > 0 && (
              <div className="mt-3 flex items-center gap-2.5 overflow-x-auto no-scrollbar snap-x snap-proximity pb-1 sm:grid sm:grid-cols-5 sm:overflow-visible sm:pb-0">
                {car.gallery.map((photo, idx) => (
                  <button
                    key={`${car.id}-thumb-${idx}`}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Выбрать фото ${idx + 1}`}
                    className={`w-[84px] shrink-0 snap-start sm:w-auto rounded-[12px] overflow-hidden aspect-[16/10] border-2 transition-all duration-200 cursor-pointer ${
                      idx === safeIndex
                        ? 'border-[#0D3EA8] opacity-100'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={photo}
                      alt={`${car.title} — миниатюра ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Title, Price & Specs */}
          <div className="lg:col-span-6 min-w-0">
            <div>
              <h1 className="font-display-italic text-[22px] min-[390px]:text-[24px] sm:text-[28px] lg:text-[34px] leading-tight uppercase text-[#161E2E] break-words">
                {car.title}, {car.year} Г.
              </h1>
              <p className="mt-1 text-[13px] text-[#8C92A2] uppercase tracking-wide break-words">
                {car.trim}
              </p>

              <div className="mt-3.5 flex flex-wrap gap-2">
                {quickTags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1.5 rounded-[8px] bg-[#F4F0F4] text-[12px] font-medium text-[#161E2E]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 rounded-[20px] bg-[#F4F0F4] p-5 sm:p-6">
              <div className="text-[22px] sm:text-[26px] font-semibold text-[#161E2E] leading-tight">
                от {car.priceFormatted}
              </div>
              <div className="text-[13px] text-[#6E7485] mt-1">
                Срок доставки — {car.deliveryDays}
              </div>

              <div className="mt-5 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleRequestMain}
                  className="flex-1 min-w-0 min-h-[48px] px-5 rounded-[12px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white text-[14px] sm:text-[15px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Оставить заявку
                </button>
                <SocialButtons variant="solid" showVk={false} size="md" />
              </div>
            </div>

            <div className="mt-4 rounded-[20px] bg-[#F4F0F4] p-5 sm:p-6">
              <h2 className="text-[16px] font-medium text-[#161E2E]">
                Характеристики автомобиля
              </h2>

              <dl className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5 text-[13px] sm:text-[14px]">
                {mainSpecs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-baseline justify-between gap-4 border-b border-[#E7E4EA]/70 pb-2 md:border-b-0 md:pb-0"
                  >
                    <dt className="text-[#8C92A2] shrink-0">{spec.label}:</dt>
                    <dd className="text-[#161E2E] font-medium text-right min-w-0 break-words">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-5 pt-4 border-t border-[#E7E4EA]">
                <button
                  type="button"
                  onClick={() => setExtraOpen((prev) => !prev)}
                  aria-expanded={extraOpen}
                  className="w-full min-h-[44px] flex items-center justify-between text-[15px] font-medium text-[#161E2E] cursor-pointer"
                >
                  <span>Дополнительные характеристики:</span>
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    className={`w-4 h-4 text-[#6E7485] shrink-0 transition-transform ${
                      extraOpen ? 'rotate-180' : ''
                    }`}
                  >
                    <path
                      d="m4 6 4 4 4-4"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                {extraOpen && (
                  <dl className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5 text-[13px] sm:text-[14px]">
                    {extraSpecs.map((spec) => (
                      <div
                        key={spec.label}
                        className="flex items-baseline justify-between gap-4 border-b border-[#E7E4EA]/70 pb-2 md:border-b-0 md:pb-0"
                      >
                        <dt className="text-[#8C92A2] shrink-0">
                          {spec.label}:
                        </dt>
                        <dd className="text-[#161E2E] font-medium text-right min-w-0 break-words">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Similar cars */}
        <section className="mt-12 sm:mt-16 pt-4">
          <h2 className="font-display-italic text-[24px] sm:text-[28px] lg:text-[34px] leading-tight uppercase text-[#161E2E]">
            ВАМ МОЖЕТ ПОНРАВИТЬСЯ
          </h2>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleSimilar.map((item) => (
              <CarCard
                key={item.id}
                car={item}
                onRequest={handleRequestSimilar}
              />
            ))}
          </div>

          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                setSimilarPage((prev) =>
                  prev > 0 ? prev - 1 : similarTotalPages - 1,
                )
              }
              aria-label="Предыдущие похожие авто"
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
              to={`/catalog?country=${car.country}`}
              className="h-[44px] w-full max-w-[420px] rounded-[12px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white text-[14px] font-medium transition-colors flex items-center justify-center"
            >
              Смотреть все
            </Link>

            <button
              type="button"
              onClick={() =>
                setSimilarPage((prev) =>
                  prev + 1 < similarTotalPages ? prev + 1 : 0,
                )
              }
              aria-label="Следующие похожие авто"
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
        </section>
      </div>

      <PhotoSliderModal
        isOpen={sliderOpen}
        images={car.gallery}
        activeIndex={safeIndex}
        title={car.title}
        priceFormatted={car.priceFormatted}
        onChangeIndex={setActiveIndex}
        onClose={() => setSliderOpen(false)}
        onRequest={() => {
          setSliderOpen(false)
          handleRequestMain()
        }}
      />
    </main>
  )
}
