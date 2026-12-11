import type { ActiveFilterChip, FilterChipId } from './filterHelpers'

interface CatalogFilterChipsProps {
  chips: ActiveFilterChip[]
  onRemove: (chipId: FilterChipId) => void
  onReset: () => void
  showReset?: boolean
  className?: string
}

export function CatalogFilterChips({
  chips,
  onRemove,
  onReset,
  showReset = true,
  className = '',
}: CatalogFilterChipsProps) {
  if (chips.length === 0) return null

  return (
    <div
      className={`flex flex-wrap items-center gap-2 ${className}`}
      aria-label="Активные фильтры"
    >
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          onClick={() => onRemove(chip.id)}
          aria-label={`Удалить фильтр ${chip.label}`}
          className="min-h-[40px] sm:min-h-[34px] max-w-full px-3.5 sm:px-3 py-1.5 rounded-full bg-[#F4F0F4] hover:bg-[#EAE5EC] border border-[#E7E4EA] text-[13px] text-[#161E2E] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <span className="truncate">{chip.label}</span>
          <span
            aria-hidden="true"
            className="text-[#6E7485] text-[16px] leading-none shrink-0"
          >
            ×
          </span>
        </button>
      ))}

      {showReset && (
        <button
          type="button"
          onClick={onReset}
          className="min-h-[40px] sm:min-h-[34px] px-3 text-[13px] font-medium text-[#0D3EA8] hover:text-[#0B3490] whitespace-nowrap transition-colors cursor-pointer"
        >
          Сбросить все
        </button>
      )}
    </div>
  )
}
