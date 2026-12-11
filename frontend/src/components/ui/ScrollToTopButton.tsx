import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../../hooks/useReveal'

function isInputFocused(): boolean {
  const el = document.activeElement
  if (!el) return false
  const tag = el.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
}

export function ScrollToTopButton() {
  const [visible, setVisible] = useState(false)
  const lastScrollY = useRef(0)

  useEffect(() => {
    const updateVisibility = () => {
      const y = window.scrollY
      const isMobile = window.innerWidth < 768
      const scrollingUp = y < lastScrollY.current - 6
      const scrollingDown = y > lastScrollY.current + 6
      lastScrollY.current = y

      if (y <= 600 || isInputFocused()) {
        setVisible(false)
        return
      }

      if (!isMobile) {
        setVisible(true)
        return
      }

      // On mobile (< 768px), appear when scrolling up so the button never blocks cards or inputs while scrolling down
      if (scrollingUp) {
        setVisible(true)
      } else if (scrollingDown) {
        setVisible(false)
      }
    }

    const onFocusChange = () => {
      if (isInputFocused()) {
        setVisible(false)
      } else {
        updateVisibility()
      }
    }

    lastScrollY.current = window.scrollY
    updateVisibility()
    window.addEventListener('scroll', updateVisibility, { passive: true })
    window.addEventListener('resize', updateVisibility)
    document.addEventListener('focusin', onFocusChange)
    document.addEventListener('focusout', onFocusChange)
    return () => {
      window.removeEventListener('scroll', updateVisibility)
      window.removeEventListener('resize', updateVisibility)
      document.removeEventListener('focusin', onFocusChange)
      document.removeEventListener('focusout', onFocusChange)
    }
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
