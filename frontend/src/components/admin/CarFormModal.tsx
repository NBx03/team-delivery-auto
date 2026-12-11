import { useState, type ChangeEvent, type FormEvent } from 'react'
import {
  createAdminCar,
  updateAdminCar,
  uploadAdminImage,
  type CarPayload,
} from '../../api/admin'
import { ApiError, resolveMediaUrl } from '../../api/client'
import type { BackendCarDto } from '../../api/public'
import type { BodyTypeKey, CountryKey } from '../../data/cars'

interface CarFormModalProps {
  car: BackendCarDto | null
  onClose: () => void
  onSaved: (saved: BackendCarDto, isNew: boolean) => void
}

const COUNTRY_OPTIONS: Array<{ value: CountryKey; label: string }> = [
  { value: 'japan', label: 'Япония' },
  { value: 'china', label: 'Китай' },
  { value: 'korea', label: 'Корея' },
]

const BODY_TYPE_OPTIONS: Array<{ value: BodyTypeKey; label: string }> = [
  { value: 'sedan', label: 'Седан / Универсал' },
  { value: 'suv', label: 'Кроссовер / Внедорожник' },
  { value: 'minivan', label: 'Минивэн' },
  { value: 'hybrid', label: 'Гибрид / Электро' },
  { value: 'special', label: 'Спецтехника' },
]

const FUEL_OPTIONS = ['Бензин', 'Дизель', 'Гибрид', 'Электро']
const TRANSMISSION_OPTIONS = ['Автомат', 'Вариатор', 'Робот', 'Механика']
const DRIVE_OPTIONS = ['4WD', 'Передний', 'Задний']
const STEERING_OPTIONS = ['Правый руль', 'Левый руль']

const INPUT_CLASS =
  'w-full h-[44px] sm:h-[40px] px-3 rounded-[9px] border border-[#D1D5DB] bg-white text-base sm:text-[13px] text-[#161E2E] focus:border-[#0D3EA8] outline-none transition-colors'
const LABEL_CLASS = 'block text-[12px] font-medium text-[#4B5563] mb-1'

export function CarFormModal({ car, onClose, onSaved }: CarFormModalProps) {
  const isEditing = car !== null

  const [title, setTitle] = useState(car?.title ?? '')
  const [brand, setBrand] = useState(car?.brand ?? '')
  const [model, setModel] = useState(car?.model ?? '')
  const [country, setCountry] = useState<CountryKey>(car?.country ?? 'japan')
  const [trim, setTrim] = useState(car?.trim ?? '')
  const [bodyType, setBodyType] = useState<BodyTypeKey>(
    car?.body_type ?? 'sedan',
  )
  const [price, setPrice] = useState(car ? String(car.price) : '')
  const [year, setYear] = useState(car ? String(car.year) : '2022')
  const [mileage, setMileage] = useState(car ? String(car.mileage) : '15000')
  const [engineVolume, setEngineVolume] = useState(
    car ? String(car.engine_volume) : '1.8',
  )
  const [powerHp, setPowerHp] = useState(car ? String(car.power_hp) : '150')
  const [fuel, setFuel] = useState(car?.fuel ?? 'Бензин')
  const [transmission, setTransmission] = useState(
    car?.transmission ?? 'Автомат',
  )
  const [drive, setDrive] = useState(car?.drive ?? '4WD')
  const [color, setColor] = useState(car?.color ?? 'Белый')
  const [steering, setSteering] = useState(car?.steering ?? 'Правый руль')
  const [source, setSource] = useState(car?.source ?? '')
  const [deliveryDays, setDeliveryDays] = useState(
    car?.delivery_days ?? '2–3 недели после покупки',
  )
  const [rating, setRating] = useState(car?.rating ?? '4.8')
  const [slug, setSlug] = useState(car?.slug ?? '')
  const [isPopular, setIsPopular] = useState(car?.is_popular ?? true)
  const [images, setImages] = useState<string[]>(car?.images ?? [])

  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setError(null)
    setIsUploading(true)
    const uploadedUrls: string[] = []

    try {
      for (const file of Array.from(files)) {
        const res = await uploadAdminImage(file)
        uploadedUrls.push(res.url)
      }
      setImages((prev) => [...prev, ...uploadedUrls])
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.detail
          : 'Ошибка при загрузке изображения',
      )
    } finally {
      setIsUploading(false)
      e.target.value = ''
    }
  }

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== index))
  }

  const handleMakePrimary = (index: number) => {
    if (index <= 0) return
    setImages((prev) => {
      const chosen = prev[index]
      const rest = prev.filter((_, idx) => idx !== index)
      return [chosen, ...rest]
    })
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    const parsedPrice = Number(price)
    const parsedYear = Number(year)
    const parsedMileage = Number(mileage)
    const parsedVolume = Number(engineVolume)
    const parsedPower = Number(powerHp)

    if (!title.trim() || !brand.trim() || !model.trim()) {
      setError('Заполните название, марку и модель')
      return
    }
    if (
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 0 ||
      !Number.isFinite(parsedYear) ||
      !Number.isFinite(parsedMileage) ||
      !Number.isFinite(parsedVolume)
    ) {
      setError('Проверьте числовые параметры (цена, год, пробег, объём)')
      return
    }

    const payload: CarPayload = {
      slug: slug.trim() || null,
      title: title.trim(),
      brand: brand.trim(),
      model: model.trim(),
      country,
      trim: trim.trim(),
      body_type: bodyType,
      price: Math.round(parsedPrice),
      year: Math.round(parsedYear),
      mileage: Math.round(parsedMileage),
      engine_volume: parsedVolume,
      power_hp: Number.isFinite(parsedPower) ? Math.round(parsedPower) : 0,
      fuel: fuel.trim(),
      transmission: transmission.trim(),
      drive: drive.trim(),
      color: color.trim(),
      steering: steering.trim(),
      source: source.trim(),
      delivery_days: deliveryDays.trim(),
      rating: rating.trim() || '4.8',
      is_popular: isPopular,
      images,
    }

    setIsSaving(true)
    try {
      const saved = isEditing
        ? await updateAdminCar(car.id, payload)
        : await createAdminCar(payload)
      onSaved(saved, !isEditing)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : 'Не удалось сохранить автомобиль',
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-[780px] max-h-[90dvh] overflow-y-auto overscroll-contain bg-white border border-[#E5E7EB] rounded-[16px] p-4 sm:p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E5E7EB]">
          <h2 className="text-[17px] sm:text-[18px] font-semibold text-[#161E2E] truncate">
            {isEditing ? `Редактировать: ${car.title}` : 'Добавить автомобиль'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="w-10 h-10 rounded-[8px] text-[#6E7485] hover:bg-[#F3F4F6] hover:text-[#161E2E] flex items-center justify-center shrink-0 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <label className="block sm:col-span-2">
              <span className={LABEL_CLASS}>Название карточки *</span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Subaru LEVORG VN5"
                className={INPUT_CLASS}
              />
            </label>

            <label className="block">
              <span className={LABEL_CLASS}>Страна *</span>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value as CountryKey)}
                className={INPUT_CLASS}
              >
                {COUNTRY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className={LABEL_CLASS}>Марка *</span>
              <input
                type="text"
                required
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Subaru"
                className={INPUT_CLASS}
              />
            </label>

            <label className="block">
              <span className={LABEL_CLASS}>Модель *</span>
              <input
                type="text"
                required
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="LEVORG VN5"
                className={INPUT_CLASS}
              />
            </label>

            <label className="block">
              <span className={LABEL_CLASS}>Комплектация</span>
              <input
                type="text"
                value={trim}
                onChange={(e) => setTrim(e.target.value)}
                placeholder="GT-H EX 1.8 Turbo AWD"
                className={INPUT_CLASS}
              />
            </label>

            <label className="block">
              <span className={LABEL_CLASS}>Цена, ₽ *</span>
              <input
                type="number"
                required
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="2115600"
                className={INPUT_CLASS}
              />
            </label>

            <label className="block">
              <span className={LABEL_CLASS}>Год выпуска *</span>
              <input
                type="number"
                required
                min={1980}
                max={2035}
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className={INPUT_CLASS}
              />
            </label>

            <label className="block">
              <span className={LABEL_CLASS}>Пробег, км *</span>
              <input
                type="number"
                required
                min={0}
                value={mileage}
                onChange={(e) => setMileage(e.target.value)}
                className={INPUT_CLASS}
              />
            </label>

            <label className="block">
              <span className={LABEL_CLASS}>Тип кузова</span>
              <select
                value={bodyType}
                onChange={(e) => setBodyType(e.target.value as BodyTypeKey)}
                className={INPUT_CLASS}
              >
                {BODY_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className={LABEL_CLASS}>Объём двигателя, л *</span>
              <input
                type="number"
                required
                step="0.1"
                min={0}
                max={15}
                value={engineVolume}
                onChange={(e) => setEngineVolume(e.target.value)}
                className={INPUT_CLASS}
              />
            </label>

            <label className="block">
              <span className={LABEL_CLASS}>Мощность, л.с.</span>
              <input
                type="number"
                min={0}
                max={3000}
                value={powerHp}
                onChange={(e) => setPowerHp(e.target.value)}
                className={INPUT_CLASS}
              />
            </label>

            <label className="block">
              <span className={LABEL_CLASS}>Топливо *</span>
              <select
                value={fuel}
                onChange={(e) => setFuel(e.target.value)}
                className={INPUT_CLASS}
              >
                {FUEL_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className={LABEL_CLASS}>КПП *</span>
              <select
                value={transmission}
                onChange={(e) => setTransmission(e.target.value)}
                className={INPUT_CLASS}
              >
                {TRANSMISSION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className={LABEL_CLASS}>Привод *</span>
              <select
                value={drive}
                onChange={(e) => setDrive(e.target.value)}
                className={INPUT_CLASS}
              >
                {DRIVE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className={LABEL_CLASS}>Цвет *</span>
              <input
                type="text"
                required
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className={INPUT_CLASS}
              />
            </label>

            <label className="block">
              <span className={LABEL_CLASS}>Руль</span>
              <select
                value={steering}
                onChange={(e) => setSteering(e.target.value)}
                className={INPUT_CLASS}
              >
                {STEERING_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className={LABEL_CLASS}>Источник / аукцион</span>
              <input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="USS Tokyo"
                className={INPUT_CLASS}
              />
            </label>

            <label className="block">
              <span className={LABEL_CLASS}>Срок доставки</span>
              <input
                type="text"
                value={deliveryDays}
                onChange={(e) => setDeliveryDays(e.target.value)}
                className={INPUT_CLASS}
              />
            </label>

            <label className="block">
              <span className={LABEL_CLASS}>Рейтинг</span>
              <input
                type="text"
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className={INPUT_CLASS}
              />
            </label>

            <label className="block">
              <span className={LABEL_CLASS}>Slug (URL, опционально)</span>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="авто-генерация"
                className={INPUT_CLASS}
              />
            </label>
          </div>

          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isPopular}
              onChange={(e) => setIsPopular(e.target.checked)}
              className="w-4 h-4 rounded accent-[#0D3EA8]"
            />
            <span className="text-[13px] font-medium text-[#161E2E]">
              Показывать в блоке «Популярные авто» на главной
            </span>
          </label>

          {/* Image Upload & Gallery */}
          <div className="pt-4 border-t border-[#E5E7EB] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[13px] font-medium text-[#161E2E]">
                  Фотографии ({images.length})
                </div>
                <div className="text-[12px] text-[#6E7485]">
                  Загружаются на сервер с автосжатием в WebP (до 5 МБ на файл)
                </div>
              </div>

              <label className="h-[36px] px-4 rounded-[9px] border border-[#D1D5DB] bg-[#F9FAFB] hover:bg-[#F3F4F6] text-[13px] font-medium text-[#161E2E] inline-flex items-center cursor-pointer transition-colors">
                <span>
                  {isUploading ? 'Загрузка...' : 'Загрузить фото'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={isUploading}
                  onChange={(e) => void handleFileChange(e)}
                  className="sr-only"
                />
              </label>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {images.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="relative rounded-[10px] border border-[#E5E7EB] overflow-hidden bg-[#F7F8FA] group"
                  >
                    <img
                      src={resolveMediaUrl(url)}
                      alt={`Фото ${idx + 1}`}
                      className="w-full aspect-[16/10] object-cover"
                    />
                    <div className="p-1.5 flex items-center justify-between gap-1 bg-white border-t border-[#E5E7EB] text-[11px]">
                      {idx === 0 ? (
                        <span className="font-medium text-[#0D3EA8]">
                          Обложка
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleMakePrimary(idx)}
                          className="text-[#6E7485] hover:text-[#0D3EA8] cursor-pointer"
                        >
                          Сделать обложкой
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        className="text-[#6E7485] hover:text-red-600 cursor-pointer"
                      >
                        Удалить
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-[10px] bg-red-50 border border-red-200 px-3.5 py-2.5 text-[13px] text-red-700"
            >
              {error}
            </div>
          )}

          <div className="pt-4 border-t border-[#E5E7EB] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="h-[40px] px-5 rounded-[10px] border border-[#D1D5DB] bg-white hover:bg-[#F7F8FA] text-[13px] font-medium text-[#161E2E] cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={isSaving || isUploading}
              className="h-[40px] px-6 rounded-[10px] bg-[#0D3EA8] hover:bg-[#0B3490] disabled:opacity-60 text-white text-[13px] font-medium cursor-pointer"
            >
              {isSaving ? 'Сохранение...' : 'Сохранить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
