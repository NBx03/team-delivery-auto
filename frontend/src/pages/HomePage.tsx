import { useEffect, useMemo, useState } from 'react'
import { fetchCars } from '../api'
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
import { Reveal } from '../components/ui/Reveal'
import {
  CARS,
  COUNTRY_CATALOGS,
  type CarItem,
  type CountryCatalog,
} from '../data/cars'

export function HomePage() {
  const { openModal } = useSiteLayout()
  const [popularCars, setPopularCars] = useState<CarItem[]>(CARS)

  useEffect(() => {
    const controller = new AbortController()

    fetchCars({ is_popular: true, limit: 100 }, controller.signal)
      .then((res) => {
        if (res.items.length > 0) {
          setPopularCars(res.items)
        }
      })
      .catch(() => {
        // Graceful fallback: keep local CARS data without errors
      })

    return () => controller.abort()
  }, [])

  const catalogs = useMemo<CountryCatalog[]>(
    () =>
      COUNTRY_CATALOGS.map((meta) => ({
        ...meta,
        cars: popularCars.filter((car) => car.country === meta.key),
      })),
    [popularCars],
  )

  const handleRequestCar = (car: CarItem) => {
    openModal({
      subject: `${car.title} (${car.year}, ${car.priceFormatted})`,
      source: 'car_card',
      carId: car.numericId,
      carTitle: car.title,
    })
  }

  return (
    <main>
      <HeroSection />
      <BrandLogosSection />

      {catalogs.map((catalog) => (
        <PopularCarsSection
          key={catalog.key}
          catalog={catalog}
          onRequestCar={handleRequestCar}
        />
      ))}

      <Reveal>
        <ConsultBannerSection
          onConsult={() => openModal('Подбор и оценка автомобиля')}
        />
      </Reveal>
      <Reveal>
        <DeliverySection onConsult={openModal} />
      </Reveal>
      <Reveal>
        <TeamSection />
      </Reveal>
      <Reveal>
        <StagesSection onRequest={openModal} />
      </Reveal>
      <Reveal>
        <ExtraServicesSection onConsult={openModal} />
      </Reveal>
      <Reveal>
        <ReviewsSection />
      </Reveal>
    </main>
  )
}
