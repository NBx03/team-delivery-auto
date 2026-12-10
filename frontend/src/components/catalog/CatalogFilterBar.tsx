import type { FormEvent } from 'react'
import { SelectField, type SelectOption } from '../ui/SelectField'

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

interface CatalogFilterBarProps {
  draft: CatalogDraftFilters
  onChange: (next: CatalogDraftFilters) => void
  onApply: () => void
  onReset: () => void
  brandOptions: SelectOption[]
  modelOptions: SelectOption[]
  fuelOptions: SelectOption[]
  driveOptions: SelectOption[]
  transmissionOptions: SelectOption[]
  colorOptions: SelectOption[]
  yearOptions: SelectOption[]
  volumeOptions: SelectOption[]
}

const SINGLE_SELECT_CLASS =
  'h-[44px] px-3.5 rounded-[12px] bg-white border border-[#E7E4EA]'
const SPLIT_SELECT_CLASS = 'h-[42px] pl-3 pr-2 bg-transparent'

export function CatalogFilterBar({
  draft,
  onChange,
  onApply,
  onReset,
  brandOptions,
  modelOptions,
  fuelOptions,
  driveOptions,
  transmissionOptions,
  colorOptions,
  yearOptions,
  volumeOptions,
}: CatalogFilterBarProps) {
  const updateField = <K extends keyof CatalogDraftFilters>(
    key: K,
    val: CatalogDraftFilters[K],
  ) => {
    if (key === 'brand') {
      onChange({ ...draft, brand: val, model: '' })
      return
    }
    onChange({ ...draft, [key]: val })
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    onApply()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 rounded-[20px] bg-[#F4F0F4] p-4 md:p-5"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {/* Row 1 */}
        <SelectField
          placeholder="Марка авто"
          value={draft.brand}
          onChange={(v) => updateField('brand', v)}
          options={brandOptions}
          buttonClassName={SINGLE_SELECT_CLASS}
        />

        <div className="h-[44px] rounded-[12px] bg-white border border-[#E7E4EA] grid grid-cols-[1.32fr_0.68fr] items-center overflow-hidden focus-within:border-[#0D3EA8] transition-colors">
          <input
            type="number"
            min={0}
            inputMode="numeric"
            value={draft.minPrice}
            onChange={(e) => updateField('minPrice', e.target.value)}
            placeholder="Цена от, ₽"
            aria-label="Цена от"
            className="w-full h-full pl-3 pr-2 text-[13px] text-[#161E2E] placeholder:text-[#6E7485] outline-none bg-transparent"
          />
          <input
            type="number"
            min={0}
            inputMode="numeric"
            value={draft.maxPrice}
            onChange={(e) => updateField('maxPrice', e.target.value)}
            placeholder="до"
            aria-label="Цена до"
            className="w-full h-full pl-2.5 pr-2 text-[13px] text-[#161E2E] placeholder:text-[#6E7485] outline-none bg-transparent border-l border-[#E7E4EA]"
          />
        </div>

        <div className="h-[44px] rounded-[12px] bg-white border border-[#E7E4EA] grid grid-cols-[1.32fr_0.68fr] items-center overflow-hidden focus-within:border-[#0D3EA8] transition-colors">
          <input
            type="number"
            min={0}
            inputMode="numeric"
            value={draft.minMileage}
            onChange={(e) => updateField('minMileage', e.target.value)}
            placeholder="Пробег от, км"
            aria-label="Пробег от"
            className="w-full h-full pl-3 pr-2 text-[13px] text-[#161E2E] placeholder:text-[#6E7485] outline-none bg-transparent"
          />
          <input
            type="number"
            min={0}
            inputMode="numeric"
            value={draft.maxMileage}
            onChange={(e) => updateField('maxMileage', e.target.value)}
            placeholder="до"
            aria-label="Пробег до"
            className="w-full h-full pl-2.5 pr-2 text-[13px] text-[#161E2E] placeholder:text-[#6E7485] outline-none bg-transparent border-l border-[#E7E4EA]"
          />
        </div>

        <SelectField
          placeholder="Топливо"
          value={draft.fuel}
          onChange={(v) => updateField('fuel', v)}
          options={fuelOptions}
          buttonClassName={SINGLE_SELECT_CLASS}
        />

        <SelectField
          placeholder="Привод"
          value={draft.drive}
          onChange={(v) => updateField('drive', v)}
          options={driveOptions}
          buttonClassName={SINGLE_SELECT_CLASS}
        />

        {/* Row 2 */}
        <SelectField
          placeholder="Модель авто"
          value={draft.model}
          onChange={(v) => updateField('model', v)}
          options={modelOptions}
          buttonClassName={SINGLE_SELECT_CLASS}
        />

        <div className="h-[44px] rounded-[12px] bg-white border border-[#E7E4EA] grid grid-cols-[1.32fr_0.68fr] items-center focus-within:border-[#0D3EA8] transition-colors">
          <SelectField
            placeholder="Год от"
            value={draft.minYear}
            onChange={(v) => updateField('minYear', v)}
            options={yearOptions}
            buttonClassName={SPLIT_SELECT_CLASS}
          />
          <div className="border-l border-[#E7E4EA]">
            <SelectField
              placeholder="до"
              value={draft.maxYear}
              onChange={(v) => updateField('maxYear', v)}
              options={yearOptions}
              buttonClassName="h-[42px] pl-2.5 pr-2 bg-transparent"
            />
          </div>
        </div>

        <div className="h-[44px] rounded-[12px] bg-white border border-[#E7E4EA] grid grid-cols-[1.32fr_0.68fr] items-center focus-within:border-[#0D3EA8] transition-colors">
          <SelectField
            placeholder="Объём от, л"
            value={draft.minVolume}
            onChange={(v) => updateField('minVolume', v)}
            options={volumeOptions}
            buttonClassName={SPLIT_SELECT_CLASS}
          />
          <div className="border-l border-[#E7E4EA]">
            <SelectField
              placeholder="до"
              value={draft.maxVolume}
              onChange={(v) => updateField('maxVolume', v)}
              options={volumeOptions}
              buttonClassName="h-[42px] pl-2.5 pr-2 bg-transparent"
            />
          </div>
        </div>

        <SelectField
          placeholder="Тип КПП"
          value={draft.transmission}
          onChange={(v) => updateField('transmission', v)}
          options={transmissionOptions}
          buttonClassName={SINGLE_SELECT_CLASS}
        />

        <SelectField
          placeholder="Цвет"
          value={draft.color}
          onChange={(v) => updateField('color', v)}
          options={colorOptions}
          buttonClassName={SINGLE_SELECT_CLASS}
        />
      </div>

      <div className="mt-4 flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-3 sm:gap-5">
        <button
          type="button"
          onClick={onReset}
          className="h-9 sm:h-auto text-[13px] text-[#6E7485] hover:text-[#161E2E] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <span>Сбросить все</span>
          <span aria-hidden="true" className="text-[15px] leading-none">
            ×
          </span>
        </button>

        <button
          type="submit"
          className="w-full sm:w-auto h-[42px] px-7 rounded-[12px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white text-[13px] md:text-[14px] font-medium transition-colors cursor-pointer"
        >
          Применить фильтры
        </button>
      </div>
    </form>
  )
}
