import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { fetchSiteContent } from '../api'
import { CONTACTS_CONTENT, FOOTER_CONTENT } from '../data/bottomSections'
import { HEADER_PHONES, SOCIAL_LINKS, type PhoneContact } from '../data/navigation'
import { CONSULT_BANNER_CONTENT, HERO_CONTENT } from '../data/sections'
import { phoneToHref } from '../utils/phone'

export interface SiteContentData {
  heroTitleLine1: string
  heroTitleLine2: string
  heroSubtitleLine1: string
  heroSubtitleLine2: string
  stats: Array<{ value: string; label: string }>
  consultTitleLine1: string
  consultTitleLine2: string
  consultSubtitle: string
  contactsSubtitle: string
  email: string
  phonesHeader: PhoneContact[]
  phonesContacts: Array<{ phone: string; href: string; label: string }>
  socials: {
    whatsapp: string
    telegram: string
    vk: string
  }
  legalName: string
  raw: Record<string, string>
}

const DEFAULT_HERO_TITLE = `${HERO_CONTENT.titleLine1} ${HERO_CONTENT.titleLine2}`
const DEFAULT_HERO_SUBTITLE = `${HERO_CONTENT.subtitleLine1} ${HERO_CONTENT.subtitleLine2}`
const DEFAULT_CONSULT_TITLE = `${CONSULT_BANNER_CONTENT.titleLine1} ${CONSULT_BANNER_CONTENT.titleLine2}`

const DEFAULT_VALUES: Record<string, string> = {
  hero_title: DEFAULT_HERO_TITLE,
  hero_subtitle: DEFAULT_HERO_SUBTITLE,
  stats_years: HERO_CONTENT.stats[0].value,
  stats_cars: HERO_CONTENT.stats[1].value,
  stats_support: HERO_CONTENT.stats[2].value,
  consult_title: DEFAULT_CONSULT_TITLE,
  consult_subtitle: CONSULT_BANNER_CONTENT.subtitle,
  contacts_subtitle: CONTACTS_CONTENT.subtitle,
  phone_vladivostok: HEADER_PHONES[0].phone,
  phone_russia: HEADER_PHONES[1].phone,
  email: CONTACTS_CONTENT.email,
  whatsapp_url: SOCIAL_LINKS.whatsapp,
  telegram_url: SOCIAL_LINKS.telegram,
  vk_url: SOCIAL_LINKS.vk,
  legal_name: FOOTER_CONTENT.legalName,
}

function splitTwoLines(
  value: string,
  defaultFull: string,
  defaultLine1: string,
  defaultLine2: string,
  splitMarker: string,
): [string, string] {
  const trimmed = value.trim()
  if (!trimmed || trimmed === defaultFull) {
    return [defaultLine1, defaultLine2]
  }
  if (trimmed.includes('\n')) {
    const [first, ...rest] = trimmed.split('\n')
    return [first.trim(), rest.join(' ').trim()]
  }
  const idx = trimmed.indexOf(splitMarker)
  if (idx > 0) {
    return [trimmed.slice(0, idx).trim(), trimmed.slice(idx).trim()]
  }
  return [trimmed, '']
}

function buildContentData(values: Record<string, string>): SiteContentData {
  const [heroTitleLine1, heroTitleLine2] = splitTwoLines(
    values.hero_title ?? DEFAULT_HERO_TITLE,
    DEFAULT_HERO_TITLE,
    HERO_CONTENT.titleLine1,
    HERO_CONTENT.titleLine2,
    'ИЗ ',
  )

  const [heroSubtitleLine1, heroSubtitleLine2] = splitTwoLines(
    values.hero_subtitle ?? DEFAULT_HERO_SUBTITLE,
    DEFAULT_HERO_SUBTITLE,
    HERO_CONTENT.subtitleLine1,
    HERO_CONTENT.subtitleLine2,
    'автомобилей',
  )

  const [consultTitleLine1, consultTitleLine2] = splitTwoLines(
    values.consult_title ?? DEFAULT_CONSULT_TITLE,
    DEFAULT_CONSULT_TITLE,
    CONSULT_BANNER_CONTENT.titleLine1,
    CONSULT_BANNER_CONTENT.titleLine2,
    'И ОЦЕНИТЬ',
  )

  const phoneVladivostok = values.phone_vladivostok || HEADER_PHONES[0].phone
  const phoneRussia = values.phone_russia || HEADER_PHONES[1].phone

  return {
    heroTitleLine1,
    heroTitleLine2,
    heroSubtitleLine1,
    heroSubtitleLine2,
    stats: [
      { value: values.stats_years || HERO_CONTENT.stats[0].value, label: HERO_CONTENT.stats[0].label },
      { value: values.stats_cars || HERO_CONTENT.stats[1].value, label: HERO_CONTENT.stats[1].label },
      { value: values.stats_support || HERO_CONTENT.stats[2].value, label: HERO_CONTENT.stats[2].label },
    ],
    consultTitleLine1,
    consultTitleLine2,
    consultSubtitle: values.consult_subtitle || CONSULT_BANNER_CONTENT.subtitle,
    contactsSubtitle: values.contacts_subtitle || CONTACTS_CONTENT.subtitle,
    email: values.email || CONTACTS_CONTENT.email,
    phonesHeader: [
      {
        phone: phoneVladivostok,
        href: phoneToHref(phoneVladivostok),
        region: 'Владивосток',
      },
      {
        phone: phoneRussia,
        href: phoneToHref(phoneRussia),
        region: 'По всей России',
      },
    ],
    phonesContacts: [
      {
        phone: phoneRussia,
        href: phoneToHref(phoneRussia),
        label: 'По всей России',
      },
      {
        phone: phoneVladivostok,
        href: phoneToHref(phoneVladivostok),
        label: 'Владивосток',
      },
    ],
    socials: {
      whatsapp: values.whatsapp_url || SOCIAL_LINKS.whatsapp,
      telegram: values.telegram_url || SOCIAL_LINKS.telegram,
      vk: values.vk_url || SOCIAL_LINKS.vk,
    },
    legalName: values.legal_name || FOOTER_CONTENT.legalName,
    raw: values,
  }
}

const DEFAULT_CONTENT = buildContentData(DEFAULT_VALUES)

const SiteContentContext = createContext<SiteContentData>(DEFAULT_CONTENT)

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [values, setValues] = useState<Record<string, string>>(DEFAULT_VALUES)

  useEffect(() => {
    const controller = new AbortController()

    fetchSiteContent(controller.signal)
      .then((res) => {
        if (res && res.values && Object.keys(res.values).length > 0) {
          setValues((prev) => ({ ...prev, ...res.values }))
        }
      })
      .catch(() => {
        // Graceful fallback: keep default local content without flashing or errors
      })

    return () => controller.abort()
  }, [])

  const value = useMemo(() => buildContentData(values), [values])

  return (
    <SiteContentContext.Provider value={value}>
      {children}
    </SiteContentContext.Provider>
  )
}

export function useSiteContent(): SiteContentData {
  return useContext(SiteContentContext)
}
