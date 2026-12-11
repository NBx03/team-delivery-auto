interface RangeNumberInputProps {
  minValue: string
  maxValue: string
  onMinChange: (value: string) => void
  onMaxChange: (value: string) => void
  minPlaceholder: string
  maxPlaceholder?: string
  minAriaLabel: string
  maxAriaLabel: string
  heightClassName?: string
  textClassName?: string
}

export function RangeNumberInput({
  minValue,
  maxValue,
  onMinChange,
  onMaxChange,
  minPlaceholder,
  maxPlaceholder = 'до',
  minAriaLabel,
  maxAriaLabel,
  heightClassName = 'h-[44px]',
  textClassName = 'text-[13px]',
}: RangeNumberInputProps) {
  return (
    <div
      className={`${heightClassName} rounded-[12px] bg-white border border-[#E7E4EA] grid grid-cols-[1.32fr_0.68fr] items-center overflow-hidden focus-within:border-[#0D3EA8] transition-colors`}
    >
      <input
        type="number"
        min={0}
        inputMode="numeric"
        value={minValue}
        onChange={(e) => onMinChange(e.target.value)}
        placeholder={minPlaceholder}
        aria-label={minAriaLabel}
        className={`w-full h-full pl-3.5 pr-2 ${textClassName} text-[#161E2E] placeholder:text-[#6E7485] outline-none bg-transparent`}
      />
      <input
        type="number"
        min={0}
        inputMode="numeric"
        value={maxValue}
        onChange={(e) => onMaxChange(e.target.value)}
        placeholder={maxPlaceholder}
        aria-label={maxAriaLabel}
        className={`w-full h-full pl-2.5 pr-2 ${textClassName} text-[#161E2E] placeholder:text-[#6E7485] outline-none bg-transparent border-l border-[#E7E4EA]`}
      />
    </div>
  )
}
