"use client"

import { useState } from "react"
import { useIram } from "@/contexts/iram-context"
import type { CameraMode } from "@/lib/iram/engine"
import { MapIcon, ChevronRight } from "./icons"
import { Spinner } from "@/components/ui/spinner"
import { cx } from "./ui-bits"

type IconProps = { className?: string }

const stroke = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
}

function WalkEyeIcon({ className }: IconProps) {
  return (
    <svg {...stroke} className={className}>
      <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function GyroIcon({ className }: IconProps) {
  return (
    <svg {...stroke} className={className}>
      <rect x="8" y="6" width="8" height="12" rx="1.6" />
      <path d="M4 9a9 9 0 0 1 3-3M20 9a9 9 0 0 0-3-3M4 15a9 9 0 0 0 3 3M20 15a9 9 0 0 1-3 3" />
    </svg>
  )
}

function VrIcon({ className }: IconProps) {
  return (
    <svg {...stroke} className={className}>
      <path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h15A1.5 1.5 0 0 1 21 8.5v6a2 2 0 0 1-2 2h-3.2a2 2 0 0 1-1.7-1l-.7-1.2a1 1 0 0 0-1.8 0l-.7 1.2a2 2 0 0 1-1.7 1H5a2 2 0 0 1-2-2v-6Z" />
      <circle cx="7.6" cy="12" r="1.1" />
      <circle cx="16.4" cy="12" r="1.1" />
    </svg>
  )
}

const MODES: { id: CameraMode; labelKey: string; descKey: string; Icon: (p: IconProps) => React.JSX.Element }[] = [
  { id: "map", labelKey: "modeMap", descKey: "modeMapDesc", Icon: MapIcon },
  { id: "walk", labelKey: "modeWalk", descKey: "modeWalkDesc", Icon: WalkEyeIcon },
  { id: "gyro", labelKey: "modeGyro", descKey: "modeGyroDesc", Icon: GyroIcon },
  { id: "vr", labelKey: "modeVr", descKey: "modeVrDesc", Icon: VrIcon },
]

export function CameraModeSwitcher({
  mode,
  loading,
  onSelect,
}: {
  mode: CameraMode
  loading: boolean
  onSelect: (mode: CameraMode) => void
}) {
  const { t, dir } = useIram()
  const [open, setOpen] = useState(false)
  const current = MODES.find((m) => m.id === mode) ?? MODES[0]

  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("cameraMode")}
        disabled={loading}
        onClick={() => setOpen((v) => !v)}
        className="iram-press flex items-center gap-2 rounded-full border border-primary/40 bg-card/70 py-2 pe-3 ps-2.5 text-xs font-medium text-primary shadow-lg shadow-black/20 backdrop-blur disabled:opacity-70"
      >
        {loading ? <Spinner className="size-4" /> : <current.Icon className="size-4" />}
        <span className="max-w-[9.5rem] truncate text-foreground">{t(current.labelKey)}</span>
        <ChevronRight className={cx("size-3.5 rotate-90 transition-transform", open && "-rotate-90")} />
      </button>

      {open && (
        <>
          <button type="button" aria-label={t("close")} className="fixed inset-0 z-30 cursor-default" onClick={() => setOpen(false)} />
          <div
            role="menu"
            dir={dir}
            className="iram-pop absolute start-0 top-full z-40 mt-2 w-64 rounded-2xl border border-border bg-card/95 p-1.5 shadow-2xl backdrop-blur"
          >
            {MODES.map(({ id, labelKey, descKey, Icon }) => {
              const active = id === mode
              return (
                <button
                  key={id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    setOpen(false)
                    onSelect(id)
                  }}
                  className={cx(
                    "flex w-full items-center gap-3 rounded-xl p-2.5 text-start transition-colors",
                    active ? "bg-primary/15 text-primary" : "hover:bg-secondary/70",
                  )}
                >
                  <span
                    className={cx(
                      "flex size-9 shrink-0 items-center justify-center rounded-lg",
                      active ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground",
                    )}
                  >
                    <Icon className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cx("block text-sm font-medium", !active && "text-foreground")}>{t(labelKey)}</span>
                    <span className="block text-xs leading-snug text-muted-foreground">{t(descKey)}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
