import { useEffect, useState } from 'react'
import { prefersReducedMotion } from '../../hooks/useReveal'

export function ScrollToTopButton() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 600)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleClick = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    })
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Наверх"
      title="Наверх"
      className={`fixed bottom-4 right-4 sm:bottom-7 sm:right-7 z-30 w-11 h-11 rounded-[12px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white border border-white/15 shadow-lg flex items-center justify-center transition-all duration-200 cursor-pointer ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      <svg viewBox="0 0 20 20" fill="none" className="w-5 h-5">
        <path
          d="M10 15.833V4.167m0 0L5.417 8.75M10 4.167l4.583 4.583"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  )
}
