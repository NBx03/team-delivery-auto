export interface NavItem {
  label: string
  href: string
  isDefaultActive?: boolean
}

export interface PhoneContact {
  phone: string
  href: string
  region: string
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Авто из Японии', href: '/catalog?country=japan' },
  { label: 'Авто из Китая', href: '/catalog?country=china' },
  { label: 'Авто из Кореи', href: '/catalog?country=korea' },
  { label: 'О компании', href: '/#about' },
  { label: 'Контакты', href: '#contacts' },
]

export const HEADER_PHONES: PhoneContact[] = [
  { phone: '8 (924) 234-14-44', href: 'tel:+79242341444', region: 'Владивосток' },
  { phone: '8 (924) 441-41-44', href: 'tel:+79244414144', region: 'По всей России' },
]

export const SOCIAL_LINKS = {
  whatsapp: 'https://wa.me/79244414144',
  telegram: 'https://t.me/teamdeliveryauto',
  vk: 'https://vk.com/teamdeliveryauto',
}
