import { useEffect, useRef, useState } from 'react'
import chevronDownIcon from '../../assets/icons/chevron-down.svg'
import { formatYearRangeLabel, YearWheelPicker } from '../ui/YearWheelPicker'

interface YearFilterFieldProps {
  minYear: string
  maxYear: string
  onChange: (minYear: string, maxYear: string) => void
}

export function YearFilterField({
  minYear,
  maxYear,
  onChange,
}: YearFilterFieldProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  const rangeLabel = formatYearRangeLabel(minYear, maxYear)

  useEffect(() => {
    if (!open) return
    const handleOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleKey)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Год от и до"
        className={`w-full h-[44px] px-3.5 rounded-[12px] bg-white border flex items-center justify-between gap-2 text-left outline-none cursor-pointer transition-colors ${
          open
            ? 'border-[#0D3EA8]'
            : 'border-[#E7E4EA] focus-visible:border-[#0D3EA8]'
        }`}
      >
        <span
          className={`text-[13px] md:text-[14px] leading-none truncate ${
            rangeLabel ? 'text-[#161E2E] font-medium' : 'text-[#6E7485]'
          }`}
        >
          {rangeLabel ?? 'Год от / до'}
        </span>

        <img
          src={chevronDownIcon}
          alt=""
          className={`w-4 h-4 shrink-0 opacity-65 pointer-events-none transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Выбор года выпуска"
          className="absolute left-0 top-[calc(100%+8px)] z-30 w-[300px] rounded-[16px] bg-white border border-[#E7E4EA] p-4 shadow-xl"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[14px] font-semibold text-[#161E2E]">
              Год выпуска
            </span>
            {rangeLabel && (
              <button
                type="button"
                onClick={() => onChange('', '')}
                className="text-[12px] font-medium text-[#0D3EA8] hover:text-[#0B3490] cursor-pointer"
              >
                Сбросить
              </button>
            )}
          </div>

          <YearWheelPicker
            minYear={minYear}
            maxYear={maxYear}
            onChange={onChange}
          />

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-3.5 w-full h-[38px] rounded-[10px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white text-[13px] font-medium transition-colors cursor-pointer"
          >
            Готово
          </button>
        </div>
      )}
    </div>
  )
}
