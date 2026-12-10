import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <main className="py-16 sm:py-24 bg-white">
      <div className="container-page">
        <div className="max-w-[560px] mx-auto rounded-[24px] bg-[#F4F0F4] px-6 py-12 sm:px-10 sm:py-14 text-center">
          <div className="font-display-italic text-[56px] sm:text-[72px] leading-none text-[#0D3EA8]">
            404
          </div>
          <h1 className="mt-3 font-display-italic text-[24px] sm:text-[30px] leading-tight uppercase text-[#161E2E]">
            СТРАНИЦА НЕ НАЙДЕНА
          </h1>
          <p className="mt-3 text-[14px] sm:text-[15px] text-[#6E7485] leading-relaxed">
            Возможно, страница была перемещена или вы перешли по неверной ссылке.
            Вернитесь на главную или выберите автомобиль в каталоге.
          </p>

          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/"
              className="w-full sm:w-auto h-[44px] px-7 rounded-[12px] bg-[#0D3EA8] hover:bg-[#0B3490] text-white text-[14px] font-medium transition-colors inline-flex items-center justify-center"
            >
              На главную
            </Link>
            <Link
              to="/catalog"
              className="w-full sm:w-auto h-[44px] px-7 rounded-[12px] bg-white border border-[#E7E4EA] hover:border-[#0D3EA8] text-[#161E2E] hover:text-[#0D3EA8] text-[14px] font-medium transition-colors inline-flex items-center justify-center"
            >
              Перейти в каталог
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
