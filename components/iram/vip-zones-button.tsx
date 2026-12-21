"use client"

import { useEffect, useState } from "react"
import { usePiAuth } from "@/contexts/pi-auth-context"
import { loadKey, saveKey } from "@/lib/iram/persist"
import { PRODUCT_CONFIG } from "@/lib/product-config"
import { Spinner, cx } from "./ui-bits"
import { SparkIcon, CheckCircleIcon, AlertIcon } from "./icons"

const VIP_KEY = "iram.vip"

type Status = "idle" | "success" | "error"

export function VipZonesButton({ className }: { className?: string }) {
  const piAuth = usePiAuth()
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<Status>("idle")
  const [message, setMessage] = useState("")
  const [justUnlocked, setJustUnlocked] = useState(false)

  const sdk = piAuth?.sdk
  const product = piAuth?.products?.find((p) => p.id === PRODUCT_CONFIG.PRODUCT_6b2382bd5772154cbdbfc22a)
  const amount = product?.price_in_pi ?? 0.05
  const quantity =
    piAuth?.restoredPurchases?.purchases?.find((p) => p.productId === product?.slug)?.quantity ?? 0
  const [savedUnlocked, setSavedUnlocked] = useState(false)
  const unlocked = quantity > 0 || justUnlocked || savedUnlocked
  const disabled = loading || unlocked || !product || !sdk

  useEffect(() => {
    let cancelled = false
    loadKey(VIP_KEY).then((blob) => {
      if (!cancelled && blob?.unlocked === true) setSavedUnlocked(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (quantity > 0 && !savedUnlocked) saveKey(VIP_KEY, { unlocked: true })
  }, [quantity, savedUnlocked])

  const purchase = async () => {
    if (!sdk || !product) {
      setStatus("error")
      setMessage("المنتج غير متاح حالياً")
      return
    }
    setLoading(true)
    setStatus("idle")
    setMessage("")
    try {
      const result = await sdk.makePurchase(product.slug)
      if (result.ok) {
        setJustUnlocked(true)
        saveKey(VIP_KEY, { unlocked: true })
        setStatus("success")
        setMessage("تم فتح مناطق VIP السرية بنجاح")
      } else {
        setStatus("error")
        setMessage("فشلت عملية الشراء")
      }
    } catch (error) {
      const code = (error as { code?: string } | null)?.code
      setStatus("error")
      if (code === "product_not_found") setMessage("المنتج غير موجود")
      else if (code === "purchase_cancelled") setMessage("تم إلغاء عملية الشراء")
      else setMessage("حدث خطأ أثناء معالجة الشراء")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={cx("space-y-2", className)}>
      <button
        type="button"
        onClick={purchase}
        disabled={disabled}
        aria-busy={loading}
        className={cx(
          "iram-press flex w-full items-center justify-center gap-2 rounded-xl border border-primary px-4 py-3.5",
          "bg-gradient-to-b from-primary/35 via-primary/15 to-background text-sm font-extrabold text-primary",
          "shadow-lg shadow-primary/20 transition-[filter,opacity] hover:brightness-125",
          "disabled:cursor-not-allowed disabled:opacity-60",
        )}
      >
        {loading ? <Spinner /> : unlocked ? <CheckCircleIcon width={18} height={18} /> : <SparkIcon width={18} height={18} />}
        <span>{unlocked ? "مناطق VIP مفتوحة" : `Unlock VIP Zones (${amount} Pi)`}</span>
      </button>
      {!product && <p className="text-xs text-muted-foreground">المنتج غير متاح حالياً</p>}
      {status !== "idle" && message && (
        <p
          role="status"
          className={cx(
            "flex items-center gap-1.5 text-xs font-semibold",
            status === "success" ? "text-primary" : "text-destructive",
          )}
        >
          {status === "success" ? <CheckCircleIcon width={14} height={14} /> : <AlertIcon width={14} height={14} />}
          {message}
        </p>
      )}
    </div>
  )
}
