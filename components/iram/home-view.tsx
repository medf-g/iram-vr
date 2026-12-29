"use client"

import { useState } from "react"
import { useIram } from "@/contexts/iram-context"
import { MAX_PLAYERS, makeTourCode, formatDate, formatDuration, type JourneyRecord } from "@/lib/iram/data"
import { Button, Card, Avatar, cx, inputClass, SectionTitle, EmptyState } from "./ui-bits"
import { SupportDevelopersBadge } from "./support-developers"
import { PlusIcon, UsersIcon, CompassIcon, ClockIcon, MapIcon } from "./icons"
import { MuseumShowcase } from "./museum-showcase"
import { VipZonesButton } from "./vip-zones-button"
import { IramTokensShowcase } from "./iram-tokens"

export function HomeView({ onStart }: { onStart: (code: string, players: number, joining: boolean) => void }) {
  const { t, profile, stats, lang } = useIram()
  const [players, setPlayers] = useState(2)
  const [joinCode, setJoinCode] = useState("")

  return (
    <div className="px-4 pb-28 pt-4 space-y-5">
      {/* header */}
      <div className="flex items-center gap-3">
        <Avatar hue={profile.hue} symbol={profile.symbol} size={52} ring />
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{t("greeting")}</p>
                  <p className="truncate text-lg font-bold text-iram-sand">{profile.name}</p>


        </div>
      </div>

      {/* new tour */}
      <Card className="iram-hero border-primary/30">
        <div className="flex items-center gap-3 mb-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/20 text-primary">
            <PlusIcon width={24} height={24} />
          </span>
          <div>
            <h2 className="text-lg font-bold text-iram-sand">{t("newTour")}</h2>
            <p className="text-xs text-muted-foreground">{t("newTourDesc")}</p>
          </div>
        </div>
        <div className="mb-4">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <UsersIcon width={15} height={15} /> {t("maxPlayers")}
          </p>
          <div className="flex gap-2">
            {[1, 2, 3, 4].map((n) => (
              <button
                key={n}
                onClick={() => setPlayers(n)}
                className={cx(
                  "iram-press flex-1 rounded-xl border py-2.5 text-sm font-bold iram-nums",
                  players === n ? "border-primary bg-primary/15 text-primary" : "border-border bg-card/50 text-muted-foreground",
                )}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
        <Button className="w-full" onClick={() => onStart(makeTourCode(), players, false)}>
          <CompassIcon width={18} height={18} /> {t("newTour")}
        </Button>
      </Card>

      {/* join tour */}
      <Card>
        <div className="flex items-center gap-3 mb-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/20 text-accent">
            <UsersIcon width={24} height={24} />
          </span>
          <div>
            <h2 className="text-lg font-bold text-iram-sand">{t("joinTour")}</h2>
            <p className="text-xs text-muted-foreground">{t("joinTourDesc")}</p>
          </div>
        </div>
        <input
          className={inputClass + " mb-3 text-center tracking-[0.3em] uppercase font-bold"}
          value={joinCode}
          maxLength={5}
          placeholder={t("tourCode")}
          onChange={(e) => setJoinCode(e.target.value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase())}
        />
        <Button
          variant="silver"
          className="w-full"
          disabled={joinCode.length < 4}
          onClick={() => onStart(joinCode || makeTourCode(), Math.max(2, players), true)}
        >
          {t("join")}
        </Button>
      </Card>

      {/* recent journeys */}
      <div>
        <SectionTitle className="mb-3">{t("recentJourneys")}</SectionTitle>
        {stats.journeys.length === 0 ? (
          <Card>
            <EmptyState icon={<MapIcon width={40} height={40} />} text={t("noJourneys")} />
          </Card>
        ) : (
          <div className="space-y-2">
            {stats.journeys.slice(0, 8).map((j) => (
              <JourneyRow key={j.id} j={j} t={t} lang={lang} />
            ))}
          </div>
        )}
      </div>
      <div className="mt-6">
        <MuseumShowcase
          onUnlockVip={() => {
            const vipBtn = document.querySelector<HTMLButtonElement>("[data-vip-unlock]")
            if (vipBtn) {
              vipBtn.click()
            } else {
              window.scrollTo({ top: 0, behavior: "smooth" })
            }
          }}
        />
      </div>
      <div className="mt-3">
        <VipZonesButton />
      </div>
      <div className="mt-4 rounded-xl border border-amber-500/20 bg-white/5 px-4 py-2.5 text-center backdrop-blur-md">
        <p className="text-xs font-medium text-amber-200/90">
          🛡️ 100% خالٍ من الإعلانات — تجربة متحفية افتراضية نقية ومُعزّزة بـ Pi Network
        </p>
      </div>

      <IramTokensShowcase />

      <SupportDevelopersBadge />
    </div>
  )
}

function JourneyRow({ j, t, lang }: { j: JourneyRecord; t: (k: string) => string; lang: any }) {
  return (
    <Card className="flex items-center gap-3 py-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-primary font-bold text-xs iram-nums">
        {j.code.slice(0, 3)}
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-foreground">{formatDate(j.at, lang)}</p>
        <div className="flex items-center gap-3 text-xs text-muted-foreground iram-nums">
          <span className="flex items-center gap-1">
            <CompassIcon width={13} height={13} /> {j.discovered} {t("areasDiscovered")}
          </span>
          <span className="flex items-center gap-1">
            <ClockIcon width={13} height={13} /> {formatDuration(j.seconds, lang)}
          </span>
        </div>
      </div>
    </Card>
  )
}
