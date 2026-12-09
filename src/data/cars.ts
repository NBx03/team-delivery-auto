import carPalisadeImg from '../assets/images/car-palisade.png'
import levorgBlueImg from '../assets/images/cars/levorg-blue.jpg'
import levorgSteelImg from '../assets/images/cars/levorg-steel.png'
import levorgDarkImg from '../assets/images/cars/levorg-dark.png'
import raizeBlueImg from '../assets/images/cars/raize-blue.png'
import liautoGreenImg from '../assets/images/cars/liauto-green.png'
import liautoGreyImg from '../assets/images/cars/liauto-grey.png'
import suvBlackImg from '../assets/images/cars/suv-black.png'

export type CountryKey = 'japan' | 'china' | 'korea'

export interface PriceChip {
  label: string
  maxPrice: number
}

export interface CarItem {
  id: string
  country: CountryKey
  title: string
  year: number
  fuel: string
  mileage: string
  price: number
  priceFormatted: string
  rating: string
  image: string
}

export interface CountryCatalog {
  key: CountryKey
  anchorId: string
  headingMuted: string
  headingAccent: string
  flagKey: 'jp' | 'cn' | 'kr'
  cars: CarItem[]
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

function makeDefaultCards(country: CountryKey): CarItem[] {
  const base: CarItem[] = [1, 2, 3].map((i) => ({
    id: `${country}-ref-${i}`,
    country,
    title: 'Subaru LEVORG VN5',
    year: 2021,
    fuel: 'Гибрид',
    mileage: '10 000 км',
    price: 2_115_600,
    priceFormatted: '2 115 600 ₽',
    rating: '4.7',
    image: carPalisadeImg,
  }))

  const extraByCountry: Record<CountryKey, CarItem[]> = {
    japan: [
      {
        id: 'japan-4',
        country: 'japan',
        title: 'Honda Fit e:HEV',
        year: 2020,
        fuel: 'Гибрид',
        mileage: '24 000 км',
        price: 940_000,
        priceFormatted: '940 000 ₽',
        rating: '4.8',
        image: raizeBlueImg,
      },
      {
        id: 'japan-5',
        country: 'japan',
        title: 'Toyota Corolla Touring',
        year: 2021,
        fuel: 'Бензин',
        mileage: '18 500 км',
        price: 1_580_000,
        priceFormatted: '1 580 000 ₽',
        rating: '4.7',
        image: levorgBlueImg,
      },
      {
        id: 'japan-6',
        country: 'japan',
        title: 'Toyota Land Cruiser Prado',
        year: 2022,
        fuel: 'Дизель',
        mileage: '12 000 км',
        price: 4_450_000,
        priceFormatted: '4 450 000 ₽',
        rating: '4.9',
        image: suvBlackImg,
      },
      {
        id: 'japan-7',
        country: 'japan',
        title: 'Daihatsu Mira e:S',
        year: 2019,
        fuel: 'Бензин',
        mileage: '35 000 км',
        price: 490_000,
        priceFormatted: '490 000 ₽',
        rating: '4.6',
        image: levorgSteelImg,
      },
    ],
    china: [
      {
        id: 'china-4',
        country: 'china',
        title: 'Chery Tiggo 7 Pro Max',
        year: 2022,
        fuel: 'Бензин',
        mileage: '14 000 км',
        price: 1_850_000,
        priceFormatted: '1 850 000 ₽',
        rating: '4.7',
        image: liautoGreyImg,
      },
      {
        id: 'china-5',
        country: 'china',
        title: 'Geely Monjaro',
        year: 2023,
        fuel: 'Бензин',
        mileage: '8 000 км',
        price: 3_290_000,
        priceFormatted: '3 290 000 ₽',
        rating: '4.9',
        image: suvBlackImg,
      },
      {
        id: 'china-6',
        country: 'china',
        title: 'Li Auto L7 Pro',
        year: 2023,
        fuel: 'Гибрид',
        mileage: '5 000 км',
        price: 4_890_000,
        priceFormatted: '4 890 000 ₽',
        rating: '4.9',
        image: liautoGreenImg,
      },
    ],
    korea: [
      {
        id: 'korea-4',
        country: 'korea',
        title: 'Kia K5 DL3',
        year: 2021,
        fuel: 'Бензин',
        mileage: '22 000 км',
        price: 1_920_000,
        priceFormatted: '1 920 000 ₽',
        rating: '4.8',
        image: levorgDarkImg,
      },
      {
        id: 'korea-5',
        country: 'korea',
        title: 'Hyundai Palisade Calligraphy',
        year: 2022,
        fuel: 'Дизель',
        mileage: '15 000 км',
        price: 3_850_000,
        priceFormatted: '3 850 000 ₽',
        rating: '4.9',
        image: carPalisadeImg,
      },
      {
        id: 'korea-6',
        country: 'korea',
        title: 'Hyundai Casper',
        year: 2022,
        fuel: 'Бензин',
        mileage: '11 000 км',
        price: 980_000,
        priceFormatted: '980 000 ₽',
        rating: '4.7',
        image: raizeBlueImg,
      },
    ],
  }

  return [...base, ...extraByCountry[country]]
}

export const COUNTRY_CATALOGS: CountryCatalog[] = [
  {
    key: 'japan',
    anchorId: 'japan',
    headingMuted: 'ПОПУЛЯРНЫЕ АВТО',
    headingAccent: 'ИЗ ЯПОНИИ',
    flagKey: 'jp',
    cars: makeDefaultCards('japan'),
  },
  {
    key: 'china',
    anchorId: 'china',
    headingMuted: 'ПОПУЛЯРНЫЕ АВТО',
    headingAccent: 'ИЗ КИТАЯ',
    flagKey: 'cn',
    cars: makeDefaultCards('china'),
  },
  {
    key: 'korea',
    anchorId: 'korea',
    headingMuted: 'ПОПУЛЯРНЫЕ АВТО',
    headingAccent: 'ИЗ КОРЕИ',
    flagKey: 'kr',
    cars: makeDefaultCards('korea'),
  },
]
