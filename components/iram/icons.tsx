import type { SVGProps } from "react"
import type { AvatarSymbol } from "@/lib/iram/data"

type P = SVGProps<SVGSVGElement>
const base = (props: P) => ({
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  ...props,
})

export const HomeIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5 9.5V20h14V9.5" />
  </svg>
)
export const UserIcon = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="8" r="3.5" />
    <path d="M5 20c0-3.3 3.1-5.5 7-5.5s7 2.2 7 5.5" />
  </svg>
)
export const SettingsIcon = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />
  </svg>
)
export const PlusIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
)
export const UsersIcon = (p: P) => (
  <svg {...base(p)}>
    <circle cx="9" cy="8" r="3" />
    <path d="M3 20c0-3 2.7-5 6-5s6 2 6 5" />
    <path d="M16 5.2A3 3 0 0 1 16 11M21 20c0-2.4-1.6-4.2-4-4.8" />
  </svg>
)
export const CloseIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)
export const ChevronRight = (p: P) => (
  <svg {...base(p)}>
    <path d="M9 6l6 6-6 6" />
  </svg>
)
export const ChevronLeft = (p: P) => (
  <svg {...base(p)}>
    <path d="M15 6l-6 6 6 6" />
  </svg>
)
export const CheckIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 12.5 9 17l11-11" />
  </svg>
)
export const ChatIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 5h16v11H9l-4 3.5V16H4z" />
  </svg>
)
export const SendIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 12l16-7-6 16-3.5-6.5L4 12z" />
  </svg>
)
export const MicIcon = (p: P) => (
  <svg {...base(p)}>
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
  </svg>
)
export const MapIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z" />
    <path d="M9 4v14M15 6v14" />
  </svg>
)
export const CompassIcon = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="m15.5 8.5-2 5-5 2 2-5 5-2z" />
  </svg>
)
export const HandIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M8 11V5.5a1.5 1.5 0 0 1 3 0V10M11 10V4.5a1.5 1.5 0 0 1 3 0V10M14 10V6.5a1.5 1.5 0 0 1 3 0V13c0 4-2.5 7-6 7s-6-2-7-5l-1.5-3a1.6 1.6 0 0 1 2.7-1.6L8 13" />
  </svg>
)
export const BookIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 4h9a3 3 0 0 1 3 3v13H8a3 3 0 0 0-3 3z" />
    <path d="M5 4v16" transform="translate(0 0)" />
    <path d="M17 7h2v13H8" />
  </svg>
)
export const MedalIcon = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="14" r="6" />
    <path d="M9 8 6 2M15 8l3-6M12 12l1 2h2l-1.5 1.5.5 2-2-1-2 1 .5-2L9 14h2z" />
  </svg>
)
export const StarIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="m12 3 2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.9 6.7 19.2l1.1-5.9-4.3-4.1 5.9-.8z" />
  </svg>
)
export const ClockIcon = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
)
export const GlobeIcon = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.5 2.5 2.5 15 0 18M12 3c-2.5 2.5-2.5 15 0 18" />
  </svg>
)
export const InfoIcon = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8h.01" />
  </svg>
)
export const AlertIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 4 2.5 20h19z" />
    <path d="M12 10v4M12 17h.01" />
  </svg>
)
export const SoundOnIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 9v6h4l5 4V5L9 9z" />
    <path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8 8 0 0 1 0 12" />
  </svg>
)
export const SoundOffIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 9v6h4l5 4V5L9 9z" />
    <path d="M17 9l5 6M22 9l-5 6" />
  </svg>
)
export const SparkIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 3v6M12 15v6M3 12h6M15 12h6" />
    <path d="M12 9l1.5 1.5L15 12l-1.5 1.5L12 15l-1.5-1.5L9 12l1.5-1.5z" />
  </svg>
)
export const DiceIcon = (p: P) => (
  <svg {...base(p)}>
    <rect x="4" y="4" width="16" height="16" rx="3" />
    <path d="M9 9h.01M15 9h.01M9 15h.01M15 15h.01M12 12h.01" />
  </svg>
)
export const HeartIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
)
export const BookmarkIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10l5 5v11a2 2 0 0 1-2 2z" />
    <polyline points="17 21 17 13 7 13 7 21" />
  </svg>
)
export const BackIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M15 18l-6-6 6-6" />
  </svg>
)
export const CopyIcon = (p: P) => (
  <svg {...base(p)}>
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
)
export const ChainIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
)
export const CheckCircleIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
)

// avatar symbol glyphs (filled)
export function AvatarGlyph({ symbol, className }: { symbol: AvatarSymbol; className?: string }) {
  const common = { width: 24, height: 24, viewBox: "0 0 24 24", className }
  switch (symbol) {
    case "falcon":
      return (
        <svg {...common} fill="currentColor">
          <path d="M12 3c1 2 3 3 6 3-1 2-3 3-3 5 1 1 3 1 4 3-3 1-5 0-7-1-1 2-1 5-3 7-1-3 0-5 0-7-2 0-4 1-6-1 2-1 4-1 5-3-1-2-1-4 0-6 2 1 3 0 4-3z" />
        </svg>
      )
    case "pillar":
      return (
        <svg {...common} fill="currentColor">
          <path d="M5 4h14v2H5zM7 6h2v11H7zM11 6h2v11h-2zM15 6h2v11h-2zM4 17h16v3H4z" />
        </svg>
      )
    case "sun":
      return (
        <svg {...common} fill="currentColor">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )
    case "moon":
      return (
        <svg {...common} fill="currentColor">
          <path d="M20 14a8 8 0 1 1-9-11 6.5 6.5 0 0 0 9 11z" />
        </svg>
      )
    case "palm":
      return (
        <svg {...common} fill="currentColor">
          <path d="M11 9h2v12h-2z" />
          <path d="M12 8c-2-3-6-3-8-1 3 0 4 1 5 3-3-1-6 1-7 4 3-2 5-1 7 0-1-3 1-5 3-6 2 1 4 3 3 6 2-1 4-2 7 0-1-3-4-5-7-4 1-2 2-3 5-3-2-2-6-2-8 1z" />
        </svg>
      )
    case "flame":
      return (
        <svg {...common} fill="currentColor">
          <path d="M12 2c3 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3 2-4 0 1 1 2 2 2-1-3 0-6 2-9z" />
        </svg>
      )
  }
}
