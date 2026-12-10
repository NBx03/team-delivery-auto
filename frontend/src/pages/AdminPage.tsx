import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  getAdminMe,
  logoutAdmin,
  setOnAdminUnauthorized,
  type AdminUserDto,
} from '../api/admin'
import { getStoredToken } from '../api/client'
import { AdminLogin } from '../components/admin/AdminLogin'
import { CarsTab } from '../components/admin/CarsTab'
import { ContentTab } from '../components/admin/ContentTab'
import { LeadsTab } from '../components/admin/LeadsTab'

type AdminTab = 'leads' | 'cars' | 'content'

export default function AdminPage() {
  const [user, setUser] = useState<AdminUserDto | null>(null)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [sessionError, setSessionError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<AdminTab>('leads')
  const [newLeadsCount, setNewLeadsCount] = useState<number>(0)

  const verifySession = useCallback(async () => {
    const token = getStoredToken()
    if (!token) {
      setUser(null)
      setCheckingAuth(false)
      return
    }
    setCheckingAuth(true)
    try {
      const me = await getAdminMe()
      setUser(me)
      setSessionError(null)
    } catch {
      setUser(null)
    } finally {
      setCheckingAuth(false)
    }
  }, [])

  useEffect(() => {
    setOnAdminUnauthorized(() => {
      setUser(null)
      setSessionError('Сессия завершена. Войдите снова.')
    })
    void verifySession()
    return () => setOnAdminUnauthorized(null)
  }, [verifySession])

  const handleLogout = () => {
    logoutAdmin()
    setUser(null)
    setSessionError(null)
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center text-[14px] text-[#6E7485]">
        Проверка авторизации...
      </div>
    )
  }

  if (!user) {
    return (
      <AdminLogin
        initialError={sessionError}
        onSuccess={() => {
          setSessionError(null)
          void verifySession()
        }}
      />
    )
  }

  const tabs: Array<{ id: AdminTab; label: string; badge?: number }> = [
    {
      id: 'leads',
      label: 'Заявки',
      badge: newLeadsCount > 0 ? newLeadsCount : undefined,
    },
    { id: 'cars', label: 'Автомобили' },
    { id: 'content', label: 'Контент и контакты' },
  ]

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#161E2E]">
      <header className="bg-white border-b border-[#E5E7EB]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-[60px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-[15px] font-semibold tracking-tight text-[#161E2E]">
              AVTREN
            </span>
            <span className="text-[#D1D5DB]">/</span>
            <span className="text-[14px] text-[#6E7485]">Админ-панель</span>
          </div>

          <div className="flex items-center gap-4 text-[13px]">
            <span className="hidden sm:inline text-[#6E7485]">
              {user.username}
            </span>
            <Link
              to="/"
              className="text-[#0D3EA8] hover:underline font-medium"
            >
              На сайт
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="h-[34px] px-3.5 rounded-[8px] border border-[#D1D5DB] bg-white hover:bg-[#F7F8FA] text-[#161E2E] font-medium transition-colors cursor-pointer"
            >
              Выйти
            </button>
          </div>
        </div>

        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto">
          {tabs.map((tab) => {
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 text-[13px] font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                  active
                    ? 'border-[#0D3EA8] text-[#0D3EA8]'
                    : 'border-transparent text-[#6E7485] hover:text-[#161E2E]'
                }`}
              >
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#0D3EA8] text-white text-[11px] leading-none">
                    {tab.badge}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </header>

      <main className="max-w-[1240px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'leads' && <LeadsTab onCountChange={setNewLeadsCount} />}
        {activeTab === 'cars' && <CarsTab />}
        {activeTab === 'content' && <ContentTab />}
      </main>
    </div>
  )
}
