import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import emptySearchImg from '../assets/images/empty-search.png'
import {
  CatalogFilterBar,
  EMPTY_DRAFT_FILTERS,
  type CatalogDraftFilters,
} from '../components/catalog/CatalogFilterBar'
import { useSiteLayout } from '../components/layout/SiteLayout'
import { CarCard } from '../components/ui/CarCard'
import { SelectField } from '../components/ui/SelectField'
import {
  CARS,
  COUNTRY_META,
  SORT_OPTIONS,
  filterCars,
  sortCars,
  type BodyTypeKey,
  type CarItem,
  type CountryKey,
  type DriveType,
  type FuelType,
  type SortOptionKey,
  type TransmissionType,
} from '../data/cars'

const VALID_COUNTRIES: CountryKey[] = ['japan', 'china', 'korea']
const VALID_TYPES: BodyTypeKey[] = ['sedan', 'suv', 'minivan', 'hybrid', 'special']
const PAGE_SIZE = 6

function parseOptionalNumber(raw: string): number | undefined {
  if (!raw.trim()) return undefined
  const num = Number(raw)
  return Number.isFinite(num) ? num : undefined
}

function getDraftFromSearch(searchParams: URLSearchParams): CatalogDraftFilters {
  return {
    ...EMPTY_DRAFT_FILTERS,
    brand: searchParams.get('brand') ?? '',
    maxPrice: searchParams.get('maxPrice') ?? '',
  }
}

export function CatalogPage() {
  const { openModal } = useSiteLayout()
  const [searchParams, setSearchParams] = useSearchParams()
  const gridRef = useRef<HTMLDivElement>(null)

  const rawCountry = searchParams.get('country')
  const country = VALID_COUNTRIES.includes(rawCountry as CountryKey)
    ? (rawCountry as CountryKey)
    : undefined

  const rawType = searchParams.get('type')
  const bodyType = VALID_TYPES.includes(rawType as BodyTypeKey)
    ? (rawType as BodyTypeKey)
    : undefined

  const [draft, setDraft] = useState<CatalogDraftFilters>(() =>
    getDraftFromSearch(searchParams),
  )
  const [applied, setApplied] = useState<CatalogDraftFilters>(() =>
    getDraftFromSearch(searchParams),
  )
  const [activeType, setActiveType] = useState<BodyTypeKey | undefined>(bodyType)
  const [sortBy, setSortBy] = useState<SortOptionKey>('price_asc')
  const [currentPage, setCurrentPage] = useState(1)
  const [extraPages, setExtraPages] = useState(0)

  const searchKey = searchParams.toString()
  useEffect(() => {
    const parsed = new URLSearchParams(searchKey)
    const nextDraft = getDraftFromSearch(parsed)
    const rawT = parsed.get('type')
    const nextType = VALID_TYPES.includes(rawT as BodyTypeKey)
      ? (rawT as BodyTypeKey)
      : undefined
    setDraft(nextDraft)
    setApplied(nextDraft)
    setActiveType(nextType)
    setCurrentPage(1)
    setExtraPages(0)
  }, [searchKey])

  const countryCars = useMemo(
    () => (country ? CARS.filter((car) => car.country === country) : CARS),
    [country],
  )

  const brandOptions = useMemo(() => {
    const unique = Array.from(new Set(countryCars.map((c) => c.brand))).sort()
    return unique.map((b) => ({ value: b, label: b }))
  }, [countryCars])

  const modelOptions = useMemo(() => {
    const scoped = draft.brand
      ? countryCars.filter((c) => c.brand === draft.brand)
      : countryCars
    const unique = Array.from(new Set(scoped.map((c) => c.model))).sort()
    return unique.map((m) => ({ value: m, label: m }))
  }, [countryCars, draft.brand])

  const fuelOptions = useMemo(() => {
    const unique = Array.from(new Set(countryCars.map((c) => c.fuel)))
    return unique.map((f) => ({ value: f, label: f }))
  }, [countryCars])

  const driveOptions = useMemo(() => {
    const unique = Array.from(new Set(countryCars.map((c) => c.drive)))
    return unique.map((d) => ({ value: d, label: d }))
  }, [countryCars])

  const transmissionOptions = useMemo(() => {
    const unique = Array.from(new Set(countryCars.map((c) => c.transmission)))
    return unique.map((t) => ({ value: t, label: t }))
  }, [countryCars])

  const colorOptions = useMemo(() => {
    const unique = Array.from(new Set(countryCars.map((c) => c.color))).sort()
    return unique.map((c) => ({ value: c, label: c }))
  }, [countryCars])

  const yearOptions = useMemo(() => {
    const unique = Array.from(new Set(CARS.map((c) => c.year))).sort(
      (a, b) => b - a,
    )
    return unique.map((y) => ({ value: String(y), label: String(y) }))
  }, [])

  const volumeOptions = useMemo(() => {
    const unique = Array.from(
      new Set(CARS.filter((c) => c.engineVolumeL > 0).map((c) => c.engineVolumeL)),
    ).sort((a, b) => a - b)
    return unique.map((v) => ({ value: String(v), label: `${v.toFixed(1)} л` }))
  }, [])

  const filteredCars = useMemo(
    () =>
      filterCars({
        country,
        type: activeType,
        brand: applied.brand || undefined,
        model: applied.model || undefined,
        minPrice: parseOptionalNumber(applied.minPrice),
        maxPrice: parseOptionalNumber(applied.maxPrice),
        minMileage: parseOptionalNumber(applied.minMileage),
        maxMileage: parseOptionalNumber(applied.maxMileage),
        minYear: parseOptionalNumber(applied.minYear),
        maxYear: parseOptionalNumber(applied.maxYear),
        minVolume: parseOptionalNumber(applied.minVolume),
        maxVolume: parseOptionalNumber(applied.maxVolume),
        fuel: (applied.fuel || undefined) as FuelType | undefined,
        transmission: (applied.transmission || undefined) as
          | TransmissionType
          | undefined,
        drive: (applied.drive || undefined) as DriveType | undefined,
        color: applied.color || undefined,
      }),
    [country, activeType, applied],
  )

  const sortedCars = useMemo(
    () => sortCars(filteredCars, sortBy),
    [filteredCars, sortBy],
  )

  const totalPages = Math.max(1, Math.ceil(sortedCars.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const startIndex = (safePage - 1) * PAGE_SIZE
  const endIndex = (safePage + extraPages) * PAGE_SIZE
  const visibleCars = sortedCars.slice(startIndex, endIndex)
  const hasMore = endIndex < sortedCars.length

  const handleApplyFilters = () => {
    setApplied(draft)
    setCurrentPage(1)
    setExtraPages(0)
  }

  const handleResetFilters = () => {
    setDraft(EMPTY_DRAFT_FILTERS)
    setApplied(EMPTY_DRAFT_FILTERS)
    setActiveType(undefined)
    setCurrentPage(1)
    setExtraPages(0)
    if (country) {
      setSearchParams({ country })
    } else {
      setSearchParams({})
    }
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    setExtraPages(0)
    gridRef.current?.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' })
  }

  const handleNextPage = () => {
    setExtraPages(0)
    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
    gridRef.current?.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' })
  }

  const handleRequestCar = (car: CarItem) => {
    openModal(`${car.title} (${car.year}, ${car.priceFormatted})`)
  }

  const pageTitle = country
    ? COUNTRY_META[country].catalogTitle.toUpperCase()
    : 'КАТАЛОГ АВТО'

  return (
    <main className="py-8 md:py-10 pb-20 bg-white">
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
          {country && (
            <>
              <span>/</span>
              <span className="text-[#161E2E]">
                {COUNTRY_META[country].catalogTitle}
              </span>
            </>
          )}
        </nav>

        <h1 className="mt-3 font-display-italic text-[26px] sm:text-[32px] lg:text-[38px] leading-tight uppercase text-[#161E2E]">
          {pageTitle}
        </h1>

        <CatalogFilterBar
          draft={draft}
          onChange={setDraft}
          onApply={handleApplyFilters}
          onReset={handleResetFilters}
          brandOptions={brandOptions}
          modelOptions={modelOptions}
          fuelOptions={fuelOptions}
          driveOptions={driveOptions}
          transmissionOptions={transmissionOptions}
          colorOptions={colorOptions}
          yearOptions={yearOptions}
          volumeOptions={volumeOptions}
        />

        {sortedCars.length === 0 ? (
          <div className="py-16 md:py-24 text-center max-w-[540px] mx-auto">
            <img
              src={emptySearchImg}
              alt=""
              aria-hidden="true"
              className="w-[96px] h-[96px] mx-auto object-contain"
            />
            <p className="mt-5 text-[15px] leading-relaxed text-[#161E2E]">
              К сожалению, по заданным параметрам ничего не найдено.
              <br />
              Попробуйте изменить условия поиска.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-6 h-[42px] px-7 rounded-[12px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white text-[14px] font-medium transition-colors cursor-pointer"
            >
              Сбросить фильтры
            </button>
          </div>
        ) : (
          <div ref={gridRef} className="mt-7">
            <div className="flex items-center justify-between gap-4">
              <SelectField
                placeholder="Сортировка"
                value={sortBy}
                onChange={(v) => {
                  setSortBy(v as SortOptionKey)
                  setCurrentPage(1)
                  setExtraPages(0)
                }}
                options={SORT_OPTIONS}
                showResetOption={false}
                className="w-full sm:w-[205px]"
                buttonClassName="h-[38px] px-4 rounded-[10px] bg-[#F4F0F4] border border-transparent hover:bg-[#EAE5EC]"
              />
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {visibleCars.map((car) => (
                <CarCard
                  key={car.id}
                  car={car}
                  variant="catalog"
                  onRequest={handleRequestCar}
                />
              ))}
            </div>

            {(hasMore || totalPages > 1) && (
              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                <div>
                  {hasMore && (
                    <button
                      type="button"
                      onClick={() => setExtraPages((prev) => prev + 1)}
                      className="w-full sm:w-auto h-[42px] px-7 rounded-[12px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white text-[14px] font-medium transition-colors cursor-pointer"
                    >
                      Показать ещё
                    </button>
                  )}
                </div>

                {totalPages > 1 && (
                  <nav
                    aria-label="Пагинация"
                    className="flex flex-wrap items-center justify-center sm:justify-end gap-1"
                  >
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (page) => {
                        const active = page === safePage
                        return (
                          <button
                            key={page}
                            type="button"
                            onClick={() => handlePageChange(page)}
                            aria-current={active ? 'page' : undefined}
                            className={`w-9 h-9 rounded-[8px] text-[13px] font-medium transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#0D3EA8] text-white'
                                : 'text-[#6E7485] hover:bg-[#F4F0F4] hover:text-[#161E2E]'
                            }`}
                          >
                            {page}
                          </button>
                        )
                      },
                    )}

                    {safePage < totalPages && (
                      <button
                        type="button"
                        onClick={handleNextPage}
                        className="h-9 px-3 rounded-[8px] text-[13px] font-medium text-[#6E7485] hover:bg-[#F4F0F4] hover:text-[#161E2E] transition-colors cursor-pointer ml-1"
                      >
                        Следующая
                      </button>
                    )}
                  </nav>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  )
}
