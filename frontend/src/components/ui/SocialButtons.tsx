import whatsappIcon from '../../assets/icons/whatsapp.svg'
import telegramIcon from '../../assets/icons/telegram.svg'
import vkIcon from '../../assets/icons/vk.svg'
import { useSiteContent } from '../../context/SiteContentContext'

interface SocialButtonsProps {
  variant?: 'glass' | 'solid' | 'circle'
  showVk?: boolean
  size?: 'sm' | 'md'
}

export function SocialButtons({
  variant = 'glass',
  showVk = true,
  size = 'md',
}: SocialButtonsProps) {
  const { socials } = useSiteContent()
  const boxSize = size === 'sm' ? 'w-9 h-9' : 'w-11 h-11'
  const iconBox = size === 'sm' ? 'w-[26px] h-[26px]' : 'w-7 h-7'
  const wrapperClass =
    variant === 'glass'
      ? 'bg-white/10 hover:bg-white/20 border border-white/10'
      : 'bg-white hover:bg-[#F4F0F4] border border-[#E6E2E8] shadow-xs'

  const items = [
    {
      key: 'whatsapp',
      label: 'WhatsApp',
      href: socials.whatsapp,
      icon: whatsappIcon,
      bg: 'bg-[#25D366]',
    },
    {
      key: 'telegram',
      label: 'Telegram',
      href: socials.telegram,
      icon: telegramIcon,
      bg: 'bg-[#2AABEE]',
    },
    ...(showVk
      ? [
          {
            key: 'vk',
            label: 'VK',
            href: socials.vk,
            icon: vkIcon,
            bg: 'bg-[#0077FF]',
          },
        ]
      : []),
  ]

  return (
    <div className="flex items-center gap-2">
      {items.map((item) =>
        variant === 'circle' ? (
          <a
            key={item.key}
            href={item.href}
            target="_blank"
            rel="noreferrer"
            aria-label={item.label}
            className={`w-[34px] h-[34px] rounded-full ${item.bg} hover:opacity-90 flex items-center justify-center transition-opacity`}
          >
            <img src={item.icon} alt="" className="w-[18px] h-[18px] object-contain" />
          </a>
        ) : (
          <a
            key={item.key}
            href={item.href}
            target="_blank"
            rel="noreferrer"
            aria-label={item.label}
            className={`${boxSize} rounded-[10px] ${wrapperClass} flex items-center justify-center transition-colors`}
          >
            <span
              className={`${iconBox} ${item.bg} rounded-[7px] flex items-center justify-center p-[3px]`}
            >
              <img src={item.icon} alt="" className="w-full h-full object-contain" />
            </span>
          </a>
        ),
      )}
    </div>
  )
}
