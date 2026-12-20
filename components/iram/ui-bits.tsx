"use client"

import type { ButtonHTMLAttributes, ReactNode } from "react"
import { AvatarGlyph } from "./icons"
import type { AvatarSymbol, Tier } from "@/lib/iram/data"

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ")
}

type ButtonVariant = "gold" | "outline" | "ghost" | "silver" | "danger"

export function Button({
  variant = "gold",
  className,
  children,
  ...props
}: { variant?: ButtonVariant } & ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  const variants: Record<ButtonVariant, string> = {
    gold: "bg-primary text-primary-foreground hover:brightness-105 shadow-lg shadow-primary/20",
    silver: "bg-iram-silver text-iram-night hover:brightness-105",
    outline: "border border-border bg-card/60 text-foreground hover:bg-secondary",
    ghost: "text-foreground hover:bg-secondary",
    danger: "bg-destructive text-destructive-foreground hover:brightness-105",
  }
  return (
    <button
      className={cx(
        "iram-press inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold disabled:opacity-45 disabled:pointer-events-none",
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export function IconButton({
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button
      className={cx(
        "iram-press inline-flex items-center justify-center rounded-xl border border-border bg-card/60 text-foreground hover:bg-secondary h-11 w-11",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx("rounded-2xl border border-border bg-card p-4", className)}>{children}</div>
}

export function SectionTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cx("text-sm font-bold text-muted-foreground", className)}>{children}</h2>
}

const tierClasses: Record<Tier, { text: string; bg: string; ring: string }> = {
  basic: { text: "text-iram-basic", bg: "bg-iram-basic/15", ring: "ring-iram-basic/40" },
  intermediate: { text: "text-iram-intermediate", bg: "bg-iram-intermediate/15", ring: "ring-iram-intermediate/40" },
  advanced: { text: "text-iram-advanced", bg: "bg-iram-advanced/15", ring: "ring-iram-advanced/40" },
}
export function tierColor(tier: Tier) {
  return tierClasses[tier]
}

export function Pill({
  children,
  className,
  selected,
  onClick,
}: {
  children: ReactNode
  className?: string
  selected?: boolean
  onClick?: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={cx(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold border transition-colors",
        selected ? "border-primary bg-primary/15 text-primary" : "border-border bg-card/50 text-muted-foreground hover:bg-secondary",
        className,
      )}
    >
      {children}
    </button>
  )
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cx("iram-spin inline-block rounded-full border-2 border-current border-t-transparent", className)}
      style={{ width: 20, height: 20 }}
      aria-hidden
    />
  )
}

export function Avatar({
  hue,
  symbol,
  size = 44,
  ring = false,
  className,
}: {
  hue: number
  symbol: AvatarSymbol
  size?: number
  ring?: boolean
  className?: string
}) {
  return (
    <span
      className={cx("inline-flex items-center justify-center rounded-full shrink-0", ring && "ring-2 ring-primary/60", className)}
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 35% 30%, oklch(0.8 0.12 ${hue}), oklch(0.5 0.11 ${hue}))`,
        color: `oklch(0.22 0.05 ${hue})`,
      }}
    >
      <AvatarGlyph symbol={symbol} className="" />
    </span>
  )
}

export function EmptyState({ icon, text }: { icon?: ReactNode; text: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10 text-center text-muted-foreground">
      {icon && <div className="opacity-60">{icon}</div>}
      <p className="text-sm text-balance max-w-xs">{text}</p>
    </div>
  )
}

export const inputClass =
  "w-full rounded-xl border border-input bg-secondary/60 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/70 outline-none focus:ring-2 focus:ring-primary/50"
