import carPalisadeImg from '../assets/images/car-palisade.png'
import interiorDashImg from '../assets/images/cars/interior-dash.png'
import interiorSeatsImg from '../assets/images/cars/interior-seats.png'
import levorgBlueImg from '../assets/images/cars/levorg-blue.jpg'
import levorgDarkImg from '../assets/images/cars/levorg-dark.png'
import levorgSteelImg from '../assets/images/cars/levorg-steel.png'
import liautoGreenImg from '../assets/images/cars/liauto-green.png'
import liautoGreyImg from '../assets/images/cars/liauto-grey.png'
import raizeBlueImg from '../assets/images/cars/raize-blue.png'
import suvBlackImg from '../assets/images/cars/suv-black.png'

export type CountryKey = 'japan' | 'china' | 'korea'
export type BodyTypeKey = 'sedan' | 'suv' | 'minivan' | 'hybrid' | 'special'
export type FuelType = 'Бензин' | 'Дизель' | 'Гибрид' | 'Электро'
export type TransmissionType = 'Автомат' | 'Вариатор' | 'Робот' | 'Механика'
export type DriveType = '4WD' | 'Передний' | 'Задний'

export interface PriceChip {
  label: string
  maxPrice: number
}

export interface CarItem {
  id: string
  numericId?: number
  country: CountryKey
  brand: string
  model: string
  title: string
  trim: string
  bodyType: BodyTypeKey
  year: number
  fuel: FuelType
  mileageKm: number
  mileage: string
  engineVolumeL: number
  engineVolumeLabel: string
  powerHp: number
  transmission: TransmissionType
  drive: DriveType
  color: string
  steering: 'Правый руль' | 'Левый руль'
  source: string
  deliveryDays: string
  price: number
  priceFormatted: string
  rating: string
  isPopular?: boolean
  image: string
  gallery: string[]
}

export interface CountryCatalog {
  key: CountryKey
  anchorId: string
  headingMuted: string
  headingAccent: string
  flagKey: 'jp' | 'cn' | 'kr'
  cars: CarItem[]
}

export type SortOptionKey =
  | 'price_asc'
  | 'price_desc'
  | 'year_desc'
  | 'mileage_asc'

export interface CarFilterParams {
  country?: CountryKey
  maxPrice?: number
  minPrice?: number
  minMileage?: number
  maxMileage?: number
  minYear?: number
  maxYear?: number
  minVolume?: number
  maxVolume?: number
  brand?: string
  model?: string
  type?: BodyTypeKey
  fuel?: FuelType
  transmission?: TransmissionType
  drive?: DriveType
  color?: string
}

export const SORT_OPTIONS: { value: SortOptionKey; label: string }[] = [
  { value: 'price_asc', label: 'Сначала недорогие' },
  { value: 'price_desc', label: 'Сначала дорогие' },
  { value: 'year_desc', label: 'Новее по году' },
  { value: 'mileage_asc', label: 'Меньше пробег' },
]

export const COUNTRY_META: Record<
  CountryKey,
  { label: string; catalogTitle: string; flagKey: 'jp' | 'cn' | 'kr' }
> = {
  japan: {
    label: 'Япония',
    catalogTitle: 'Авто из Японии',
    flagKey: 'jp',
  },
  china: {
    label: 'Китай',
    catalogTitle: 'Авто из Китая',
    flagKey: 'cn',
  },
  korea: {
    label: 'Корея',
    catalogTitle: 'Авто из Кореи',
    flagKey: 'kr',
  },
}

export const PRICE_CHIPS: PriceChip[] = [
  { label: '500 000 ₽', maxPrice: 500_000 },
  { label: '600 000 ₽', maxPrice: 600_000 },
  { label: '1 000 000 ₽', maxPrice: 1_000_000 },
  { label: '2 000 000 ₽', maxPrice: 2_000_000 },
  { label: '3 000 000 ₽', maxPrice: 3_000_000 },
  { label: '4 000 000 ₽', maxPrice: 4_000_000 },
  { label: '5 000 000 ₽', maxPrice: 5_000_000 },
]

export const CARS: CarItem[] = [
  // ======================== JAPAN (7) ========================
  {
    id: 'subaru-levorg-vn5-2021',
    country: 'japan',
    brand: 'Subaru',
    model: 'LEVORG VN5',
    title: 'Subaru LEVORG VN5',
    trim: 'GT-H EX 1.8 Turbo AWD',
    bodyType: 'sedan',
    year: 2021,
    fuel: 'Гибрид',
    mileageKm: 10_000,
    mileage: '10 000 км',
    engineVolumeL: 1.8,
    engineVolumeLabel: '1.8 л',
    powerHp: 177,
    transmission: 'Вариатор',
    drive: '4WD',
    color: 'Синий',
    steering: 'Правый руль',
    source: 'USS Tokyo',
    deliveryDays: '2–3 недели после покупки',
    price: 2_115_600,
    priceFormatted: '2 115 600 ₽',
    rating: '4.7',
    image: levorgBlueImg,
    gallery: [
      levorgBlueImg,
      levorgSteelImg,
      levorgDarkImg,
      interiorDashImg,
      interiorSeatsImg,
    ],
  },
  {
    id: 'honda-fit-ehev-2020',
    country: 'japan',
    brand: 'Honda',
    model: 'Fit e:HEV',
    title: 'Honda Fit e:HEV',
    trim: 'Home 1.5 Hybrid',
    bodyType: 'hybrid',
    year: 2020,
    fuel: 'Гибрид',
    mileageKm: 24_000,
    mileage: '24 000 км',
    engineVolumeL: 1.5,
    engineVolumeLabel: '1.5 л',
    powerHp: 109,
    transmission: 'Вариатор',
    drive: 'Передний',
    color: 'Голубой',
    steering: 'Правый руль',
    source: 'TAA Yokohama',
    deliveryDays: '2–3 недели после покупки',
    price: 940_000,
    priceFormatted: '940 000 ₽',
    rating: '4.8',
    image: raizeBlueImg,
    gallery: [
      raizeBlueImg,
      levorgBlueImg,
      interiorDashImg,
      interiorSeatsImg,
    ],
  },
  {
    id: 'toyota-corolla-touring-2021',
    country: 'japan',
    brand: 'Toyota',
    model: 'Corolla Touring',
    title: 'Toyota Corolla Touring',
    trim: 'W×B 1.8 Hybrid',
    bodyType: 'hybrid',
    year: 2021,
    fuel: 'Гибрид',
    mileageKm: 18_500,
    mileage: '18 500 км',
    engineVolumeL: 1.8,
    engineVolumeLabel: '1.8 л',
    powerHp: 122,
    transmission: 'Вариатор',
    drive: 'Передний',
    color: 'Серый',
    steering: 'Правый руль',
    source: 'USS Nagoya',
    deliveryDays: '2–3 недели после покупки',
    price: 1_580_000,
    priceFormatted: '1 580 000 ₽',
    rating: '4.7',
    image: levorgSteelImg,
    gallery: [
      levorgSteelImg,
      levorgBlueImg,
      levorgDarkImg,
      interiorDashImg,
      interiorSeatsImg,
    ],
  },
  {
    id: 'toyota-prado-2022',
    country: 'japan',
    brand: 'Toyota',
    model: 'Land Cruiser Prado',
    title: 'Toyota Land Cruiser Prado',
    trim: 'TX L Package 2.8D 4WD',
    bodyType: 'suv',
    year: 2022,
    fuel: 'Дизель',
    mileageKm: 12_000,
    mileage: '12 000 км',
    engineVolumeL: 2.8,
    engineVolumeLabel: '2.8 л',
    powerHp: 204,
    transmission: 'Автомат',
    drive: '4WD',
    color: 'Чёрный',
    steering: 'Правый руль',
    source: 'USS Tokyo',
    deliveryDays: '2–3 недели после покупки',
    price: 4_450_000,
    priceFormatted: '4 450 000 ₽',
    rating: '4.9',
    image: suvBlackImg,
    gallery: [
      suvBlackImg,
      carPalisadeImg,
      interiorDashImg,
      interiorSeatsImg,
    ],
  },
  {
    id: 'daihatsu-mira-es-2019',
    country: 'japan',
    brand: 'Daihatsu',
    model: 'Mira e:S',
    title: 'Daihatsu Mira e:S',
    trim: 'X SA III 0.7',
    bodyType: 'sedan',
    year: 2019,
    fuel: 'Бензин',
    mileageKm: 35_000,
    mileage: '35 000 км',
    engineVolumeL: 0.7,
    engineVolumeLabel: '0.7 л',
    powerHp: 49,
    transmission: 'Вариатор',
    drive: 'Передний',
    color: 'Голубой',
    steering: 'Правый руль',
    source: 'HAA Kobe',
    deliveryDays: '2–3 недели после покупки',
    price: 490_000,
    priceFormatted: '490 000 ₽',
    rating: '4.6',
    image: raizeBlueImg,
    gallery: [
      raizeBlueImg,
      levorgSteelImg,
      interiorDashImg,
      interiorSeatsImg,
    ],
  },
  {
    id: 'honda-freed-hybrid-2021',
    country: 'japan',
    brand: 'Honda',
    model: 'Freed Crosstar',
    title: 'Honda Freed Crosstar',
    trim: 'e:HEV 6 мест 4WD',
    bodyType: 'minivan',
    year: 2021,
    fuel: 'Гибрид',
    mileageKm: 27_000,
    mileage: '27 000 км',
    engineVolumeL: 1.5,
    engineVolumeLabel: '1.5 л',
    powerHp: 110,
    transmission: 'Робот',
    drive: '4WD',
    color: 'Белый',
    steering: 'Правый руль',
    source: 'USS Osaka',
    deliveryDays: '2–3 недели после покупки',
    price: 1_790_000,
    priceFormatted: '1 790 000 ₽',
    rating: '4.8',
    image: carPalisadeImg,
    gallery: [
      carPalisadeImg,
      raizeBlueImg,
      interiorDashImg,
      interiorSeatsImg,
    ],
  },
  {
    id: 'subaru-levorg-sti-2022',
    country: 'japan',
    brand: 'Subaru',
    model: 'LEVORG STI Sport',
    title: 'Subaru LEVORG STI Sport',
    trim: 'STI Sport R EX 2.4 AWD',
    bodyType: 'sedan',
    year: 2022,
    fuel: 'Бензин',
    mileageKm: 15_000,
    mileage: '15 000 км',
    engineVolumeL: 2.4,
    engineVolumeLabel: '2.4 л',
    powerHp: 275,
    transmission: 'Вариатор',
    drive: '4WD',
    color: 'Чёрный',
    steering: 'Правый руль',
    source: 'USS Tokyo',
    deliveryDays: '2–3 недели после покупки',
    price: 2_650_000,
    priceFormatted: '2 650 000 ₽',
    rating: '4.9',
    image: levorgDarkImg,
    gallery: [
      levorgDarkImg,
      levorgBlueImg,
      levorgSteelImg,
      interiorDashImg,
      interiorSeatsImg,
    ],
  },

  // ======================== CHINA (7) ========================
  {
    id: 'chery-tiggo-7-pro-max-2023',
    country: 'china',
    brand: 'Chery',
    model: 'Tiggo 7 Pro Max',
    title: 'Chery Tiggo 7 Pro Max',
    trim: 'Ultimate 1.6T AWD',
    bodyType: 'suv',
    year: 2023,
    fuel: 'Бензин',
    mileageKm: 14_000,
    mileage: '14 000 км',
    engineVolumeL: 1.6,
    engineVolumeLabel: '1.6 л',
    powerHp: 150,
    transmission: 'Робот',
    drive: '4WD',
    color: 'Серый',
    steering: 'Левый руль',
    source: 'Che168',
    deliveryDays: '3–4 недели после покупки',
    price: 1_850_000,
    priceFormatted: '1 850 000 ₽',
    rating: '4.7',
    image: liautoGreyImg,
    gallery: [
      liautoGreyImg,
      suvBlackImg,
      interiorDashImg,
      interiorSeatsImg,
    ],
  },
  {
    id: 'geely-monjaro-2023',
    country: 'china',
    brand: 'Geely',
    model: 'Monjaro',
    title: 'Geely Monjaro',
    trim: 'Flagship 2.0T 4WD',
    bodyType: 'suv',
    year: 2023,
    fuel: 'Бензин',
    mileageKm: 8_000,
    mileage: '8 000 км',
    engineVolumeL: 2.0,
    engineVolumeLabel: '2.0 л',
    powerHp: 238,
    transmission: 'Автомат',
    drive: '4WD',
    color: 'Чёрный',
    steering: 'Левый руль',
    source: 'Autohome China',
    deliveryDays: '3–4 недели после покупки',
    price: 3_290_000,
    priceFormatted: '3 290 000 ₽',
    rating: '4.9',
    image: suvBlackImg,
    gallery: [
      suvBlackImg,
      liautoGreyImg,
      interiorDashImg,
      interiorSeatsImg,
    ],
  },
  {
    id: 'li-auto-l7-pro-2023',
    country: 'china',
    brand: 'Li Auto',
    model: 'L7 Pro',
    title: 'Li Auto L7 Pro',
    trim: '1.5 EREV 4WD',
    bodyType: 'hybrid',
    year: 2023,
    fuel: 'Гибрид',
    mileageKm: 5_000,
    mileage: '5 000 км',
    engineVolumeL: 1.5,
    engineVolumeLabel: '1.5 л',
    powerHp: 449,
    transmission: 'Автомат',
    drive: '4WD',
    color: 'Зелёный',
    steering: 'Левый руль',
    source: 'Dongchedi',
    deliveryDays: '3–4 недели после покупки',
    price: 4_890_000,
    priceFormatted: '4 890 000 ₽',
    rating: '4.9',
    image: liautoGreenImg,
    gallery: [
      liautoGreenImg,
      liautoGreyImg,
      interiorDashImg,
      interiorSeatsImg,
    ],
  },
  {
    id: 'haval-jolion-2022',
    country: 'china',
    brand: 'Haval',
    model: 'Jolion',
    title: 'Haval Jolion',
    trim: 'Tech+ 1.5T 7DCT',
    bodyType: 'suv',
    year: 2022,
    fuel: 'Бензин',
    mileageKm: 21_000,
    mileage: '21 000 км',
    engineVolumeL: 1.5,
    engineVolumeLabel: '1.5 л',
    powerHp: 150,
    transmission: 'Робот',
    drive: '4WD',
    color: 'Голубой',
    steering: 'Левый руль',
    source: 'Che168',
    deliveryDays: '3–4 недели после покупки',
    price: 1_520_000,
    priceFormatted: '1 520 000 ₽',
    rating: '4.6',
    image: raizeBlueImg,
    gallery: [
      raizeBlueImg,
      liautoGreyImg,
      interiorDashImg,
      interiorSeatsImg,
    ],
  },
  {
    id: 'jac-j7-2022',
    country: 'china',
    brand: 'JAC',
    model: 'J7',
    title: 'JAC J7',
    trim: 'Luxury 1.5T CVT',
    bodyType: 'sedan',
    year: 2022,
    fuel: 'Бензин',
    mileageKm: 19_000,
    mileage: '19 000 км',
    engineVolumeL: 1.5,
    engineVolumeLabel: '1.5 л',
    powerHp: 136,
    transmission: 'Вариатор',
    drive: 'Передний',
    color: 'Серый',
    steering: 'Левый руль',
    source: 'Che168',
    deliveryDays: '3–4 недели после покупки',
    price: 1_190_000,
    priceFormatted: '1 190 000 ₽',
    rating: '4.5',
    image: levorgSteelImg,
    gallery: [
      levorgSteelImg,
      levorgDarkImg,
      interiorDashImg,
      interiorSeatsImg,
    ],
  },
  {
    id: 'faw-bestune-t77-2022',
    country: 'china',
    brand: 'FAW',
    model: 'Bestune T77',
    title: 'FAW Bestune T77',
    trim: 'Prestige 1.5T DCT',
    bodyType: 'suv',
    year: 2022,
    fuel: 'Бензин',
    mileageKm: 16_000,
    mileage: '16 000 км',
    engineVolumeL: 1.5,
    engineVolumeLabel: '1.5 л',
    powerHp: 160,
    transmission: 'Робот',
    drive: 'Передний',
    color: 'Белый',
    steering: 'Левый руль',
    source: 'Autohome China',
    deliveryDays: '3–4 недели после покупки',
    price: 1_640_000,
    priceFormatted: '1 640 000 ₽',
    rating: '4.6',
    image: carPalisadeImg,
    gallery: [
      carPalisadeImg,
      liautoGreyImg,
      interiorDashImg,
      interiorSeatsImg,
    ],
  },
  {
    id: 'zeekr-001-2023',
    country: 'china',
    brand: 'Zeekr',
    model: '001 WE',
    title: 'Zeekr 001 WE',
    trim: '100 kWh AWD',
    bodyType: 'hybrid',
    year: 2023,
    fuel: 'Электро',
    mileageKm: 6_500,
    mileage: '6 500 км',
    engineVolumeL: 0,
    engineVolumeLabel: 'Электро',
    powerHp: 544,
    transmission: 'Автомат',
    drive: '4WD',
    color: 'Синий',
    steering: 'Левый руль',
    source: 'Dongchedi',
    deliveryDays: '3–4 недели после покупки',
    price: 4_390_000,
    priceFormatted: '4 390 000 ₽',
    rating: '4.9',
    image: levorgBlueImg,
    gallery: [
      levorgBlueImg,
      levorgDarkImg,
      interiorDashImg,
      interiorSeatsImg,
    ],
  },

  // ======================== KOREA (7) ========================
  {
    id: 'hyundai-palisade-calligraphy-2022',
    country: 'korea',
    brand: 'Hyundai',
    model: 'Palisade Calligraphy',
    title: 'Hyundai Palisade Calligraphy',
    trim: '2.2D HTRAC 7 мест',
    bodyType: 'suv',
    year: 2022,
    fuel: 'Дизель',
    mileageKm: 15_000,
    mileage: '15 000 км',
    engineVolumeL: 2.2,
    engineVolumeLabel: '2.2 л',
    powerHp: 202,
    transmission: 'Автомат',
    drive: '4WD',
    color: 'Белый',
    steering: 'Левый руль',
    source: 'Encar',
    deliveryDays: '2–3 недели после покупки',
    price: 3_850_000,
    priceFormatted: '3 850 000 ₽',
    rating: '4.9',
    image: carPalisadeImg,
    gallery: [
      carPalisadeImg,
      suvBlackImg,
      interiorDashImg,
      interiorSeatsImg,
    ],
  },
  {
    id: 'kia-k5-dl3-2021',
    country: 'korea',
    brand: 'Kia',
    model: 'K5 DL3',
    title: 'Kia K5 DL3',
    trim: 'Noblesse 2.0',
    bodyType: 'sedan',
    year: 2021,
    fuel: 'Бензин',
    mileageKm: 22_000,
    mileage: '22 000 км',
    engineVolumeL: 2.0,
    engineVolumeLabel: '2.0 л',
    powerHp: 160,
    transmission: 'Автомат',
    drive: 'Передний',
    color: 'Чёрный',
    steering: 'Левый руль',
    source: 'Encar',
    deliveryDays: '2–3 недели после покупки',
    price: 1_920_000,
    priceFormatted: '1 920 000 ₽',
    rating: '4.8',
    image: levorgDarkImg,
    gallery: [
      levorgDarkImg,
      levorgSteelImg,
      interiorDashImg,
      interiorSeatsImg,
    ],
  },
  {
    id: 'hyundai-casper-2022',
    country: 'korea',
    brand: 'Hyundai',
    model: 'Casper',
    title: 'Hyundai Casper',
    trim: 'Inspiration 1.0T',
    bodyType: 'suv',
    year: 2022,
    fuel: 'Бензин',
    mileageKm: 11_000,
    mileage: '11 000 км',
    engineVolumeL: 1.0,
    engineVolumeLabel: '1.0 л',
    powerHp: 100,
    transmission: 'Автомат',
    drive: 'Передний',
    color: 'Голубой',
    steering: 'Левый руль',
    source: 'Encar',
    deliveryDays: '2–3 недели после покупки',
    price: 980_000,
    priceFormatted: '980 000 ₽',
    rating: '4.7',
    image: raizeBlueImg,
    gallery: [
      raizeBlueImg,
      carPalisadeImg,
      interiorDashImg,
      interiorSeatsImg,
    ],
  },
  {
    id: 'kia-carnival-ka4-2021',
    country: 'korea',
    brand: 'Kia',
    model: 'Carnival KA4',
    title: 'Kia Carnival KA4',
    trim: 'Signature 2.2D 9 мест',
    bodyType: 'minivan',
    year: 2021,
    fuel: 'Дизель',
    mileageKm: 32_000,
    mileage: '32 000 км',
    engineVolumeL: 2.2,
    engineVolumeLabel: '2.2 л',
    powerHp: 202,
    transmission: 'Автомат',
    drive: 'Передний',
    color: 'Чёрный',
    steering: 'Левый руль',
    source: 'Encar',
    deliveryDays: '2–3 недели после покупки',
    price: 3_190_000,
    priceFormatted: '3 190 000 ₽',
    rating: '4.8',
    image: suvBlackImg,
    gallery: [
      suvBlackImg,
      carPalisadeImg,
      interiorDashImg,
      interiorSeatsImg,
    ],
  },
  {
    id: 'hyundai-tucson-nx4-2022',
    country: 'korea',
    brand: 'Hyundai',
    model: 'Tucson NX4',
    title: 'Hyundai Tucson NX4',
    trim: 'Inspiration 1.6T Hybrid',
    bodyType: 'hybrid',
    year: 2022,
    fuel: 'Гибрид',
    mileageKm: 19_500,
    mileage: '19 500 км',
    engineVolumeL: 1.6,
    engineVolumeLabel: '1.6 л',
    powerHp: 230,
    transmission: 'Автомат',
    drive: '4WD',
    color: 'Серый',
    steering: 'Левый руль',
    source: 'KB ChaChaCha',
    deliveryDays: '2–3 недели после покупки',
    price: 2_590_000,
    priceFormatted: '2 590 000 ₽',
    rating: '4.8',
    image: liautoGreyImg,
    gallery: [
      liautoGreyImg,
      carPalisadeImg,
      interiorDashImg,
      interiorSeatsImg,
    ],
  },
  {
    id: 'chevrolet-trailblazer-2021',
    country: 'korea',
    brand: 'Chevrolet',
    model: 'Trailblazer RS',
    title: 'Chevrolet Trailblazer RS',
    trim: 'RS 1.35T AWD',
    bodyType: 'suv',
    year: 2021,
    fuel: 'Бензин',
    mileageKm: 28_000,
    mileage: '28 000 км',
    engineVolumeL: 1.4,
    engineVolumeLabel: '1.4 л',
    powerHp: 156,
    transmission: 'Автомат',
    drive: '4WD',
    color: 'Синий',
    steering: 'Левый руль',
    source: 'Encar',
    deliveryDays: '2–3 недели после покупки',
    price: 1_740_000,
    priceFormatted: '1 740 000 ₽',
    rating: '4.6',
    image: levorgBlueImg,
    gallery: [
      levorgBlueImg,
      raizeBlueImg,
      interiorDashImg,
      interiorSeatsImg,
    ],
  },
  {
    id: 'renault-samsung-qm6-2021',
    country: 'korea',
    brand: 'Renault Samsung',
    model: 'QM6',
    title: 'Renault Samsung QM6',
    trim: 'RE Signature 2.0',
    bodyType: 'suv',
    year: 2021,
    fuel: 'Бензин',
    mileageKm: 25_000,
    mileage: '25 000 км',
    engineVolumeL: 2.0,
    engineVolumeLabel: '2.0 л',
    powerHp: 144,
    transmission: 'Вариатор',
    drive: '4WD',
    color: 'Серый',
    steering: 'Левый руль',
    source: 'KB ChaChaCha',
    deliveryDays: '2–3 недели после покупки',
    price: 1_890_000,
    priceFormatted: '1 890 000 ₽',
    rating: '4.7',
    image: levorgSteelImg,
    gallery: [
      levorgSteelImg,
      liautoGreyImg,
      interiorDashImg,
      interiorSeatsImg,
    ],
  },
]

export const COUNTRY_CATALOGS: CountryCatalog[] = [
  {
    key: 'japan',
    anchorId: 'japan',
    headingMuted: 'ПОПУЛЯРНЫЕ АВТО',
    headingAccent: 'ИЗ ЯПОНИИ',
    flagKey: 'jp',
    cars: CARS.filter((car) => car.country === 'japan'),
  },
  {
    key: 'china',
    anchorId: 'china',
    headingMuted: 'ПОПУЛЯРНЫЕ АВТО',
    headingAccent: 'ИЗ КИТАЯ',
    flagKey: 'cn',
    cars: CARS.filter((car) => car.country === 'china'),
  },
  {
    key: 'korea',
    anchorId: 'korea',
    headingMuted: 'ПОПУЛЯРНЫЕ АВТО',
    headingAccent: 'ИЗ КОРЕИ',
    flagKey: 'kr',
    cars: CARS.filter((car) => car.country === 'korea'),
  },
]

export function getCarById(id: string): CarItem | undefined {
  const bySlug = CARS.find((car) => car.id === id)
  if (bySlug) return bySlug
  if (/^\d+$/.test(id)) {
    const idx = Number(id) - 1
    if (idx >= 0 && idx < CARS.length) return CARS[idx]
  }
  return undefined
}

export function filterCars(params: CarFilterParams): CarItem[] {
  return CARS.filter((car) => {
    if (params.country && car.country !== params.country) return false
    if (params.maxPrice !== undefined && car.price > params.maxPrice) return false
    if (params.minPrice !== undefined && car.price < params.minPrice) return false
    if (params.minMileage !== undefined && car.mileageKm < params.minMileage) return false
    if (params.maxMileage !== undefined && car.mileageKm > params.maxMileage) return false
    if (params.minYear !== undefined && car.year < params.minYear) return false
    if (params.maxYear !== undefined && car.year > params.maxYear) return false
    if (params.minVolume !== undefined && car.engineVolumeL < params.minVolume) return false
    if (params.maxVolume !== undefined && car.engineVolumeL > params.maxVolume) return false
    if (
      params.brand &&
      car.brand.toLowerCase() !== params.brand.toLowerCase()
    ) {
      return false
    }
    if (
      params.model &&
      car.model.toLowerCase() !== params.model.toLowerCase()
    ) {
      return false
    }
    if (params.type) {
      if (params.type === 'hybrid') {
        if (car.bodyType !== 'hybrid' && car.fuel !== 'Гибрид' && car.fuel !== 'Электро') {
          return false
        }
      } else if (car.bodyType !== params.type) {
        return false
      }
    }
    if (params.fuel && car.fuel !== params.fuel) return false
    if (params.transmission && car.transmission !== params.transmission) {
      return false
    }
    if (params.drive && car.drive !== params.drive) return false
    if (params.color && car.color !== params.color) return false
    return true
  })
}

export function sortCars(cars: CarItem[], sortBy: SortOptionKey): CarItem[] {
  const copy = [...cars]
  switch (sortBy) {
    case 'price_asc':
      return copy.sort((a, b) => a.price - b.price)
    case 'price_desc':
      return copy.sort((a, b) => b.price - a.price)
    case 'year_desc':
      return copy.sort((a, b) => b.year - a.year || a.price - b.price)
    case 'mileage_asc':
      return copy.sort((a, b) => a.mileageKm - b.mileageKm)
  }
}
