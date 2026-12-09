import type { CarItem } from '../../data/cars'

interface CarCardProps {
  car: CarItem
  onRequest: (car: CarItem) => void
}

export function CarCard({ car, onRequest }: CarCardProps) {
  return (
    <article className="bg-[#F4F0F4] rounded-[20px] p-4 flex flex-col">
      <div className="relative rounded-[14px] overflow-hidden aspect-[16/10] bg-[#E5E2E7]">
        <img
          src={car.image}
          alt={car.title}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-[8px] bg-[#161E2E]/45 backdrop-blur-sm text-white text-[12px] font-medium leading-none">
          {car.rating}
        </span>
      </div>

      <div className="pt-4 px-1 flex flex-col flex-1">
        <h3 className="text-[18px] font-medium text-[#161E2E] leading-snug">
          {car.title}
        </h3>
        <p className="text-[13px] text-[#7D8392] mt-1">
          {car.year} • {car.fuel} • {car.mileage}
        </p>

        <div className="mt-4 pt-1 flex items-center justify-between gap-3">
          <span className="text-[20px] font-medium text-[#161E2E] whitespace-nowrap">
            {car.priceFormatted}
          </span>
          <button
            type="button"
            onClick={() => onRequest(car)}
            className="h-[42px] px-5 rounded-[10px] bg-white text-[#161E2E] text-[14px] font-medium hover:bg-[#0D3EA8] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            Оставить заявку
          </button>
        </div>
      </div>
    </article>
  )
}
