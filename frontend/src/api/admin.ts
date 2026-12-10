import type { BodyTypeKey, CountryKey } from '../data/cars'
import {
  API_BASE_URL,
  ApiError,
  apiRequest,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
  type ApiRequestOptions,
} from './client'
import type {
  BackendCarDto,
  CarListResponseDto,
  ContentPublicResponseDto,
  LeadSource,
  LeadStatus,
} from './public'

export interface TokenResponseDto {
  access_token: string
  token_type: string
  expires_in: number
}

export interface AdminUserDto {
  username: string
  role: string
}

export interface LeadDto {
  id: number
  name: string
  phone: string
  message: string | null
  source: LeadSource
  car_id: number | null
  car_title: string | null
  status: LeadStatus
  ip_address: string | null
  created_at: string
}

export interface LeadListResponseDto {
  items: LeadDto[]
  total: number
  page: number
  limit: number
}

export interface DeleteResponseDto {
  deleted: boolean
  id: number
}

export interface UploadResponseDto {
  url: string
}

export interface CarPayload {
  slug?: string | null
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
}

export interface FetchAdminLeadsParams {
  status?: LeadStatus
  source?: LeadSource
  page?: number
  limit?: number
}

type UnauthorizedListener = () => void
let unauthorizedListener: UnauthorizedListener | null = null

export function setOnAdminUnauthorized(
  listener: UnauthorizedListener | null,
): void {
  unauthorizedListener = listener
}

function handleUnauthorized(): void {
  clearStoredToken()
  if (unauthorizedListener) {
    unauthorizedListener()
  }
}

async function adminRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  try {
    return await apiRequest<T>(path, { ...options, auth: true })
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      handleUnauthorized()
    }
    throw error
  }
}

export async function loginAdmin(
  username: string,
  password: string,
): Promise<TokenResponseDto> {
  const result = await apiRequest<TokenResponseDto>('/api/auth/login', {
    method: 'POST',
    body: { username, password },
  })
  setStoredToken(result.access_token)
  return result
}

export async function getAdminMe(): Promise<AdminUserDto> {
  return adminRequest<AdminUserDto>('/api/auth/me')
}

export function logoutAdmin(): void {
  clearStoredToken()
}

export async function fetchAdminLeads(
  params: FetchAdminLeadsParams = {},
): Promise<LeadListResponseDto> {
  const search = new URLSearchParams()
  if (params.status) search.set('status', params.status)
  if (params.source) search.set('source', params.source)
  if (params.page !== undefined) search.set('page', String(params.page))
  if (params.limit !== undefined) search.set('limit', String(params.limit))
  const qs = search.toString()
  return adminRequest<LeadListResponseDto>(
    qs ? `/api/admin/leads?${qs}` : '/api/admin/leads',
  )
}

export async function updateLeadStatus(
  leadId: number,
  status: LeadStatus,
): Promise<LeadDto> {
  return adminRequest<LeadDto>(`/api/admin/leads/${leadId}`, {
    method: 'PATCH',
    body: { status },
  })
}

export async function deleteAdminLead(
  leadId: number,
): Promise<DeleteResponseDto> {
  return adminRequest<DeleteResponseDto>(`/api/admin/leads/${leadId}`, {
    method: 'DELETE',
  })
}

export async function exportLeadsCsv(): Promise<void> {
  const token = getStoredToken()
  const base = API_BASE_URL ? `${API_BASE_URL}/api/admin/leads/export` : '/api/admin/leads/export'
  const response = await fetch(base, {
    method: 'GET',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })

  if (response.status === 401) {
    handleUnauthorized()
    throw new ApiError(401, 'Сессия истекла. Войдите снова.')
  }
  if (!response.ok) {
    throw new ApiError(response.status, 'Не удалось выгрузить CSV')
  }

  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'leads.csv'
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export async function fetchAdminCars(): Promise<BackendCarDto[]> {
  const data = await adminRequest<CarListResponseDto>('/api/cars?limit=100')
  return data.items
}

export async function createAdminCar(
  payload: CarPayload,
): Promise<BackendCarDto> {
  return adminRequest<BackendCarDto>('/api/admin/cars', {
    method: 'POST',
    body: payload,
  })
}

export async function updateAdminCar(
  carId: number,
  payload: Partial<CarPayload>,
): Promise<BackendCarDto> {
  return adminRequest<BackendCarDto>(`/api/admin/cars/${carId}`, {
    method: 'PUT',
    body: payload,
  })
}

export async function deleteAdminCar(
  carId: number,
): Promise<DeleteResponseDto> {
  return adminRequest<DeleteResponseDto>(`/api/admin/cars/${carId}`, {
    method: 'DELETE',
  })
}

export async function uploadAdminImage(file: File): Promise<UploadResponseDto> {
  const formData = new FormData()
  formData.append('file', file)
  return adminRequest<UploadResponseDto>('/api/admin/upload', {
    method: 'POST',
    body: formData,
    timeoutMs: 20000,
  })
}

export async function fetchAdminContent(): Promise<ContentPublicResponseDto> {
  return adminRequest<ContentPublicResponseDto>('/api/content')
}

export async function updateAdminContent(
  items: Record<string, string>,
): Promise<ContentPublicResponseDto> {
  return adminRequest<ContentPublicResponseDto>('/api/admin/content', {
    method: 'PUT',
    body: { items },
  })
}
