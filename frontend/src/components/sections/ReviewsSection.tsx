import { useEffect, useId, useRef, useState } from 'react'
import badgeVl from '../../assets/images/badge-vl.png'
import badge2Gis from '../../assets/images/badge-2gis.png'
import badgeYandex from '../../assets/images/badge-yandex.png'
import {
  RATING_PLATFORMS,
  REVIEWS,
  type RatingPlatform,
} from '../../data/bottomSections'
import { prefersReducedMotion } from '../../hooks/useReveal'

function StarRow({ count, size = 14 }: { count: number; size?: number }) {
  const uid = useId()
  const starPath =
    'M10 1.8l2.47 5.01 5.53.8-4 3.9.94 5.51L10 14.42l-4.94 2.6.94-5.51-4-3.9 5.53-.8L10 1.8z'

  return (
    <div className="flex items-center gap-0.5" aria-label={`Оценка ${count} из 5`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const fillRatio = Math.max(0, Math.min(1, count - (i - 1)))
        if (fillRatio >= 1) {
          return (
            <svg key={i} width={size} height={size} viewBox="0 0 20 20" fill="#F5B800">
              <path d={starPath} />
            </svg>
          )
        }
        if (fillRatio <= 0) {
          return (
            <svg key={i} width={size} height={size} viewBox="0 0 20 20" fill="#D9D8DE">
              <path d={starPath} />
            </svg>
          )
        }
        const clipId = `${uid}-star-${i}`
        return (
          <svg key={i} width={size} height={size} viewBox="0 0 20 20">
            <defs>
              <clipPath id={clipId}>
                <rect x="0" y="0" width={20 * fillRatio} height="20" />
              </clipPath>
            </defs>
            <path d={starPath} fill="#D9D8DE" />
            <path d={starPath} fill="#F5B800" clipPath={`url(#${clipId})`} />
          </svg>
        )
      })}
    </div>
  )
}

function PlatformIcon({ type }: { type: RatingPlatform['badgeType'] }) {
  if (type === 'vl') {
    return (
      <img
        src={badgeVl}
        alt=""
        className="w-10 h-10 rounded-[10px] object-contain shrink-0"
      />
    )
  }
  if (type === '2gis') {
    return (
      <img
        src={badge2Gis}
        alt=""
        className="w-10 h-10 rounded-[10px] object-cover shrink-0"
      />
    )
  }
  return (
    <span className="w-10 h-10 rounded-[10px] bg-white flex items-center justify-center shrink-0">
      <img src={badgeYandex} alt="" className="w-6 h-6 object-contain" />
    </span>
  )
}

function getReviewsPerView(): number {
  if (typeof window === 'undefined') return 3
  if (window.innerWidth >= 1024) return 3
  if (window.innerWidth >= 640) return 2
  return 1
}

export function ReviewsSection() {
  const [startIndex, setStartIndex] = useState(0)
  const [visibleCount, setVisibleCount] = useState<number>(() =>
    getReviewsPerView(),
  )
  const touchStartX = useRef<number | null>(null)

  useEffect(() => {
    const onResize = () => {
      const nextCount = getReviewsPerView()
      setVisibleCount(nextCount)
      setStartIndex((prev) =>
        Math.min(prev, Math.max(0, REVIEWS.length - nextCount)),
      )
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const maxIndex = Math.max(0, REVIEWS.length - visibleCount)
  const safeIndex = Math.min(startIndex, maxIndex)

  const handlePrev = () => {
    setStartIndex((prev) => Math.max(0, prev - 1))
  }

  const handleNext = () => {
    setStartIndex((prev) => Math.min(maxIndex, prev + 1))
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current
    const dx = endX - touchStartX.current
    touchStartX.current = null
    if (Math.abs(dx) < 40) return
    if (dx < 0) handleNext()
    else handlePrev()
  }

  const reduced = prefersReducedMotion()

  return (
    <section id="reviews" className="scroll-mt-20 py-12 md:py-16 bg-[#F2EFF2]">
      <div className="container-page">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6">
          <h2 className="font-display-italic text-[26px] sm:text-[32px] lg:text-[36px] leading-tight uppercase text-[#161E2E]">
            ОТЗЫВЫ
          </h2>

          <div className="flex items-center gap-5 sm:gap-8 lg:gap-10 flex-wrap">
            {RATING_PLATFORMS.map((plat) => (
              <div key={plat.name} className="flex items-center gap-3">
                <PlatformIcon type={plat.badgeType} />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[15px] font-semibold text-[#161E2E]">
                      {plat.score}
                    </span>
                    <StarRow count={plat.stars} size={13} />
                  </div>
                  <div className="text-[12px] text-[#6E7485] flex items-center gap-1 mt-0.5">
                    <span>{plat.name}</span>
                    <span aria-hidden="true">↗</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          className="mt-7 overflow-hidden"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className={`flex gap-5 ${
              reduced
                ? ''
                : 'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'
            }`}
            style={{
              transform: `translateX(calc(-${safeIndex} * (100% + 20px) / ${visibleCount}))`,
            }}
          >
            {REVIEWS.map((review) => (
              <article
                key={review.id}
                className="rounded-[20px] bg-white p-5 sm:p-6 flex flex-col justify-between min-h-[200px] sm:min-h-[214px] w-full sm:w-[calc((100%-20px)/2)] lg:w-[calc((100%-40px)/3)] shrink-0"
              >
                <div>
                  <div className="flex items-center gap-3.5">
                    <img
                      src={review.avatar}
                      alt={review.author}
                      className="w-12 h-12 rounded-full object-cover shrink-0 bg-[#E7E4EA]"
                      loading="lazy"
                    />
                    <div>
                      <h3 className="text-[16px] font-medium text-[#161E2E]">
                        {review.author}
                      </h3>
                      <div className="mt-1">
                        <StarRow count={review.stars} size={14} />
                      </div>
                    </div>
                  </div>

                  <p className="mt-4 text-[13px] leading-[1.5] text-[#6E7485]">
                    {review.text}
                  </p>
                </div>

                <div className="mt-5 text-[12px] text-[#8C92A2]">
                  {review.date}
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={handlePrev}
            disabled={safeIndex <= 0}
            aria-label="Предыдущий отзыв"
            className="w-[42px] h-[42px] rounded-[12px] border border-[#0D3EA8]/40 text-[#0D3EA8] hover:bg-[#0D3EA8] hover:text-white disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center transition-all duration-200 cursor-pointer bg-white"
          >
            <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4">
              <path
                d="M15.833 10H4.167m0 0L8.75 5.417M4.167 10l4.583 4.583"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={safeIndex >= maxIndex}
            aria-label="Следующий отзыв"
            className="w-[42px] h-[42px] rounded-[12px] border border-[#0D3EA8]/40 text-[#0D3EA8] hover:bg-[#0D3EA8] hover:text-white disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center transition-all duration-200 cursor-pointer bg-white"
          >
            <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4">
              <path
                d="M4.167 10h11.666m0 0L11.25 5.417M15.833 10l-4.583 4.583"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </section>
  )
}
