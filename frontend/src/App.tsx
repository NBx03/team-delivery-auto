import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { SiteLayout } from './components/layout/SiteLayout'
import { SiteContentProvider } from './context/SiteContentContext'
import { CarDetailPage } from './pages/CarDetailPage'
import { CatalogPage } from './pages/CatalogPage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'

const AdminPage = lazy(() => import('./pages/AdminPage'))

export default function App() {
  return (
    <SiteContentProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/admin"
            element={
              <Suspense
                fallback={
                  <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center text-[14px] text-[#6E7485]">
                    Загрузка админ-панели...
                  </div>
                }
              >
                <AdminPage />
              </Suspense>
            }
          />
          <Route element={<SiteLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/catalog" element={<CatalogPage />} />
            <Route path="/car/:id" element={<CarDetailPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </SiteContentProvider>
  )
}
