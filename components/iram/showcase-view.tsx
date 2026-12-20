"use client"

import { useState } from "react"
import { useIram } from "@/contexts/iram-context"
import { SEED_CREATIONS, type CreationType, type CommunityCreation } from "@/lib/iram/data"
import { Button, Card, Avatar, cx, SectionTitle, EmptyState, Pill } from "./ui-bits"
import { HeartIcon, BookmarkIcon, UserIcon } from "./icons"

export function ShowcaseView({ onSelectCreation }: { onSelectCreation: (creation: CommunityCreation) => void }) {
  const { t } = useIram()
  const [typeFilter, setTypeFilter] = useState<CreationType | null>(null)
  const [sortBy, setSortBy] = useState<"likes" | "recent">("likes")

  const filtered = typeFilter ? SEED_CREATIONS.filter((c) => c.type === typeFilter) : SEED_CREATIONS

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "likes") return b.likes - a.likes
    return b.createdAt - a.createdAt
  })

  return (
    <div className="px-4 pb-28 pt-4 space-y-4">
      {/* Header */}
      <div>
        <SectionTitle>{t("communityCreations")}</SectionTitle>
        <p className="text-xs text-muted-foreground mt-1">{t("viewCreations")}</p>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex gap-2 overflow-x-auto pb-1">
          <Pill
            selected={typeFilter === null}
            onClick={() => setTypeFilter(null)}
            className="iram-press"
          >
            {t("showFeatured")}
          </Pill>
          <Pill
            selected={typeFilter === "pattern"}
            onClick={() => setTypeFilter("pattern")}
            className="iram-press"
          >
            {t("typePattern")}
          </Pill>
          <Pill
            selected={typeFilter === "discovery"}
            onClick={() => setTypeFilter("discovery")}
            className="iram-press"
          >
            {t("typeDiscovery")}
          </Pill>
          <Pill
            selected={typeFilter === "architecture"}
            onClick={() => setTypeFilter("architecture")}
            className="iram-press"
          >
            {t("typeArchitecture")}
          </Pill>
        </div>

        {/* Sort */}
        <div className="flex gap-2">
          <button
            onClick={() => setSortBy("likes")}
            className={cx(
              "iram-press text-xs font-semibold px-3 py-2 rounded-lg transition-colors",
              sortBy === "likes" ? "bg-primary/15 text-primary" : "bg-card/50 text-muted-foreground"
            )}
          >
            {t("likes")}
          </button>
          <button
            onClick={() => setSortBy("recent")}
            className={cx(
              "iram-press text-xs font-semibold px-3 py-2 rounded-lg transition-colors",
              sortBy === "recent" ? "bg-primary/15 text-primary" : "bg-card/50 text-muted-foreground"
            )}
          >
            {t("newTour")}
          </button>
        </div>
      </div>

      {/* Creations grid */}
      {sorted.length === 0 ? (
        <Card>
          <EmptyState icon={<BookmarkIcon width={40} height={40} />} text={t("noCreations")} />
        </Card>
      ) : (
        <div className="grid gap-3">
          {sorted.map((creation) => (
            <CreationCard key={creation.id} creation={creation} onClick={() => onSelectCreation(creation)} />
          ))}
        </div>
      )}
    </div>
  )
}

function CreationCard({ creation, onClick }: { creation: CommunityCreation; onClick: () => void }) {
  const { t, lang } = useIram()

  const typeColor = {
    pattern: "iram-basic",
    discovery: "iram-intermediate",
    architecture: "iram-advanced",
  }[creation.type]

  return (
    <Card className="cursor-pointer iram-press" onClick={onClick}>
      <div className="flex gap-3 items-start">
        <Avatar hue={creation.creatorHue} symbol="pillar" size={44} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-sm font-bold text-foreground iram-clamp-1">{creation.title[lang]}</h3>
            <Pill className={`text-xs ${typeColor}`}>
              {t(`type${creation.type.charAt(0).toUpperCase()}${creation.type.slice(1)}`)}
            </Pill>
          </div>
          <p className="text-xs text-muted-foreground mb-2">{t("createdBy")} {creation.creatorName}</p>
          <p className="text-xs text-muted-foreground iram-clamp-2">{creation.desc[lang]}</p>
          <div className="flex gap-3 mt-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <HeartIcon width={14} height={14} /> {creation.likes}
            </span>
          </div>
        </div>
      </div>
    </Card>
  )
}
