import { WORK_STAGES } from '../../data/bottomSections'

interface StagesSectionProps {
  onRequest: (subject: string) => void
}

export function StagesSection({ onRequest }: StagesSectionProps) {
  return (
    <section className="py-12 md:py-16 bg-white overflow-hidden">
      <div className="container-page">
        <div className="text-center">
          <h2 className="font-display-italic text-[30px] md:text-[38px] leading-tight uppercase text-[#161E2E]">
            ЭТАПЫ РАБОТЫ
          </h2>
          <p className="mt-1.5 text-[14px] text-[#6E7485]">
            Полное сопровождение сделки и связь 24/7
          </p>
        </div>

        <div className="mt-8 flex flex-col md:flex-row gap-5">
          {WORK_STAGES.map((stage) => (
            <article
              key={stage.number}
              className="relative rounded-[22px] bg-[#F4F0F4] p-7 min-h-[268px] overflow-hidden flex flex-col justify-between md:w-[calc((100%-40px)/3.06)] shrink-0"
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
                className="pointer-events-none select-none font-display-italic text-[152px] leading-none text-[#EAE5EC] absolute right-4 -bottom-7"
              >
                {stage.number}
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
