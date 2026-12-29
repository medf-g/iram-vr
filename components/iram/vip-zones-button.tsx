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
    const pi = (window as unknown as { Pi?: any }).Pi
    if (!pi) {
      setStatus("error")
      setMessage("يرجى فتح التطبيق داخل متصفح Pi Browser لإتمام الدفع")
      return
    }
    setLoading(true)
    setStatus("idle")
    setMessage("")
 try {
               setMessage("Authenticating with Pi...");
   const authTimeout = new Promise((_, reject) =>
     setTimeout(() => reject(new Error("Pi authenticate timeout — check App URL in Develop Portal")), 8000)
   );
   await Promise.race([
     pi.authenticate(["username", "payments"], () => {}),
     authTimeout,
   ]);
   setMessage("Opening Pi Wallet...");

      pi.createPayment(
        {


          amount: 0.05,
          memo: "Unlock VIP Zones - IRAM VR",
          metadata: { product: "vip_zones" },
        },
        {
          onReadyForServerApproval: async (paymentId: string) => {
            const res = await fetch("/api/payments/approve", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ paymentId }),
            })
            if (!res.ok) throw new Error("Approval failed")
          },
          onReadyForServerCompletion: async (paymentId: string, txid: string) => {
            const res = await fetch("/api/payments/complete", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ paymentId, txid }),
            })
            if (!res.ok) throw new Error("Completion failed")
            setJustUnlocked(true)
            saveKey(VIP_KEY, { unlocked: true })
            setStatus("success")
            setMessage("تم فتح مناطق VIP السرية بنجاح")
            setLoading(false)
          },
          onCancel: () => {
            setStatus("error")
            setMessage("تم إلغاء عملية الشراء")
            setLoading(false)
          },
                  onError: (err: any) => {
          setStatus("error")
          setMessage(err?.message || "حدث خطأ أثناء معالجة الشراء")
          setLoading(false)
        },
      }
    )
  } catch (err: any) {
    setStatus("error")
    setMessage(err?.message || "حدث خطأ أثناء معالجة الشراء")
    setLoading(false)
  }

    }
  
  
  return (
    <div className={cx("space-y-2", className)}>
      <button
        type="button"
        onClick={purchase}
        disabled={loading || unlocked}
        data-vip-unlock="true"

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
