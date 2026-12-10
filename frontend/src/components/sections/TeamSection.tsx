import { useState } from 'react'
import { TEAM_MEMBERS } from '../../data/bottomSections'

export function TeamSection() {
  const [startIndex, setStartIndex] = useState(0)
  const visibleCount = 3

  const handlePrev = () => {
    setStartIndex((prev) =>
      prev === 0 ? Math.max(0, TEAM_MEMBERS.length - visibleCount) : prev - 1,
    )
  }

  const handleNext = () => {
    setStartIndex((prev) =>
      prev + visibleCount >= TEAM_MEMBERS.length ? 0 : prev + 1,
    )
  }

  const visibleMembers = TEAM_MEMBERS.slice(startIndex, startIndex + visibleCount)

  return (
    <section id="about" className="py-12 md:py-16 bg-white">
      <div className="container-page">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display-italic text-[24px] sm:text-[30px] lg:text-[34px] leading-tight uppercase text-[#161E2E]">
            НАША КОМАНДА
          </h2>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Предыдущий сотрудник"
              className="w-[42px] h-[42px] rounded-[12px] border border-[#0D3EA8]/40 text-[#0D3EA8] hover:bg-[#0D3EA8] hover:text-white flex items-center justify-center transition-all duration-200 cursor-pointer"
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
              aria-label="Следующий сотрудник"
              className="w-[42px] h-[42px] rounded-[12px] border border-[#0D3EA8]/40 text-[#0D3EA8] hover:bg-[#0D3EA8] hover:text-white flex items-center justify-center transition-all duration-200 cursor-pointer"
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

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleMembers.map((member) => (
            <article
              key={member.id}
              className="rounded-[20px] bg-[#F4F0F4] overflow-hidden flex flex-col"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#1D2433]">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="text-[18px] font-medium text-[#161E2E]">
                    {member.name}
                  </h3>
                  <span className="px-3.5 py-1 rounded-full border border-[#161E2E]/70 text-[12px] text-[#161E2E] whitespace-nowrap">
                    {member.badge}
                  </span>
                </div>

                <p className="mt-4 text-[13px] leading-[1.48] text-[#6E7485]">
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
