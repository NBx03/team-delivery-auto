import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { fetchAdminContent, updateAdminContent } from '../../api/admin'
import { ApiError } from '../../api/client'
import type { SiteContentItemDto } from '../../api/public'

interface ContentGroup {
  id: string
  title: string
  items: SiteContentItemDto[]
}

function classifyGroup(item: SiteContentItemDto): string {
  if (item.key.startsWith('stats_')) return 'stats'
  if (item.section === 'hero') return 'hero'
  if (
    item.section === 'contacts' ||
    item.section === 'socials' ||
    item.section === 'footer'
  ) {
    return 'contacts'
  }
  return 'other'
}

const GROUP_TITLES: Record<string, string> = {
  hero: 'Hero (первый экран)',
  stats: 'Статистика',
  contacts: 'Контакты и ссылки',
  other: 'Прочие блоки',
}

export function ContentTab() {
  const [items, setItems] = useState<SiteContentItemDto[]>([])
  const [values, setValues] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [savedNotice, setSavedNotice] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadContent = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const res = await fetchAdminContent()
      setItems(res.items)
      setValues(res.values)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : 'Не удалось загрузить контент',
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadContent()
  }, [loadContent])

  const groups = useMemo<ContentGroup[]>(() => {
    const buckets: Record<string, SiteContentItemDto[]> = {
      hero: [],
      stats: [],
      contacts: [],
      other: [],
    }
    for (const item of items) {
      buckets[classifyGroup(item)].push(item)
    }
    return ['hero', 'stats', 'contacts', 'other']
      .filter((key) => buckets[key].length > 0)
      .map((key) => ({
        id: key,
        title: GROUP_TITLES[key],
        items: buckets[key],
      }))
  }, [items])

  const handleChange = (key: string, nextValue: string) => {
    setSavedNotice(false)
    setValues((prev) => ({ ...prev, [key]: nextValue }))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSavedNotice(false)
    setIsSaving(true)

    try {
      const res = await updateAdminContent(values)
      setItems(res.items)
      setValues(res.values)
      setSavedNotice(true)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : 'Не удалось сохранить изменения',
      )
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-10 text-center text-[14px] text-[#6E7485]">
        Загрузка контента...
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-[10px] bg-red-50 border border-red-200 px-4 py-3 text-[13px] text-red-700"
        >
          {error}
        </div>
      )}

      {savedNotice && (
        <div
          role="status"
          className="rounded-[10px] bg-emerald-50 border border-emerald-200 px-4 py-3 text-[13px] font-medium text-emerald-800"
        >
          Сохранено
        </div>
      )}

      {groups.map((group) => (
        <section
          key={group.id}
          className="bg-white border border-[#E5E7EB] rounded-[14px] p-5 sm:p-6 space-y-4"
        >
          <h2 className="text-[16px] font-semibold text-[#161E2E] pb-3 border-b border-[#E5E7EB]">
            {group.title}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {group.items.map((item) => {
              const currentVal = values[item.key] ?? item.value
              const isMultiline = currentVal.length > 70
              return (
                <label
                  key={item.key}
                  className={`block ${isMultiline ? 'md:col-span-2' : ''}`}
                >
                  <span className="block text-[12px] font-medium text-[#4B5563] mb-1.5">
                    {item.label || item.key}{' '}
                    <span className="text-[#9CA3AF] font-normal">
                      ({item.key})
                    </span>
                  </span>
                  {isMultiline ? (
                    <textarea
                      rows={2}
                      value={currentVal}
                      onChange={(e) => handleChange(item.key, e.target.value)}
                      className="w-full p-3 rounded-[9px] border border-[#D1D5DB] bg-white text-base sm:text-[13px] text-[#161E2E] focus:border-[#0D3EA8] outline-none resize-y"
                    />
                  ) : (
                    <input
                      type="text"
                      value={currentVal}
                      onChange={(e) => handleChange(item.key, e.target.value)}
                      className="w-full h-[44px] sm:h-[40px] px-3 rounded-[9px] border border-[#D1D5DB] bg-white text-base sm:text-[13px] text-[#161E2E] focus:border-[#0D3EA8] outline-none"
                    />
                  )}
                </label>
              )
            })}
          </div>
        </section>
      ))}

      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => void loadContent()}
          disabled={isSaving}
          className="h-[44px] sm:h-[40px] px-5 rounded-[10px] border border-[#D1D5DB] bg-white hover:bg-[#F7F8FA] text-[13px] font-medium text-[#161E2E] cursor-pointer"
        >
          Сбросить изменения
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="h-[44px] sm:h-[40px] px-6 rounded-[10px] bg-[#0D3EA8] hover:bg-[#0B3490] disabled:opacity-60 text-white text-[13px] font-medium cursor-pointer"
        >
          {isSaving ? 'Сохранение...' : 'Сохранить'}
        </button>
      </div>
    </form>
  )
}
