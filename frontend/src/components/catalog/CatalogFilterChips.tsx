import type { ActiveFilterChip, FilterChipId } from './filterHelpers'

interface CatalogFilterChipsProps {
  chips: ActiveFilterChip[]
  onRemove: (chipId: FilterChipId) => void
  onReset: () => void
  className?: string
}

export function CatalogFilterChips({
  chips,
  onRemove,
  onReset,
  className = '',
}: CatalogFilterChipsProps) {
  if (chips.length === 0) return null

  return (
    <div
      className={`flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 lg:flex-wrap lg:overflow-visible lg:pb-0 ${className}`}
      aria-label="Активные фильтры"
    >
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          onClick={() => onRemove(chip.id)}
          aria-label={`Удалить фильтр ${chip.label}`}
          className="h-[32px] px-3 rounded-full bg-[#F4F0F4] hover:bg-[#EAE5EC] border border-[#E7E4EA] text-[12px] md:text-[13px] text-[#161E2E] inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap transition-colors cursor-pointer"
        >
          <span>{chip.label}</span>
          <span
            aria-hidden="true"
            className="text-[#6E7485] text-[15px] leading-none"
          >
            ×
          </span>
        </button>
      ))}

      <button
        type="button"
        onClick={onReset}
        className="h-[32px] px-2.5 text-[12px] md:text-[13px] font-medium text-[#0D3EA8] hover:text-[#0B3490] shrink-0 whitespace-nowrap transition-colors cursor-pointer"
      >
        Сбросить все
      </button>
    </div>
  )
}
