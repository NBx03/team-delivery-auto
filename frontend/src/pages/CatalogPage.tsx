import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { fetchCars, type CarFilterOptionsDto } from '../api'
import emptySearchImg from '../assets/images/empty-search.png'
import {
  CatalogFilterBar,
  EMPTY_DRAFT_FILTERS,
  type CatalogDraftFilters,
  type FilterChipId,
} from '../components/catalog/CatalogFilterBar'
import {
  clearFilterChip,
  normalizeFilterRanges,
} from '../components/catalog/filterHelpers'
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

  // Backend data state with silent fallback to local CARS
  const [apiCars, setApiCars] = useState<CarItem[]>([])
  const [apiTotal, setApiTotal] = useState<number>(0)
  const [apiPages, setApiPages] = useState<number>(1)
  const [apiFilters, setApiFilters] = useState<CarFilterOptionsDto | null>(null)
  const [countryPool, setCountryPool] = useState<CarItem[] | null>(null)
  const [isFallback, setIsFallback] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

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

  // Fetch country-scoped catalog once per country for cascading brand -> model & volume options
  useEffect(() => {
    const controller = new AbortController()
    fetchCars({ country, limit: 100 }, controller.signal)
      .then((res) => {
        setCountryPool(res.items)
        setApiFilters(res.filters)
      })
      .catch(() => {
        setCountryPool(null)
      })
    return () => controller.abort()
  }, [country])

  // Fetch paginated, filtered, sorted cars from backend
  useEffect(() => {
    const controller = new AbortController()
    const targetPage = currentPage + extraPages
    setIsLoading(true)

    fetchCars(
      {
        country,
        body_type: activeType,
        brand: applied.brand || undefined,
        model: applied.model || undefined,
        price_from: parseOptionalNumber(applied.minPrice),
        price_to: parseOptionalNumber(applied.maxPrice),
        mileage_from: parseOptionalNumber(applied.minMileage),
        mileage_to: parseOptionalNumber(applied.maxMileage),
        year_from: parseOptionalNumber(applied.minYear),
        year_to: parseOptionalNumber(applied.maxYear),
        volume_from: parseOptionalNumber(applied.minVolume),
        volume_to: parseOptionalNumber(applied.maxVolume),
        fuel: applied.fuel || undefined,
        transmission: applied.transmission || undefined,
        drive: applied.drive || undefined,
        color: applied.color || undefined,
        sort: sortBy,
        page: targetPage,
        limit: PAGE_SIZE,
      },
      controller.signal,
    )
      .then((res) => {
        setIsFallback(false)
        setApiTotal(res.total)
        setApiPages(res.pages)
        setApiFilters(res.filters)
        if (extraPages > 0) {
          setApiCars((prev) => {
            const seen = new Set(prev.map((c) => c.id))
            const merged = [...prev]
            for (const item of res.items) {
              if (!seen.has(item.id)) {
                merged.push(item)
              }
            }
            return merged
          })
        } else {
          setApiCars(res.items)
        }
        setIsLoading(false)
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        void err
        setIsFallback(true)
        setIsLoading(false)
      })

    return () => controller.abort()
  }, [country, activeType, applied, sortBy, currentPage, extraPages])

  const localCountryCars = useMemo(
    () => (country ? CARS.filter((car) => car.country === country) : CARS),
    [country],
  )

  const optionSourceCars = useMemo(
    () => (countryPool && !isFallback ? countryPool : localCountryCars),
    [countryPool, isFallback, localCountryCars],
  )

  const brandOptions = useMemo(() => {
    const unique = Array.from(
      new Set(optionSourceCars.map((c) => c.brand)),
    ).sort()
    return unique.map((b) => ({ value: b, label: b }))
  }, [optionSourceCars])

  const modelOptions = useMemo(() => {
    const scoped = draft.brand
      ? optionSourceCars.filter(
          (c) => c.brand.toLowerCase() === draft.brand.toLowerCase(),
        )
      : optionSourceCars
    const unique = Array.from(new Set(scoped.map((c) => c.model))).sort()
    return unique.map((m) => ({ value: m, label: m }))
  }, [optionSourceCars, draft.brand])

  const fuelOptions = useMemo(() => {
    const list =
      !isFallback && apiFilters && apiFilters.fuels.length > 0
        ? apiFilters.fuels
        : Array.from(new Set(optionSourceCars.map((c) => c.fuel)))
    return list.map((f) => ({ value: f, label: f }))
  }, [isFallback, apiFilters, optionSourceCars])

  const driveOptions = useMemo(() => {
    const list =
      !isFallback && apiFilters && apiFilters.drives.length > 0
        ? apiFilters.drives
        : Array.from(new Set(optionSourceCars.map((c) => c.drive)))
    return list.map((d) => ({ value: d, label: d }))
  }, [isFallback, apiFilters, optionSourceCars])

  const transmissionOptions = useMemo(() => {
    const list =
      !isFallback && apiFilters && apiFilters.transmissions.length > 0
        ? apiFilters.transmissions
        : Array.from(new Set(optionSourceCars.map((c) => c.transmission)))
    return list.map((t) => ({ value: t, label: t }))
  }, [isFallback, apiFilters, optionSourceCars])

  const colorOptions = useMemo(() => {
    const list =
      !isFallback && apiFilters && apiFilters.colors.length > 0
        ? apiFilters.colors
        : Array.from(new Set(optionSourceCars.map((c) => c.color))).sort()
    return list.map((c) => ({ value: c, label: c }))
  }, [isFallback, apiFilters, optionSourceCars])

  const volumeOptions = useMemo(() => {
    const source = countryPool && !isFallback ? countryPool : CARS
    const unique = Array.from(
      new Set(
        source.filter((c) => c.engineVolumeL > 0).map((c) => c.engineVolumeL),
      ),
    ).sort((a, b) => a - b)
    return unique.map((v) => ({ value: String(v), label: `${v.toFixed(1)} л` }))
  }, [countryPool, isFallback])

  // Client-side fallback computation
  const localFilteredCars = useMemo(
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

  const localSortedCars = useMemo(
    () => sortCars(localFilteredCars, sortBy),
    [localFilteredCars, sortBy],
  )

  const totalCount = isFallback ? localSortedCars.length : apiTotal
  const totalPages = isFallback
    ? Math.max(1, Math.ceil(localSortedCars.length / PAGE_SIZE))
    : Math.max(1, apiPages)
  const safePage = Math.min(currentPage, totalPages)

  const visibleCars = useMemo(() => {
    if (!isFallback) return apiCars
    const startIndex = (safePage - 1) * PAGE_SIZE
    const endIndex = (safePage + extraPages) * PAGE_SIZE
    return localSortedCars.slice(startIndex, endIndex)
  }, [isFallback, apiCars, localSortedCars, safePage, extraPages])

  const loadedPage = Math.min(totalPages, safePage + extraPages)

  const hasMore = isFallback
    ? loadedPage * PAGE_SIZE < localSortedCars.length
    : loadedPage < totalPages && visibleCars.length < totalCount

  const handleApplyFilters = () => {
    const normalized = normalizeFilterRanges(draft)
    setDraft(normalized)
    setApplied(normalized)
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

  const handleRemoveChip = (chipId: FilterChipId) => {
    if (chipId === 'bodyType') {
      setActiveType(undefined)
    } else {
      setDraft((prev) => clearFilterChip(prev, chipId))
      setApplied((prev) => clearFilterChip(prev, chipId))
    }
    setCurrentPage(1)
    setExtraPages(0)
  }

  const handleSortChange = (nextSort: SortOptionKey) => {
    setSortBy(nextSort)
    setCurrentPage(1)
    setExtraPages(0)
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    setExtraPages(0)
    gridRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  const handleNextPage = () => {
    setExtraPages(0)
    setCurrentPage(Math.min(totalPages, loadedPage + 1))
    gridRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  const handleRequestCar = (car: CarItem) => {
    openModal({
      subject: `${car.title} (${car.year}, ${car.priceFormatted})`,
      source: 'car_card',
      carId: car.numericId,
      carTitle: car.title,
    })
  }

  const pageTitle = country
    ? COUNTRY_META[country].catalogTitle.toUpperCase()
    : 'КАТАЛОГ АВТО'

  const showEmptyState = !isLoading && totalCount === 0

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
          applied={applied}
          activeType={activeType}
          sortBy={sortBy}
          onSortChange={handleSortChange}
          onChange={setDraft}
          onApply={handleApplyFilters}
          onReset={handleResetFilters}
          onRemoveChip={handleRemoveChip}
          brandOptions={brandOptions}
          modelOptions={modelOptions}
          fuelOptions={fuelOptions}
          driveOptions={driveOptions}
          transmissionOptions={transmissionOptions}
          colorOptions={colorOptions}
          volumeOptions={volumeOptions}
        />

        {showEmptyState ? (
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
          <div ref={gridRef} className="mt-5 lg:mt-7">
            <div className="hidden lg:flex items-center justify-between gap-4">
              <SelectField
                placeholder="Сортировка"
                value={sortBy}
                onChange={(v) => handleSortChange(v as SortOptionKey)}
                options={SORT_OPTIONS}
                showResetOption={false}
                className="w-[205px]"
                buttonClassName="h-[38px] px-4 rounded-[10px] bg-[#F4F0F4] border border-transparent hover:bg-[#EAE5EC]"
              />
            </div>

            {isLoading && visibleCars.length === 0 ? (
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {Array.from({ length: PAGE_SIZE }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-[340px] rounded-[20px] bg-[#F4F0F4] animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <div
                className={`mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 transition-opacity ${
                  isLoading ? 'opacity-60' : 'opacity-100'
                }`}
              >
                {visibleCars.map((car) => (
                  <CarCard
                    key={car.id}
                    car={car}
                    variant="catalog"
                    onRequest={handleRequestCar}
                  />
                ))}
              </div>
            )}

            {(hasMore || totalPages > 1 || visibleCars.length > 0) && (
              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                <div>
                  {hasMore ? (
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() => setExtraPages((prev) => prev + 1)}
                      className="w-full sm:w-auto h-[42px] px-7 rounded-[12px] bg-[#0D3EA8] hover:bg-[#0B3490] disabled:opacity-60 text-white text-[14px] font-medium transition-colors cursor-pointer"
                    >
                      Показать ещё
                    </button>
                  ) : (
                    visibleCars.length > 0 && (
                      <span className="text-[13px] text-[#6E7485]">
                        Показано {visibleCars.length} из {totalCount}
                      </span>
                    )
                  )}
                </div>

                {totalPages > 1 && (
                  <nav
                    aria-label="Пагинация"
                    className="flex flex-wrap items-center justify-center sm:justify-end gap-1"
                  >
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (page) => {
                        const active = page === loadedPage
                        const inLoadedRange =
                          page >= safePage && page < loadedPage
                        return (
                          <button
                            key={page}
                            type="button"
                            onClick={() => handlePageChange(page)}
                            aria-current={active ? 'page' : undefined}
                            className={`w-11 h-11 sm:w-9 sm:h-9 rounded-[8px] text-[13px] font-medium transition-all duration-200 cursor-pointer ${
                              active
                                ? 'bg-[#0D3EA8] text-white'
                                : inLoadedRange
                                  ? 'bg-[#0D3EA8]/12 text-[#0D3EA8] hover:bg-[#0D3EA8]/20'
                                  : 'text-[#6E7485] hover:bg-[#F4F0F4] hover:text-[#161E2E]'
                            }`}
                          >
                            {page}
                          </button>
                        )
                      },
                    )}

                    <button
                      type="button"
                      onClick={handleNextPage}
                      disabled={loadedPage >= totalPages || isLoading}
                      className="h-11 sm:h-9 px-3 rounded-[8px] text-[13px] font-medium text-[#6E7485] hover:bg-[#F4F0F4] hover:text-[#161E2E] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer ml-1"
                    >
                      Следующая
                    </button>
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
