import { BRAND_LOGOS } from '../../data/sections'

export function BrandLogosSection() {
  return (
    <section
      aria-label="Популярные марки автомобилей"
      className="relative z-10 -mt-7 rounded-t-[28px] bg-white pt-8 pb-6"
    >
      <div className="container-page">
        <div className="flex items-center justify-start lg:justify-between gap-6 lg:gap-5 overflow-x-auto py-2 no-scrollbar scroll-smooth">
          {BRAND_LOGOS.map((brand) => (
            <div
              key={brand.name}
              className="shrink-0 flex items-center justify-center h-[52px] px-1 opacity-90 hover:opacity-100 transition-opacity"
              title={brand.name}
            >
              <img
                src={brand.src}
                alt={brand.name}
                className="max-h-[44px] max-w-[78px] w-auto object-contain grayscale contrast-125"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
