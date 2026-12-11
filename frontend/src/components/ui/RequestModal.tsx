import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ApiError, submitLead, type LeadSource } from '../../api'
import { isValidPhone } from '../../utils/phone'
import type { LegalDocType } from './InfoModal'

interface RequestModalProps {
  isOpen: boolean
  subject?: string
  source?: LeadSource
  carId?: number
  carTitle?: string
  catalogHref?: string
  onClose: () => void
  onOpenLegal: (doc: LegalDocType) => void
}

function getLeadErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 429) {
      return 'Слишком много заявок. Пожалуйста, подождите несколько минут и попробуйте снова.'
    }
    if (error.status === 0 || error.status === 408 || error.status >= 500) {
      return 'Не удалось отправить заявку из-за ошибки сервера или сети. Попробуйте чуть позже или позвоните нам.'
    }
    return error.detail || 'Проверьте корректность заполненных полей.'
  }
  return 'Не удалось отправить заявку. Попробуйте позже.'
}

export function RequestModal({
  isOpen,
  subject,
  source = 'modal',
  carId,
  carTitle,
  catalogHref,
  onClose,
  onOpenLegal,
}: RequestModalProps) {
  const [name, setName] = useState('')
  const [nameTouched, setNameTouched] = useState(false)
  const [phone, setPhone] = useState('+7')
  const [phoneTouched, setPhoneTouched] = useState(false)
  const [question, setQuestion] = useState(
    subject ? `Интересует: ${subject}` : '',
  )
  const [website, setWebsite] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  const handleResetAndClose = () => {
    if (isSubmitting) return
    setSubmitted(false)
    setName('')
    setNameTouched(false)
    setPhone('+7')
    setPhoneTouched(false)
    setQuestion('')
    setWebsite('')
    setAgreed(false)
    setErrorMessage(null)
    onCloseRef.current()
  }

  useEffect(() => {
    if (!isOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current()
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', handleKey)
    }
  }, [isOpen])

  if (!isOpen) return null

  const nameValid = name.trim().length > 0
  const phoneValid = isValidPhone(phone)
  const canSubmit = agreed && nameValid && phoneValid && !isSubmitting

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setNameTouched(true)
    setPhoneTouched(true)
    setErrorMessage(null)
    if (!canSubmit) return

    setIsSubmitting(true)
    try {
      await submitLead({
        name: name.trim(),
        phone: phone.trim(),
        message: question.trim() || undefined,
        source,
        car_id: carId,
        car_title: carTitle,
        website: website || undefined,
      })
      setSubmitted(true)
    } catch (error) {
      setErrorMessage(getLeadErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-3 sm:p-4 modal-backdrop-in"
      onClick={handleResetAndClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-modal-title"
    >
      <div
        className="relative w-full max-w-[540px] max-h-[90dvh] overflow-y-auto overscroll-contain rounded-[20px] sm:rounded-[24px] bg-[#46464B] text-white p-5 sm:p-7 md:p-8 shadow-2xl modal-content-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleResetAndClose}
          disabled={isSubmitting}
          aria-label="Закрыть окно"
          className="absolute top-3 right-3 w-11 h-11 rounded-full flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
        >
          ✕
        </button>

        {submitted ? (
          <div className="py-6 text-center">
            <h3 className="font-display-italic text-[26px] uppercase">
              ЗАЯВКА ОТПРАВЛЕНА
            </h3>
            <p className="text-[14px] text-white/80 mt-2">
              Наш менеджер свяжется с вами в ближайшее время по номеру {phone}.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {catalogHref && (
                <Link
                  to={catalogHref}
                  onClick={handleResetAndClose}
                  className="h-11 px-6 rounded-[12px] bg-white text-[#161E2E] hover:bg-white/90 text-[14px] font-medium transition-colors inline-flex items-center justify-center"
                >
                  Перейти в каталог
                </Link>
              )}
              <button
                type="button"
                onClick={handleResetAndClose}
                className="h-11 px-7 rounded-[12px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white text-[14px] font-medium transition-colors cursor-pointer"
              >
                Закрыть
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <h3
              id="request-modal-title"
              className="font-display-italic text-[22px] sm:text-[28px] leading-tight uppercase pr-8"
            >
              ОСТАВЬТЕ ЗАЯВКУ
            </h3>
            <p className="text-[13px] text-white/75 mt-1">
              Мы свяжемся с вами в ближайшее время
            </p>

            {/* Honeypot field */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="modal-lead-website">Website</label>
              <input
                id="modal-lead-website"
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-5">
              <label className="block">
                <span className="block text-[12px] text-white/85 mb-1.5">
                  Имя <span className="text-white/55">(Обязательно)</span>
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={() => setNameTouched(true)}
                  placeholder="Введите имя"
                  className="w-full h-[46px] sm:h-[44px] rounded-[10px] bg-white text-[#161E2E] placeholder:text-[#8C92A2] px-3.5 text-base outline-none"
                />
                {nameTouched && !nameValid && (
                  <span className="block text-[11px] text-[#FFD0D0] mt-1">
                    Укажите ваше имя
                  </span>
                )}
              </label>

              <label className="block">
                <span className="block text-[12px] text-white/85 mb-1.5">
                  Телефон <span className="text-white/55">(Обязательно)</span>
                </span>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  onBlur={() => setPhoneTouched(true)}
                  placeholder="+7"
                  className="w-full h-[46px] sm:h-[44px] rounded-[10px] bg-white text-[#161E2E] placeholder:text-[#8C92A2] px-3.5 text-base outline-none"
                />
                {phoneTouched && !phoneValid && (
                  <span className="block text-[11px] text-[#FFD0D0] mt-1">
                    Введите полный номер (11 цифр, начиная с +7)
                  </span>
                )}
              </label>
            </div>

            <label className="block mt-3.5">
              <span className="block text-[12px] text-white/85 mb-1.5">
                Уточните свой вопрос
              </span>
              <textarea
                rows={4}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Введите текст сообщения"
                className="w-full rounded-[10px] bg-white text-[#161E2E] placeholder:text-[#8C92A2] p-3.5 text-base outline-none resize-none"
              />
            </label>

            {errorMessage && (
              <div
                role="alert"
                className="mt-3 rounded-[10px] bg-red-500/20 border border-red-300/40 px-3.5 py-2.5 text-[12px] text-[#FFD8D8]"
              >
                {errorMessage}
              </div>
            )}

            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <label className="flex items-center gap-2.5 min-h-[44px] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 w-6 h-6 rounded-[6px] accent-[#0D3EA8] cursor-pointer shrink-0"
                />
                <span className="text-[12px] text-white/75 leading-snug">
                  С правилами{' '}
                  <a
                    href="#privacy"
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      onOpenLegal('privacy')
                    }}
                    className="underline text-white/90 hover:text-white"
                  >
                    политики конфиденциальности
                  </a>{' '}
                  ознакомлен(а)
                </span>
              </label>

              <button
                type="submit"
                disabled={!canSubmit}
                className={`w-full sm:w-auto h-[46px] sm:h-[44px] px-6 rounded-[10px] text-[14px] font-medium transition-colors shrink-0 ${
                  canSubmit
                    ? 'bg-[#0D3EA8] hover:bg-[#0B3490] text-white cursor-pointer'
                    : 'bg-[#8B8C8F] text-white/70 cursor-not-allowed'
                }`}
              >
                {isSubmitting ? 'Отправка...' : 'Оставить заявку'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
