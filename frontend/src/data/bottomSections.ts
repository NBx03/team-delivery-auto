import teamSpiderman from '../assets/images/team-spiderman.png'
import avatarOlga from '../assets/images/avatar-olga.png'
import avatarAlexander from '../assets/images/avatar-alexander.png'
import avatarAnastasia from '../assets/images/avatar-anastasia.jpg'
import avatarReviewer4 from '../assets/images/avatar-reviewer-4.png'

export interface TeamMember {
  id: string
  name: string
  badge: string
  description: string
  image: string
}

export interface WorkStage {
  number: string
  title: string
  description: string
  hasCta?: boolean
}

export interface ExtraService {
  id: string
  title: string
  price: string
  icon: 'plate' | 'clean' | 'shield' | 'list'
}

export interface RatingPlatform {
  name: string
  score: string
  stars: number
  badgeType: 'vl' | '2gis' | 'yandex'
}

export interface ReviewItem {
  id: string
  author: string
  avatar: string
  stars: number
  text: string
  date: string
}

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'team-1',
    name: 'Имя Фамилия',
    badge: 'Чуткость и Находчивость',
    description:
      'Она создает уют в офисе (в том числе цветами 😉) и находит подход к каждому клиенту. Подберет ваш автомобиль с особым вниманием к деталям – и продает ничуть не хуже парней!',
    image: teamSpiderman,
  },
  {
    id: 'team-2',
    name: 'Имя Фамилия',
    badge: 'Мастер Подбора и Апгрейда',
    description:
      'Нужен идеальный вариант быстро? Норик найдет! Хотите, чтобы авто стало "конфеткой" после доставки? Он знает толк в сервисе, маслах и тюнинге – доверьтесь профессионалу деталей.',
    image: teamSpiderman,
  },
  {
    id: 'team-3',
    name: 'Имя Фамилия',
    badge: 'Оплот Надежности',
    description:
      'Директор, который лично курирует КАЖДЫЙ автомобиль от выбора до доставки. Любая проблема на любом этапе – Дима решит! Не просто руководитель – душа компании и источник хорошего настроения.',
    image: teamSpiderman,
  },
  {
    id: 'team-4',
    name: 'Имя Фамилия',
    badge: 'Эксперт Логистики',
    description:
      'Контролирует таможенное оформление и безопасную отправку автомобиля в любой регион России с ежедневными фотоотчётами.',
    image: teamSpiderman,
  },
]

export const WORK_STAGES: WorkStage[] = [
  {
    number: '#1',
    title: 'Договор',
    description:
      'Прозрачные условия. Фиксируем все детали поиска и бюджет в официальном договоре. Никаких скрытых платежей.',
    hasCta: true,
  },
  {
    number: '#2',
    title: 'Подбор',
    description:
      'Точный подбор. Найдём идеальное авто по вашим критериям и проверим его историю. Экономим ваше время.',
  },
  {
    number: '#3',
    title: 'Доставка',
    description:
      'Доставка «под ключ». Организуем безопасную перевозку в любой регион РФ. Берём на себя все вопросы таможни.',
  },
  {
    number: '#4',
    title: 'Передача авто',
    description:
      'Выдаём автомобиль во Владивостоке или доставляем транспортной компанией с полным комплектом документов.',
  },
]

export const EXTRA_SERVICES: ExtraService[] = [
  {
    id: 'reg',
    title: 'Постановка на учёт',
    price: '25 000 ₽',
    icon: 'plate',
  },
  {
    id: 'clean',
    title: 'Хим. чистка салона',
    price: '8 000 - 15 000 ₽',
    icon: 'clean',
  },
  {
    id: 'film',
    title: 'Оклейка защитной пленкой',
    price: 'от 40 000 ₽',
    icon: 'shield',
  },
  {
    id: 'other',
    title: 'Остальные доп. услуги',
    price: 'Уточните у менеджера',
    icon: 'list',
  },
]

export const RATING_PLATFORMS: RatingPlatform[] = [
  { name: 'VL справочник', score: '4.0', stars: 4.0, badgeType: 'vl' },
  { name: '2ГИС', score: '4.9', stars: 4.5, badgeType: '2gis' },
  { name: 'Яндекс карты', score: '4.9', stars: 4.5, badgeType: 'yandex' },
]

export const REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    author: 'Иванова Ольга',
    avatar: avatarOlga,
    stars: 5,
    text: 'Разнообразный и богатый опыт говорит нам, что консультация с широким активом предоставляет широкие возможности для анализа существующих паттернов поведения.',
    date: '7 октября 2023 г.',
  },
  {
    id: 'rev-2',
    author: 'Королёв Александр',
    avatar: avatarAlexander,
    stars: 5,
    text: 'А ещё сделанные на базе интернет-аналитики выводы будут указаны как претенденты на роль ключевых факторов.',
    date: '1 октября 2023 г.',
  },
  {
    id: 'rev-3',
    author: 'Зайцева Анастасия',
    avatar: avatarAnastasia,
    stars: 5,
    text: 'И нет сомнений, что интерактивные прототипы, превозмогая сложившуюся непростую экономическую ситуацию, объявлены нарушающими общечеловеческие нормы этики и морали.',
    date: '24 сентября 2023 г.',
  },
  {
    id: 'rev-4',
    author: 'Смирнов Дмитрий',
    avatar: avatarReviewer4,
    stars: 5,
    text: 'Надёжная команда, автомобиль приехал во Владивосток точно в оговорённый срок с полным комплектом документов.',
    date: '18 сентября 2023 г.',
  },
]

export const CONTACTS_CONTENT = {
  title: 'КОНТАКТЫ',
  subtitle:
    'Оставьте заявку и наш менеджер свяжется с вами для уточнения деталей.',
  phones: [
    { phone: '8 (924) 441-41-44', href: 'tel:+79244414144', label: 'По всей России' },
    { phone: '8 (924) 234-14-44', href: 'tel:+79242341444', label: 'Владивосток' },
  ],
  email: 'tda0400@mail.ru',
  emailLabel: 'Напишите нам',
  socialsLabel: 'Мы в соцсетях',
}

export const FOOTER_CONTENT = {
  catalogLinks: [
    { label: 'Авто из Японии', href: '/catalog?country=japan' },
    { label: 'Авто из Китая', href: '/catalog?country=china' },
    { label: 'Авто из Кореи', href: '/catalog?country=korea' },
  ],
  navLinks: [
    { label: 'О компании', href: '/#about' },
    { label: 'Доставка', href: '/#delivery' },
    { label: 'Отзывы', href: '/#reviews' },
  ],
  legalName: 'ИП ПРОХОРЕНКО ЕКАТЕРИНА ЕВГЕНЬЕВНА',
  requisites: 'Реквизиты',
  privacy: 'Политика конфиденциальности',
  credit: 'Сайт разработан в Первой IT-компании',
}
