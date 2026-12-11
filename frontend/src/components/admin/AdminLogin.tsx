import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { loginAdmin } from '../../api/admin'
import { ApiError } from '../../api/client'

interface AdminLoginProps {
  onSuccess: () => void
  initialError?: string | null
}

export function AdminLogin({ onSuccess, initialError = null }: AdminLoginProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(initialError)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!username.trim() || !password) {
      setError('Введите логин и пароль')
      return
    }

    setError(null)
    setIsLoading(true)
    try {
      await loginAdmin(username.trim(), password)
      onSuccess()
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError('Неверный логин или пароль')
      } else if (err instanceof ApiError) {
        setError(err.detail)
      } else {
        setError('Не удалось подключиться к серверу')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col items-center justify-center p-4 text-[#161E2E]">
      <div className="w-full max-w-[400px] bg-white border border-[#E5E7EB] rounded-[16px] p-5 sm:p-7 shadow-xs">
        <div className="text-[12px] font-medium uppercase tracking-wider text-[#6E7485]">
          AVTREN
        </div>
        <h1 className="mt-1 text-[22px] font-semibold text-[#161E2E]">
          Вход в админ-панель
        </h1>
        <p className="mt-1 text-[13px] text-[#6E7485]">
          Управление заявками, каталогом и контентом
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="block text-[13px] font-medium text-[#161E2E] mb-1.5">
              Логин
            </span>
            <input
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="w-full h-[46px] sm:h-[42px] px-3.5 rounded-[10px] border border-[#D1D5DB] bg-white text-base sm:text-[14px] text-[#161E2E] placeholder:text-[#9CA3AF] focus:border-[#0D3EA8] outline-none transition-colors"
            />
          </label>

          <label className="block">
            <span className="block text-[13px] font-medium text-[#161E2E] mb-1.5">
              Пароль
            </span>
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-[46px] sm:h-[42px] px-3.5 rounded-[10px] border border-[#D1D5DB] bg-white text-base sm:text-[14px] text-[#161E2E] placeholder:text-[#9CA3AF] focus:border-[#0D3EA8] outline-none transition-colors"
            />
          </label>

          {error && (
            <div
              role="alert"
              className="rounded-[10px] bg-red-50 border border-red-200 px-3.5 py-2.5 text-[13px] text-red-700"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-[46px] sm:h-[42px] rounded-[10px] bg-[#0D3EA8] hover:bg-[#0B3490] disabled:opacity-60 text-white text-[14px] font-medium transition-colors cursor-pointer"
          >
            {isLoading ? 'Вход...' : 'Войти'}
          </button>
        </form>

        <div className="mt-4 pt-3 border-t border-[#E5E7EB] text-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center min-h-[44px] px-4 text-[13px] text-[#6E7485] hover:text-[#0D3EA8] transition-colors"
          >
            ← Вернуться на сайт
          </Link>
        </div>
      </div>
    </div>
  )
}
