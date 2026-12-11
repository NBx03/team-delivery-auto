import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'

export const DEFAULT_WHEEL_START_YEAR = 2010
export const DEFAULT_WHEEL_END_YEAR = 2026

const ITEM_HEIGHT = 40
const VISIBLE_ROWS = 5
const WHEEL_HEIGHT = ITEM_HEIGHT * VISIBLE_ROWS
const SPACER_HEIGHT = ITEM_HEIGHT * Math.floor(VISIBLE_ROWS / 2)

export interface YearWheelOption {
  value: string
  label: string
}

export interface YearWheelPickerProps {
  minYear: string
  maxYear: string
  onChange: (minYear: string, maxYear: string) => void
  startYear?: number
  endYear?: number
  className?: string
}

export function formatYearRangeLabel(
  minYear: string,
  maxYear: string,
): string | null {
  if (!minYear && !maxYear) return null
  if (minYear && maxYear) {
    return minYear === maxYear ? minYear : `${minYear} — ${maxYear}`
  }
  if (minYear) return `от ${minYear}`
  return `до ${maxYear}`
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

interface WheelColumnProps {
  label: string
  ariaLabel: string
  value: string
  options: readonly YearWheelOption[]
  onSelect: (value: string) => void
}

function WheelColumn({
  label,
  ariaLabel,
  value,
  options,
  onSelect,
}: WheelColumnProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const lastCommittedRef = useRef<string>(value)
  const programmaticTopRef = useRef<number | null>(null)
  const settleTimerRef = useRef<number | null>(null)
  const programmaticClearTimerRef = useRef<number | null>(null)
  const onSelectRef = useRef(onSelect)
  onSelectRef.current = onSelect

  const valueIndex = useMemo(() => {
    const idx = options.findIndex((opt) => opt.value === value)
    return idx >= 0 ? idx : 0
  }, [options, value])

  const [visualIndex, setVisualIndex] = useState<number>(valueIndex)

  const clearTimers = useCallback(() => {
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current)
      settleTimerRef.current = null
    }
    if (programmaticClearTimerRef.current !== null) {
      window.clearTimeout(programmaticClearTimerRef.current)
      programmaticClearTimerRef.current = null
    }
  }, [])

  // Position scroll immediately on initial mount without triggering an animation
  useLayoutEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.scrollTop = valueIndex * ITEM_HEIGHT
    setVisualIndex(valueIndex)
    lastCommittedRef.current = value
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Smoothly align wheel when value changes externally (reset or range sync)
  useEffect(() => {
    if (value === lastCommittedRef.current) return
    lastCommittedRef.current = value
    setVisualIndex(valueIndex)

    const el = scrollRef.current
    if (!el) return
    const targetTop = valueIndex * ITEM_HEIGHT
    if (Math.abs(el.scrollTop - targetTop) <= 1) return

    programmaticTopRef.current = targetTop
    if (programmaticClearTimerRef.current !== null) {
      window.clearTimeout(programmaticClearTimerRef.current)
    }
    programmaticClearTimerRef.current = window.setTimeout(() => {
      programmaticTopRef.current = null
    }, 450)

    el.scrollTo({ top: targetTop, behavior: 'smooth' })
  }, [value, valueIndex])

  const commitAtCurrentScroll = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const finalIdx = clamp(
      Math.round(el.scrollTop / ITEM_HEIGHT),
      0,
      options.length - 1,
    )
    setVisualIndex(finalIdx)
    const nextValue = options[finalIdx].value
    if (nextValue !== lastCommittedRef.current) {
      lastCommittedRef.current = nextValue
      onSelectRef.current(nextValue)
    }
  }, [options])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    const handleScrollEnd = () => {
      if (programmaticTopRef.current !== null) {
        programmaticTopRef.current = null
        return
      }
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current)
        settleTimerRef.current = null
      }
      commitAtCurrentScroll()
    }

    el.addEventListener('scrollend', handleScrollEnd)
    return () => {
      el.removeEventListener('scrollend', handleScrollEnd)
      clearTimers()
    }
  }, [commitAtCurrentScroll, clearTimers])

  const selectIndex = useCallback(
    (idx: number) => {
      const safeIdx = clamp(idx, 0, options.length - 1)
      const nextValue = options[safeIdx].value
      const targetTop = safeIdx * ITEM_HEIGHT

      setVisualIndex(safeIdx)
      if (nextValue !== lastCommittedRef.current) {
        lastCommittedRef.current = nextValue
        onSelectRef.current(nextValue)
      }

      const el = scrollRef.current
      if (!el) return

      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current)
        settleTimerRef.current = null
      }
      programmaticTopRef.current = targetTop
      if (programmaticClearTimerRef.current !== null) {
        window.clearTimeout(programmaticClearTimerRef.current)
      }
      programmaticClearTimerRef.current = window.setTimeout(() => {
        programmaticTopRef.current = null
      }, 450)

      el.scrollTo({ top: targetTop, behavior: 'smooth' })
    },
    [options],
  )

  const handleScroll = () => {
    const el = scrollRef.current
    if (!el) return

    if (programmaticTopRef.current !== null) {
      if (Math.abs(el.scrollTop - programmaticTopRef.current) < 2) {
        programmaticTopRef.current = null
      }
      return
    }

    const nearestIdx = clamp(
      Math.round(el.scrollTop / ITEM_HEIGHT),
      0,
      options.length - 1,
    )
    setVisualIndex(nearestIdx)

    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current)
    }
    settleTimerRef.current = window.setTimeout(() => {
      settleTimerRef.current = null
      commitAtCurrentScroll()
    }, 90)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      selectIndex(visualIndex + 1)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      selectIndex(visualIndex - 1)
    } else if (e.key === 'Home') {
      e.preventDefault()
      selectIndex(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      selectIndex(options.length - 1)
    }
  }

  return (
    <div className="flex flex-col items-stretch">
      <div className="mb-1.5 text-center text-[11px] font-semibold uppercase tracking-wider text-[#6E7485]">
        {label}
      </div>

      <div
        className="relative rounded-[14px] bg-white border border-[#E7E4EA] overflow-hidden select-none"
        style={{ height: `${WHEEL_HEIGHT}px` }}
      >
        {/* Center selection highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-2 top-1/2 -translate-y-1/2 rounded-[10px] bg-[#0D3EA8]/[0.08] border border-[#0D3EA8]/20 z-10"
          style={{ height: `${ITEM_HEIGHT}px` }}
        />

        {/* Top gradient fade */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[72px] bg-gradient-to-b from-white via-white/85 to-transparent z-20"
        />

        {/* Bottom gradient fade */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[72px] bg-gradient-to-t from-white via-white/85 to-transparent z-20"
        />

        <div
          ref={scrollRef}
          role="listbox"
          tabIndex={0}
          aria-label={ariaLabel}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          className="h-full overflow-y-auto no-scrollbar overscroll-contain snap-y snap-mandatory outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0D3EA8]/40"
        >
          <div style={{ height: `${SPACER_HEIGHT}px` }} aria-hidden="true" />
          {options.map((opt, idx) => {
            const isSelected = idx === visualIndex
            return (
              <button
                key={opt.value || 'any'}
                type="button"
                role="option"
                aria-selected={isSelected}
                tabIndex={-1}
                onClick={() => selectIndex(idx)}
                style={{ height: `${ITEM_HEIGHT}px` }}
                className={`w-full snap-center flex items-center justify-center transition-colors duration-150 cursor-pointer ${
                  isSelected
                    ? 'text-[#0D3EA8] font-semibold text-[16px]'
                    : 'text-[#6E7485] hover:text-[#161E2E] text-[14px]'
                }`}
              >
                {opt.label}
              </button>
            )
          })}
          <div style={{ height: `${SPACER_HEIGHT}px` }} aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}

/**
 * Dual iOS-style scroll-snap wheel picker for selecting a year range (От / До)
 * with automatic range synchronization.
 */
export function YearWheelPicker({
  minYear,
  maxYear,
  onChange,
  startYear = DEFAULT_WHEEL_START_YEAR,
  endYear = DEFAULT_WHEEL_END_YEAR,
  className = '',
}: YearWheelPickerProps) {
  const options = useMemo<YearWheelOption[]>(() => {
    const items: YearWheelOption[] = [{ value: '', label: 'Любой' }]
    for (let y = startYear; y <= endYear; y += 1) {
      items.push({ value: String(y), label: String(y) })
    }
    return items
  }, [startYear, endYear])

  const handleMinChange = (nextMin: string) => {
    if (nextMin !== '' && maxYear !== '' && Number(nextMin) > Number(maxYear)) {
      onChange(nextMin, nextMin)
      return
    }
    onChange(nextMin, maxYear)
  }

  const handleMaxChange = (nextMax: string) => {
    if (nextMax !== '' && minYear !== '' && Number(nextMax) < Number(minYear)) {
      onChange(nextMax, nextMax)
      return
    }
    onChange(minYear, nextMax)
  }

  return (
    <div className={`grid grid-cols-2 gap-3 ${className}`}>
      <WheelColumn
        label="От"
        ariaLabel="Год от"
        value={minYear}
        options={options}
        onSelect={handleMinChange}
      />
      <WheelColumn
        label="До"
        ariaLabel="Год до"
        value={maxYear}
        options={options}
        onSelect={handleMaxChange}
      />
    </div>
  )
}
