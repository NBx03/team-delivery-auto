import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  deleteAdminLead,
  exportLeadsCsv,
  fetchAdminLeads,
  updateLeadStatus,
  type LeadDto,
} from '../../api/admin'
import { ApiError } from '../../api/client'
import type { LeadSource, LeadStatus } from '../../api/public'
import { phoneToHref } from '../../utils/phone'

type StatusFilter = 'all' | LeadStatus

const STATUS_OPTIONS: Array<{ value: LeadStatus; label: string }> = [
  { value: 'new', label: 'Новая' },
  { value: 'in_progress', label: 'В работе' },
  { value: 'processed', label: 'Обработана' },
]

const STATUS_FILTER_TABS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'Все' },
  { value: 'new', label: 'Новые' },
  { value: 'in_progress', label: 'В работе' },
  { value: 'processed', label: 'Обработаны' },
]

const SOURCE_LABELS: Record<LeadSource, string> = {
  hero: 'Калькулятор Hero',
  modal: 'Модальное окно',
  contacts: 'Контакты',
  car_card: 'Карточка авто',
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

function statusSelectStyle(status: LeadStatus): string {
  switch (status) {
    case 'new':
      return 'border-blue-200 bg-blue-50 text-[#0D3EA8]'
    case 'in_progress':
      return 'border-amber-200 bg-amber-50 text-amber-800'
    case 'processed':
      return 'border-emerald-200 bg-emerald-50 text-emerald-800'
  }
}

interface LeadsTabProps {
  onCountChange?: (newCount: number) => void
}

export function LeadsTab({ onCountChange }: LeadsTabProps) {
  const [leads, setLeads] = useState<LeadDto[]>([])
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [isLoading, setIsLoading] = useState(true)
  const [isExporting, setIsExporting] = useState(false)
  const [updatingId, setUpdatingId] = useState<number | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const loadLeads = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const res = await fetchAdminLeads({ limit: 200 })
      setLeads(res.items)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : 'Не удалось загрузить заявки',
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadLeads()
  }, [loadLeads])

  const newCount = useMemo(
    () => leads.filter((item) => item.status === 'new').length,
    [leads],
  )

  useEffect(() => {
    onCountChange?.(newCount)
  }, [newCount, onCountChange])

  const visibleLeads = useMemo(() => {
    if (statusFilter === 'all') return leads
    return leads.filter((item) => item.status === statusFilter)
  }, [leads, statusFilter])

  const handleStatusChange = async (leadId: number, nextStatus: LeadStatus) => {
    setUpdatingId(leadId)
    setError(null)
    try {
      const updated = await updateLeadStatus(leadId, nextStatus)
      setLeads((prev) =>
        prev.map((item) => (item.id === leadId ? updated : item)),
      )
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : 'Не удалось обновить статус',
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const handleDelete = async (leadId: number) => {
    setUpdatingId(leadId)
    setError(null)
    try {
      await deleteAdminLead(leadId)
      setLeads((prev) => prev.filter((item) => item.id !== leadId))
      setConfirmDeleteId(null)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : 'Не удалось удалить заявку',
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const handleExport = async () => {
    setIsExporting(true)
    setError(null)
    try {
      await exportLeadsCsv()
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : 'Не удалось выгрузить CSV',
      )
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="px-3.5 py-2 rounded-[10px] bg-white border border-[#E5E7EB] text-[13px]">
            <span className="text-[#6E7485]">Всего: </span>
            <span className="font-semibold text-[#161E2E]">{leads.length}</span>
          </div>
          <div className="px-3.5 py-2 rounded-[10px] bg-white border border-[#E5E7EB] text-[13px]">
            <span className="text-[#6E7485]">Новых: </span>
            <span className="font-semibold text-[#0D3EA8]">{newCount}</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadLeads()}
            disabled={isLoading}
            className="flex-1 sm:flex-none h-[42px] sm:h-[38px] px-4 rounded-[10px] border border-[#D1D5DB] bg-white hover:bg-[#F7F8FA] text-[13px] font-medium text-[#161E2E] transition-colors cursor-pointer disabled:opacity-50"
          >
            Обновить
          </button>
          <button
            type="button"
            onClick={() => void handleExport()}
            disabled={isExporting || leads.length === 0}
            className="flex-1 sm:flex-none h-[42px] sm:h-[38px] px-4 rounded-[10px] bg-[#0D3EA8] hover:bg-[#0B3490] disabled:opacity-50 text-white text-[13px] font-medium transition-colors cursor-pointer"
          >
            {isExporting ? 'Выгрузка...' : 'Выгрузить CSV'}
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
        {STATUS_FILTER_TABS.map((tab) => {
          const active = statusFilter === tab.value
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={`shrink-0 h-[40px] sm:h-[34px] px-3.5 rounded-[8px] text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#0D3EA8] text-white'
                  : 'bg-white border border-[#E5E7EB] text-[#6E7485] hover:text-[#161E2E] hover:bg-[#F7F8FA]'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-[10px] bg-red-50 border border-red-200 px-4 py-3 text-[13px] text-red-700"
        >
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-10 text-center text-[14px] text-[#6E7485]">
          Загрузка заявок...
        </div>
      ) : visibleLeads.length === 0 ? (
        <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-10 text-center text-[14px] text-[#6E7485]">
          Заявок с выбранным статусом нет.
        </div>
      ) : (
        <>
          {/* Desktop / tablet table */}
          <div className="hidden md:block bg-white border border-[#E5E7EB] rounded-[14px] overflow-x-auto">
            <table className="w-full min-w-[820px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-[12px] font-medium text-[#6E7485]">
                  <th className="py-3 px-4">Дата</th>
                  <th className="py-3 px-4">Клиент</th>
                  <th className="py-3 px-4">Источник</th>
                  <th className="py-3 px-4">Автомобиль</th>
                  <th className="py-3 px-4">Комментарий</th>
                  <th className="py-3 px-4">Статус</th>
                  <th className="py-3 px-4 text-right">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB] text-[13px]">
                {visibleLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-[#FAFAFB] align-top">
                    <td className="py-3.5 px-4 whitespace-nowrap text-[#6E7485]">
                      {formatDate(lead.created_at)}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#161E2E]">
                        {lead.name}
                      </div>
                      <a
                        href={phoneToHref(lead.phone)}
                        className="text-[#0D3EA8] hover:underline whitespace-nowrap"
                      >
                        {lead.phone}
                      </a>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-[#6E7485]">
                      {SOURCE_LABELS[lead.source] ?? lead.source}
                    </td>
                    <td className="py-3.5 px-4 text-[#161E2E]">
                      {lead.car_id ? (
                        <Link
                          to={`/car/${lead.car_id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#0D3EA8] hover:underline font-medium"
                        >
                          {lead.car_title || `Авто #${lead.car_id}`}
                        </Link>
                      ) : lead.car_title ? (
                        <span>{lead.car_title}</span>
                      ) : (
                        <span className="text-[#9CA3AF]">—</span>
                      )}
                      {lead.car_id ? (
                        <span className="text-[#6E7485]">
                          {' '}
                          (#{lead.car_id})
                        </span>
                      ) : null}
                    </td>
                    <td className="py-3.5 px-4 text-[#161E2E] max-w-[280px] break-words">
                      {lead.message || (
                        <span className="text-[#9CA3AF]">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <select
                        aria-label={`Статус заявки ${lead.id}`}
                        value={lead.status}
                        disabled={updatingId === lead.id}
                        onChange={(e) =>
                          void handleStatusChange(
                            lead.id,
                            e.target.value as LeadStatus,
                          )
                        }
                        className={`h-[32px] px-2.5 rounded-[8px] border text-[12px] font-medium outline-none cursor-pointer ${statusSelectStyle(lead.status)}`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-right">
                      {confirmDeleteId === lead.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={updatingId === lead.id}
                            onClick={() => void handleDelete(lead.id)}
                            className="h-[30px] px-2.5 rounded-[6px] bg-red-600 hover:bg-red-700 text-white text-[12px] font-medium cursor-pointer"
                          >
                            Подтвердить
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="h-[30px] px-2.5 rounded-[6px] border border-[#D1D5DB] text-[#6E7485] hover:text-[#161E2E] text-[12px] cursor-pointer"
                          >
                            Отмена
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(lead.id)}
                          className="text-[12px] font-medium text-[#6E7485] hover:text-red-600 transition-colors cursor-pointer"
                        >
                          Удалить
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {visibleLeads.map((lead) => (
              <div
                key={lead.id}
                className="bg-white border border-[#E5E7EB] rounded-[14px] p-4 space-y-2.5 text-[13px]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold text-[#161E2E]">
                      {lead.name}
                    </div>
                    <a
                      href={phoneToHref(lead.phone)}
                      className="text-[#0D3EA8] font-medium hover:underline"
                    >
                      {lead.phone}
                    </a>
                  </div>
                  <span className="text-[11px] text-[#6E7485]">
                    {formatDate(lead.created_at)}
                  </span>
                </div>

                <div className="text-[12px] text-[#6E7485]">
                  Источник: {SOURCE_LABELS[lead.source] ?? lead.source}
                  {lead.car_id ? (
                    <>
                      {' · '}
                      <Link
                        to={`/car/${lead.car_id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#0D3EA8] hover:underline font-medium"
                      >
                        {lead.car_title || `Авто #${lead.car_id}`}
                      </Link>
                    </>
                  ) : lead.car_title ? (
                    ` · ${lead.car_title}`
                  ) : null}
                </div>

                {lead.message && (
                  <p className="text-[#161E2E] bg-[#F7F8FA] rounded-[8px] p-2.5 break-words">
                    {lead.message}
                  </p>
                )}

                <div className="pt-2.5 border-t border-[#E5E7EB] flex items-center justify-between gap-2">
                  <select
                    aria-label={`Статус заявки ${lead.id}`}
                    value={lead.status}
                    disabled={updatingId === lead.id}
                    onChange={(e) =>
                      void handleStatusChange(
                        lead.id,
                        e.target.value as LeadStatus,
                      )
                    }
                    className={`h-[38px] px-2.5 rounded-[8px] border text-[13px] font-medium outline-none ${statusSelectStyle(lead.status)}`}
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>

                  {confirmDeleteId === lead.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={updatingId === lead.id}
                        onClick={() => void handleDelete(lead.id)}
                        className="h-[36px] px-3 rounded-[6px] bg-red-600 text-white text-[12px] font-medium cursor-pointer"
                      >
                        Удалить
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="h-[36px] px-3 rounded-[6px] border border-[#D1D5DB] text-[#6E7485] text-[12px] cursor-pointer"
                      >
                        Отмена
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(lead.id)}
                      className="min-h-[38px] px-2 text-[13px] font-medium text-[#6E7485] hover:text-red-600 cursor-pointer"
                    >
                      Удалить
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
