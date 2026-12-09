import { useEffect, useState } from 'react'
import { Outlet, useLocation, useOutletContext } from 'react-router-dom'
import { ContactsSection } from '../sections/ContactsSection'
import { Footer } from '../sections/Footer'
import { Header } from '../sections/Header'
import { InfoModal, type LegalDocType } from '../ui/InfoModal'
import { RequestModal } from '../ui/RequestModal'

export interface SiteLayoutContext {
  openModal: (subject?: string) => void
  openLegal: (doc: LegalDocType) => void
}

export function useSiteLayout() {
  return useOutletContext<SiteLayoutContext>()
}

function ScrollManager() {
  const { pathname, search, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1)
      const frame = requestAnimationFrame(() => {
        const el = document.getElementById(targetId)
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' })
        }
      })
      return () => cancelAnimationFrame(frame)
    }

    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname, search, hash])

  return null
}

export function SiteLayout() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'

  const [modalOpen, setModalOpen] = useState(false)
  const [modalSubject, setModalSubject] = useState('')
  const [legalDoc, setLegalDoc] = useState<LegalDocType | null>(null)

  const openModal = (subject = '') => {
    setModalSubject(subject)
    setModalOpen(true)
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#161E2E]">
      <ScrollManager />

      {!isHome && (
        <div
          className="pb-2"
          style={{
            background:
              'linear-gradient(125deg, #071E4F 0%, #092051 45%, #16336F 100%)',
          }}
        >
          <Header />
        </div>
      )}

      <div className="flex-1">
        <Outlet context={{ openModal, openLegal: setLegalDoc }} />
      </div>

      <ContactsSection onOpenLegal={setLegalDoc} />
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
