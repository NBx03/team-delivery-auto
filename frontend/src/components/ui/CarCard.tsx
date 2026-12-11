import { Link, useNavigate } from 'react-router-dom'
import type { CarItem } from '../../data/cars'

interface CarCardProps {
  car: CarItem
  onRequest: (car: CarItem) => void
  variant?: 'home' | 'catalog'
}

export function CarCard({ car, onRequest, variant = 'home' }: CarCardProps) {
  const navigate = useNavigate()
  const isCatalog = variant === 'catalog'

  return (
    <article
      onClick={() => navigate(`/car/${car.id}`)}
      className="bg-[#F4F0F4] rounded-[20px] p-4 flex flex-col cursor-pointer group transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-14px_rgba(22,30,46,0.18)]"
    >
      <div className="relative rounded-[14px] overflow-hidden aspect-[16/10] bg-[#E5E2E7]">
        {car.image && (
          <img
            src={car.image}
            alt={car.title}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 ease-out"
            loading="lazy"
          />
        )}

        {isCatalog && (
          <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-[8px] bg-[#161E2E]/50 backdrop-blur-sm text-white text-[11px] font-medium leading-none">
            {car.source}
          </span>
        )}

        {isCatalog ? (
          <span
            aria-label={`Фотографий: ${car.gallery.length}`}
            className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-[8px] bg-[#161E2E]/50 backdrop-blur-sm text-white text-[12px] font-medium leading-none flex items-center gap-1"
          >
            <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
              <rect
                x="1.75"
                y="3.25"
                width="12.5"
                height="9.5"
                rx="2"
                stroke="currentColor"
                strokeWidth="1.3"
              />
              <circle cx="5.5" cy="6.5" r="1" fill="currentColor" />
              <path
                d="m3.5 11.2 2.8-2.6 2 1.8 2.2-2.2 2 2.4"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {car.gallery.length}
          </span>
        ) : (
          <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-[8px] bg-[#161E2E]/45 backdrop-blur-sm text-white text-[12px] font-medium leading-none">
            {car.rating}
          </span>
        )}
      </div>

      <div className="pt-4 px-1 flex flex-col flex-1">
        <h3 className="text-[17px] sm:text-[18px] font-medium text-[#161E2E] leading-snug">
          <Link
            to={`/car/${car.id}`}
            onClick={(e) => e.stopPropagation()}
            className="hover:text-[#0D3EA8] transition-colors"
          >
            {car.title}
          </Link>
        </h3>
        <p className="text-[13px] text-[#7D8392] mt-1">
          {car.year} • {car.fuel} • {car.mileage}
        </p>

        <div className="mt-4 pt-1 flex items-center justify-between gap-2 sm:gap-3">
          <span className="text-[18px] sm:text-[20px] font-medium text-[#161E2E] whitespace-nowrap">
            {car.priceFormatted}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onRequest(car)
            }}
            className={`h-[44px] sm:h-[42px] px-3.5 sm:px-5 rounded-[10px] text-[13px] sm:text-[14px] font-medium transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
              isCatalog
                ? 'bg-white border border-[#E7E4EA] text-[#161E2E] hover:bg-[#0D3EA8] hover:border-[#0D3EA8] hover:text-white'
                : 'bg-white text-[#161E2E] hover:bg-[#0D3EA8] hover:text-white'
            }`}
          >
            Оставить заявку
          </button>
        </div>
      </div>
    </article>
  )
}
