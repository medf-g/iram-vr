"use client"

import { useState } from "react"
import { useIram } from "@/contexts/iram-context"
import { LANGS, makeT, type Lang } from "@/lib/iram/i18n"
import { AVATAR_HUES, AVATAR_SYMBOLS, MAX_NAME, type AvatarSymbol } from "@/lib/iram/data"
import { Button, Avatar, cx, inputClass } from "./ui-bits"
import { GlobeIcon, CompassIcon, HandIcon, ChatIcon, CheckIcon, StarIcon } from "./icons"

export function Onboarding() {
  const { finishOnboarding, lang: ctxLang } = useIram()
  const [step, setStep] = useState(0)
  const [lang, setLang] = useState<Lang>(ctxLang)
  const [name, setName] = useState("")
  const [hue, setHue] = useState(AVATAR_HUES[0])
  const [symbol, setSymbol] = useState<AvatarSymbol>(AVATAR_SYMBOLS[0])
  const t = makeT(lang)
  const dir = LANGS.find((l) => l.id === lang)?.dir ?? "rtl"

  const finish = () => {
    finishOnboarding({ name: name.trim() || t("you"), hue, symbol, lang })
  }

  return (
    <div dir={dir} className="min-h-[100dvh] iram-hero flex flex-col">
      <div className="flex-1 overflow-y-auto iram-no-scrollbar px-6 py-8 flex flex-col justify-center">
        <div className="mx-auto w-full max-w-md">
          {/* progress dots */}
          <div className="flex justify-center gap-2 mb-8">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className={cx("h-1.5 rounded-full transition-all", i === step ? "w-6 bg-primary" : "w-1.5 bg-border")}
              />
            ))}
          </div>

          {step === 0 && (
            <div className="iram-fade-up text-center">
              <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-primary/15 text-primary iram-float">
                <StarIcon width={52} height={52} />
              </div>
              <h1 className="text-3xl font-extrabold text-iram-sand mb-3 text-balance">{t("appName")}</h1>
              <p className="text-muted-foreground leading-relaxed text-pretty mb-8">{t("welcomeIntro")}</p>

              <div className="text-start">
                <p className="mb-3 flex items-center gap-2 text-sm font-bold text-muted-foreground">
                  <GlobeIcon width={18} height={18} /> {t("chooseLanguage")}
                </p>
                <div className="grid grid-cols-2 gap-2 mb-6">
                  {LANGS.map((l) => (
                    <button
                      key={l.id}
                      onClick={() => setLang(l.id)}
                      className={cx(
                        "iram-press rounded-xl border px-4 py-3 text-sm font-semibold",
                        lang === l.id
                          ? "border-primary bg-primary/15 text-foreground"
                          : "border-border bg-card/50 text-muted-foreground",
                      )}
                    >
                      {l.native}
                    </button>
                  ))}
                </div>
              </div>
              <Button className="w-full" onClick={() => setStep(1)}>
                {t("begin")}
              </Button>
            </div>
          )}

          {step === 1 && (
            <div className="iram-fade-up">
              <h2 className="text-2xl font-bold text-iram-sand mb-6">{t("yourName")}</h2>
              <input
                className={inputClass + " mb-6 text-center text-lg"}
                value={name}
                maxLength={MAX_NAME}
                placeholder={t("namePlaceholder")}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => setStep(0)}>
                  {t("back")}
                </Button>
                <Button className="flex-1" onClick={() => setStep(2)}>
                  {t("next")}
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="iram-fade-up">
              <h2 className="text-2xl font-bold text-iram-sand mb-6">{t("chooseAvatar")}</h2>
              <div className="flex justify-center mb-6">
                <Avatar hue={hue} symbol={symbol} size={96} ring />
              </div>
              <p className="mb-2 text-sm font-bold text-muted-foreground">{t("avatarColor")}</p>
              <div className="flex flex-wrap gap-2 mb-5">
                {AVATAR_HUES.map((h) => (
                  <button
                    key={h}
                    onClick={() => setHue(h)}
                    className={cx("h-10 w-10 rounded-full iram-press", hue === h && "ring-2 ring-primary ring-offset-2 ring-offset-background")}
                    style={{ background: `radial-gradient(circle at 35% 30%, oklch(0.8 0.12 ${h}), oklch(0.5 0.11 ${h}))` }}
                    aria-label={`color ${h}`}
                  />
                ))}
              </div>
              <p className="mb-2 text-sm font-bold text-muted-foreground">{t("avatarSymbol")}</p>
              <div className="grid grid-cols-3 gap-2 mb-6">
                {AVATAR_SYMBOLS.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSymbol(s)}
                    className={cx(
                      "iram-press flex items-center justify-center rounded-xl border py-3",
                      symbol === s ? "border-primary bg-primary/15 text-primary" : "border-border bg-card/50 text-muted-foreground",
                    )}
                  >
                    <Avatar hue={hue} symbol={s} size={36} />
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>
                  {t("back")}
                </Button>
                <Button className="flex-1" onClick={() => setStep(3)}>
                  {t("next")}
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="iram-fade-up">
              <h2 className="text-2xl font-bold text-iram-sand mb-6">{t("tutorialTitle")}</h2>
              <div className="space-y-3 mb-8">
                {[
                  { icon: <CompassIcon width={22} height={22} />, text: t("tutMove") },
                  { icon: <HandIcon width={22} height={22} />, text: t("tutInteract") },
                  { icon: <ChatIcon width={22} height={22} />, text: t("tutChat") },
                ].map((row, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-2xl border border-border bg-card/60 p-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                      {row.icon}
                    </span>
                    <p className="text-sm leading-relaxed text-foreground pt-1">{row.text}</p>
                  </div>
                ))}
              </div>
              <Button className="w-full" onClick={finish}>
                <CheckIcon width={18} height={18} /> {t("finishTutorial")}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
