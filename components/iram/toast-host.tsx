"use client"

import { useIram } from "@/contexts/iram-context"
import { AlertIcon } from "./icons"

export function ToastHost() {
  const { toasts } = useIram()
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[100] flex flex-col items-center gap-2 p-3 iram-safe-top">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="iram-toast-in pointer-events-auto max-w-xs rounded-full border border-border bg-card/95 px-4 py-2 text-sm text-foreground shadow-lg backdrop-blur"
        >
          {toast.text}
        </div>
      ))}
    </div>
  )
}

export function StorageBanner() {
  const { storageWarning, t } = useIram()
  if (!storageWarning) return null
  return (
    <div className="fixed inset-x-0 bottom-20 z-[90] flex justify-center px-4">
      <div className="iram-toast-in flex items-center gap-2 rounded-full border border-destructive/40 bg-destructive/15 px-4 py-2 text-xs text-destructive-foreground backdrop-blur">
        <AlertIcon width={15} height={15} />
        <span>{t("storageWarn")}</span>
      </div>
    </div>
  )
}
