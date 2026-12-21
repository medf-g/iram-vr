"use client"

import { useState } from "react"
import { useIram } from "@/contexts/iram-context"
import { exportSaveCode, importSaveCode } from "@/lib/iram/persist"
import { Card, SectionTitle, cx } from "./ui-bits"
import { CheckIcon, InfoIcon } from "./icons"

const COPY = {
  title: { ar: "النسخ الاحتياطي للتقدم", en: "Progress backup" },
  hint: {
    ar: "انسخ رمز الحفظ واحتفظ به. يمكنك استعادة كامل تقدمك به في أي وقت.",
    en: "Copy your save code and keep it safe. You can restore all your progress with it at any time.",
  },
  exportBtn: { ar: "نسخ رمز الحفظ", en: "Export Save Code" },
  importBtn: { ar: "استعادة التقدم", en: "Import Save Code" },
  working: { ar: "جارٍ التجهيز...", en: "Preparing..." },
  copied: { ar: "تم نسخ رمز الحفظ", en: "Save code copied" },
  manual: { ar: "انسخ الرمز أدناه يدويًا", en: "Copy the code below manually" },
  placeholder: { ar: "الصق رمز الحفظ هنا", en: "Paste your save code here" },
  confirm: {
    ar: "سيستبدل هذا الرمز تقدمك الحالي. اضغط مرة أخرى للتأكيد.",
    en: "This code will replace your current progress. Tap again to confirm.",
  },
  restored: { ar: "تمت استعادة التقدم، جارٍ إعادة التحميل", en: "Progress restored, reloading" },
  format: { ar: "رمز الحفظ غير صالح", en: "That save code is not valid" },
  size: { ar: "رمز الحفظ كبير أو غير مقبول", en: "That save code is too large or unsupported" },
  empty: { ar: "لا يحتوي الرمز على تقدم", en: "That code contains no progress" },
  failed: { ar: "تعذّر تجهيز الرمز، حاول مرة أخرى", en: "Could not prepare the code, try again" },
} as const

type Msg = { tone: "ok" | "info" | "warn"; text: string } | null

export function SaveCodePanel() {
  const { lang } = useIram()
  const l = lang === "ar" ? "ar" : "en"
  const [busy, setBusy] = useState(false)
  const [exported, setExported] = useState("")
  const [input, setInput] = useState("")
  const [armed, setArmed] = useState(false)
  const [msg, setMsg] = useState<Msg>(null)

  const onExport = async () => {
    setBusy(true)
    setMsg(null)
    try {
      const code = await exportSaveCode()
      setExported(code)
      try {
        await navigator.clipboard.writeText(code)
        setMsg({ tone: "ok", text: COPY.copied[l] })
      } catch {
        setMsg({ tone: "info", text: COPY.manual[l] })
      }
    } catch {
      setMsg({ tone: "warn", text: COPY.failed[l] })
    } finally {
      setBusy(false)
    }
  }

  const onImport = () => {
    if (!input.trim()) return
    if (!armed) {
      setArmed(true)
      setMsg({ tone: "info", text: COPY.confirm[l] })
      return
    }
    const res = importSaveCode(input)
    setArmed(false)
    if (!res.ok) {
      setMsg({ tone: "warn", text: COPY[res.reason][l] })
      return
    }
    setMsg({ tone: "ok", text: COPY.restored[l] })
    setTimeout(() => window.location.reload(), 900)
  }

  const goldBtn =
    "iram-press flex w-full items-center justify-center gap-2 rounded-xl border border-primary/50 bg-primary/15 px-4 py-3 text-sm font-bold text-primary disabled:opacity-50"

  return (
    <div>
      <SectionTitle className="mb-3">{COPY.title[l]}</SectionTitle>
      <Card className="space-y-3">
        <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{COPY.hint[l]}</p>

        <button type="button" onClick={onExport} disabled={busy} className={goldBtn}>
          {busy ? COPY.working[l] : COPY.exportBtn[l]}
        </button>

        {exported && (
          <textarea
            readOnly
            value={exported}
            rows={3}
            dir="ltr"
            aria-label={COPY.exportBtn[l]}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full resize-none rounded-xl border border-border bg-secondary p-3 font-mono text-xs text-foreground"
          />
        )}

        <textarea
          value={input}
          rows={3}
          dir="ltr"
          placeholder={COPY.placeholder[l]}
          aria-label={COPY.importBtn[l]}
          onChange={(e) => {
            setInput(e.target.value)
            setArmed(false)
          }}
          className="w-full resize-none rounded-xl border border-border bg-secondary p-3 font-mono text-xs text-foreground placeholder:text-muted-foreground"
        />
        <button type="button" onClick={onImport} disabled={!input.trim()} className={goldBtn}>
          {COPY.importBtn[l]}
        </button>

        {msg && (
          <p
            role="status"
            className={cx(
              "flex items-center gap-1.5 text-xs font-semibold",
              msg.tone === "ok" ? "text-primary" : "text-muted-foreground",
            )}
          >
            {msg.tone === "ok" ? <CheckIcon width={14} height={14} /> : <InfoIcon width={14} height={14} />}
            {msg.text}
          </p>
        )}
      </Card>
    </div>
  )
}
