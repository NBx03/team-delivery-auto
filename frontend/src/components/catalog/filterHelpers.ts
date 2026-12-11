import type { BodyTypeKey } from '../../data/cars'
import { CAR_TYPES } from '../../data/sections'
import { formatYearRangeLabel } from '../ui/YearWheelPicker'

export interface CatalogDraftFilters {
  brand: string
  model: string
  minPrice: string
  maxPrice: string
  minMileage: string
  maxMileage: string
  minYear: string
  maxYear: string
  minVolume: string
  maxVolume: string
  fuel: string
  transmission: string
  drive: string
  color: string
}

export const EMPTY_DRAFT_FILTERS: CatalogDraftFilters = {
  brand: '',
  model: '',
  minPrice: '',
  maxPrice: '',
  minMileage: '',
  maxMileage: '',
  minYear: '',
  maxYear: '',
  minVolume: '',
  maxVolume: '',
  fuel: '',
  transmission: '',
  drive: '',
  color: '',
}

export type FilterChipId =
  | 'bodyType'
  | 'brand'
  | 'model'
  | 'price'
  | 'year'
  | 'mileage'
  | 'volume'
  | 'fuel'
  | 'drive'
  | 'transmission'
  | 'color'

export interface ActiveFilterChip {
  id: FilterChipId
  label: string
}

function formatNumericText(raw: string): string {
  const num = Number(raw)
  return Number.isFinite(num) ? num.toLocaleString('ru-RU') : raw
}

function formatRangeChip(
  prefix: string,
  minRaw: string,
  maxRaw: string,
  unit: string,
  formatVal: (val: string) => string = (val) => val,
): string | null {
  if (!minRaw && !maxRaw) return null
  if (minRaw && maxRaw) {
    return `${prefix}: ${formatVal(minRaw)} – ${formatVal(maxRaw)} ${unit}`
  }
  if (minRaw) return `${prefix} от ${formatVal(minRaw)} ${unit}`
  return `${prefix} до ${formatVal(maxRaw)} ${unit}`
}

export function buildActiveFilterChips(
  filters: CatalogDraftFilters,
  activeType?: BodyTypeKey,
): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = []

  if (activeType) {
    const typeLabel =
      CAR_TYPES.find((item) => item.value === activeType)?.label ?? activeType
    chips.push({ id: 'bodyType', label: `Кузов: ${typeLabel}` })
  }

  if (filters.brand) {
    chips.push({ id: 'brand', label: `Марка: ${filters.brand}` })
  }
  if (filters.model) {
    chips.push({ id: 'model', label: `Модель: ${filters.model}` })
  }

  const priceLabel = formatRangeChip(
    'Цена',
    filters.minPrice,
    filters.maxPrice,
    '₽',
    formatNumericText,
  )
  if (priceLabel) {
    chips.push({ id: 'price', label: priceLabel })
  }

  const yearLabel = formatYearRangeLabel(filters.minYear, filters.maxYear)
  if (yearLabel) {
    chips.push({ id: 'year', label: `Год: ${yearLabel}` })
  }

  const mileageLabel = formatRangeChip(
    'Пробег',
    filters.minMileage,
    filters.maxMileage,
    'км',
    formatNumericText,
  )
  if (mileageLabel) {
    chips.push({ id: 'mileage', label: mileageLabel })
  }

  const volumeLabel = formatRangeChip(
    'Объём',
    filters.minVolume,
    filters.maxVolume,
    'л',
  )
  if (volumeLabel) {
    chips.push({ id: 'volume', label: volumeLabel })
  }

  if (filters.fuel) {
    chips.push({ id: 'fuel', label: `Топливо: ${filters.fuel}` })
  }
  if (filters.drive) {
    chips.push({ id: 'drive', label: `Привод: ${filters.drive}` })
  }
  if (filters.transmission) {
    chips.push({ id: 'transmission', label: `КПП: ${filters.transmission}` })
  }
  if (filters.color) {
    chips.push({ id: 'color', label: `Цвет: ${filters.color}` })
  }

  return chips
}

export function clearFilterChip(
  filters: CatalogDraftFilters,
  chipId: Exclude<FilterChipId, 'bodyType'>,
): CatalogDraftFilters {
  switch (chipId) {
    case 'brand':
      return { ...filters, brand: '', model: '' }
    case 'model':
      return { ...filters, model: '' }
    case 'price':
      return { ...filters, minPrice: '', maxPrice: '' }
    case 'year':
      return { ...filters, minYear: '', maxYear: '' }
    case 'mileage':
      return { ...filters, minMileage: '', maxMileage: '' }
    case 'volume':
      return { ...filters, minVolume: '', maxVolume: '' }
    case 'fuel':
      return { ...filters, fuel: '' }
    case 'drive':
      return { ...filters, drive: '' }
    case 'transmission':
      return { ...filters, transmission: '' }
    case 'color':
      return { ...filters, color: '' }
  }
}

export function updateDraftFilterField<K extends keyof CatalogDraftFilters>(
  draft: CatalogDraftFilters,
  key: K,
  value: CatalogDraftFilters[K],
): CatalogDraftFilters {
  if (key === 'brand') {
    return { ...draft, brand: value, model: '' }
  }
  if (key === 'minVolume' && value !== '' && draft.maxVolume !== '') {
    if (Number(value) > Number(draft.maxVolume)) {
      return { ...draft, minVolume: value, maxVolume: value }
    }
  }
  if (key === 'maxVolume' && value !== '' && draft.minVolume !== '') {
    if (Number(value) < Number(draft.minVolume)) {
      return { ...draft, minVolume: value, maxVolume: value }
    }
  }
  return { ...draft, [key]: value }
}

export function hasInvalidNumericRange(minRaw: string, maxRaw: string): boolean {
  if (!minRaw.trim() || !maxRaw.trim()) return false
  const minVal = Number(minRaw)
  const maxVal = Number(maxRaw)
  return Number.isFinite(minVal) && Number.isFinite(maxVal) && minVal > maxVal
}

function normalizeRangePair(
  minRaw: string,
  maxRaw: string,
): [string, string] {
  if (!minRaw.trim() || !maxRaw.trim()) return [minRaw, maxRaw]
  const minVal = Number(minRaw)
  const maxVal = Number(maxRaw)
  if (!Number.isFinite(minVal) || !Number.isFinite(maxVal)) {
    return [minRaw, maxRaw]
  }
  return minVal > maxVal ? [maxRaw, minRaw] : [minRaw, maxRaw]
}

export function normalizeFilterRanges(
  filters: CatalogDraftFilters,
): CatalogDraftFilters {
  const [minPrice, maxPrice] = normalizeRangePair(
    filters.minPrice,
    filters.maxPrice,
  )
  const [minMileage, maxMileage] = normalizeRangePair(
    filters.minMileage,
    filters.maxMileage,
  )
  const [minYear, maxYear] = normalizeRangePair(filters.minYear, filters.maxYear)
  const [minVolume, maxVolume] = normalizeRangePair(
    filters.minVolume,
    filters.maxVolume,
  )
  return {
    ...filters,
    minPrice,
    maxPrice,
    minMileage,
    maxMileage,
    minYear,
    maxYear,
    minVolume,
    maxVolume,
  }
}
