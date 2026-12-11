import { useEffect, useRef, useState } from 'react'
import chevronDownIcon from '../../assets/icons/chevron-down.svg'

export interface SelectOption {
  value: string
  label: string
}

interface SelectFieldProps {
  icon?: string
  placeholder: string
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  className?: string
  buttonClassName?: string
  textClassName?: string
  showResetOption?: boolean
}

export function SelectField({
  icon,
  placeholder,
  value,
  onChange,
  options,
  className = '',
  buttonClassName = 'h-[46px] px-3.5 rounded-[12px] bg-white border border-[#E7E4EA]',
  textClassName = 'text-[13px] md:text-[14px]',
  showResetOption = true,
}: SelectFieldProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  const selectedOption = options.find((opt) => opt.value === value)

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
    <div ref={rootRef} className={`relative min-w-0 ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={placeholder}
        className={`w-full flex items-center justify-between gap-2 text-left outline-none cursor-pointer transition-colors focus:border-[#0D3EA8] ${buttonClassName}`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          {icon && (
            <img
              src={icon}
              alt=""
              className="w-[18px] h-[18px] shrink-0 opacity-75 pointer-events-none"
            />
          )}
          <span
            className={`${textClassName} leading-none truncate ${
              selectedOption ? 'text-[#161E2E] font-medium' : 'text-[#6E7485]'
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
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
        <ul
          role="listbox"
          aria-label={placeholder}
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 min-w-[140px] max-h-60 overflow-y-auto rounded-[12px] bg-white border border-[#E7E4EA] py-1 shadow-lg"
        >
          {showResetOption && (
            <li>
              <button
                type="button"
                role="option"
                aria-selected={value === ''}
                onClick={() => {
                  onChange('')
                  setOpen(false)
                }}
                className={`w-full px-3.5 py-2 text-left text-[13px] transition-colors cursor-pointer ${
                  value === ''
                    ? 'bg-[#F4F0F4] text-[#0D3EA8] font-medium'
                    : 'text-[#6E7485] hover:bg-[#F4F0F4]'
                }`}
              >
                {placeholder}
              </button>
            </li>
          )}
          {options.map((opt) => {
            const active = opt.value === value
            return (
              <li key={opt.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(opt.value)
                    setOpen(false)
                  }}
                  className={`w-full px-3.5 py-2 text-left text-[13px] md:text-[14px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F4F0F4] text-[#0D3EA8] font-medium'
                      : 'text-[#161E2E] hover:bg-[#F4F0F4]'
                  }`}
                >
                  {opt.label}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
