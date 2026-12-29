"use client"

const IRAM_TOKENS = [
  {
    level: 1,
    image: "/tokens/token-level-1.jpg",
    title: "مُكتشف إرم",
    subtitle: "Level 1 • Explorer of Iram",
    description: "بداية الرحلة التاريخية وسبر أغوار مدينة إرم ذات العماد.",
    badge: "SBT-IRAM-L1",
  },
  {
    level: 2,
    image: "/tokens/token-level-2.jpg",
    title: "حارس الأعمدة",
    subtitle: "Level 2 • Guardian of the Pillars",
    description: "إتقان المعرفة المعمارية والتاريخية للأعمدة التي لم يُخلق مثلها في البلاد.",
    badge: "SBT-IRAM-L2",
  },
  {
    level: 3,
    image: "/tokens/token-level-3.jpg",
    title: "باحث الآثار والمخطوطات",
    subtitle: "Level 3 • Scholar of Codices & Artifacts",
    description: "تحليل المخطوطات والرموز والقطع الأثرية النادرة داخل المتحف.",
    badge: "SBT-IRAM-L3",
  },
  {
    level: 4,
    image: "/tokens/token-level-4.jpg",
    title: "حكيم الفجر",
    subtitle: "Level 4 • Sage of Al-Fajr",
    description: "الرتبة العليا: استخلاص العبرة والموعظة التاريخية والروحية من سورة الفجر.",
    badge: "SBT-IRAM-L4",
  },
]

export function IramTokensShowcase() {
  return (
    <section className="mt-6 space-y-4">
      <div className="text-center">
        <h3 className="text-lg font-bold text-amber-300">
          توكنات وشهادات إرم (NFT / SBT)
        </h3>
        <p className="text-xs text-slate-300/80">
          اجمع الأوسمة للترقي في المستويات واستخلاص العبرة من سورة الفجر
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {IRAM_TOKENS.map((token) => (
          <div
            key={token.level}
            className="flex flex-col items-center rounded-2xl border border-amber-500/25 bg-slate-900/60 p-3 text-center backdrop-blur-md shadow-lg"
          >
            <img
              src={token.image}
              alt={token.title}
              className="mb-2 h-24 w-24 rounded-full border border-amber-400/40 object-cover shadow-md"
            />
            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
              {token.badge}
            </span>
            <h4 className="mt-1.5 text-sm font-bold text-white">{token.title}</h4>
            <p className="text-[10px] text-amber-200/70">{token.subtitle}</p>
            <p className="mt-1 text-[11px] leading-snug text-slate-300/85">
              {token.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
