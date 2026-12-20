"use client"

import { useIram, BADGES } from "@/contexts/iram-context"
import {
  DISCOVERIES,
  TOTAL_DISCOVERIES,
  RANKS,
  formatDuration,
  type Discovery,
} from "@/lib/iram/data"
import { Card, Avatar, Pill, SectionTitle, EmptyState, tierColor, cx } from "./ui-bits"
import { VipZonesButton } from "./vip-zones-button"
import { CompassIcon, ClockIcon, MedalIcon, BookIcon, StarIcon } from "./icons"

export function ProfileView() {
  const { t, lang, profile, stats, discovered, rank } = useIram()
  const discoveredSet = new Set(discovered)
  const ownedBadges = new Set(stats.badges)

  return (
    <div className="px-4 pb-28 pt-4 space-y-5">
      {/* identity */}
      <div className="iram-hero -mx-4 -mt-4 px-4 pb-6 pt-6">
        <div className="flex items-center gap-4">
          <Avatar hue={profile.hue} symbol={profile.symbol} size={72} ring />
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-extrabold text-iram-sand">{profile.name}</h1>
            <p className="text-sm text-muted-foreground">{t("appName")}</p>
            <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-primary/60 bg-primary/15 px-3 py-1 text-xs font-bold text-primary">
              <MedalIcon width={14} height={14} />
              {rank.def.label[lang]}
            </span>
          </div>
        </div>
      </div>

      {/* rank & zones */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-foreground">{t("rank")}: {rank.def.label[lang]}</span>
          <span className="iram-nums text-muted-foreground">
            {rank.next ? `${rank.count}/${rank.next.min}` : t("rankMax")}
          </span>
        </div>
        <div
          className="h-2 overflow-hidden rounded-full bg-secondary"
          role="progressbar"
          aria-label={t("rankProgress")}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(rank.progress * 100)}
        >
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${rank.progress * 100}%` }} />
        </div>
        <SectionTitle>{t("zones")}</SectionTitle>
        <ul className="space-y-2">
          {RANKS.map((r, i) => {
            const open = i <= rank.index
            return (
              <li key={r.id} className={cx("flex items-center justify-between gap-2 text-sm", !open && "opacity-55")}>
                <span className="font-medium">{r.zone[lang]}</span>
                <Pill className={open ? "bg-primary/20 text-primary" : "bg-secondary text-muted-foreground"}>
                  {open ? t("zoneUnlocked") : `${t("zoneRequires")} ${r.label[lang]}`}
                </Pill>
              </li>
            )
          })}
        </ul>
        {rank.index < RANKS.length - 1 && <VipZonesButton className="pt-1" />}
      </Card>

      {/* stats */}
      <div className="grid grid-cols-3 gap-2">
        <StatTile icon={<CompassIcon width={20} height={20} />} value={`${stats.journeys.length}`} label={t("journeys")} />
        <StatTile icon={<BookIcon width={20} height={20} />} value={`${discovered.length}`} label={t("areasDiscovered")} />
        <StatTile icon={<ClockIcon width={20} height={20} />} value={formatDuration(stats.totalSeconds, lang)} label={t("timeExplored")} />
      </div>

      {/* badges */}
      <div>
        <SectionTitle className="mb-3">{t("badges")}</SectionTitle>
        {ownedBadges.size === 0 ? (
          <Card>
            <EmptyState icon={<MedalIcon width={40} height={40} />} text={t("noBadges")} />
          </Card>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {BADGES.map((b) => {
              const owned = ownedBadges.has(b.id)
              return (
                <Card key={b.id} className={cx("flex items-start gap-3", !owned && "opacity-45")}>
                  <span
                    className={cx(
                      "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                      owned ? "bg-primary/20 text-primary" : "bg-secondary text-muted-foreground",
                    )}
                  >
                    <MedalIcon width={22} height={22} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-foreground">{b.label[lang]}</p>
                    <p className="iram-clamp-2 text-xs text-muted-foreground">{owned ? b.desc[lang] : t("locked")}</p>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      {/* knowledge log */}
      <div>
        <SectionTitle className="mb-3">
          {t("collection")} · <span className="iram-nums">{discovered.length}/{TOTAL_DISCOVERIES}</span>
        </SectionTitle>
        <div className="space-y-2">
          {DISCOVERIES.map((d) => (
            <LogRow key={d.id} d={d} lang={lang} found={discoveredSet.has(d.id)} tierLabel={t(`tier_${d.tier}`)} lockedLabel={t("locked")} catLabel={t(`cat_${d.category}`)} />
          ))}
        </div>
      </div>
    </div>
  )
}

function StatTile({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <Card className="flex flex-col items-center gap-1 py-3 text-center">
      <span className="text-primary">{icon}</span>
      <span className="iram-nums text-lg font-extrabold text-foreground">{value}</span>
      <span className="text-[11px] leading-tight text-muted-foreground">{label}</span>
    </Card>
  )
}

function LogRow({
  d,
  lang,
  found,
  tierLabel,
  lockedLabel,
  catLabel,
}: {
  d: Discovery
  lang: "ar" | "en" | "fr" | "zh" | "es"
  found: boolean
  tierLabel: string
  lockedLabel: string
  catLabel: string
}) {
  const tc = tierColor(d.tier)
  return (
    <Card className={cx("flex items-center gap-3 py-3", !found && "opacity-55")}>
      <span className={cx("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg", found ? cx(tc.bg, tc.text) : "bg-secondary text-muted-foreground")}>
        {found ? <StarIcon width={20} height={20} /> : <BookIcon width={20} height={20} />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground">{found ? d.title[lang] : lockedLabel}</p>
        {found && <p className="iram-clamp-1 text-xs text-muted-foreground">{catLabel}</p>}
      </div>
      <Pill className={cx(tc.bg, tc.text)}>{tierLabel}</Pill>
    </Card>
  )
}
