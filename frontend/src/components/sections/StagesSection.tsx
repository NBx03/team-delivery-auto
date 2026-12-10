import { useCallback, useEffect, useRef, useState } from 'react'
import { WORK_STAGES } from '../../data/bottomSections'

interface StagesSectionProps {
  onRequest: (subject: string) => void
}

export function StagesSection({ onRequest }: StagesSectionProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const dragState = useRef<{
    isDown: boolean
    startX: number
    scrollLeft: number
    moved: boolean
  }>({ isDown: false, startX: 0, scrollLeft: 0, moved: false })

  const [isDragging, setIsDragging] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const updateScrollHints = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2)
  }, [])

  useEffect(() => {
    updateScrollHints()
    window.addEventListener('resize', updateScrollHints)
    return () => window.removeEventListener('resize', updateScrollHints)
  }, [updateScrollHints])

  useEffect(() => {
    const el = trackRef.current
    if (!el) return

    const onWheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth + 1) return
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return

      const canLeft = el.scrollLeft > 1
      const canRight = el.scrollLeft + el.clientWidth < el.scrollWidth - 1

      if ((e.deltaY > 0 && canRight) || (e.deltaY < 0 && canLeft)) {
        e.preventDefault()
        el.scrollLeft += e.deltaY
      }
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!dragState.current.isDown || !trackRef.current) return
      const dx = e.pageX - dragState.current.startX
      if (Math.abs(dx) > 3) dragState.current.moved = true
      trackRef.current.scrollLeft = dragState.current.scrollLeft - dx
    }

    const onMouseUp = () => {
      if (!dragState.current.isDown) return
      dragState.current.isDown = false
      setIsDragging(false)
    }

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
    }
  }, [])

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!trackRef.current || e.button !== 0) return
    dragState.current = {
      isDown: true,
      startX: e.pageX,
      scrollLeft: trackRef.current.scrollLeft,
      moved: false,
    }
    setIsDragging(true)
  }

  return (
    <section className="py-12 md:py-16 bg-white">
      <div className="container-page">
        <div className="text-center">
          <h2 className="font-display-italic text-[26px] sm:text-[32px] lg:text-[38px] leading-tight uppercase text-[#161E2E]">
            ЭТАПЫ РАБОТЫ
          </h2>
          <p className="mt-1.5 text-[14px] text-[#6E7485]">
            Полное сопровождение сделки и связь 24/7
          </p>
        </div>

        <div className="relative mt-7 sm:mt-8">
          <div
            ref={trackRef}
            onScroll={updateScrollHints}
            onMouseDown={handleMouseDown}
            onClickCapture={(e) => {
              if (dragState.current.moved) {
                e.stopPropagation()
                dragState.current.moved = false
              }
            }}
            style={{
              scrollSnapType: isDragging ? 'none' : 'x proximity',
            }}
            className={`flex flex-col sm:flex-row gap-4 sm:gap-5 sm:overflow-x-auto no-scrollbar sm:pr-8 ${
              isDragging
                ? 'sm:cursor-grabbing select-none'
                : 'sm:cursor-grab'
            }`}
          >
            {WORK_STAGES.map((stage) => (
              <article
                key={stage.number}
                style={{ scrollSnapAlign: 'start' }}
                className="relative rounded-[22px] bg-[#F4F0F4] p-5 sm:p-7 min-h-[210px] sm:min-h-[248px] lg:min-h-[268px] overflow-hidden flex flex-col justify-between w-full sm:w-[calc((100%-20px)/2.08)] lg:w-[calc((100%-40px)/3.12)] shrink-0"
              >
                <div className="relative z-10">
                  <h3 className="text-[20px] font-medium text-[#161E2E]">
                    {stage.title}
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-[1.5] text-[#6E7485] max-w-[340px]">
                    {stage.description}
                  </p>

                  {stage.hasCta && (
                    <button
                      type="button"
                      onClick={() => onRequest(`Этап 1: ${stage.title}`)}
                      className="mt-6 h-[42px] px-6 rounded-[12px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white text-[14px] font-medium transition-colors cursor-pointer"
                    >
                      Оставить заявку
                    </button>
                  )}
                </div>

                <span
                  aria-hidden="true"
                  className="pointer-events-none select-none font-display-italic text-[110px] sm:text-[132px] lg:text-[152px] leading-none text-[#EAE5EC] absolute right-4 -bottom-5 sm:-bottom-7"
                >
                  {stage.number}
                </span>
              </article>
            ))}
          </div>

          <div
            aria-hidden="true"
            className={`hidden sm:block pointer-events-none absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-white via-white/75 to-transparent transition-opacity duration-200 ${
              canScrollRight ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>
      </div>
    </section>
  )
}
