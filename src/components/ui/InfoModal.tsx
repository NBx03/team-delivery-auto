import { useEffect } from 'react'

export type LegalDocType = 'requisites' | 'privacy'

interface InfoModalProps {
  docType: LegalDocType | null
  onClose: () => void
}

export function InfoModal({ docType, onClose }: InfoModalProps) {
  useEffect(() => {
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
    >
      <div
        className="relative w-full max-w-[560px] rounded-[24px] bg-white text-[#161E2E] p-7 md:p-8 shadow-2xl max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть окно"
          className="absolute top-5 right-5 w-8 h-8 rounded-full flex items-center justify-center text-[#6E7485] hover:text-[#161E2E] hover:bg-[#F4F0F4] transition-colors cursor-pointer"
        >
          ✕
        </button>

        <h3
          id="info-modal-title"
          className="font-display-italic text-[24px] leading-tight uppercase pr-8"
        >
          {isRequisites ? 'РЕКВИЗИТЫ' : 'ПОЛИТИКА КОНФИДЕНЦИАЛЬНОСТИ'}
        </h3>

        {isRequisites ? (
          <div className="mt-5 space-y-2.5 text-[14px] text-[#6E7485] leading-relaxed">
            <p className="font-medium text-[#161E2E]">
              ИП ПРОХОРЕНКО ЕКАТЕРИНА ЕВГЕНЬЕВНА
            </p>
            <p>Город: Владивосток, Приморский край</p>
            <p>Телефон (Владивосток): 8 (924) 234-14-44</p>
            <p>Телефон (По всей России): 8 (924) 441-41-44</p>
            <p>E-mail: tda0400@mail.ru</p>
          </div>
        ) : (
          <div className="mt-5 space-y-3 text-[14px] text-[#6E7485] leading-relaxed">
            <p>
              Настоящая Политика конфиденциальности регулирует порядок обработки и
              защиты персональных данных пользователей сайта компании AVTREN
              (ИП ПРОХОРЕНКО ЕКАТЕРИНА ЕВГЕНЬЕВНА).
            </p>
            <p>
              Отправляя заявку через формы обратной связи на сайте, вы даёте
              согласие на обработку указанного имени, контактного номера телефона и
              текста обращения исключительно для консультации и расчёта стоимости
              подбора и доставки автомобиля.
            </p>
            <p>
              По вопросам удаления или уточнения персональных данных обращайтесь на{' '}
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
