import bmwLogo from '../assets/images/brands/bmw.png'
import toyotaLogo from '../assets/images/brands/toyota.png'
import audiLogo from '../assets/images/brands/audi.png'
import kiaLogo from '../assets/images/brands/kia.png'
import mercedesLogo from '../assets/images/brands/mercedes.png'
import hyundaiLogo from '../assets/images/brands/hyundai.png'
import cheryLogo from '../assets/images/brands/chery.png'
import chevroletLogo from '../assets/images/brands/chevrolet.png'
import samsungLogo from '../assets/images/brands/samsung.png'
import havalLogo from '../assets/images/brands/haval.png'
import jacLogo from '../assets/images/brands/jac.png'
import daewooLogo from '../assets/images/brands/daewoo.png'
import fawLogo from '../assets/images/brands/faw.png'

export interface DeliveryRegionOption {
  value: string
  label: string
  minPrice: number
  days: string
}

export interface CarTypeOption {
  value: string
  label: string
  multiplier: number
}

export const DELIVERY_REGIONS: DeliveryRegionOption[] = [
  { value: 'vladivostok', label: 'Владивосток', minPrice: 15_000, days: 'от 7 дней' },
  { value: 'novosibirsk', label: 'Новосибирск', minPrice: 65_000, days: 'от 14 дней' },
  { value: 'ekaterinburg', label: 'Екатеринбург', minPrice: 80_000, days: 'от 16 дней' },
  { value: 'moscow', label: 'Москва', minPrice: 95_000, days: 'от 18 дней' },
  { value: 'spb', label: 'Санкт-Петербург', minPrice: 105_000, days: 'от 20 дней' },
  { value: 'krasnodar', label: 'Краснодар', minPrice: 100_000, days: 'от 20 дней' },
]

export const CAR_TYPES: CarTypeOption[] = [
  { value: 'sedan', label: 'Легковой автомобиль', multiplier: 1 },
  { value: 'suv', label: 'Кроссовер / Внедорожник', multiplier: 1.15 },
  { value: 'minivan', label: 'Минивэн', multiplier: 1.2 },
  { value: 'hybrid', label: 'Гибрид / Электро', multiplier: 1.05 },
  { value: 'special', label: 'Спецтехника', multiplier: 1.5 },
]

export const HERO_CONTENT = {
  titleLine1: 'АВТО И СПЕЦТЕХНИКА',
  titleLine2: 'ИЗ КИТАЯ, КОРЕИ И ЯПОНИИ',
  subtitleLine1: 'Откройте для себя разнообразие и преимущества',
  subtitleLine2: 'автомобилей из Японии, Кореи и Китая.',
  regionPlaceholder: 'Регион доставки',
  carTypePlaceholder: 'Тип авто',
  ctaLabel: 'Рассчитать стоимость',
  stats: [
    { value: '7+', label: 'Лет на рынке' },
    { value: '4 000 +', label: 'Авто привезли' },
    { value: '24/7', label: 'На связи' },
  ],
}

export const BRAND_LOGOS = [
  { name: 'BMW', src: bmwLogo },
  { name: 'Toyota', src: toyotaLogo },
  { name: 'Audi', src: audiLogo },
  { name: 'KIA', src: kiaLogo },
  { name: 'Mercedes-Benz', src: mercedesLogo },
  { name: 'Hyundai', src: hyundaiLogo },
  { name: 'Chery', src: cheryLogo },
  { name: 'Chevrolet', src: chevroletLogo },
  { name: 'Renault Samsung', src: samsungLogo },
  { name: 'Haval', src: havalLogo },
  { name: 'JAC', src: jacLogo },
  { name: 'Daewoo', src: daewooLogo },
  { name: 'FAW', src: fawLogo },
]

export const CONSULT_BANNER_CONTENT = {
  titleLine1: 'ПОМОЖЕМ ПОДОБРАТЬ',
  titleLine2: 'И ОЦЕНИТЬ АВТОМОБИЛЬ',
  subtitle: 'Оставьте заявку и наш менеджер свяжется с вами, чтобы помочь с подбором',
  ctaLabel: 'Получить консультацию',
}

export const DELIVERY_SECTION_CONTENT = {
  title: 'ДОСТАВКА',
  subtitleMuted: 'Отправляем ',
  subtitleDark1: 'ваш автомобиль',
  subtitleLine2Muted1: 'любой ',
  subtitleLine2Dark: 'транспортной',
  subtitleLine2Muted2: ' компанией',
  regionPlaceholder: 'Регион доставки',
  carTypePlaceholder: 'Тип авто',
  defaultPrice: 'от 15 000 ₽',
  defaultTerm: 'Срок доставки: от 7 дней',
  ctaLabel: 'Получить консультацию',
}
