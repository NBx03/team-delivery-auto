import { useEffect, useRef } from 'react'
import { SocialButtons } from './SocialButtons'

interface PhotoSliderModalProps {
  isOpen: boolean
  images: string[]
  activeIndex: number
  title: string
  priceFormatted: string
  onChangeIndex: (index: number) => void
  onClose: () => void
  onRequest: () => void
}

export function PhotoSliderModal({
  isOpen,
  images,
  activeIndex,
  title,
  priceFormatted,
  onChangeIndex,
  onClose,
  onRequest,
}: PhotoSliderModalProps) {
  const total = images.length
  const safeIndex = total > 0 ? ((activeIndex % total) + total) % total : 0
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    if (!isOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowLeft' && total > 1) {
        onChangeIndex((safeIndex - 1 + total) % total)
      } else if (e.key === 'ArrowRight' && total > 1) {
        onChangeIndex((safeIndex + 1) % total)
      }
    }

    document.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', handleKey)
    }
  }, [isOpen, safeIndex, total, onChangeIndex, onClose])

  if (!isOpen || total === 0) return null

  const handlePrev = () => onChangeIndex((safeIndex - 1 + total) % total)
  const handleNext = () => onChangeIndex((safeIndex + 1) % total)

  return (
    <div
      className="fixed inset-0 z-50 h-[100dvh] bg-[#1B1D22]/92 backdrop-blur-xs flex flex-col justify-between p-3 sm:p-5 md:p-7 modal-backdrop-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Просмотр фото: ${title}`}
    >
      <div className="shrink-0 flex justify-end">
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть просмотрщик"
          className="w-11 h-11 sm:w-10 sm:h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          ✕
        </button>
      </div>

      <div
        className="relative flex-1 flex items-center justify-center min-h-0 my-2"
        onClick={(e) => e.stopPropagation()}
      >
        {total > 1 && (
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Предыдущее фото"
            className="hidden sm:flex w-11 h-11 rounded-full bg-white/20 hover:bg-white/35 text-white items-center justify-center transition-colors cursor-pointer absolute left-0 md:left-4 z-10"
          >
            <svg viewBox="0 0 20 20" fill="none" className="w-5 h-5">
              <path
                d="M12.5 15 7.5 10l5-5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}

        <div className="w-full max-w-[820px] flex flex-col modal-content-in">
          <div
            onTouchStart={(e) => {
              const touch = e.touches[0]
              touchStartRef.current = touch
                ? { x: touch.clientX, y: touch.clientY }
                : null
            }}
            onTouchEnd={(e) => {
              if (!touchStartRef.current || total <= 1) return
              const touch = e.changedTouches[0]
              if (!touch) return
              const dx = touch.clientX - touchStartRef.current.x
              const dy = touch.clientY - touchStartRef.current.y
              touchStartRef.current = null
              if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
                if (dx < 0) handleNext()
                else handlePrev()
              }
            }}
            className="relative rounded-[14px] sm:rounded-[20px] overflow-hidden aspect-[16/10] bg-black/50 touch-pan-y"
          >
            <img
              src={images[safeIndex]}
              alt={`${title} — фото ${safeIndex + 1} из ${total}`}
              className="w-full h-full object-cover select-none"
            />
            <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-[8px] bg-[#161E2E]/65 text-white text-[12px] font-medium leading-none">
              {safeIndex + 1} / {total}
            </span>

            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Предыдущее фото"
                  className="sm:hidden w-11 h-11 rounded-full bg-black/45 text-white flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Следующее фото"
                  className="sm:hidden w-11 h-11 rounded-full bg-black/45 text-white flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  ›
                </button>
              </>
            )}
          </div>

          <div className="mt-3 rounded-[14px] sm:rounded-[16px] bg-[#55575E]/90 backdrop-blur-md px-4 py-3 md:px-5 md:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-white">
            <div className="min-w-0">
              <div className="text-[14px] md:text-[15px] font-medium uppercase truncate">
                {title}
              </div>
              <div className="text-[13px] md:text-[14px] text-white/85 flex items-center gap-3 mt-0.5">
                <span className="font-medium text-white">
                  от {priceFormatted}
                </span>
                <span className="text-white/65">
                  Фото {safeIndex + 1} / {total}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2.5">
              <button
                type="button"
                onClick={onRequest}
                className="flex-1 sm:flex-none h-[44px] sm:h-[40px] px-4 sm:px-5 rounded-[10px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                Оставить заявку
              </button>
              <SocialButtons variant="solid" showVk={false} size="md" />
            </div>
          </div>
        </div>

        {total > 1 && (
          <button
            type="button"
            onClick={handleNext}
            aria-label="Следующее фото"
            className="hidden sm:flex w-11 h-11 rounded-full bg-white/20 hover:bg-white/35 text-white items-center justify-center transition-colors cursor-pointer absolute right-0 md:right-4 z-10"
          >
            <svg viewBox="0 0 20 20" fill="none" className="w-5 h-5">
              <path
                d="m7.5 15 5-5-5-5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
      </div>

      <div
        className="shrink-0 flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar py-1"
        onClick={(e) => e.stopPropagation()}
      >
        {images.map((src, idx) => {
          const active = idx === safeIndex
          return (
            <button
              key={`${src}-modal-${idx}`}
              type="button"
              onClick={() => onChangeIndex(idx)}
              aria-label={`Показать фото ${idx + 1}`}
              className={`w-[68px] h-[46px] sm:w-[86px] sm:h-[56px] rounded-[8px] sm:rounded-[10px] overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                active
                  ? 'border-white opacity-100'
                  : 'border-transparent opacity-55 hover:opacity-90'
              }`}
            >
              <img
                src={src}
                alt=""
                className="w-full h-full object-cover"
              />
            </button>
          )
        })}
      </div>
    </div>
  )
}
