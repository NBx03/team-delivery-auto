import type {
  BodyTypeKey,
  CarItem,
  CountryKey,
  DriveType,
  FuelType,
  SortOptionKey,
  TransmissionType,
} from '../data/cars'
import { apiRequest, resolveMediaUrl } from './client'

export type LeadSource = 'hero' | 'modal' | 'contacts' | 'car_card'
export type LeadStatus = 'new' | 'in_progress' | 'processed'

export interface BackendCarDto {
  id: number
  slug: string
  title: string
  brand: string
  model: string
  country: CountryKey
  trim: string
  body_type: BodyTypeKey
  price: number
  year: number
  mileage: number
  engine_volume: number
  power_hp: number
  fuel: string
  transmission: string
  drive: string
  color: string
  steering: string
  source: string
  delivery_days: string
  rating: string
  is_popular: boolean
  images: string[]
  created_at: string
}

export interface CarFilterOptionsDto {
  countries: string[]
  brands: string[]
  models: string[]
  fuels: string[]
  drives: string[]
  transmissions: string[]
  colors: string[]
  price_min: number | null
  price_max: number | null
  year_min: number | null
  year_max: number | null
  mileage_min: number | null
  mileage_max: number | null
  volume_min: number | null
  volume_max: number | null
}

export interface CarListResponseDto {
  items: BackendCarDto[]
  total: number
  page: number
  limit: number
  pages: number
  filters: CarFilterOptionsDto
}

export interface FetchCarsParams {
  country?: CountryKey
  brand?: string
  model?: string
  body_type?: BodyTypeKey
  price_from?: number
  price_to?: number
  year_from?: number
  year_to?: number
  mileage_from?: number
  mileage_to?: number
  volume_from?: number
  volume_to?: number
  fuel?: string
  drive?: string
  transmission?: string
  color?: string
  is_popular?: boolean
  sort?: SortOptionKey
  page?: number
  limit?: number
}

export interface FetchCarsResult {
  items: CarItem[]
  total: number
  page: number
  limit: number
  pages: number
  filters: CarFilterOptionsDto
}

export interface SiteContentItemDto {
  key: string
  value: string
  section: string
  label: string
  updated_at: string
}

export interface ContentPublicResponseDto {
  values: Record<string, string>
  items: SiteContentItemDto[]
}

export interface LeadCreatePayload {
  name: string
  phone: string
  message?: string
  source: LeadSource
  car_id?: number
  car_title?: string
  website?: string
}

export interface LeadPublicResponseDto {
  id: number | null
  status: LeadStatus
  detail: string
}

export function mapBackendCarToCarItem(dto: BackendCarDto): CarItem {
  const gallery = dto.images.map(resolveMediaUrl)
  const steering: CarItem['steering'] =
    dto.steering === 'Левый руль' ? 'Левый руль' : 'Правый руль'

  return {
    id: dto.slug || String(dto.id),
    numericId: dto.id,
    country: dto.country,
    brand: dto.brand,
    model: dto.model,
    title: dto.title,
    trim: dto.trim,
    bodyType: dto.body_type,
    year: dto.year,
    fuel: dto.fuel as FuelType,
    mileageKm: dto.mileage,
    mileage: `${dto.mileage.toLocaleString('ru-RU')} км`,
    engineVolumeL: dto.engine_volume,
    engineVolumeLabel:
      dto.engine_volume > 0 ? `${dto.engine_volume.toFixed(1)} л` : 'Электро',
    powerHp: dto.power_hp,
    transmission: dto.transmission as TransmissionType,
    drive: dto.drive as DriveType,
    color: dto.color,
    steering,
    source: dto.source,
    deliveryDays: dto.delivery_days,
    price: dto.price,
    priceFormatted: `${dto.price.toLocaleString('ru-RU')} ₽`,
    rating: dto.rating,
    isPopular: dto.is_popular,
    image: gallery[0] ?? '',
    gallery,
  }
}

export async function fetchCars(
  params: FetchCarsParams = {},
  signal?: AbortSignal,
): Promise<FetchCarsResult> {
  const search = new URLSearchParams()

  const entries: Array<[string, string | number | boolean | undefined]> = [
    ['country', params.country],
    ['brand', params.brand],
    ['model', params.model],
    ['body_type', params.body_type],
    ['price_from', params.price_from],
    ['price_to', params.price_to],
    ['year_from', params.year_from],
    ['year_to', params.year_to],
    ['mileage_from', params.mileage_from],
    ['mileage_to', params.mileage_to],
    ['volume_from', params.volume_from],
    ['volume_to', params.volume_to],
    ['fuel', params.fuel],
    ['drive', params.drive],
    ['transmission', params.transmission],
    ['color', params.color],
    ['is_popular', params.is_popular],
    ['sort', params.sort],
    ['page', params.page],
    ['limit', params.limit],
  ]

  for (const [key, value] of entries) {
    if (value !== undefined && value !== '') {
      search.set(key, String(value))
    }
  }

  const query = search.toString()
  const path = query ? `/api/cars?${query}` : '/api/cars'
  const data = await apiRequest<CarListResponseDto>(path, { signal })

  return {
    items: data.items.map(mapBackendCarToCarItem),
    total: data.total,
    page: data.page,
    limit: data.limit,
    pages: data.pages,
    filters: data.filters,
  }
}

export async function fetchCarById(
  id: string,
  signal?: AbortSignal,
): Promise<CarItem> {
  const data = await apiRequest<BackendCarDto>(
    `/api/cars/${encodeURIComponent(id)}`,
    { signal },
  )
  return mapBackendCarToCarItem(data)
}

export async function fetchSiteContent(
  signal?: AbortSignal,
): Promise<ContentPublicResponseDto> {
  return apiRequest<ContentPublicResponseDto>('/api/content', { signal })
}

export async function submitLead(
  payload: LeadCreatePayload,
  signal?: AbortSignal,
): Promise<LeadPublicResponseDto> {
  return apiRequest<LeadPublicResponseDto>('/api/leads', {
    method: 'POST',
    body: payload,
    signal,
  })
}
