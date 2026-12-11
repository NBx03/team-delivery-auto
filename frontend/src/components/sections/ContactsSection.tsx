import { useState, type FormEvent } from 'react'
import { ApiError, submitLead } from '../../api'
import { useSiteContent } from '../../context/SiteContentContext'
import { CONTACTS_CONTENT } from '../../data/bottomSections'
import { isValidPhone } from '../../utils/phone'
import type { LegalDocType } from '../ui/InfoModal'
import { SocialButtons } from '../ui/SocialButtons'

interface ContactsSectionProps {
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

export function ContactsSection({ onOpenLegal }: ContactsSectionProps) {
  const { contactsSubtitle, phonesContacts, email } = useSiteContent()

  const [name, setName] = useState('')
  const [nameTouched, setNameTouched] = useState(false)
  const [phone, setPhone] = useState('+7')
  const [phoneTouched, setPhoneTouched] = useState(false)
  const [question, setQuestion] = useState('')
  const [website, setWebsite] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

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
        source: 'contacts',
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
    <section
      id="contacts"
      className="scroll-mt-20 relative overflow-hidden text-white pt-14 pb-20 md:pt-16 md:pb-24"
      style={{
        background:
          'linear-gradient(125deg, #123888 0%, #112F70 55%, #091A3F 100%)',
      }}
    >
      {/* Decorative curved lines matching Figma */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 520"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none select-none absolute inset-0 w-full h-full"
      >
        <path
          d="M-60 440C280 280 760 220 1500 320"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="1.5"
        />
        <path
          d="M-40 500C340 310 860 270 1500 410"
          stroke="rgba(255,255,255,0.04)"
          strokeWidth="1.5"
        />
      </svg>

      {/* Subtle watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none font-display-italic text-[88px] sm:text-[140px] lg:text-[210px] leading-none text-white/[0.03] absolute left-4 sm:left-6 bottom-6 tracking-tight"
      >
        AVTREN
      </div>

      <div className="container-page relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="lg:col-span-5">
          <h2 className="font-display-italic text-[28px] sm:text-[34px] lg:text-[38px] leading-tight uppercase">
            {CONTACTS_CONTENT.title}
          </h2>
          <p className="mt-2.5 text-[14px] text-white/75 max-w-[300px] leading-relaxed">
            {contactsSubtitle}
          </p>

          <div className="mt-8 space-y-5">
            {phonesContacts.map((item) => (
              <a key={item.label} href={item.href} className="block py-0.5 group">
                <div className="text-[20px] font-medium text-white group-hover:text-white/80 transition-colors">
                  {item.phone}
                </div>
                <div className="text-[12px] text-white/55 mt-0.5">
                  {item.label}
                </div>
              </a>
            ))}

            <a href={`mailto:${email}`} className="block py-0.5 group">
              <div className="text-[20px] font-medium text-white group-hover:text-white/80 transition-colors break-words">
                {email}
              </div>
              <div className="text-[12px] text-white/55 mt-0.5">
                {CONTACTS_CONTENT.emailLabel}
              </div>
            </a>
          </div>

          <div className="mt-8">
            <div className="text-[13px] text-white/60 mb-3">
              {CONTACTS_CONTENT.socialsLabel}
            </div>
            <SocialButtons variant="glass" size="md" />
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-[22px] sm:rounded-[24px] bg-white/[0.08] border border-white/10 backdrop-blur-xs p-5 sm:p-6 md:p-8">
            {submitted ? (
              <div className="py-12 text-center">
                <h3 className="font-display-italic text-[26px] uppercase">
                  ЗАЯВКА ОТПРАВЛЕНА
                </h3>
                <p className="mt-2 text-[14px] text-white/80">
                  Мы свяжемся с вами в ближайшее время по номеру {phone}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false)
                    setName('')
                    setNameTouched(false)
                    setPhone('+7')
                    setPhoneTouched(false)
                    setQuestion('')
                    setWebsite('')
                    setAgreed(false)
                    setErrorMessage(null)
                  }}
                  className="mt-6 h-11 px-6 rounded-[12px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white text-[14px] font-medium transition-colors cursor-pointer"
                >
                  Отправить ещё
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <h3 className="font-display-italic text-[24px] sm:text-[26px] md:text-[30px] leading-tight uppercase">
                  ОСТАВЬТЕ ЗАЯВКУ
                </h3>
                <p className="text-[13px] text-white/70 mt-1">
                  Мы свяжемся с вами в ближайшее время
                </p>

                {/* Honeypot field */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="contacts-lead-website">Website</label>
                  <input
                    id="contacts-lead-website"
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
                      className="w-full h-[46px] sm:h-[44px] rounded-[10px] bg-white text-[#161E2E] placeholder:text-[#8C92A2] px-3.5 text-base sm:text-[14px] outline-none"
                    />
                    {nameTouched && !nameValid && (
                      <span className="block text-[11px] text-[#FFD0D0] mt-1">
                        Укажите ваше имя
                      </span>
                    )}
                  </label>

                  <label className="block">
                    <span className="block text-[12px] text-white/85 mb-1.5">
                      Телефон{' '}
                      <span className="text-white/55">(Обязательно)</span>
                    </span>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      onBlur={() => setPhoneTouched(true)}
                      placeholder="+7"
                      className="w-full h-[46px] sm:h-[44px] rounded-[10px] bg-white text-[#161E2E] placeholder:text-[#8C92A2] px-3.5 text-base sm:text-[14px] outline-none"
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
                    className="w-full rounded-[10px] bg-white text-[#161E2E] placeholder:text-[#8C92A2] p-3.5 text-base sm:text-[14px] outline-none resize-none"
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
      </div>
    </section>
  )
}
