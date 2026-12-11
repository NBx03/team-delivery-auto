import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  deleteAdminCar,
  fetchAdminCars,
  updateAdminCar,
} from '../../api/admin'
import { ApiError, resolveMediaUrl } from '../../api/client'
import type { BackendCarDto } from '../../api/public'
import type { CountryKey } from '../../data/cars'
import { CarFormModal } from './CarFormModal'

type CountryFilter = 'all' | CountryKey

const COUNTRY_LABELS: Record<CountryKey, string> = {
  japan: 'Япония',
  china: 'Китай',
  korea: 'Корея',
}

const COUNTRY_TABS: Array<{ value: CountryFilter; label: string }> = [
  { value: 'all', label: 'Все страны' },
  { value: 'japan', label: 'Япония' },
  { value: 'china', label: 'Китай' },
  { value: 'korea', label: 'Корея' },
]

export function CarsTab() {
  const [cars, setCars] = useState<BackendCarDto[]>([])
  const [countryFilter, setCountryFilter] = useState<CountryFilter>('all')
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null)
  const [modalCar, setModalCar] = useState<BackendCarDto | null | undefined>(
    undefined,
  )
  const [error, setError] = useState<string | null>(null)

  const loadCars = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const list = await fetchAdminCars()
      setCars(list)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.detail
          : 'Не удалось загрузить автомобили',
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadCars()
  }, [loadCars])

  const filteredCars = useMemo(() => {
    const q = search.trim().toLowerCase()
    return cars.filter((car) => {
      if (countryFilter !== 'all' && car.country !== countryFilter) {
        return false
      }
      if (
        q &&
        !car.title.toLowerCase().includes(q) &&
        !car.brand.toLowerCase().includes(q) &&
        !car.model.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [cars, countryFilter, search])

  const handleTogglePopular = async (car: BackendCarDto) => {
    setBusyId(car.id)
    setError(null)
    try {
      const updated = await updateAdminCar(car.id, {
        is_popular: !car.is_popular,
      })
      setCars((prev) =>
        prev.map((item) => (item.id === car.id ? updated : item)),
      )
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : 'Не удалось обновить статус',
      )
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (carId: number) => {
    setBusyId(carId)
    setError(null)
    try {
      await deleteAdminCar(carId)
      setCars((prev) => prev.filter((item) => item.id !== carId))
      setConfirmDeleteId(null)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : 'Не удалось удалить автомобиль',
      )
    } finally {
      setBusyId(null)
    }
  }

  const handleSaved = (saved: BackendCarDto, isNew: boolean) => {
    if (isNew) {
      setCars((prev) => [saved, ...prev])
    } else {
      setCars((prev) =>
        prev.map((item) => (item.id === saved.id ? saved : item)),
      )
    }
    setModalCar(undefined)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {COUNTRY_TABS.map((tab) => {
            const active = countryFilter === tab.value
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setCountryFilter(tab.value)}
                className={`shrink-0 h-[40px] sm:h-[34px] px-3.5 rounded-[8px] text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#0D3EA8] text-white'
                    : 'bg-white border border-[#E5E7EB] text-[#6E7485] hover:text-[#161E2E]'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по названию..."
            className="h-[44px] sm:h-[38px] px-3.5 rounded-[10px] border border-[#D1D5DB] bg-white text-base sm:text-[13px] text-[#161E2E] placeholder:text-[#9CA3AF] focus:border-[#0D3EA8] outline-none w-full sm:w-[220px]"
          />
          <button
            type="button"
            onClick={() => setModalCar(null)}
            className="h-[44px] sm:h-[38px] px-4 rounded-[10px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap w-full sm:w-auto"
          >
            + Добавить авто
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-[10px] bg-red-50 border border-red-200 px-4 py-3 text-[13px] text-red-700"
        >
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-10 text-center text-[14px] text-[#6E7485]">
          Загрузка автомобилей...
        </div>
      ) : filteredCars.length === 0 ? (
        <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-10 text-center text-[14px] text-[#6E7485]">
          Автомобили не найдены.
        </div>
      ) : (
        <>
          {/* Desktop / tablet table */}
          <div className="hidden md:block bg-white border border-[#E5E7EB] rounded-[14px] overflow-x-auto">
            <table className="w-full min-w-[780px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-[12px] font-medium text-[#6E7485]">
                  <th className="py-3 px-3">Автомобиль</th>
                  <th className="py-3 px-3">Страна</th>
                  <th className="py-3 px-3">Год</th>
                  <th className="py-3 px-3">Пробег</th>
                  <th className="py-3 px-3">Цена</th>
                  <th className="py-3 px-3">На главной</th>
                  <th className="py-3 px-3 text-right">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB] text-[13px]">
                {filteredCars.map((car) => (
                  <tr key={car.id} className="hover:bg-[#FAFAFB]">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-14 h-10 rounded-[8px] bg-[#F3F4F6] overflow-hidden shrink-0 border border-[#E5E7EB]">
                          {car.images[0] ? (
                            <img
                              src={resolveMediaUrl(car.images[0])}
                              alt={car.title}
                              className="w-full h-full object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0 max-w-[260px]">
                          <div className="font-medium text-[#161E2E] truncate">
                            {car.title}
                          </div>
                          <div className="text-[12px] text-[#6E7485] truncate">
                            {car.trim || `${car.brand} ${car.model}`}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap text-[#6E7485]">
                      {COUNTRY_LABELS[car.country] ?? car.country}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap text-[#161E2E]">
                      {car.year}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap text-[#6E7485]">
                      {car.mileage.toLocaleString('ru-RU')} км
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap font-medium text-[#161E2E]">
                      {car.price.toLocaleString('ru-RU')} ₽
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        disabled={busyId === car.id}
                        onClick={() => void handleTogglePopular(car)}
                        className={`h-[28px] px-2.5 rounded-[7px] border text-[12px] font-medium transition-colors cursor-pointer ${
                          car.is_popular
                            ? 'border-blue-200 bg-blue-50 text-[#0D3EA8]'
                            : 'border-[#E5E7EB] bg-white text-[#6E7485]'
                        }`}
                      >
                        {car.is_popular ? 'Популярное' : 'Скрыто'}
                      </button>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap text-right">
                      {confirmDeleteId === car.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busyId === car.id}
                            onClick={() => void handleDelete(car.id)}
                            className="h-[30px] px-2.5 rounded-[6px] bg-red-600 hover:bg-red-700 text-white text-[12px] font-medium cursor-pointer"
                          >
                            Удалить
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="h-[30px] px-2.5 rounded-[6px] border border-[#D1D5DB] text-[#6E7485] text-[12px] cursor-pointer"
                          >
                            Отмена
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setModalCar(car)}
                            className="text-[12px] font-medium text-[#0D3EA8] hover:underline cursor-pointer"
                          >
                            Редактировать
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(car.id)}
                            className="text-[12px] font-medium text-[#6E7485] hover:text-red-600 cursor-pointer"
                          >
                            Удалить
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards (< 768px) */}
          <div className="md:hidden space-y-3">
            {filteredCars.map((car) => (
              <div
                key={car.id}
                className="bg-white border border-[#E5E7EB] rounded-[14px] p-4 space-y-3 text-[13px]"
              >
                <div className="flex items-start gap-3">
                  <div className="w-16 h-12 rounded-[8px] bg-[#F3F4F6] overflow-hidden shrink-0 border border-[#E5E7EB]">
                    {car.images[0] ? (
                      <img
                        src={resolveMediaUrl(car.images[0])}
                        alt={car.title}
                        className="w-full h-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-[#161E2E] break-words">
                      {car.title}
                    </div>
                    <div className="text-[12px] text-[#6E7485] truncate">
                      {car.trim || `${car.brand} ${car.model}`}
                    </div>
                    <div className="mt-1 text-[12px] text-[#6E7485]">
                      {COUNTRY_LABELS[car.country] ?? car.country} · {car.year}{' '}
                      · {car.mileage.toLocaleString('ru-RU')} км
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[15px] font-semibold text-[#161E2E]">
                    {car.price.toLocaleString('ru-RU')} ₽
                  </span>
                  <button
                    type="button"
                    disabled={busyId === car.id}
                    onClick={() => void handleTogglePopular(car)}
                    className={`h-[34px] px-3 rounded-[8px] border text-[12px] font-medium transition-colors cursor-pointer ${
                      car.is_popular
                        ? 'border-blue-200 bg-blue-50 text-[#0D3EA8]'
                        : 'border-[#E5E7EB] bg-white text-[#6E7485]'
                    }`}
                  >
                    {car.is_popular ? 'Популярное' : 'Скрыто'}
                  </button>
                </div>

                <div className="pt-2.5 border-t border-[#E5E7EB] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setModalCar(car)}
                    className="min-h-[38px] px-3 rounded-[8px] border border-[#0D3EA8]/30 text-[#0D3EA8] text-[13px] font-medium cursor-pointer"
                  >
                    Редактировать
                  </button>

                  {confirmDeleteId === car.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={busyId === car.id}
                        onClick={() => void handleDelete(car.id)}
                        className="h-[36px] px-3 rounded-[8px] bg-red-600 text-white text-[12px] font-medium cursor-pointer"
                      >
                        Удалить
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="h-[36px] px-3 rounded-[8px] border border-[#D1D5DB] text-[#6E7485] text-[12px] cursor-pointer"
                      >
                        Отмена
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(car.id)}
                      className="min-h-[38px] px-2 text-[13px] font-medium text-[#6E7485] hover:text-red-600 cursor-pointer"
                    >
                      Удалить
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {modalCar !== undefined && (
        <CarFormModal
          car={modalCar}
          onClose={() => setModalCar(undefined)}
          onSaved={handleSaved}
        />
      )}
    </div>
  )
}
