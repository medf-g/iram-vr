"use client"

import { useEffect, useMemo, useState } from "react"
import { useIram } from "@/contexts/iram-context"
import { loadKey, saveKey } from "@/lib/iram/persist"
import { RANKS, TOTAL_DISCOVERIES, cleanStr, clampNum, formatDate, type Localized } from "@/lib/iram/data"
import { ChainIcon, CheckCircleIcon, SparkIcon } from "./icons"

const SBT_KEY = "iram.sbt"
const MANUSCRIPTS_REQUIRED = 4
const SBT_IDS = ["master-manuscripts", "rank-archaeologist", "rank-guardian", "iram-expedition"] as const
type SbtId = (typeof SBT_IDS)[number]

interface SbtRecord {
  id: SbtId
  at: number
  code: string
}

export interface SbtBadge extends SbtRecord {
  title: Localized
  rankLabel: Localized
  emblem: "manuscripts" | "rank" | "expedition"
}

const TEXT = {
  gallery: { ar: "معرض الشارات الرقمية (SBT)", en: "Soulbound Badge Gallery", fr: "Galerie de badges SBT", zh: "灵魂绑定徽章馆", es: "Galería de insignias SBT" },
  empty: {
    ar: "لم تفتح أي شارة بعد. اجمع المخطوطات وارتقِ في الرتب واكتشف كل الآثار.",
    en: "No badges yet. Collect manuscripts, rise in rank and uncover every artifact.",
    fr: "Aucun badge pour l'instant. Collectez des manuscrits, montez en grade et découvrez chaque artefact.",
    zh: "尚未获得徽章。收集手稿、提升等级并发现所有文物。",
    es: "Aún no hay insignias. Reúne manuscritos, sube de rango y descubre cada artefacto.",
  },
  rank: { ar: "الرتبة", en: "Rank", fr: "Rang", zh: "等级", es: "Rango" },
  room: { ar: "رمز الغرفة", en: "Room code", fr: "Code de salle", zh: "房间代码", es: "Código de sala" },
  date: { ar: "التاريخ", en: "Date", fr: "Date", zh: "日期", es: "Fecha" },
  soulbound: { ar: "غير قابلة للتحويل", en: "Soulbound", fr: "Lié à l'âme", zh: "灵魂绑定", es: "Ligada al alma" },
} satisfies Record<string, Localized>

const TITLES: Record<SbtId, Localized> = {
  "master-manuscripts": {
    ar: "سيّد المخطوطات",
    en: "Master of Manuscripts",
    fr: "Maître des Manuscrits",
    zh: "手稿大师",
    es: "Maestro de Manuscritos",
  },
  "rank-archaeologist": {
    ar: "شارة عالم آثار",
    en: "Archaeologist Rank Badge",
    fr: "Badge Archéologue",
    zh: "考古学家等级徽章",
    es: "Insignia de Arqueólogo",
  },
  "rank-guardian": {
    ar: "شارة حارس إرم",
    en: "Guardian of Iram Rank Badge",
    fr: "Badge Gardien d'Iram",
    zh: "伊拉姆守护者等级徽章",
    es: "Insignia de Guardián de Iram",
  },
  "iram-expedition": {
    ar: "اكتمال رحلة إرم",
    en: "Iram Expedition Complete",
    fr: "Expédition d'Iram terminée",
    zh: "伊拉姆远征完成",
    es: "Expedición a Iram completada",
  },
}

function sanitizeLedger(blob: unknown): SbtRecord[] {
  const items = (blob as { items?: unknown } | null)?.items
  if (!Array.isArray(items)) return []
  const seen = new Set<string>()
  const out: SbtRecord[] = []
  for (const raw of items) {
    const r = (raw ?? {}) as Record<string, unknown>
    const id = r.id as SbtId
    if (!SBT_IDS.includes(id) || seen.has(id)) continue
    seen.add(id)
    out.push({ id, at: clampNum(r.at, 0, Number.MAX_SAFE_INTEGER, Date.now()), code: cleanStr(r.code, 8) })
  }
  return out
}

export function useSbtBadges() {
  const { codex, discovered, rank, stats } = useIram()
  const [ledger, setLedger] = useState<SbtRecord[]>([])
  const [loaded, setLoaded] = useState(false)
  const [fallbackAt] = useState(() => Date.now())

  const earnedIds = useMemo(() => {
    const ids: SbtId[] = []
    if (codex.cards.length >= MANUSCRIPTS_REQUIRED) ids.push("master-manuscripts")
    if (rank.index >= 2) ids.push("rank-archaeologist")
    if (rank.index >= 3) ids.push("rank-guardian")
    if (discovered.length >= TOTAL_DISCOVERIES) ids.push("iram-expedition")
    return ids
  }, [codex.cards.length, rank.index, discovered.length])

  const latestCode = useMemo(() => {
    const journey = [...stats.journeys].sort((a, b) => b.at - a.at)[0]
    const gate = [...codex.gates].sort((a, b) => b.at - a.at)[0]
    return journey?.code || gate?.code || "—"
  }, [stats.journeys, codex.gates])

  // The gate that completed the 4th manuscript gives the real date and room for that badge.
  const manuscriptCompletion = useMemo(() => {
    const firstPerSymbol = new Map<string, (typeof codex.gates)[number]>()
    for (const g of codex.gates) {
      const prev = firstPerSymbol.get(g.symbol)
      if (!prev || g.at < prev.at) firstPerSymbol.set(g.symbol, g)
    }
    if (firstPerSymbol.size < MANUSCRIPTS_REQUIRED) return null
    return [...firstPerSymbol.values()].sort((a, b) => b.at - a.at)[0]
  }, [codex.gates])

  useEffect(() => {
    let cancelled = false
    loadKey(SBT_KEY).then((blob) => {
      if (cancelled) return
      setLedger(sanitizeLedger(blob))
      setLoaded(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!loaded) return
    const missing = earnedIds.filter((id) => !ledger.some((r) => r.id === id))
    if (missing.length === 0) return
    const added: SbtRecord[] = missing.map((id) => ({
      id,
      at: id === "master-manuscripts" && manuscriptCompletion ? manuscriptCompletion.at : Date.now(),
      code: id === "master-manuscripts" && manuscriptCompletion?.code ? manuscriptCompletion.code : latestCode,
    }))
    const next = [...ledger, ...added]
    setLedger(next)
    saveKey(SBT_KEY, { items: next })
  }, [loaded, earnedIds, ledger, manuscriptCompletion, latestCode])

  const badges: SbtBadge[] = useMemo(
    () =>
      earnedIds.map((id) => {
        const rec = ledger.find((r) => r.id === id)
        const rankLabel =
          id === "rank-archaeologist"
            ? RANKS[2].label
            : id === "rank-guardian"
              ? RANKS[3].label
              : id === "iram-expedition"
                ? RANKS[3].label
                : rank.def.label
        return {
          id,
          title: TITLES[id],
          rankLabel,
          emblem: id === "master-manuscripts" ? "manuscripts" : id === "iram-expedition" ? "expedition" : "rank",
          at: rec?.at ?? fallbackAt,
          code: rec?.code || latestCode,
        }
      }),
    [earnedIds, ledger, rank.def.label, fallbackAt, latestCode],
  )

  return { badges, count: badges.length }
}

function Emblem({ kind }: { kind: SbtBadge["emblem"] }) {
  const Icon = kind === "manuscripts" ? ChainIcon : kind === "expedition" ? CheckCircleIcon : SparkIcon
  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-gradient-to-b from-primary/40 to-primary/5 text-primary shadow-inner shadow-primary/30">
      <Icon width={26} height={26} />
    </div>
  )
}

export function SbtGallery({ badges }: { badges: SbtBadge[] }) {
  const { lang } = useIram()

  return (
    <section aria-labelledby="sbt-gallery-title" className="space-y-3">
      <h2 id="sbt-gallery-title" className="text-sm font-semibold text-foreground">
        {TEXT.gallery[lang]}
      </h2>
      {badges.length === 0 ? (
        <div className="rounded-xl border border-border/50 bg-card/50 p-6 text-center">
          <p className="text-sm leading-relaxed text-muted-foreground">{TEXT.empty[lang]}</p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {badges.map((b) => (
            <li
              key={b.id}
              className="rounded-2xl border border-primary/60 bg-gradient-to-br from-primary/25 via-card to-background p-4 shadow-lg shadow-primary/10"
            >
              <div className="flex items-center gap-3">
                <Emblem kind={b.emblem} />
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-extrabold leading-snug text-primary text-balance">{b.title[lang]}</h3>
                  <p className="mt-0.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    SBT · {TEXT.soulbound[lang]}
                  </p>
                </div>
              </div>
              <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-primary/25 pt-3 text-center">
                <div className="min-w-0">
                  <dt className="text-[11px] text-muted-foreground">{TEXT.rank[lang]}</dt>
                  <dd className="mt-0.5 truncate text-xs font-bold text-foreground">{b.rankLabel[lang]}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[11px] text-muted-foreground">{TEXT.date[lang]}</dt>
                  <dd className="mt-0.5 truncate text-xs font-bold text-foreground">{formatDate(b.at, lang)}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[11px] text-muted-foreground">{TEXT.room[lang]}</dt>
                  <dd className="mt-0.5 truncate font-mono text-xs font-bold text-foreground">{b.code}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
