import { BRAND_LOGOS } from '../../data/sections'

function BrandLogoRow({ isClone = false }: { isClone?: boolean }) {
  return (
    <div
      aria-hidden={isClone || undefined}
      className={`flex items-center shrink-0 gap-8 sm:gap-11 lg:gap-14 pr-8 sm:pr-11 lg:pr-14 ${
        isClone ? 'brand-marquee-clone' : ''
      }`}
    >
      {BRAND_LOGOS.map((brand) => (
        <div
          key={`${isClone ? 'clone-' : ''}${brand.name}`}
          className="shrink-0 flex items-center justify-center h-[52px] px-1 opacity-85 hover:opacity-100 transition-opacity duration-200"
          title={brand.name}
        >
          <img
            src={brand.src}
            alt={isClone ? '' : brand.name}
            className="max-h-[42px] max-w-[78px] w-auto object-contain grayscale contrast-125"
          />
        </div>
      ))}
    </div>
  )
}

export function BrandLogosSection() {
  return (
    <section
      aria-label="Популярные марки автомобилей"
      className="relative z-10 -mt-7 rounded-t-[28px] bg-white pt-8 pb-6"
    >
      <div className="container-page">
        <div className="brand-marquee-viewport py-2">
          <div className="brand-marquee-track">
            <BrandLogoRow />
            <BrandLogoRow isClone />
          </div>
        </div>
      </div>
    </section>
  )
}
