import { useMemo, useState, type FormEvent } from 'react'
import {
  SORT_OPTIONS,
  type BodyTypeKey,
  type SortOptionKey,
} from '../../data/cars'
import { SelectField, type SelectOption } from '../ui/SelectField'
import { CatalogFilterChips } from './CatalogFilterChips'
import {
  buildActiveFilterChips,
  hasInvalidNumericRange,
  updateDraftFilterField,
  type CatalogDraftFilters,
  type FilterChipId,
} from './filterHelpers'
import { MobileFilterModal } from './MobileFilterModal'
import { RangeNumberInput } from './RangeNumberInput'
import { YearFilterField } from './YearFilterField'

export {
  EMPTY_DRAFT_FILTERS,
  type CatalogDraftFilters,
  type FilterChipId,
} from './filterHelpers'

interface CatalogFilterBarProps {
  draft: CatalogDraftFilters
  applied: CatalogDraftFilters
  activeType?: BodyTypeKey
  sortBy: SortOptionKey
  onSortChange: (sort: SortOptionKey) => void
  onChange: (next: CatalogDraftFilters) => void
  onApply: () => void
  onReset: () => void
  onRemoveChip: (chipId: FilterChipId) => void
  brandOptions: SelectOption[]
  modelOptions: SelectOption[]
  fuelOptions: SelectOption[]
  driveOptions: SelectOption[]
  transmissionOptions: SelectOption[]
  colorOptions: SelectOption[]
  volumeOptions: SelectOption[]
}

const SINGLE_SELECT_CLASS =
  'h-[44px] px-3.5 rounded-[12px] bg-white border border-[#E7E4EA]'
const SPLIT_SELECT_CLASS = 'h-[42px] pl-3 pr-2 bg-transparent'

export function CatalogFilterBar({
  draft,
  applied,
  activeType,
  sortBy,
  onSortChange,
  onChange,
  onApply,
  onReset,
  onRemoveChip,
  brandOptions,
  modelOptions,
  fuelOptions,
  driveOptions,
  transmissionOptions,
  colorOptions,
  volumeOptions,
}: CatalogFilterBarProps) {
  const [mobileModalOpen, setMobileModalOpen] = useState(false)

  const activeChips = useMemo(
    () => buildActiveFilterChips(applied, activeType),
    [applied, activeType],
  )

  const handleOpenMobileModal = () => {
    onChange(applied)
    setMobileModalOpen(true)
  }

  const handleCloseMobileModal = () => {
    onChange(applied)
    setMobileModalOpen(false)
  }

  const handleApplyMobileModal = () => {
    onApply()
    setMobileModalOpen(false)
  }

  const handleDesktopSubmit = (e: FormEvent) => {
    e.preventDefault()
    onApply()
  }

  const invalidPriceRange = hasInvalidNumericRange(
    draft.minPrice,
    draft.maxPrice,
  )
  const invalidMileageRange = hasInvalidNumericRange(
    draft.minMileage,
    draft.maxMileage,
  )

  return (
    <>
      {/* Mobile & Tablet (< 1024px): DNS-style compact bar + chips */}
      <div className="mt-5 lg:hidden">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <button
            type="button"
            onClick={handleOpenMobileModal}
            className="min-h-[44px] px-3.5 sm:px-4 rounded-[12px] bg-[#F4F0F4] hover:bg-[#EAE5EC] border border-[#E7E4EA] text-[#161E2E] text-[14px] font-medium inline-flex items-center gap-2 shrink-0 transition-colors cursor-pointer"
          >
            <svg
              viewBox="0 0 20 20"
              fill="none"
              className="w-4 h-4 text-[#0D3EA8] shrink-0"
              aria-hidden="true"
            >
              <path
                d="M3.333 5h13.334M5.833 10h8.334M8.333 15h3.334"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
            <span>Фильтры</span>
            {activeChips.length > 0 && (
              <span className="min-w-[20px] h-[20px] px-1.5 rounded-full bg-[#0D3EA8] text-white text-[11px] font-semibold inline-flex items-center justify-center tabular-nums">
                {activeChips.length}
              </span>
            )}
          </button>

          <SelectField
            placeholder="Сортировка"
            value={sortBy}
            onChange={(v) => onSortChange(v as SortOptionKey)}
            options={SORT_OPTIONS}
            showResetOption={false}
            className="flex-1 min-w-0 max-w-[225px]"
            buttonClassName="min-h-[44px] px-3 sm:px-3.5 rounded-[12px] bg-[#F4F0F4] border border-[#E7E4EA] hover:bg-[#EAE5EC]"
          />
        </div>

        <CatalogFilterChips
          chips={activeChips}
          onRemove={onRemoveChip}
          onReset={onReset}
          className="mt-3"
        />
      </div>

      <MobileFilterModal
        isOpen={mobileModalOpen}
        draft={draft}
        onChange={onChange}
        onApply={handleApplyMobileModal}
        onClose={handleCloseMobileModal}
        brandOptions={brandOptions}
        modelOptions={modelOptions}
        fuelOptions={fuelOptions}
        driveOptions={driveOptions}
        transmissionOptions={transmissionOptions}
        colorOptions={colorOptions}
        volumeOptions={volumeOptions}
      />

      {/* Desktop (>= 1024px): 2-row filter panel + chips */}
      <div className="hidden lg:block">
        <form
          onSubmit={handleDesktopSubmit}
          className="mt-6 rounded-[20px] bg-[#F4F0F4] p-5"
        >
          <div className="grid grid-cols-5 gap-3">
            {/* Row 1 */}
            <SelectField
              placeholder="Марка авто"
              value={draft.brand}
              onChange={(v) =>
                onChange(updateDraftFilterField(draft, 'brand', v))
              }
              options={brandOptions}
              buttonClassName={SINGLE_SELECT_CLASS}
            />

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
            />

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
            />

            <SelectField
              placeholder="Топливо"
              value={draft.fuel}
              onChange={(v) =>
                onChange(updateDraftFilterField(draft, 'fuel', v))
              }
              options={fuelOptions}
              buttonClassName={SINGLE_SELECT_CLASS}
            />

            <SelectField
              placeholder="Привод"
              value={draft.drive}
              onChange={(v) =>
                onChange(updateDraftFilterField(draft, 'drive', v))
              }
              options={driveOptions}
              buttonClassName={SINGLE_SELECT_CLASS}
            />

            {/* Row 2 */}
            <SelectField
              placeholder="Модель авто"
              value={draft.model}
              onChange={(v) =>
                onChange(updateDraftFilterField(draft, 'model', v))
              }
              options={modelOptions}
              buttonClassName={SINGLE_SELECT_CLASS}
            />

            <YearFilterField
              minYear={draft.minYear}
              maxYear={draft.maxYear}
              onChange={(minYear, maxYear) =>
                onChange({ ...draft, minYear, maxYear })
              }
            />

            <div className="h-[44px] rounded-[12px] bg-white border border-[#E7E4EA] grid grid-cols-[1.32fr_0.68fr] items-center focus-within:border-[#0D3EA8] transition-colors">
              <SelectField
                placeholder="Объём от, л"
                value={draft.minVolume}
                onChange={(v) =>
                  onChange(updateDraftFilterField(draft, 'minVolume', v))
                }
                options={volumeOptions}
                buttonClassName={SPLIT_SELECT_CLASS}
              />
              <div className="border-l border-[#E7E4EA]">
                <SelectField
                  placeholder="до"
                  value={draft.maxVolume}
                  onChange={(v) =>
                    onChange(updateDraftFilterField(draft, 'maxVolume', v))
                  }
                  options={volumeOptions}
                  buttonClassName="h-[42px] pl-2.5 pr-2 bg-transparent"
                />
              </div>
            </div>

            <SelectField
              placeholder="Тип КПП"
              value={draft.transmission}
              onChange={(v) =>
                onChange(updateDraftFilterField(draft, 'transmission', v))
              }
              options={transmissionOptions}
              buttonClassName={SINGLE_SELECT_CLASS}
            />

            <SelectField
              placeholder="Цвет"
              value={draft.color}
              onChange={(v) =>
                onChange(updateDraftFilterField(draft, 'color', v))
              }
              options={colorOptions}
              buttonClassName={SINGLE_SELECT_CLASS}
            />
          </div>

          <div className="mt-4 flex items-center justify-between gap-4">
            <div className="text-[12px] text-amber-700">
              {(invalidPriceRange || invalidMileageRange) && (
                <span>
                  Значение «от» больше «до» — границы будут автоматически
                  упорядочены при применении
                </span>
              )}
            </div>

            <div className="flex items-center justify-end gap-5 shrink-0">
              <button
                type="button"
                onClick={onReset}
                className="text-[13px] text-[#6E7485] hover:text-[#161E2E] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Сбросить все</span>
                <span aria-hidden="true" className="text-[15px] leading-none">
                  ×
                </span>
              </button>

              <button
                type="submit"
                className="h-[42px] px-7 rounded-[12px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white text-[14px] font-medium transition-colors cursor-pointer"
              >
                Применить фильтры
              </button>
            </div>
          </div>
        </form>

        <CatalogFilterChips
          chips={activeChips}
          onRemove={onRemoveChip}
          onReset={onReset}
          showReset={false}
          className="mt-4"
        />
      </div>
    </>
  )
}
