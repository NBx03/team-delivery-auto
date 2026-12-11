import { useCallback, useEffect, useRef, useState } from 'react'
import { TEAM_MEMBERS } from '../../data/bottomSections'
import { prefersReducedMotion } from '../../hooks/useReveal'

function getTeamPerView(): number {
  if (typeof window === 'undefined') return 3
  if (window.innerWidth >= 1024) return 3
  if (window.innerWidth >= 640) return 2
  return 1
}

export function TeamSection() {
  const trackRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [visibleCount, setVisibleCount] = useState<number>(() =>
    getTeamPerView(),
  )

  const maxIndex = Math.max(0, TEAM_MEMBERS.length - visibleCount)
  const showArrows = maxIndex > 0

  const syncFromScroll = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    const children = el.children
    if (children.length === 0) return

    let closestIdx = 0
    let minDiff = Number.POSITIVE_INFINITY
    for (let i = 0; i < children.length; i += 1) {
      const child = children[i] as HTMLElement
      const diff = Math.abs(child.offsetLeft - el.scrollLeft)
      if (diff < minDiff) {
        minDiff = diff
        closestIdx = i
      }
    }
    setActiveIndex(Math.min(closestIdx, maxIndex))
  }, [maxIndex])

  useEffect(() => {
    const onResize = () => {
      const nextCount = getTeamPerView()
      setVisibleCount(nextCount)
      syncFromScroll()
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [syncFromScroll])

  const scrollToIndex = (index: number) => {
    const el = trackRef.current
    if (!el) return
    const clamped = Math.max(0, Math.min(maxIndex, index))
    const target = el.children[clamped] as HTMLElement | undefined
    if (!target) return

    setActiveIndex(clamped)
    el.scrollTo({
      left: target.offsetLeft,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    })
  }

  return (
    <section id="about" className="scroll-mt-20 py-12 md:py-16 bg-white">
      <div className="container-page">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display-italic text-[24px] sm:text-[30px] lg:text-[34px] leading-tight uppercase text-[#161E2E]">
            НАША КОМАНДА
          </h2>

          {showArrows && (
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => scrollToIndex(activeIndex - 1)}
                disabled={activeIndex <= 0}
                aria-label="Предыдущий сотрудник"
                className="w-[44px] h-[44px] rounded-[12px] border border-[#0D3EA8]/40 text-[#0D3EA8] hover:bg-[#0D3EA8] hover:text-white disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center transition-all duration-200 cursor-pointer"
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
                onClick={() => scrollToIndex(activeIndex + 1)}
                disabled={activeIndex >= maxIndex}
                aria-label="Следующий сотрудник"
                className="w-[44px] h-[44px] rounded-[12px] border border-[#0D3EA8]/40 text-[#0D3EA8] hover:bg-[#0D3EA8] hover:text-white disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center transition-all duration-200 cursor-pointer"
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
          )}
        </div>

        <div
          ref={trackRef}
          onScroll={syncFromScroll}
          className="mt-6 flex gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory lg:overflow-visible"
        >
          {TEAM_MEMBERS.map((member) => (
            <article
              key={member.id}
              className="rounded-[20px] bg-[#F4F0F4] overflow-hidden flex flex-col w-full sm:w-[calc((100%-20px)/2)] lg:w-[calc((100%-40px)/3)] shrink-0 snap-start"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#1D2433]">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>

              <div className="p-4 sm:p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="text-[18px] font-medium text-[#161E2E]">
                    {member.name}
                  </h3>
                  <span className="px-3.5 py-1 rounded-full border border-[#161E2E]/70 text-[12px] text-[#161E2E] whitespace-nowrap">
                    {member.badge}
                  </span>
                </div>

                <p className="mt-4 text-[13px] leading-[1.48] text-[#6E7485] break-words">
                  {member.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
