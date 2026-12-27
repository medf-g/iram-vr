"use client";

import React from "react";
import { Lock, ShieldCheck, Sparkles, Eye } from "lucide-react";

export type ArtifactRarity = "common" | "rare" | "mythic";

export interface ArtifactItem {
  id: string;
  title: string;
  subtitle: string;
  rarity: ArtifactRarity;
  imageUrl?: string;
  sbtCode: string;
  owned: boolean;
  vipOnly?: boolean;
  pricePi?: number;
}

interface ArtifactCardProps {
  artifact: ArtifactItem;
  onInspect: (artifact: ArtifactItem) => void;
  onUnlock?: (artifact: ArtifactItem) => void;
}

const rarityConfig: Record<
  ArtifactRarity,
  { label: string; badgeClass: string; cardClass: string; glowText: string }
> = {
  common: {
    label: "Common Artifact",
    badgeClass: "bg-cyan-500/15 text-cyan-300 border-cyan-400/40",
    cardClass: "iram-rarity-common",
    glowText: "text-cyan-300",
  },
  rare: {
    label: "Rare Manuscript",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-400/40",
    cardClass: "iram-rarity-rare",
    glowText: "text-emerald-300",
  },
  mythic: {
    label: "Mythic VIP",
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-400/50",
    cardClass: "iram-rarity-mythic",
    glowText: "text-amber-300",
  },
};

export function ArtifactCard({ artifact, onInspect, onUnlock }: ArtifactCardProps) {
  const cfg = rarityConfig[artifact.rarity];

  return (
    <div className={`iram-glass-card ${cfg.cardClass} flex flex-col justify-between p-4`}>
      {/* شريط علوي: الندرة + حالة التوثيق */}
      <div className="flex items-center justify-between mb-3">
        <span
          className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full border ${cfg.badgeClass}`}
        >
          {cfg.label}
        </span>

        {artifact.owned ? (
          <span className="flex items-center gap-1 text-[11px] font-medium text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            SBT Owned
          </span>
        ) : artifact.vipOnly ? (
          <span className="flex items-center gap-1 text-[11px] font-medium text-amber-300">
            <Lock className="w-3.5 h-3.5" />
            VIP
          </span>
        ) : null}
      </div>

      {/* منطقة معاينة القطعة الأثرية */}
      <div
        onClick={() => onInspect(artifact)}
        className="relative w-full h-44 rounded-xl overflow-hidden mb-3 cursor-pointer group bg-slate-950/70 border border-white/10 flex items-center justify-center"
      >
        {artifact.imageUrl ? (
          <img
            src={artifact.imageUrl}
            alt={artifact.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-slate-400">
            <Sparkles className={`w-8 h-8 ${cfg.glowText} opacity-80`} />
            <span className="text-xs tracking-wide">3D Artifact Preview</span>
          </div>
        )}

        {/* طبقة شفافة للمعاينة */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent flex items-end justify-between p-2.5">
          <span className="text-[10px] font-mono text-slate-300 bg-black/50 px-2 py-0.5 rounded border border-white/10">
            {artifact.sbtCode}
          </span>
          <span className="flex items-center gap-1 text-[10px] text-white/80 bg-black/50 px-2 py-0.5 rounded border border-white/10">
            <Eye className="w-3 h-3" /> Inspect
          </span>
        </div>
      </div>

      {/* معلومات القطعة */}
      <div className="mb-3">
        <h3 className="text-sm font-bold text-white leading-snug mb-1">
          {artifact.title}
        </h3>
        <p className="text-xs text-slate-400 line-clamp-2">{artifact.subtitle}</p>
      </div>

      {/* زر الإجراء */}
      {artifact.owned ? (
        <button
          onClick={() => onInspect(artifact)}
          className="w-full py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/15 transition"
        >
          View in Collection
        </button>
      ) : artifact.vipOnly ? (
        <button
          onClick={() => (onUnlock ? onUnlock(artifact) : onInspect(artifact))}
          className="w-full py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-purple-600 hover:opacity-95 text-slate-950 shadow-lg transition flex items-center justify-center gap-1.5"
        >
          <Lock className="w-3.5 h-3.5" />
          Unlock {artifact.pricePi ? `(${artifact.pricePi} Pi)` : "VIP"}
        </button>
      ) : (
        <button
          onClick={() => onInspect(artifact)}
          className="w-full py-2 rounded-xl text-xs font-semibold bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-400/40 transition"
        >
          Explore Artifact
        </button>
      )}
    </div>
  );
}
