"use client"

import { useState } from "react"
import { useIram } from "@/contexts/iram-context"
import { DISCOVERIES, TOTAL_DISCOVERIES, formatDate, formatDuration, type CommunityCreation } from "@/lib/iram/data"
import { LORE_CARDS, SYMBOL_NAMES, PUZZLE_SYMBOLS, type PuzzleSymbol } from "@/lib/iram/puzzle"
import { Button, Card, Pill, SectionTitle, EmptyState, tierColor, cx } from "./ui-bits"
import { BookIcon, MapIcon, MedalIcon, StarIcon } from "./icons"
import { SymbolGlyph } from "./lore-card"
import { NarrationButton } from "./narration-button"
import { ShowcaseView } from "./showcase-view"
import { AlFajrPuzzleCard } from "./al-fajr-puzzle"

type CodexTab = "artifacts" | "manuscripts" | "records" | "community"

export function CodexView({ onSelectCreation }: { onSelectCreation: (creation: CommunityCreation) => void }) {
  const { t, lang, rank, discovered, codex, stats, profile, pushToast } = useIram()
  const [tab, setTab] = useState<CodexTab>("artifacts")
  const [openId, setOpenId] = useState<string | null>(null)

  const found = new Set(discovered)
  const artifacts = DISCOVERIES.filter((d) => found.has(d.id))

  const summary = `${t("codexShareLine")} ${artifacts.length}/${TOTAL_DISCOVERIES} ${t("artifactsWord")}, ${codex.cards.length} ${t("manuscriptsWord")} · ${rank.def.label[lang]} · IRAM VR`

  const share = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: "IRAM VR", text: summary })
        return
      }
      await navigator.clipboard.writeText(summary)
      pushToast(t("codexCopied"))
    } catch {
      // user dismissed the share sheet
    }
  }

  const tabs: { id: CodexTab; label: string }[] = [
    { id: "artifacts", label: t("codexArtifacts") },
    { id: "manuscripts", label: t("codexManuscripts") },
    { id: "records", label: t("codexRecords") },
    { id: "community", label: t("codexCommunity") },
  ]

  return (
    <div>
      <div className="space-y-4 px-4 pt-4">
        <SectionTitle>{t("codexTitle")}</SectionTitle>

        <Card className="iram-hero space-y-3 border-primary/40">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">{t("codexSummary")}</p>
          <div className="flex items-center gap-3">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/20 text-primary">
              <MedalIcon width={24} height={24} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-base font-bold text-iram-sand">{profile.name}</p>
              <p className="text-xs text-muted-foreground">{rank.def.label[lang]}</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <Stat value={`${artifacts.length}/${TOTAL_DISCOVERIES}`} label={t("codexArtifacts")} />
            <Stat value={`${codex.cards.length}/${PUZZLE_SYMBOLS.length}`} label={t("codexManuscripts")} />
            <Stat value={`${codex.gates.length}`} label={t("codexGateRecords")} />
          </div>
          <Button className="w-full" onClick={share}>
            {t("codexShare")}
          </Button>
        </Card>

        <div className="flex gap-2 overflow-x-auto pb-1" role="tablist">
          {tabs.map((x) => (
            <Pill key={x.id} selected={tab === x.id} onClick={() => setTab(x.id)} className="iram-press whitespace-nowrap">
              {x.label}
            </Pill>
          ))}
        </div>
      </div>

      {tab === "artifacts" && (
        <div className="space-y-2 px-4 pb-28 pt-3">
          {artifacts.length === 0 ? (
            <Card>
              <EmptyState icon={<BookIcon width={40} height={40} />} text={t("codexEmptyArtifacts")} />
            </Card>
          ) : (
            artifacts.map((d) => {
              const tc = tierColor(d.tier)
              const open = openId === d.id
              return (
                <Card key={d.id} className="space-y-2 py-3">
                  <button
                    className="flex w-full items-center gap-3 text-start"
                    aria-expanded={open}
                    onClick={() => setOpenId(open ? null : d.id)}
                  >
                    <span className={cx("flex size-10 shrink-0 items-center justify-center rounded-lg", tc.bg, tc.text)}>
                      <StarIcon width={20} height={20} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{d.title[lang]}</span>
                      <span className="block text-xs text-muted-foreground">{t(`cat_${d.category}`)}</span>
                    </span>
                    <Pill className={cx(tc.bg, tc.text)}>{t(`tier_${d.tier}`)}</Pill>
                  </button>
                  {open && (
                    <div className="space-y-3 border-t border-border/60 pt-3">
                      <p className="text-sm leading-relaxed text-muted-foreground">{d.body[lang]}</p>
                      <NarrationButton lang={lang} text={`${d.title[lang]}. ${d.body[lang]}`} />
                    </div>
                  )}
                </Card>
              )
            })
          )}
        </div>
      )}

      {tab === "manuscripts" && (
        <div className="space-y-2 px-4 pb-28 pt-3">
          {codex.cards.length === 0 ? (
            <Card>
              <EmptyState icon={<BookIcon width={40} height={40} />} text={t("codexEmptyManuscripts")} />
            </Card>
          ) : (
            PUZZLE_SYMBOLS.filter((s) => codex.cards.includes(s)).map((s: PuzzleSymbol) => {
              const card = LORE_CARDS[s]
              return (
                <Card key={s} className="space-y-3 border-primary/40">
                  <div className="flex items-center gap-3">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-primary/60 bg-background/60">
                      <SymbolGlyph symbol={s} size={32} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-primary">{card.title[lang]}</p>
                      <p className="text-xs text-muted-foreground">{SYMBOL_NAMES[s][lang]}</p>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">{card.body[lang]}</p>
                  <NarrationButton lang={lang} text={`${card.title[lang]}. ${card.body[lang]}`} />
                </Card>
              )
            })
          )}
        </div>
      )}

      {tab === "records" && (
        <div className="space-y-5 px-4 pb-28 pt-3">
          <div className="space-y-2">
            <SectionTitle>{t("codexGateRecords")}</SectionTitle>
            {codex.gates.length === 0 ? (
              <Card>
                <EmptyState icon={<MedalIcon width={40} height={40} />} text={t("codexNoGates")} />
              </Card>
            ) : (
              codex.gates.map((g) => (
                <Card key={g.id} className="flex items-center gap-3 py-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary">
                    <SymbolGlyph symbol={g.symbol as PuzzleSymbol} size={26} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{SYMBOL_NAMES[g.symbol as PuzzleSymbol][lang]}</p>
                    <p className="iram-nums text-xs text-muted-foreground">
                      {formatDate(g.at, lang)} · {g.solo ? t("codexSolo") : `${t("codexTeamOf")} ${g.players}`}
                    </p>
                  </div>
                  <Pill className="bg-primary/15 text-primary iram-nums">{g.code}</Pill>
                </Card>
              ))
            )}
          </div>

          <div className="space-y-2">
            <SectionTitle>{t("recentJourneys")}</SectionTitle>
            {stats.journeys.length === 0 ? (
              <Card>
                <EmptyState icon={<MapIcon width={40} height={40} />} text={t("noJourneys")} />
              </Card>
            ) : (
              stats.journeys.slice(0, 10).map((j) => (
                <Card key={j.id} className="flex items-center gap-3 py-3">
                  <span className="iram-nums flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-xs font-bold text-primary">
                    {j.code.slice(0, 3)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{formatDate(j.at, lang)}</p>
                    <p className="iram-nums text-xs text-muted-foreground">
                      {j.discovered} {t("areasDiscovered")} · {formatDuration(j.seconds, lang)}
                    </p>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {tab === "community" && <ShowcaseView onSelectCreation={onSelectCreation} />}
 <AlFajrPuzzleCard />

    </div>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-xl bg-background/50 px-2 py-2">
      <p className="iram-nums text-base font-extrabold text-primary">{value}</p>
      <p className="text-[11px] leading-tight text-muted-foreground">{label}</p>
    </div>
  )
}
