"use client"

import { useState } from "react"
import { usePiAuth } from "@/contexts/pi-auth-context"
import { PRODUCT_CONFIG } from "@/lib/product-config"
import { Spinner, cx } from "./ui-bits"
import { SparkIcon, CheckCircleIcon, AlertIcon } from "./icons"

type Status = "idle" | "success" | "error"

export function DeveloperRewards() {
  const piAuth = usePiAuth()
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<Status>("idle")
  const [message, setMessage] = useState("")

  if (!piAuth) return null

  const { sdk, products, restoredPurchases } = piAuth
  const product = products?.find((p) => p.id === PRODUCT_CONFIG.PRODUCT_6b1ce6cf744c6df4ca360d42)
  const amount = product?.price_in_pi
  const quantity = restoredPurchases?.purchases?.find((p) => p.productId === product?.slug)?.quantity ?? 0
  const purchased = quantity > 0
  const disabled = loading || purchased || !product || !sdk

  const handlePurchase = async () => {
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
        setMessage("تم الشراء بنجاح، شكراً لدعمك!")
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
    <div className="space-y-3 rounded-xl border border-primary/30 bg-primary/5 p-4">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/20">
          <SparkIcon width={20} height={20} className="text-primary" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-foreground">{product?.name ?? "Developer rewards"}</h3>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground text-pretty">
            {product?.description ??
              "ادعم تطوير IRAM VR للمساعدة في فتح مناطق أثرية ثلاثية الأبعاد وأصوات مكانية وألغاز بوابات تعاونية وقصص تاريخية حصرية داخل مدينة إرم."}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handlePurchase}
        disabled={disabled}
        className={cx(
          "iram-press flex w-full items-center justify-center gap-2 rounded-xl border border-primary/70 px-4 py-3.5",
          "bg-gradient-to-b from-card to-background text-sm font-bold text-primary",
          "shadow-lg shadow-primary/15 transition-[filter,opacity] hover:brightness-125",
          "disabled:cursor-not-allowed disabled:opacity-60",
        )}
      >
        {loading ? (
          <Spinner />
        ) : purchased ? (
          <CheckCircleIcon width={18} height={18} />
        ) : (
          <SparkIcon width={18} height={18} />
        )}
        <span>
          {purchased
            ? `${product?.name} (تم الشراء)`
            : `${product?.name ?? "Developer rewards"} · ${amount ?? "--"} Pi`}
        </span>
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
          {status === "success" ? (
            <CheckCircleIcon width={14} height={14} />
          ) : (
            <AlertIcon width={14} height={14} />
          )}
          {message}
        </p>
      )}
    </div>
  )
}
