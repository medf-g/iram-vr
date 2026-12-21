"use client"

import { useIram } from "@/contexts/iram-context"
import { LANGS } from "@/lib/iram/i18n"
import { Card, SectionTitle, cx } from "./ui-bits"
import { SaveCodePanel } from "./save-code-panel"
import { GlobeIcon, SoundOnIcon, SoundOffIcon, InfoIcon, CheckIcon, StarIcon } from "./icons"

export function SettingsView() {
  const { t, prefs, setLang, setSound } = useIram()

  return (
    <div className="px-4 pb-28 pt-4 space-y-5">
      <div className="flex items-center gap-3 pt-2">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
          <StarIcon width={26} height={26} />
        </span>
        <div>
          <h1 className="text-xl font-extrabold text-iram-sand">{t("appName")}</h1>
          <p className="text-xs text-muted-foreground">{t("settings")}</p>
        </div>
      </div>

      {/* language */}
      <div>
        <SectionTitle className="mb-3 flex items-center gap-1.5">
          <GlobeIcon width={16} height={16} /> {t("language")}
        </SectionTitle>
        <Card className="space-y-1 p-2">
          {LANGS.map((l) => (
            <button
              key={l.id}
              onClick={() => setLang(l.id)}
              className={cx(
                "iram-press flex w-full items-center justify-between rounded-xl px-3 py-3 text-sm font-semibold",
                prefs.lang === l.id ? "bg-primary/15 text-foreground" : "text-muted-foreground hover:bg-secondary",
              )}
            >
              <span>{l.native}</span>
              {prefs.lang === l.id && <CheckIcon width={18} height={18} className="text-primary" />}
            </button>
          ))}
        </Card>
      </div>

      {/* sound */}
      <div>
        <SectionTitle className="mb-3">{t("sound")}</SectionTitle>
        <Card>
          <button
            onClick={() => setSound(!prefs.sound)}
            className="flex w-full items-center justify-between"
          >
            <span className="flex items-center gap-3">
              <span className={cx("flex h-10 w-10 items-center justify-center rounded-xl", prefs.sound ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground")}>
                {prefs.sound ? <SoundOnIcon width={20} height={20} /> : <SoundOffIcon width={20} height={20} />}
              </span>
              <span className="text-sm font-semibold text-foreground">{t("sound")}</span>
            </span>
            <span className={cx("relative h-6 w-11 rounded-full transition-colors", prefs.sound ? "bg-primary" : "bg-secondary")}>
              <span
                className={cx(
                  "absolute top-0.5 h-5 w-5 rounded-full bg-background transition-all",
                  prefs.sound ? "left-[22px]" : "left-0.5",
                )}
              />
            </span>
          </button>
        </Card>
      </div>

      <SaveCodePanel />

      {/* about */}
      <div>
        <SectionTitle className="mb-3 flex items-center gap-1.5">
          <InfoIcon width={16} height={16} /> {t("about")}
        </SectionTitle>
        <Card>
          <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{t("aboutText")}</p>
        </Card>
      </div>
    </div>
  )
}
