import { useEffect, useState, type FormEvent } from 'react'
import { isValidPhone } from '../../utils/phone'
import type { LegalDocType } from './InfoModal'

interface RequestModalProps {
  isOpen: boolean
  subject?: string
  onClose: () => void
  onOpenLegal: (doc: LegalDocType) => void
}

export function RequestModal({
  isOpen,
  subject,
  onClose,
  onOpenLegal,
}: RequestModalProps) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('+7')
  const [phoneTouched, setPhoneTouched] = useState(false)
  const [question, setQuestion] = useState(
    subject ? `Интересует: ${subject}` : '',
  )
  const [agreed, setAgreed] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleResetAndClose = () => {
    setSubmitted(false)
    setName('')
    setPhone('+7')
    setPhoneTouched(false)
    setQuestion('')
    setAgreed(false)
    onClose()
  }

  useEffect(() => {
    if (!isOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleResetAndClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', handleKey)
    }
  })

  if (!isOpen) return null

  const phoneValid = isValidPhone(phone)
  const canSubmit = agreed && phoneValid

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setPhoneTouched(true)
    if (!canSubmit) return
    setSubmitted(true)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
      onClick={handleResetAndClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-modal-title"
    >
      <div
        className="relative w-full max-w-[540px] max-h-[92vh] overflow-y-auto rounded-[20px] sm:rounded-[24px] bg-[#46464B] text-white p-5 sm:p-7 md:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleResetAndClose}
          aria-label="Закрыть окно"
          className="absolute top-5 right-5 w-8 h-8 rounded-full flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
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
            <button
              type="button"
              onClick={handleResetAndClose}
              className="mt-6 h-11 px-7 rounded-[12px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white text-[14px] font-medium transition-colors cursor-pointer"
            >
              Закрыть
            </button>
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-5">
              <label className="block">
                <span className="block text-[12px] text-white/85 mb-1.5">Имя</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Введите имя"
                  className="w-full h-[44px] rounded-[10px] bg-white text-[#161E2E] placeholder:text-[#8C92A2] px-3.5 text-[14px] outline-none"
                />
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
                  className="w-full h-[44px] rounded-[10px] bg-white text-[#161E2E] placeholder:text-[#8C92A2] px-3.5 text-[14px] outline-none"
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
                className="w-full rounded-[10px] bg-white text-[#161E2E] placeholder:text-[#8C92A2] p-3.5 text-[14px] outline-none resize-none"
              />
            </label>

            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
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
                className={`w-full sm:w-auto h-[44px] px-6 rounded-[10px] text-[14px] font-medium transition-colors shrink-0 ${
                  canSubmit
                    ? 'bg-[#0D3EA8] hover:bg-[#0B3490] text-white cursor-pointer'
                    : 'bg-[#8B8C8F] text-white/70 cursor-not-allowed'
                }`}
              >
                Оставить заявку
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
