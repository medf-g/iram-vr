"use client"

import { useEffect, useState } from "react"
import { useIram } from "@/contexts/iram-context"
import { COMPANION_NAMES, COMPANION_HUES, AVATAR_SYMBOLS, type AvatarSymbol } from "@/lib/iram/data"
import { Button, Card, Avatar, Pill, Spinner } from "./ui-bits"
import { UsersIcon, CompassIcon, CloseIcon } from "./icons"

export interface LobbyCompanion {
  id: string
  name: string
  hue: number
  symbol: AvatarSymbol
}

export function LobbyView({
  code,
  players,
  joining,
  onEnter,
  onCancel,
}: {
  code: string
  players: number
  joining: boolean
  onEnter: (companions: LobbyCompanion[]) => void
  onCancel: () => void
}) {
  const { t, profile } = useIram()
  const [joined, setJoined] = useState<LobbyCompanion[]>([])

  useEffect(() => {
    const others = Math.max(0, players - 1)
    const pool = [...COMPANION_NAMES].sort(() => Math.random() - 0.5)
    const timers: ReturnType<typeof setTimeout>[] = []
    for (let i = 0; i < others; i++) {
      timers.push(
        setTimeout(() => {
          setJoined((prev) => [
            ...prev,
            {
              id: `c${i}`,
              name: pool[i] ?? `Explorer ${i + 1}`,
              hue: COMPANION_HUES[i % COMPANION_HUES.length],
              symbol: AVATAR_SYMBOLS[(i + 1) % AVATAR_SYMBOLS.length],
            },
          ])
        }, 700 + i * 900),
      )
    }
    return () => timers.forEach(clearTimeout)
  }, [players])

  const seats = Array.from({ length: players })
  const allReady = joined.length >= players - 1

  return (
    <div className="min-h-[100dvh] iram-hero flex flex-col px-5 py-6 iram-safe-top">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onCancel} className="iram-press flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card/60">
          <CloseIcon width={20} height={20} />
        </button>
        <div className="text-center">
          <p className="text-xs text-muted-foreground">{t("tourCode")}</p>
          <p className="text-xl font-extrabold tracking-[0.25em] text-primary iram-nums">{code}</p>
        </div>
        <span className="w-10" />
      </div>

      <div className="flex-1 flex flex-col justify-center">
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/15 text-primary iram-float">
            <UsersIcon width={34} height={34} />
          </div>
          <h1 className="text-2xl font-bold text-iram-sand mb-1">{t("waitingRoom")}</h1>
          <p className="text-sm text-muted-foreground text-pretty">{t("waitingDesc")}</p>
        </div>

        <Card className="mb-6">
          <p className="mb-3 text-sm font-bold text-muted-foreground">{t("companions")}</p>
          <div className="space-y-2">
            {/* you */}
            <div className="flex items-center gap-3 rounded-xl bg-secondary/60 px-3 py-2.5">
              <Avatar hue={profile.hue} symbol={profile.symbol} size={40} ring />
              <span className="flex-1 font-semibold text-foreground">{profile.name}</span>
              {!joining && <Pill className="bg-primary/20 text-primary">{t("host")}</Pill>}
              <Pill className="bg-accent/20 text-accent">{t("you")}</Pill>
            </div>
            {/* joined companions */}
            {joined.map((c) => (
              <div key={c.id} className="flex items-center gap-3 rounded-xl bg-secondary/40 px-3 py-2.5 iram-fade-up">
                <Avatar hue={c.hue} symbol={c.symbol} size={40} />
                <span className="flex-1 font-semibold text-foreground">{c.name}</span>
              </div>
            ))}
            {/* empty seats */}
            {seats.slice(joined.length + 1).map((_, i) => (
              <div key={`s${i}`} className="flex items-center gap-3 rounded-xl border border-dashed border-border px-3 py-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-card">
                  <Spinner className="text-muted-foreground" />
                </span>
                <span className="text-sm text-muted-foreground">...</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Button className="w-full iram-safe-bottom" onClick={() => onEnter(joined)} disabled={!allReady}>
        <CompassIcon width={18} height={18} /> {t("enterCity")}
      </Button>
    </div>
  )
}
