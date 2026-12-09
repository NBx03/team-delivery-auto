import { useSiteLayout } from '../components/layout/SiteLayout'
import { BrandLogosSection } from '../components/sections/BrandLogosSection'
import { ConsultBannerSection } from '../components/sections/ConsultBannerSection'
import { DeliverySection } from '../components/sections/DeliverySection'
import { ExtraServicesSection } from '../components/sections/ExtraServicesSection'
import { HeroSection } from '../components/sections/HeroSection'
import { PopularCarsSection } from '../components/sections/PopularCarsSection'
import { ReviewsSection } from '../components/sections/ReviewsSection'
import { StagesSection } from '../components/sections/StagesSection'
import { TeamSection } from '../components/sections/TeamSection'
import { COUNTRY_CATALOGS, type CarItem } from '../data/cars'

export function HomePage() {
  const { openModal } = useSiteLayout()

  const handleRequestCar = (car: CarItem) => {
    openModal(`${car.title} (${car.year}, ${car.priceFormatted})`)
  }

  return (
    <main>
      <HeroSection />
      <BrandLogosSection />

      {COUNTRY_CATALOGS.map((catalog) => (
        <PopularCarsSection
          key={catalog.key}
          catalog={catalog}
          onRequestCar={handleRequestCar}
        />
      ))}

      <ConsultBannerSection
        onConsult={() => openModal('Подбор и оценка автомобиля')}
      />
      <DeliverySection onConsult={openModal} />
      <TeamSection />
      <StagesSection onRequest={openModal} />
      <ExtraServicesSection onConsult={openModal} />
      <ReviewsSection />
    </main>
  )
}
