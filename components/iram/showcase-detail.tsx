"use client"

import { useIram } from "@/contexts/iram-context"
import { type CommunityCreation } from "@/lib/iram/data"
import { Button, Card, Avatar, cx } from "./ui-bits"
import { HeartIcon, BookmarkIcon, BackIcon } from "./icons"

export function ShowcaseDetail({
  creation,
  onBack,
  isLiked,
  isSaved,
  onLike,
  onSave,
}: {
  creation: CommunityCreation
  onBack: () => void
  isLiked: boolean
  isSaved: boolean
  onLike: () => void
  onSave: () => void
}) {
  const { t, lang } = useIram()

  const typeLabels = {
    pattern: t("typePattern"),
    discovery: t("typeDiscovery"),
    architecture: t("typeArchitecture"),
  }

  return (
    <div className="fixed inset-0 bg-background/95 z-50 flex flex-col iram-fade-in">
      {/* Header */}
      <div className="border-b border-border px-4 py-3 flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <BackIcon width={20} height={20} />
        </Button>
        <h2 className="text-sm font-bold text-foreground flex-1 text-center iram-clamp-1 mx-2">{creation.title[lang]}</h2>
        <div className="w-10" />
      </div>

      {/* Content */}
      <div className="overflow-y-auto flex-1 iram-no-scrollbar">
        <div className="px-4 py-4 space-y-4 pb-24">
          {/* Creator info */}
          <Card className="flex items-center gap-3">
            <Avatar hue={creation.creatorHue} symbol="pillar" size={48} />
            <div className="flex-1">
              <p className="text-xs text-muted-foreground">{t("createdBy")}</p>
              <p className="font-bold text-foreground">{creation.creatorName}</p>
            </div>
          </Card>

          {/* Type badge */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-2">{t("filterBy")}</p>
            <div className="inline-block px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-sm font-bold">
              {typeLabels[creation.type]}
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-sm font-bold text-foreground mb-2">{t("about")}</h3>
            <Card className="p-0 bg-card/30 border-border/50">
              <p className="text-sm text-foreground leading-relaxed">{creation.desc[lang]}</p>
            </Card>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3">
            <Card className="text-center py-3">
              <p className="text-2xl font-bold text-primary iram-nums">{creation.likes}</p>
              <p className="text-xs text-muted-foreground mt-1">{t("likes")}</p>
            </Card>
            <Card className="text-center py-3">
              <p className="text-xs text-muted-foreground">
                {new Date(creation.createdAt).toLocaleDateString(lang === "ar" ? "ar" : lang === "zh" ? "zh-CN" : lang)}
              </p>
              <p className="text-xs font-semibold text-foreground mt-2">{t("newTour")}</p>
            </Card>
          </div>
        </div>
      </div>

      {/* Actions footer */}
      <div className="fixed bottom-0 left-0 right-0 bg-background border-t border-border px-4 py-3 flex gap-2 iram-safe-bottom">
        <Button
          variant={isSaved ? "primary" : "outline"}
          size="sm"
          className="flex-1"
          onClick={onSave}
        >
          <BookmarkIcon width={18} height={18} />
          {isSaved ? t("saved") : t("saves")}
        </Button>
        <Button
          variant={isLiked ? "primary" : "outline"}
          size="sm"
          className="flex-1"
          onClick={onLike}
        >
          <HeartIcon width={18} height={18} />
          {isLiked ? t("likes") : t("likes")}
        </Button>
      </div>
    </div>
  )
}
