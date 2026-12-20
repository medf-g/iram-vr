"use client"

import { useCallback, useState } from "react"
import { IramProvider, useIram } from "@/contexts/iram-context"
import { type ViewId } from "@/lib/iram/data"
import { Onboarding } from "./onboarding"
import { HomeView } from "./home-view"
import { LobbyView, type LobbyCompanion } from "./lobby-view"
import { TourView, type TourConfig } from "./tour-view"
import { ProfileView } from "./profile-view"
import { SettingsView } from "./settings-view"
import { CodexView } from "./codex-view"
import { ShowcaseDetail } from "./showcase-detail"
import { WalletView } from "./wallet-view"
import { ToastHost, StorageBanner } from "./toast-host"
import { Spinner, cx } from "./ui-bits"
import { HomeIcon, UserIcon, SettingsIcon, SparkIcon, StarIcon, ChainIcon } from "./icons"
import { type CommunityCreation } from "@/lib/iram/data"

type Screen =
  | { kind: "tabs" }
  | { kind: "lobby"; code: string; players: number; joining: boolean }
  | { kind: "tour"; config: TourConfig }

function AppInner() {
  const { ready, t, profile, completeJourney, pushToast, toggleLiked, toggleSaved, isLiked, isSaved } = useIram()
  const [tab, setTab] = useState<ViewId>("home")
  const [screen, setScreen] = useState<Screen>({ kind: "tabs" })
  const [selectedCreation, setSelectedCreation] = useState<CommunityCreation | null>(null)

  const startTour = useCallback((code: string, players: number, joining: boolean) => {
    setScreen({ kind: "lobby", code, players, joining })
  }, [])

  const enterCity = useCallback(
    (code: string, companions: LobbyCompanion[]) => {
      const seed = `${code}-${Date.now().toString(36)}`
      const config: TourConfig = {
        seed,
        code,
        companions: companions.map((c) => ({ name: c.name, hue: c.hue })),
      }
      setScreen({ kind: "tour", config })
    },
    [],
  )

  const exitTour = useCallback(
    (result: { discovered: number; seconds: number; players: number; fullyMapped: boolean; code: string }) => {
      const earned = completeJourney({
        code: result.code,
        discovered: result.discovered,
        seconds: result.seconds,
        players: result.players,
        fullyMapped: result.fullyMapped,
      })
      setScreen({ kind: "tabs" })
      if (earned.length > 0) {
        pushToast(`${t("badges")}: +${earned.length}`)
      }
    },
    [completeJourney, pushToast, t],
  )

  if (!ready) {
    return (
      <div className="mx-auto min-h-[100dvh] max-w-md bg-background flex flex-col items-center justify-center gap-4 text-primary">
        <div className="iram-float flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/15">
          <StarIcon width={34} height={34} />
        </div>
        <Spinner className="text-primary" />
      </div>
    )
  }

  if (!profile.onboarded) {
    return (
      <>
        <Onboarding />
        <ToastHost />
      </>
    )
  }

  if (screen.kind === "lobby") {
    return (
      <>
        <LobbyView
          code={screen.code}
          players={screen.players}
          joining={screen.joining}
          onEnter={(companions) => enterCity(screen.code, companions)}
          onCancel={() => setScreen({ kind: "tabs" })}
        />
        <ToastHost />
      </>
    )
  }

  if (screen.kind === "tour") {
    return (
      <>
        <TourView config={screen.config} onExit={exitTour} />
        <ToastHost />
      </>
    )
  }

  return (
    <div className="mx-auto min-h-[100dvh] max-w-md bg-background text-foreground">
      <main className="iram-safe-top">
        {tab === "home" && <HomeView onStart={startTour} />}
        {tab === "showcase" && <CodexView onSelectCreation={setSelectedCreation} />}
        {tab === "wallet" && <WalletView />}
        {tab === "profile" && <ProfileView />}
        {tab === "settings" && <SettingsView />}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md border-t border-border bg-card/95 backdrop-blur iram-safe-bottom">
        <div className="flex items-center justify-around px-1 py-2">
          <TabButton active={tab === "home"} label={t("home")} icon={<HomeIcon width={22} height={22} />} onClick={() => setTab("home")} />
          <TabButton active={tab === "showcase"} label={t("showcase")} icon={<SparkIcon width={22} height={22} />} onClick={() => setTab("showcase")} />
          <TabButton active={tab === "wallet"} label={t("wallet")} icon={<ChainIcon width={22} height={22} />} onClick={() => setTab("wallet")} />
          <TabButton active={tab === "profile"} label={t("profile")} icon={<UserIcon width={22} height={22} />} onClick={() => setTab("profile")} />
          <TabButton active={tab === "settings"} label={t("settings")} icon={<SettingsIcon width={22} height={22} />} onClick={() => setTab("settings")} />
        </div>
      </nav>

      {selectedCreation && (
        <ShowcaseDetail
          creation={selectedCreation}
          onBack={() => setSelectedCreation(null)}
          isLiked={isLiked(selectedCreation.id)}
          isSaved={isSaved(selectedCreation.id)}
          onLike={() => toggleLiked(selectedCreation.id)}
          onSave={() => toggleSaved(selectedCreation.id)}
        />
      )}

      <ToastHost />
      <StorageBanner />
    </div>
  )
}

function TabButton({
  active,
  label,
  icon,
  onClick,
}: {
  active: boolean
  label: string
  icon: React.ReactNode
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={cx(
        "iram-press flex flex-1 flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-medium",
        active ? "text-primary" : "text-muted-foreground",
      )}
    >
      <span className={cx(active && "iram-fade-in")}>{icon}</span>
      <span>{label}</span>
    </button>
  )
}

export function IramApp() {
  return (
    <IramProvider>
      <AppInner />
    </IramProvider>
  )
}
