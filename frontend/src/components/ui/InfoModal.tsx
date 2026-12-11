import { useEffect, useState } from 'react'

export type LegalDocType = 'requisites' | 'privacy'

interface InfoModalProps {
  docType: LegalDocType | null
  onClose: () => void
}

const REQUISITES_ROWS = [
  { label: 'Наименование', value: 'ИП ПРОХОРЕНКО ЕКАТЕРИНА ЕВГЕНЬЕВНА' },
  { label: 'ИНН', value: '251117001830' },
  { label: 'ОГРНИП', value: '318253600061714' },
  { label: 'Расчётный счёт', value: '40802810650000034315' },
  { label: 'Банк', value: 'ДАЛЬНЕВОСТОЧНЫЙ БАНК ПАО СБЕРБАНК' },
  { label: 'БИК банка', value: '040813608' },
  { label: 'Корсчёт', value: '30101810600000000608' },
  { label: 'ИНН банка', value: '7707083893' },
  { label: 'КПП банка', value: '254002002' },
] as const

export function InfoModal({ docType, onClose }: InfoModalProps) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setCopied(false)
    if (!docType) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', handleKey)
    }
  }, [docType, onClose])

  if (!docType) return null

  const isRequisites = docType === 'requisites'

  const handleCopyRequisites = async () => {
    const text = REQUISITES_ROWS.map((r) => `${r.label}: ${r.value}`).join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2500)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2500)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-3 sm:p-4 modal-backdrop-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
    >
      <div
        className="relative w-full max-w-[620px] rounded-[20px] sm:rounded-[24px] bg-white text-[#161E2E] p-5 sm:p-7 md:p-8 shadow-2xl max-h-[90dvh] overflow-y-auto overscroll-contain modal-content-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть окно"
          className="absolute top-3 right-3 w-11 h-11 rounded-full flex items-center justify-center text-[#6E7485] hover:text-[#161E2E] hover:bg-[#F4F0F4] transition-colors cursor-pointer"
        >
          ✕
        </button>

        <h3
          id="info-modal-title"
          className="font-display-italic text-[20px] sm:text-[24px] leading-tight uppercase pr-8"
        >
          {isRequisites ? 'РЕКВИЗИТЫ' : 'ПОЛИТИКА КОНФИДЕНЦИАЛЬНОСТИ'}
        </h3>

        {isRequisites ? (
          <div className="mt-5">
            <dl className="divide-y divide-[#E7E4EA] rounded-[16px] bg-[#F4F0F4] px-4 sm:px-5 py-2">
              {REQUISITES_ROWS.map((row) => (
                <div
                  key={row.label}
                  className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4 text-[13px]"
                >
                  <dt className="text-[#6E7485] shrink-0">{row.label}</dt>
                  <dd className="text-[#161E2E] font-medium sm:text-right break-words">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleCopyRequisites}
                className="w-full sm:w-auto h-[44px] px-6 rounded-[12px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white text-[14px] font-medium transition-colors cursor-pointer"
              >
                {copied ? 'Реквизиты скопированы' : 'Скопировать реквизиты'}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-3.5 text-[14px] text-[#6E7485] leading-relaxed">
            <p>
              Настоящая Политика конфиденциальности определяет порядок обработки и
              защиты персональных данных пользователей сайта компании AVTREN —{' '}
              <span className="text-[#161E2E] font-medium">
                ИП ПРОХОРЕНКО ЕКАТЕРИНА ЕВГЕНЬЕВНА
              </span>{' '}
              (ИНН 251117001830, ОГРНИП 318253600061714).
            </p>
            <p>
              Отправляя заявку через формы обратной связи на сайте, пользователь
              выражает согласие на обработку указанных сведений (имя, номер
              телефона, текст обращения) в целях консультации, расчёта стоимости и
              организации подбора и доставки автомобиля.
            </p>
            <p>
              Оператор обязуется не передавать полученные персональные данные
              третьим лицам, за исключением случаев, прямо предусмотренных
              законодательством Российской Федерации, и принимать необходимые меры
              для защиты данных от неправомерного доступа.
            </p>
            <p>
              По вопросам уточнения, отзыва согласия или удаления персональных
              данных обращайтесь к ИП ПРОХОРЕНКО ЕКАТЕРИНА ЕВГЕНЬЕВНА (ИНН
              251117001830, ОГРНИП 318253600061714) по электронной почте{' '}
              <a href="mailto:tda0400@mail.ru" className="text-[#0D3EA8] underline">
                tda0400@mail.ru
              </a>
              .
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
