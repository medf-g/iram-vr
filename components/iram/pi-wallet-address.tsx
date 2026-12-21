"use client"

import React, { useCallback, useEffect, useState } from "react"
import { useIram } from "@/contexts/iram-context"
import { pi } from "@/lib/pi"
import { PI_NETWORK_CONFIG } from "@/lib/system-config"
import { CopyIcon, CheckCircleIcon } from "./icons"

const STELLAR_ADDRESS = /^G[A-Z2-7]{55}$/
const STORAGE_KEY = "pi-wallet"

type AuthResult = {
  user?: { username?: unknown; wallet_address?: unknown; walletAddress?: unknown }
}
type PiAuthenticate = (
  scopes: string[],
  onIncompletePaymentFound: (payment: unknown) => void,
) => Promise<AuthResult>

const COPY = {
  ar: {
    label: "عنوان محفظة Pi",
    connect: "Connect Pi Wallet",
    connecting: "جارٍ الاتصال...",
    notice:
      "لم يتم ربط محفظة Pi بعد. افتح التطبيق داخل متصفح Pi واضغط على الزر لعرض عنوان محفظتك الحقيقي.",
    connectedVia: "متصل عبر Pi Network",
    paymentsReady: "المدفوعات جاهزة",
    walletOptional:
      "عنوان المحفظة غير متاح في هذه البيئة، لكن حسابك متصل ويمكنك استخدام المدفوعات بشكل طبيعي.",
    verified: "موثّق",
    testnet: "Pi Testnet",
    mainnet: "Pi Mainnet",
    copy: "نسخ العنوان",
    copied: "تم النسخ",
  },
  en: {
    label: "Pi wallet address",
    connect: "Connect Pi Wallet",
    connecting: "Connecting...",
    notice:
      "No Pi wallet connected yet. Open the app in Pi Browser and tap the button to show your real wallet address.",
    connectedVia: "Connected via Pi Network",
    paymentsReady: "Payments ready",
    walletOptional:
      "The wallet address isn't available in this environment, but your account is connected and payments work normally.",
    verified: "Verified",
    testnet: "Pi Testnet",
    mainnet: "Pi Mainnet",
    copy: "Copy address",
    copied: "Copied",
  },
}

function readAddress(user: AuthResult["user"]): string | null {
  const raw = user?.wallet_address ?? user?.walletAddress
  return typeof raw === "string" && STELLAR_ADDRESS.test(raw) ? raw : null
}

function readUsername(user: AuthResult["user"]): string | null {
  const raw = user?.username
  return typeof raw === "string" && raw.length > 0 ? raw : null
}

export function PiWalletAddress() {
  const { lang } = useIram()
  const c = lang === "ar" ? COPY.ar : COPY.en
  const [address, setAddress] = useState<string | null>(null)
  const [username, setUsername] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [walletRestricted, setWalletRestricted] = useState(false)
  const [copied, setCopied] = useState(false)

  const network = PI_NETWORK_CONFIG.SANDBOX ? c.testnet : c.mainnet

  useEffect(() => {
    try {
      const name = (pi.auth.getUser() as { username?: unknown } | null)?.username
      if (typeof name === "string" && name.length > 0) setUsername(name)
    } catch {
      // Not signed in yet; the badge simply stays hidden.
    }

    let cancelled = false
    pi.userState
      .get(STORAGE_KEY)
      .then((record) => {
        const saved = (record?.blob as { address?: unknown } | undefined)?.address
        if (!cancelled && typeof saved === "string" && STELLAR_ADDRESS.test(saved)) {
          setAddress(saved)
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  const connect = useCallback(async () => {
    setBusy(true)
    setWalletRestricted(false)
    try {
      const authenticate = (window.Pi as unknown as { authenticate?: PiAuthenticate })?.authenticate
      if (typeof authenticate !== "function") throw new Error("unavailable")
      const result = await authenticate(["username", "payments", "wallet_address"], () => {})
      const name = readUsername(result?.user)
      if (name) setUsername(name)
      const found = readAddress(result?.user)
      if (!found) {
        setWalletRestricted(true)
        return
      }
      setAddress(found)
      pi.userState.set(STORAGE_KEY, { address: found }).catch(() => {})
    } catch {
      setWalletRestricted(true)
    } finally {
      setBusy(false)
    }
  }, [])

  const copy = async () => {
    if (!address) return
    try {
      await navigator.clipboard.writeText(address)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard can be blocked in sandboxed frames; the address stays visible for manual copy.
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-foreground">{c.label}</span>
        {address && (
          <span className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
            <CheckCircleIcon width={14} height={14} />
            {c.verified} · {network}
          </span>
        )}
      </div>

      {username && (
        <div
          role="status"
          className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400"
        >
          <CheckCircleIcon width={16} height={16} />
          <span dir="ltr">
            {c.connectedVia} (@{username})
          </span>
          <span className="text-emerald-400/80">
            · {network} · {c.paymentsReady}
          </span>
        </div>
      )}

      {address ? (
        <div className="flex items-center gap-2 rounded-xl border border-primary/30 bg-card/50 p-3">
          <code dir="ltr" className="flex-1 break-all text-xs font-mono text-foreground">
            {address}
          </code>
          <button
            type="button"
            onClick={copy}
            aria-label={copied ? c.copied : c.copy}
            className="iram-press shrink-0 rounded-lg bg-primary/15 p-2 text-primary transition-colors hover:bg-primary/25"
          >
            {copied ? <CheckCircleIcon width={18} height={18} /> : <CopyIcon width={18} height={18} />}
          </button>
        </div>
      ) : (
        <div className="space-y-3 rounded-xl border border-border bg-card/50 p-3">
          <p className="text-xs leading-relaxed text-muted-foreground">
            {walletRestricted && username ? c.walletOptional : c.notice}
          </p>
          <button
            type="button"
            onClick={connect}
            disabled={busy}
            className="iram-press w-full rounded-xl border border-primary/50 bg-gradient-to-b from-primary to-primary/70 px-4 py-3 text-sm font-bold text-primary-foreground shadow-md transition-opacity disabled:opacity-60"
          >
            {busy ? c.connecting : c.connect}
          </button>
        </div>
      )}
    </div>
  )
}
