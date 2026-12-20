"use client"

import { useIram } from "@/contexts/iram-context"
import { useNarration } from "@/lib/iram/narration"
import type { Lang } from "@/lib/iram/i18n"
import { cx } from "./ui-bits"

export function NarrationButton({ text, lang, className }: { text: string; lang: Lang; className?: string }) {
  const { t } = useIram()
  const { supported, state, toggle, voiceMissing } = useNarration(text, lang)

  if (!supported) return null

  const label = state === "playing" ? t("narrationPause") : state === "paused" ? t("narrationResume") : t("narrationPlay")

  return (
    <div className={cx("flex flex-col gap-1", className)}>
      <button
        type="button"
        onClick={toggle}
        aria-label={label}
        aria-pressed={state === "playing"}
        className={cx(
          "iram-press flex items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold",
          state === "idle" ? "border-primary/40 bg-primary/10 text-primary" : "border-primary bg-primary text-primary-foreground",
        )}
      >
        {state === "playing" ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect x="6" y="5" width="4" height="14" rx="1" />
            <rect x="14" y="5" width="4" height="14" rx="1" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5Z" />
          </svg>
        )}
        <span>{label}</span>
      </button>
      {voiceMissing && <p className="text-center text-[11px] text-muted-foreground">{t("narrationNoVoice")}</p>}
    </div>
  )
}
