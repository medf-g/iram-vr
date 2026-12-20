"use client"

import { useState } from "react"
import { usePiAuth } from "@/contexts/pi-auth-context"
import { PRODUCT_CONFIG } from "@/lib/product-config"
import { Spinner, cx } from "./ui-bits"
import { SparkIcon, CheckCircleIcon, AlertIcon } from "./icons"

type Status = "idle" | "success" | "error"

function useSupportPurchase() {
  const piAuth = usePiAuth()
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<Status>("idle")
  const [message, setMessage] = useState("")

  const sdk = piAuth?.sdk
  const product = piAuth?.products?.find((p) => p.id === PRODUCT_CONFIG.PRODUCT_6b1bc360e9a9ba95cff4288f)
  const amount = product?.price_in_pi ?? 0.5
  const quantity =
    piAuth?.restoredPurchases?.purchases?.find((p) => p.productId === product?.slug)?.quantity ?? 0
  const purchased = quantity > 0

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
        setStatus("success")
        setMessage("شكراً لدعمك! تم فتح المحتوى الحصري")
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

  return { product, amount, purchased, loading, status, message, purchase }
}

function StatusLine({ status, message }: { status: Status; message: string }) {
  if (status === "idle" || !message) return null
  const ok = status === "success"
  return (
    <p
      role="status"
      className={cx(
        "flex items-center gap-1.5 text-xs font-semibold",
        ok ? "text-primary" : "text-destructive",
      )}
    >
      {ok ? <CheckCircleIcon width={14} height={14} /> : <AlertIcon width={14} height={14} />}
      {message}
    </p>
  )
}

export function SupportDevelopersButton() {
  const { product, amount, purchased, loading, status, message, purchase } = useSupportPurchase()
  const disabled = loading || purchased || !product

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={purchase}
        disabled={disabled}
        className={cx(
          "iram-press flex w-full items-center justify-center gap-2 rounded-xl border border-primary/70 px-4 py-3.5",
          "bg-gradient-to-b from-card to-background text-sm font-bold text-primary",
          "shadow-lg shadow-primary/15 transition-[filter,opacity] hover:brightness-125",
          "disabled:cursor-not-allowed disabled:opacity-60",
        )}
      >
        {loading ? <Spinner /> : purchased ? <CheckCircleIcon width={18} height={18} /> : <SparkIcon width={18} height={18} />}
        <span>
          {purchased
            ? "شكراً لدعمك للمطورين"
            : `ادعم المطورين (${amount} Pi)`}
        </span>
      </button>
      {!product && <p className="text-xs text-muted-foreground">المنتج غير متاح حالياً</p>}
      <StatusLine status={status} message={message} />
    </div>
  )
}

export function SupportDevelopersBadge() {
  const { product, amount, purchased, loading, status, message, purchase } = useSupportPurchase()
  const disabled = loading || purchased || !product

  return (
    <div className="flex flex-col items-center gap-2 pt-2">
      <button
        type="button"
        onClick={purchase}
        disabled={disabled}
        className={cx(
          "iram-press inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-card/60 px-3.5 py-1.5",
          "text-xs font-semibold text-primary transition-colors hover:border-primary/70",
          "disabled:cursor-not-allowed disabled:opacity-60",
        )}
      >
        {loading ? <Spinner /> : <SparkIcon width={14} height={14} />}
        <span>{purchased ? "داعم للمطورين" : `ادعم المطورين · ${amount} Pi`}</span>
      </button>
      <StatusLine status={status} message={message} />
    </div>
  )
}
