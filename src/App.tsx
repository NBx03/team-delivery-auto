import { useState } from 'react'
import { COUNTRY_CATALOGS, type CarItem } from './data/cars'
import { HeroSection } from './components/sections/HeroSection'
import { BrandLogosSection } from './components/sections/BrandLogosSection'
import { PopularCarsSection } from './components/sections/PopularCarsSection'
import { ConsultBannerSection } from './components/sections/ConsultBannerSection'
import { DeliverySection } from './components/sections/DeliverySection'
import { TeamSection } from './components/sections/TeamSection'
import { StagesSection } from './components/sections/StagesSection'
import { ExtraServicesSection } from './components/sections/ExtraServicesSection'
import { ReviewsSection } from './components/sections/ReviewsSection'
import { ContactsSection } from './components/sections/ContactsSection'
import { Footer } from './components/sections/Footer'
import { RequestModal } from './components/ui/RequestModal'
import { InfoModal, type LegalDocType } from './components/ui/InfoModal'

export default function App() {
  const [modalOpen, setModalOpen] = useState(false)
  const [modalSubject, setModalSubject] = useState('')
  const [legalDoc, setLegalDoc] = useState<LegalDocType | null>(null)

  const openModal = (subject = '') => {
    setModalSubject(subject)
    setModalOpen(true)
  }

  const handleRequestCar = (car: CarItem) => {
    openModal(`${car.title} (${car.year}, ${car.priceFormatted})`)
  }

  return (
    <div className="min-h-screen bg-white text-[#161E2E]">
      <main>
        <HeroSection onCalculate={openModal} />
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
        <ContactsSection onOpenLegal={setLegalDoc} />
      </main>

      <Footer onOpenLegal={setLegalDoc} />

      <RequestModal
        key={modalSubject + String(modalOpen)}
        isOpen={modalOpen}
        subject={modalSubject}
        onClose={() => setModalOpen(false)}
        onOpenLegal={setLegalDoc}
      />

      <InfoModal docType={legalDoc} onClose={() => setLegalDoc(null)} />
    </div>
  )
}
