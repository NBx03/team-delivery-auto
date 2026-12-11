import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import chevronDownIcon from '../../assets/icons/chevron-down.svg'
import { SelectField, type SelectOption } from '../ui/SelectField'
import { formatYearRangeLabel, YearWheelPicker } from '../ui/YearWheelPicker'
import {
  EMPTY_DRAFT_FILTERS,
  hasInvalidNumericRange,
  updateDraftFilterField,
  type CatalogDraftFilters,
} from './filterHelpers'
import { RangeNumberInput } from './RangeNumberInput'

interface MobileFilterModalProps {
  isOpen: boolean
  draft: CatalogDraftFilters
  onChange: (next: CatalogDraftFilters) => void
  onApply: () => void
  onClose: () => void
  brandOptions: SelectOption[]
  modelOptions: SelectOption[]
  fuelOptions: SelectOption[]
  driveOptions: SelectOption[]
  transmissionOptions: SelectOption[]
  colorOptions: SelectOption[]
  volumeOptions: SelectOption[]
}

const MOBILE_SELECT_BUTTON_CLASS =
  'h-[48px] px-3.5 rounded-[12px] bg-white border border-[#E7E4EA]'

export function MobileFilterModal({
  isOpen,
  draft,
  onChange,
  onApply,
  onClose,
  brandOptions,
  modelOptions,
  fuelOptions,
  driveOptions,
  transmissionOptions,
  colorOptions,
  volumeOptions,
}: MobileFilterModalProps) {
  const [yearExpanded, setYearExpanded] = useState(false)

  useEffect(() => {
    if (!isOpen) {
      setYearExpanded(false)
      return
    }

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    document.addEventListener('keydown', handleKey)

    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', handleKey)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const yearLabel = formatYearRangeLabel(draft.minYear, draft.maxYear)
  const invalidPriceRange = hasInvalidNumericRange(
    draft.minPrice,
    draft.maxPrice,
  )
  const invalidMileageRange = hasInvalidNumericRange(
    draft.minMileage,
    draft.maxMileage,
  )

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Фильтры каталога"
      className="lg:hidden fixed inset-0 z-50 h-[100dvh] flex flex-col bg-white"
    >
      {/* Sticky modal header */}
      <div className="shrink-0 h-[60px] px-4 border-b border-[#E7E4EA] bg-white flex items-center justify-between gap-3">
        <h2 className="text-[18px] font-semibold text-[#161E2E]">Фильтры</h2>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChange(EMPTY_DRAFT_FILTERS)}
            className="min-h-[44px] px-3 inline-flex items-center text-[14px] font-medium text-[#0D3EA8] hover:text-[#0B3490] transition-colors cursor-pointer"
          >
            Сбросить
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть фильтры"
            className="w-11 h-11 rounded-[10px] bg-[#F4F0F4] hover:bg-[#EAE5EC] text-[#161E2E] flex items-center justify-center transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto overscroll-contain bg-[#F9F8FA] px-4 pt-4 pb-24 space-y-4">
        <div className="space-y-1.5">
          <span className="block text-[13px] font-medium text-[#6E7485]">
            Марка
          </span>
          <SelectField
            placeholder="Марка авто"
            value={draft.brand}
            onChange={(v) => onChange(updateDraftFilterField(draft, 'brand', v))}
            options={brandOptions}
            buttonClassName={MOBILE_SELECT_BUTTON_CLASS}
            textClassName="text-base"
          />
        </div>

        <div className="space-y-1.5">
          <span className="block text-[13px] font-medium text-[#6E7485]">
            Модель
          </span>
          <SelectField
            placeholder="Модель авто"
            value={draft.model}
            onChange={(v) => onChange(updateDraftFilterField(draft, 'model', v))}
            options={modelOptions}
            buttonClassName={MOBILE_SELECT_BUTTON_CLASS}
            textClassName="text-base"
          />
        </div>

        <div className="space-y-1.5">
          <span className="block text-[13px] font-medium text-[#6E7485]">
            Цена, ₽
          </span>
          <RangeNumberInput
            minValue={draft.minPrice}
            maxValue={draft.maxPrice}
            onMinChange={(v) =>
              onChange(updateDraftFilterField(draft, 'minPrice', v))
            }
            onMaxChange={(v) =>
              onChange(updateDraftFilterField(draft, 'maxPrice', v))
            }
            minPlaceholder="Цена от, ₽"
            minAriaLabel="Цена от"
            maxAriaLabel="Цена до"
            heightClassName="h-[48px]"
            textClassName="text-base"
          />
          {invalidPriceRange && (
            <p className="text-[12px] text-amber-700">
              Цена «от» больше «до» — границы выровняются при применении
            </p>
          )}
        </div>

        {/* Expandable Year Wheel Picker */}
        <div className="rounded-[14px] bg-white border border-[#E7E4EA] overflow-hidden">
          <button
            type="button"
            onClick={() => setYearExpanded((prev) => !prev)}
            aria-expanded={yearExpanded}
            className="w-full min-h-[50px] px-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
          >
            <span className="text-base font-medium text-[#161E2E]">
              Год выпуска
            </span>

            <span className="flex items-center gap-2 min-w-0">
              <span
                className={`text-[14px] truncate ${
                  yearLabel ? 'text-[#0D3EA8] font-medium' : 'text-[#6E7485]'
                }`}
              >
                {yearLabel ?? 'Любой'}
              </span>
              <img
                src={chevronDownIcon}
                alt=""
                className={`w-4 h-4 shrink-0 opacity-65 transition-transform ${
                  yearExpanded ? 'rotate-180' : ''
                }`}
              />
            </span>
          </button>

          {yearExpanded && (
            <div className="px-3.5 pb-4 pt-3 border-t border-[#E7E4EA]">
              <YearWheelPicker
                minYear={draft.minYear}
                maxYear={draft.maxYear}
                onChange={(minYear, maxYear) =>
                  onChange({ ...draft, minYear, maxYear })
                }
              />

              {yearLabel && (
                <button
                  type="button"
                  onClick={() =>
                    onChange({ ...draft, minYear: '', maxYear: '' })
                  }
                  className="mt-3 w-full h-[36px] rounded-[10px] bg-[#F4F0F4] text-[13px] font-medium text-[#6E7485] hover:text-[#161E2E] transition-colors cursor-pointer"
                >
                  Сбросить год
                </button>
              )}
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <span className="block text-[13px] font-medium text-[#6E7485]">
            Пробег, км
          </span>
          <RangeNumberInput
            minValue={draft.minMileage}
            maxValue={draft.maxMileage}
            onMinChange={(v) =>
              onChange(updateDraftFilterField(draft, 'minMileage', v))
            }
            onMaxChange={(v) =>
              onChange(updateDraftFilterField(draft, 'maxMileage', v))
            }
            minPlaceholder="Пробег от, км"
            minAriaLabel="Пробег от"
            maxAriaLabel="Пробег до"
            heightClassName="h-[48px]"
            textClassName="text-base"
          />
          {invalidMileageRange && (
            <p className="text-[12px] text-amber-700">
              Пробег «от» больше «до» — границы выровняются при применении
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <span className="block text-[13px] font-medium text-[#6E7485]">
            Объём двигателя, л
          </span>
          <div className="h-[48px] rounded-[12px] bg-white border border-[#E7E4EA] grid grid-cols-[1.32fr_0.68fr] items-center focus-within:border-[#0D3EA8] transition-colors">
            <SelectField
              placeholder="Объём от, л"
              value={draft.minVolume}
              onChange={(v) =>
                onChange(updateDraftFilterField(draft, 'minVolume', v))
              }
              options={volumeOptions}
              buttonClassName="h-[46px] pl-3.5 pr-2 bg-transparent"
              textClassName="text-base"
            />
            <div className="border-l border-[#E7E4EA]">
              <SelectField
                placeholder="до"
                value={draft.maxVolume}
                onChange={(v) =>
                  onChange(updateDraftFilterField(draft, 'maxVolume', v))
                }
                options={volumeOptions}
                buttonClassName="h-[46px] pl-2.5 pr-2 bg-transparent"
                textClassName="text-base"
              />
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="block text-[13px] font-medium text-[#6E7485]">
            Топливо
          </span>
          <SelectField
            placeholder="Топливо"
            value={draft.fuel}
            onChange={(v) => onChange(updateDraftFilterField(draft, 'fuel', v))}
            options={fuelOptions}
            buttonClassName={MOBILE_SELECT_BUTTON_CLASS}
            textClassName="text-base"
          />
        </div>

        <div className="space-y-1.5">
          <span className="block text-[13px] font-medium text-[#6E7485]">
            Привод
          </span>
          <SelectField
            placeholder="Привод"
            value={draft.drive}
            onChange={(v) => onChange(updateDraftFilterField(draft, 'drive', v))}
            options={driveOptions}
            buttonClassName={MOBILE_SELECT_BUTTON_CLASS}
            textClassName="text-base"
          />
        </div>

        <div className="space-y-1.5">
          <span className="block text-[13px] font-medium text-[#6E7485]">
            Тип КПП
          </span>
          <SelectField
            placeholder="Тип КПП"
            value={draft.transmission}
            onChange={(v) =>
              onChange(updateDraftFilterField(draft, 'transmission', v))
            }
            options={transmissionOptions}
            buttonClassName={MOBILE_SELECT_BUTTON_CLASS}
            textClassName="text-base"
          />
        </div>

        <div className="space-y-1.5">
          <span className="block text-[13px] font-medium text-[#6E7485]">
            Цвет
          </span>
          <SelectField
            placeholder="Цвет"
            value={draft.color}
            onChange={(v) => onChange(updateDraftFilterField(draft, 'color', v))}
            options={colorOptions}
            buttonClassName={MOBILE_SELECT_BUTTON_CLASS}
            textClassName="text-base"
          />
        </div>
      </div>

      {/* Sticky footer CTA */}
      <div className="shrink-0 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] border-t border-[#E7E4EA] bg-white">
        <button
          type="button"
          onClick={onApply}
          className="w-full h-[48px] rounded-[12px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white text-base font-medium transition-colors cursor-pointer"
        >
          Применить фильтры
        </button>
      </div>
    </div>
  )

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent
}
