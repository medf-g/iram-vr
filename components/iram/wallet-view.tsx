"use client"

import React, { useState } from "react"
import { useIram } from "@/contexts/iram-context"
import { Button, Pill, cx } from "./ui-bits"
import { CopyIcon, SendIcon, SparkIcon, ChainIcon, CheckCircleIcon } from "./icons"
import { DeveloperRewards } from "./developer-rewards"
import { SupportDevelopersButton } from "./support-developers"
import { VipZonesButton } from "./vip-zones-button"

export function WalletView() {
  const { t, wallet, rewardPi, syncBlockchain } = useIram()
  const [copied, setCopied] = useState(false)
  const [syncing, setSyncing] = useState(false)

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(wallet.walletAddress)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSync = () => {
    setSyncing(true)
    setTimeout(() => {
      syncBlockchain()
      setSyncing(false)
    }, 2000)
  }

  return (
    <div className="iram-safe-top min-h-[100dvh] bg-background pb-32">
      <div className="space-y-6 p-4">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-2xl font-bold text-primary">{t("wallet")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("walletAddress")}</p>
        </div>

        {/* Balance Card */}
        <div className="iram-hero rounded-2xl border border-primary/30 p-6 backdrop-blur">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm font-semibold text-muted-foreground">{t("piBalance")}</span>
            <div className="h-10 w-10 flex items-center justify-center rounded-full bg-primary/20">
              <SparkIcon width={20} height={20} className="text-primary" />
            </div>
          </div>
          <div className="mb-6">
            <div className="text-4xl font-bold text-primary tabular-nums">{wallet.piBalance}</div>
            <p className="mt-2 text-xs text-muted-foreground">π Network Coins</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-card/50 p-3 text-center">
              <div className="text-xs text-muted-foreground">{t("nftCollection")}</div>
              <div className="mt-1 text-lg font-bold text-accent">{wallet.nftCount}</div>
            </div>
            <div className="rounded-lg bg-card/50 p-3 text-center">
              <div className="text-xs text-muted-foreground">{t("transactions")}</div>
              <div className="mt-1 text-lg font-bold text-accent">{wallet.transactions.length}</div>
            </div>
          </div>
        </div>

        {/* Wallet Address */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-foreground">{t("walletAddress")}</label>
          <div className="flex items-center gap-2 rounded-xl border border-border bg-card/50 p-3">
            <code className="flex-1 break-all text-xs font-mono text-muted-foreground">{wallet.walletAddress}</code>
            <button
              onClick={handleCopyAddress}
              className="iram-press shrink-0 rounded-lg bg-primary/15 p-2 text-primary hover:bg-primary/25 transition-colors"
            >
              {copied ? <CheckCircleIcon width={18} height={18} /> : <CopyIcon width={18} height={18} />}
            </button>
          </div>
        </div>

        {/* VIP Zones */}
        <VipZonesButton />

        {/* Developer Rewards */}
        <div className="space-y-2">
          <h2 className="font-semibold text-foreground text-sm">{t("appStudio")}</h2>
          <DeveloperRewards />
          <SupportDevelopersButton />
        </div>

        {/* Blockchain Sync */}
        <div className="space-y-3 rounded-xl border border-border/50 bg-card/50 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ChainIcon width={20} height={20} className="text-accent" />
              <div>
                <div className="font-semibold text-foreground text-sm">{t("syncBlockchain")}</div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {wallet.blockchainSynced ? t("synced") : "Ready to sync"}
                </div>
              </div>
            </div>
            {wallet.blockchainSynced && <CheckCircleIcon width={20} height={20} className="text-primary" />}
          </div>
          {!syncing && (
            <Button
              variant="primary"
              size="sm"
              onClick={handleSync}
              className="w-full"
              disabled={wallet.blockchainSynced}
            >
              {wallet.blockchainSynced ? t("synced") : t("syncBlockchain")}
            </Button>
          )}
          {syncing && (
            <div className="flex items-center justify-center gap-2 py-2">
              <div className="iram-spin h-4 w-4 rounded-full border-2 border-primary border-t-transparent" />
              <span className="text-sm text-muted-foreground">{t("syncing")}</span>
            </div>
          )}
        </div>

        {/* Transaction History */}
        <div className="space-y-3">
          <h2 className="font-semibold text-foreground">{t("transactionHistory")}</h2>
          {wallet.transactions.length === 0 ? (
            <div className="rounded-xl border border-border/50 bg-card/50 p-8 text-center">
              <p className="text-sm text-muted-foreground">{t("noTransactions")}</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto iram-no-scrollbar">
              {wallet.transactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between rounded-lg border border-border/50 bg-card/50 p-3">
                  <div className="flex flex-1 items-start gap-3">
                    <div className="mt-1 h-8 w-8 flex items-center justify-center rounded-lg bg-primary/15">
                      {tx.type === "discovery_reward" && <SparkIcon width={16} height={16} className="text-primary" />}
                      {tx.type === "badge_reward" && <SendIcon width={16} height={16} className="text-primary" />}
                      {tx.type === "sent" && <SendIcon width={16} height={16} className="text-destructive" />}
                      {tx.type === "received" && <SendIcon width={16} height={16} className="text-primary" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm text-foreground iram-clamp-1">{tx.description.ar}</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {new Date(tx.timestamp).toLocaleDateString(undefined, {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </div>
                    </div>
                  </div>
                  <div className={cx("font-bold tabular-nums", tx.type === "sent" ? "text-destructive" : "text-primary")}>
                    {tx.type === "sent" ? "-" : "+"}
                    {tx.amount}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
