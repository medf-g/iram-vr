"use client";

import React, { useState } from "react";
import { ArtifactCard, ArtifactItem, ArtifactRarity } from "./artifact-card";
import { X, ShieldCheck, Lock, Sparkles } from "lucide-react";

const IRAM_ARTIFACTS: (ArtifactItem & { fullStory: string; impact: string })[] = [
  {
    id: "iram-astro-01",
    title: "لوح إرم الفلكي",
    subtitle: "لوح بازلت أسود منقوش بخط المسند القديم ومخططات فلكية دقيقة.",
    fullStory:
      "لوح حجري من البازلت الأسود عُثر عليه عند أطراف صحراء الأحقاف، منقوش بخط المسند القديم ومخططات فلكية دقيقة تُظهر حركة النجوم والبروج كما رصدها بناة إرم قبل آلاف السنين لتحديد مواسم المياه والعبور.",
    impact: "يمنح اللاعب أولى إحداثيات البوصلة الفلكية لبدء رحلة الاستكشاف.",
    rarity: "common",
    imageUrl: "/artifacts/report_4e24ed_4.jpg",
    sbtCode: "SBT-IRAM-ASTRO-01",
    owned: true,
  },
  {
    id: "iram-scroll-02",
    title: "مخطوطة رمال الأبعاد السبعة",
    subtitle: "رقّ جلدي قديم مشفّر يصف الممرات السرية تحت الكثبان الرملية.",
    fullStory:
      "رقّ جلدي قديم مشفر بخرائط هندسية دقيقة، يصف الممرات السرية السبعة الممتدة تحت الكثبان الرملية المؤدية لقلب المدينة المفقودة، مع نقوش تصف هندسة الري المعجزة للأعمدة.",
    impact: "تفتح للمستكشف خرائط الأنفاق والممرات الفرعية المخفية.",
    rarity: "rare",
    imageUrl: "/artifacts/b5e38df4.jpg",
    sbtCode: "SBT-IRAM-SCROLL-02",
    owned: false,
  },
  {
    id: "iram-key-vip01",
    title: "بلورة مفتاح البوابة النجمية",
    subtitle: "بلورة عقيق نادرة محاطة بحلقات برونزية فلكية ذاتية الدوران.",
    fullStory:
      "بلورة أثرية متبلورة من عقيق نادر ومحاطة بحلقات برونزية فلكية تدور حول نفسها ذاتياً. وفقاً للأساطير، كانت تُستخدم كأداة توجيه في قاعة العرش لفتح البوابة السماوية للمدينة.",
    impact: "تُعد المفتاح الأساسي لتفعيل بيئة الـ VR لمناطق الـ VIP والاستكشاف العميق.",
    rarity: "mythic",
    imageUrl: "/artifacts/1787730132793393623.jpg",
    sbtCode: "SBT-IRAM-KEY-VIP01",
    owned: false,
    vipOnly: true,
    pricePi: 0.05,
  },
  {
    id: "iram-codex-vip02",
    title: "مخطوطة شدّاد بن عاد - الرق المفقود",
    subtitle: "الكتاب المذهب الأعظم الذي يضم الأسرار المعمارية لأعمدة إرم.",
    fullStory:
      "الكتاب المذهب الأعظم المحفوظ في صندوق مرصع، يحتوي على الأسرار المعمارية والفلكية التي اعتمد عليها الملك شدّاد في تشييد أعمدة إرم، مصحوباً بتعويذات ورسومات هندسية لم تُعرض من قبل.",
    impact: "تمنح المستكشف وصولاً كاملاً لمكتبة الوثائق السرية والقطع الحصرية.",
    rarity: "mythic",
    imageUrl: "/artifacts/5b8d51-0-final.jpg",
    sbtCode: "SBT-IRAM-CODEX-VIP02",
    owned: false,
    vipOnly: true,
    pricePi: 0.05,
  },
];

interface MuseumShowcaseProps {
  onUnlockVip?: (artifact: ArtifactItem) => void;
}

export function MuseumShowcase({ onUnlockVip }: MuseumShowcaseProps) {
  const [filter, setFilter] = useState<"all" | ArtifactRarity>("all");
  const [selected, setSelected] = useState<
    (ArtifactItem & { fullStory: string; impact: string }) | null
  >(null);

  const filtered =
    filter === "all"
      ? IRAM_ARTIFACTS
      : IRAM_ARTIFACTS.filter((item) => item.rarity === filter);

  return (
    <section className="w-full space-y-5" dir="rtl">
      {/* ترويسة المعرض */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            متحف الآثار والمخطوطات
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            استكشف المقتنيات الموثّقة بشهادات SBT داخل عالم إرم
          </p>
        </div>

        {/* أزرار التصفية حسب الندرة */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            { id: "all", label: "الكل" },
            { id: "common", label: "عام" },
            { id: "rare", label: "نادر" },
            { id: "mythic", label: "VIP أسطوري" },
          ].map((btn) => (
            <button
              key={btn.id}
              onClick={() => setFilter(btn.id as "all" | ArtifactRarity)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition ${
                filter === btn.id
                  ? "bg-cyan-500/25 text-cyan-200 border-cyan-400/60"
                  : "bg-slate-900/60 text-slate-400 border-white/10 hover:text-white"
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* شبكة البطاقات */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filtered.map((item) => (
          <ArtifactCard
            key={item.id}
            artifact={item}
            onInspect={() => setSelected(item)}
            onUnlock={(a) => onUnlockVip?.(a)}
          />
        ))}
      </div>

      {/* نافذة المعاينة الكاملة للقطعة (Inspect Modal) */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="iram-glass-card iram-rarity-mythic max-w-md w-full p-5 relative border border-white/20">
            <button
              onClick={() => setSelected(null)}
              className="absolute top-3 left-3 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-full h-56 rounded-xl overflow-hidden mb-4 border border-white/10 bg-slate-950">
              {selected.imageUrl && (
                <img
                  src={selected.imageUrl}
                  alt={selected.title}
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-400/30">
                {selected.sbtCode}
              </span>
              {selected.owned && (
                <span className="flex items-center gap-1 text-xs text-emerald-400 font-medium">
                  <ShieldCheck className="w-4 h-4" /> مملوكة
                </span>
              )}
            </div>

            <h3 className="text-base font-bold text-white mb-2">
              {selected.title}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed mb-3">
              {selected.fullStory}
            </p>
            <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 mb-4">
              <p className="text-[11px] text-amber-300 font-medium">
                الأثر داخل اللعبة: {selected.impact}
              </p>
            </div>

            {selected.vipOnly && !selected.owned ? (
              <button
                onClick={() => {
                  onUnlockVip?.(selected);
                  setSelected(null);
                }}
                className="w-full py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-purple-600 text-slate-950 flex items-center justify-center gap-1.5"
              >
                <Lock className="w-3.5 h-3.5" />
                فتح منطقة VIP لامتلاك القطعة ({selected.pricePi} Pi)
              </button>
            ) : (
              <button
                onClick={() => setSelected(null)}
                className="w-full py-2.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/15"
              >
                إغلاق المعاينة
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
