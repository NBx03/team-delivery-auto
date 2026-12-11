import { EXTRA_SERVICES, type ExtraService } from '../../data/bottomSections'

interface ExtraServicesSectionProps {
  onConsult: (subject: string) => void
}

function ServiceIcon({ type }: { type: ExtraService['icon'] }) {
  switch (type) {
    case 'plate':
      return (
        <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
          <rect
            x="3"
            y="6"
            width="18"
            height="12"
            rx="2.5"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <path
            d="M7 6v12M10.5 10.5h6.5M10.5 13.5h4.5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      )
    case 'clean':
      return (
        <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
          <path
            d="M10 6h4l1 3h-6l1-3Zm-2 3h8l1.5 9.5A1.5 1.5 0 0 1 16 20H8a1.5 1.5 0 0 1-1.5-1.5L8 9Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M12 3v3M5 7l-1.5-1M19 7l1.5-1"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      )
    case 'shield':
      return (
        <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
          <path
            d="M5 13.5 6.8 8.5A2 2 0 0 1 8.7 7h6.6a2 2 0 0 1 1.9 1.5l1.8 5M4 13.5h16v3.5a1 1 0 0 1-1 1h-1.5v1a1 1 0 0 1-2 0v-1h-7v1a1 1 0 0 1-2 0v-1H5a1 1 0 0 1-1-1v-3.5Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M19.5 4v3M18 5.5h3M4.5 5v2.5M3.25 6.25h2.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      )
    case 'list':
      return (
        <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
          <path
            d="M7 4h7l4 4v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="m9.5 14 1.5 1.5 3.5-3.5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
  }
}

export function ExtraServicesSection({ onConsult }: ExtraServicesSectionProps) {
  return (
    <section className="py-10 bg-[#F2EFF2]">
      <div className="container-page">
        <div className="bg-white rounded-[24px] sm:rounded-[28px] px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12">
          <div className="text-center max-w-[820px] mx-auto">
            <h2 className="font-display-italic text-[24px] sm:text-[30px] lg:text-[34px] leading-tight uppercase text-[#161E2E]">
              ДОПОЛНИТЕЛЬНЫЕ УСЛУГИ
            </h2>
            <p className="mt-2 text-[14px] text-[#6E7485]">
              Наша компания также предоставляет услуги по обслуживанию, защите и
              тюнингу приобретённых автомобилей
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {EXTRA_SERVICES.map((service) => (
              <div
                key={service.id}
                className="rounded-[16px] bg-[#F4F0F4] p-3.5 flex items-center gap-3.5"
              >
                <div className="w-11 h-11 rounded-[10px] bg-white flex items-center justify-center text-[#0D3EA8] shrink-0">
                  <ServiceIcon type={service.icon} />
                </div>
                <div className="min-w-0">
                  <div className="text-[12px] text-[#6E7485] leading-snug break-words">
                    {service.title}
                  </div>
                  <div className="text-[15px] font-semibold text-[#161E2E] mt-0.5">
                    {service.price}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={() => onConsult('Дополнительные услуги')}
              className="w-full sm:w-auto h-[46px] px-8 rounded-[12px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white text-[14px] font-medium transition-colors cursor-pointer"
            >
              Получить консультацию
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
