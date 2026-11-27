// Иконки — stroke 1.6, 24×24, сгенерировано из системы макета
import type { CSSProperties } from 'react'

export type IconName =
  | 'arrow'
  | 'arrow-down'
  | 'arrow-up'
  | 'back'
  | 'bell'
  | 'bolt'
  | 'book'
  | 'briefcase'
  | 'bus'
  | 'calendar'
  | 'card'
  | 'cardmini'
  | 'cart'
  | 'chart'
  | 'check'
  | 'chev'
  | 'close'
  | 'cross'
  | 'cup'
  | 'dots'
  | 'download'
  | 'edit'
  | 'filter'
  | 'fuel'
  | 'gym'
  | 'gear'
  | 'gift'
  | 'heart'
  | 'help'
  | 'home'
  | 'home2'
  | 'lock'
  | 'logout'
  | 'moon'
  | 'music'
  | 'pct'
  | 'pets'
  | 'phone'
  | 'plane'
  | 'plus'
  | 'repeat'
  | 'search'
  | 'shield'
  | 'shirt'
  | 'star'
  | 'swap'
  | 'target'
  | 'trash'
  | 'trend'
  | 'user'
  | 'wallet'

const PATHS: Record<IconName, string> = {
  'arrow': '<path d="M5 12h14M13 6l6 6-6 6"/>',
  'arrow-down': '<path d="M12 5v14M6 13l6 6 6-6"/>',
  'arrow-up': '<path d="M12 19V5M6 11l6-6 6 6"/>',
  'back': '<path d="M15 6l-6 6 6 6"/>',
  'bell': '<path d="M18 8a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7"/><path d="M13.7 20a2 2 0 0 1-3.4 0"/>',
  'bolt': '<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',
  'book': '<path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z"/><path d="M8 3v18"/>',
  'briefcase': '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 12h18"/>',
  'cross': '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  'fuel': '<rect x="4" y="4" width="10" height="16" rx="2"/><path d="M14 9h3a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2M6 8h6"/>',
  'gym': '<path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10"/>',
  'pets': '<circle cx="7" cy="9" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="17" cy="9" r="2"/><path d="M12 12c-3 0-5 2.5-5 4.5S9 21 12 21s5-2.5 5-4.5S15 12 12 12z"/>',
  'phone': '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  'plane': '<path d="M10 3l2 8 8 3v2l-8-1v4l2 2v1l-4-1-4 1v-1l2-2v-4l-8 1v-2l8-3z"/>',
  'shirt': '<path d="M6 4h12l3 4-3 2v10H6V10L3 8z"/><path d="M9 4a3 3 0 0 0 6 0"/>',
  'bus': '<rect x="4" y="4" width="16" height="13" rx="3"/><path d="M4 11h16M8 17v3M16 17v3"/>',
  'calendar': '<rect x="3" y="5" width="18" height="16"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  'card': '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/>',
  'cardmini': '<rect x="3" y="7" width="18" height="11" rx="2"/><path d="M6 12h4"/>',
  'cart': '<circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M2 3h3l2.6 12h11L21 7H6"/>',
  'chart': '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  'check': '<path d="M5 13l4 4 10-10"/>',
  'chev': '<path d="m9 5 7 7-7 7"/>',
  'close': '<path d="M6 6l12 12M18 6L6 18"/>',
  'cup': '<path d="M4 8h13v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M17 9h2a2.5 2.5 0 0 1 0 5h-2"/>',
  'dots': '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  'download': '<path d="M12 3v12M7 11l5 5 5-5M4 21h16"/>',
  'edit': '<path d="M4 20h4l10-10-4-4L4 16v4zM14 6l4 4"/>',
  'filter': '<path d="M3 5h18M7 12h10M10 19h4"/>',
  'gear': '<path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 9 19.4a1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.6 1.6 0 0 0 4.6 9a1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
  'gift': '<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 13h18M12 9v12M8 9a2.5 2.5 0 1 1 0-5c2 0 4 5 4 5s2-5 4-5a2.5 2.5 0 1 1 0 5"/>',
  'heart': '<path d="M12 20s-7-4.5-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.5-7 9-7 9z"/>',
  'help': '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>',
  'home': '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  'home2': '<path d="M4 12 12 5l8 7M6 11v8h12v-8"/>',
  'lock': '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  'logout': '<path d="M14 5h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-4M9 8l-4 4 4 4M5 12h9"/>',
  'moon': '<path d="M20 14a8 8 0 0 1-10-10 8.5 8.5 0 1 0 10 10z"/>',
  'music': '<circle cx="7" cy="18" r="2.5"/><circle cx="18" cy="16" r="2.5"/><path d="M9.5 18V7l11-2v11"/>',
  'pct': '<circle cx="8" cy="8" r="2.5"/><circle cx="16" cy="16" r="2.5"/><path d="M18 6 6 18"/>',
  'plus': '<path d="M12 5v14M5 12h14"/>',
  'repeat': '<path d="M17 3l3 3-3 3M7 21l-3-3 3-3"/><path d="M20 6H8a4 4 0 0 0-4 4M4 18h12a4 4 0 0 0 4-4"/>',
  'search': '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  'shield': '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',
  'star': '<path d="m12 4 2.5 5.5 6 .8-4.4 4.2 1.1 6-5.2-2.9-5.2 2.9 1.1-6L3.5 10.3l6-.8z"/>',
  'swap': '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
  'target': '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
  'trash': '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',
  'trend': '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
  'user': '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  'wallet': '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14h2"/>'
}

interface IconProps {
  'name': IconName
  size?: number
  stroke?: number
  style?: CSSProperties
  className?: string
}

export function Icon({ name, size = 20, stroke = 1.6, style, className }: IconProps) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round"
      className={className} style={style} aria-hidden="true" focusable="false"
    >
      <g dangerouslySetInnerHTML={{ __html: PATHS[name] }} />
    </svg>
  )
}
