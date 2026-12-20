"use client"

import { useEffect, useRef } from "react"
import { useIram } from "@/contexts/iram-context"
import { NarrationButton } from "./narration-button"
import { drawSymbol, SYMBOL_NAMES, type LoreCard, type PuzzleSymbol } from "@/lib/iram/puzzle"

export function SymbolGlyph({ symbol, size = 32, color = "#e8c872", className }: { symbol: PuzzleSymbol; size?: number; color?: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement | null>(null)
  useEffect(() => {
    const c = ref.current
    const g = c?.getContext("2d")
    if (!c || !g) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    c.width = size * dpr
    c.height = size * dpr
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, size, size)
    drawSymbol(g, symbol, size / 2, size / 2, size * 0.42, color)
  }, [symbol, size, color])
  return <canvas ref={ref} width={size} height={size} style={{ width: size, height: size }} className={className} aria-hidden="true" />
}

export function LoreCardModal({ card, solo, onClose }: { card: LoreCard; solo: boolean; onClose: () => void }) {
  const { t, lang } = useIram()
  const closeRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    closeRef.current?.focus()
  }, [])

  return (
    <div className="absolute inset-0 z-40 flex items-end justify-center bg-black/55 p-4 sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="lore-card-title"
        className="iram-slide-up w-full max-w-sm overflow-hidden rounded-3xl border border-primary/50 bg-card shadow-2xl shadow-primary/20"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col items-center gap-3 border-b border-border/60 bg-secondary/40 px-6 pb-5 pt-6 text-center">
          <span className="rounded-full bg-primary px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-primary-foreground">
            {t("rareLoreCard")}
          </span>
          <div className="flex size-20 items-center justify-center rounded-2xl border border-primary/60 bg-background/60">
            <SymbolGlyph symbol={card.symbol} size={52} />
          </div>
          <h2 id="lore-card-title" className="text-balance text-xl font-semibold text-primary">
            {card.title[lang]}
          </h2>
          <p className="text-xs text-muted-foreground">
            {SYMBOL_NAMES[card.symbol][lang]} · {solo ? t("spiritGuide") : t("sharedWithTeam")}
          </p>
        </div>
        <div className="flex flex-col gap-4 p-6">
          <p className="text-pretty text-sm leading-relaxed">{card.body[lang]}</p>
          <NarrationButton lang={lang} text={`${card.title[lang]}. ${card.body[lang]}`} />
          <p className="rounded-xl bg-primary/10 px-3 py-2 text-center text-sm font-medium text-primary">{t("teamProgressBoost")}</p>
          <button
            ref={closeRef}
            onClick={onClose}
            className="iram-press h-11 rounded-xl bg-primary text-sm font-semibold text-primary-foreground"
          >
            {t("close")}
          </button>
        </div>
      </div>
    </div>
  )
}
