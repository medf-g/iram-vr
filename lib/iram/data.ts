import type { Lang } from "./i18n"

// ---------- storage keys ----------
export const PROFILE_KEY = "iram.profile"
export const PREFS_KEY = "iram.prefs"
export const STATS_KEY = "iram.stats"
export const DISCOVERED_KEY = "iram.discovered"
export const SHOWCASE_KEY = "iram.showcase"
export const WALLET_KEY = "iram.wallet"

export const MAX_NAME = 24
export const MAX_JOURNEYS = 30
export const MAX_PLAYERS = 4

// ---------- types ----------
export type ViewId = "home" | "showcase" | "wallet" | "profile" | "settings"
export type Category = "history" | "myth" | "architecture" | "daily" | "culture"
export type Tier = "basic" | "intermediate" | "advanced"
export type AvatarSymbol = "falcon" | "pillar" | "sun" | "moon" | "palm" | "flame"
export type CreationType = "pattern" | "discovery" | "architecture"

export interface Localized {
  ar: string
  en: string
  fr: string
  zh: string
  es: string
}

export interface Discovery {
  id: string
  category: Category
  tier: Tier
  title: Localized
  body: Localized
}

export interface Profile {
  name: string
  hue: number
  symbol: AvatarSymbol
  onboarded: boolean
}

export interface Prefs {
  lang: Lang
  sound: boolean
}

export interface JourneyRecord {
  id: string
  code: string
  at: number
  discovered: number
  seconds: number
  players: number
}

export interface Stats {
  journeys: JourneyRecord[]
  totalSeconds: number
  badges: string[]
}

export interface BadgeDef {
  id: string
  label: Localized
  desc: Localized
}

export interface Toast {
  id: string
  text: string
}

export interface CreatorProfile {
  id: string
  name: string
  hue: number
  symbol: AvatarSymbol
  bio: Localized
}

export interface CommunityCreation {
  id: string
  type: CreationType
  creatorId: string
  creatorName: string
  creatorHue: number
  title: Localized
  desc: Localized
  likes: number
  createdAt: number
}

export interface UserShowcaseState {
  liked: string[]
  saved: string[]
}

export type TransactionType = "discovery_reward" | "badge_reward" | "achievement" | "sent" | "received"
export type TransactionStatus = "completed" | "pending"

export interface Transaction {
  id: string
  type: TransactionType
  status: TransactionStatus
  amount: number
  description: Localized
  timestamp: number
  relatedId?: string
}

export interface WalletState {
  piBalance: number
  nftCount: number
  transactions: Transaction[]
  walletAddress: string
  blockchainSynced: boolean
  lastSyncAt: number
}

// ---------- avatar options ----------
export const AVATAR_HUES = [42, 28, 92, 205, 260, 340, 12, 160]
export const AVATAR_SYMBOLS: AvatarSymbol[] = ["falcon", "pillar", "sun", "moon", "palm", "flame"]

// ---------- badges ----------
export const BADGES: BadgeDef[] = [
  {
    id: "first_journey",
    label: { ar: "أول رحلة", en: "First Journey", fr: "Premier Voyage", zh: "首次旅程", es: "Primer Viaje" },
    desc: { ar: "أكملت جولتك الأولى", en: "Completed your first tour", fr: "Première visite terminée", zh: "完成首次旅程", es: "Primera visita completada" },
  },
  {
    id: "explorer",
    label: { ar: "مستكشف", en: "Explorer", fr: "Explorateur", zh: "探索者", es: "Explorador" },
    desc: { ar: "اكتشفت 10 معلومات", en: "Discovered 10 facts", fr: "10 découvertes", zh: "发现10条知识", es: "10 descubrimientos" },
  },
  {
    id: "loremaster",
    label: { ar: "حافظ الأسرار", en: "Lore Master", fr: "Maître du Savoir", zh: "秘史大师", es: "Maestro del Saber" },
    desc: { ar: "كشفت معلومة نادرة", en: "Revealed a rare fact", fr: "Un savoir rare révélé", zh: "揭示稀有知识", es: "Reveló un saber raro" },
  },
  {
    id: "cartographer",
    label: { ar: "رسّام المدن", en: "Cartographer", fr: "Cartographe", zh: "制图师", es: "Cartógrafo" },
    desc: { ar: "أكملت مدينة بنسبة 100%", en: "Fully mapped a city", fr: "Cité cartographiée à 100%", zh: "完整测绘一座城", es: "Ciudad mapeada al 100%" },
  },
  {
    id: "wanderer",
    label: { ar: "الرحّالة", en: "Wanderer", fr: "Vagabond", zh: "漫游者", es: "Errante" },
    desc: { ar: "أتممت 5 رحلات", en: "Completed 5 journeys", fr: "5 voyages terminés", zh: "完成5次旅程", es: "5 viajes completados" },
  },
  {
    id: "chronicler",
    label: { ar: "المؤرّخ", en: "Chronicler", fr: "Chroniqueur", zh: "编年史家", es: "Cronista" },
    desc: { ar: "اكتشفت كل المعارف", en: "Discovered all knowledge", fr: "Tout le savoir découvert", zh: "发现全部知识", es: "Descubrió todo el saber" },
  },
]
export const BADGE_IDS = new Set(BADGES.map((b) => b.id))

// ---------- discovery content ----------
export const DISCOVERIES: Discovery[] = [
  {
    id: "origins",
    category: "history",
    tier: "basic",
    title: { ar: "قوم عاد", en: "The People of 'Ad", fr: "Le Peuple de 'Ad", zh: "阿德人", es: "El Pueblo de 'Ad" },
    body: {
      ar: "بنى قوم عاد مدينة إرم في جنوب الجزيرة العربية، واشتهروا بقوتهم وبراعتهم في نحت الأعمدة العملاقة.",
      en: "The people of 'Ad built Iram in southern Arabia, renowned for their strength and mastery of carving giant pillars.",
      fr: "Le peuple de 'Ad bâtit Iram dans le sud de l'Arabie, réputé pour sa force et son art de tailler des piliers géants.",
      zh: "阿德人在阿拉伯南部建造了伊拉姆，以其力量和雕刻巨柱的技艺闻名。",
      es: "El pueblo de 'Ad construyó Iram en el sur de Arabia, célebre por su fuerza y su maestría tallando pilares gigantes.",
    },
  },
  {
    id: "pillars",
    category: "architecture",
    tier: "basic",
    title: { ar: "ذات العماد", en: "Of the Pillars", fr: "Aux Piliers", zh: "千柱之城", es: "De los Pilares" },
    body: {
      ar: "سُمّيت إرم «ذات العماد» لأعمدتها الشاهقة التي لم يُبنَ مثلها في البلاد، وكانت تحمل قصوراً معلّقة.",
      en: "Iram was called 'of the Pillars' for its towering columns unmatched in the land, holding up lofty palaces.",
      fr: "Iram fut nommée « aux Piliers » pour ses colonnes imposantes, uniques dans le pays, soutenant de hauts palais.",
      zh: "伊拉姆被称为「千柱之城」，因其高耸无双的立柱支撑着崇高的宫殿。",
      es: "Iram fue llamada «de los Pilares» por sus columnas imponentes, sin igual en la tierra, que sostenían altos palacios.",
    },
  },
  {
    id: "sands",
    category: "history",
    tier: "basic",
    title: { ar: "الربع الخالي", en: "The Empty Quarter", fr: "Le Rub' al-Khali", zh: "鲁卜哈利沙漠", es: "El Cuarto Vacío" },
    body: {
      ar: "يُعتقد أن إرم دُفنت تحت رمال الربع الخالي، أكبر صحراء رملية متصلة في العالم.",
      en: "Iram is thought to lie buried beneath the Rub' al-Khali, the largest continuous sand desert on Earth.",
      fr: "On pense qu'Iram repose sous le Rub' al-Khali, le plus vaste désert de sable continu du monde.",
      zh: "据信伊拉姆埋藏于鲁卜哈利之下，那是地球上最大的连续沙漠。",
      es: "Se cree que Iram yace bajo el Rub' al-Khali, el mayor desierto de arena continuo del mundo.",
    },
  },
  {
    id: "gardens",
    category: "daily",
    tier: "basic",
    title: { ar: "الجنائن", en: "The Gardens", fr: "Les Jardins", zh: "花园", es: "Los Jardines" },
    body: {
      ar: "وصفت الروايات جنائن إرم الغنّاء بأشجارها وأنهارها، كأنها جنة على الأرض بناها البشر.",
      en: "Legends describe Iram's lush gardens of trees and streams, a paradise on earth made by human hands.",
      fr: "Les récits décrivent les jardins luxuriants d'Iram, arbres et ruisseaux, un paradis terrestre bâti de main d'homme.",
      zh: "传说描绘伊拉姆繁茂的花园、林木与溪流，宛如人手所造的人间乐园。",
      es: "Las leyendas describen los frondosos jardines de Iram, con árboles y arroyos, un paraíso terrenal hecho por manos humanas.",
    },
  },
  {
    id: "trade",
    category: "daily",
    tier: "intermediate",
    title: { ar: "طرق القوافل", en: "Caravan Roads", fr: "Routes des Caravanes", zh: "商队之路", es: "Rutas de Caravanas" },
    body: {
      ar: "ازدهرت إرم على تجارة اللبان والمرّ، فمرّت بها القوافل حاملةً البخور نحو حضارات بعيدة.",
      en: "Iram thrived on the frankincense and myrrh trade; caravans passed through carrying incense to distant civilizations.",
      fr: "Iram prospéra grâce au commerce de l'encens et de la myrrhe ; les caravanes y transportaient l'encens vers de lointaines civilisations.",
      zh: "伊拉姆因乳香与没药贸易而繁荣，商队带着香料通往遥远的文明。",
      es: "Iram prosperó con el comercio de incienso y mirra; las caravanas llevaban incienso a civilizaciones lejanas.",
    },
  },
  {
    id: "inscriptions",
    category: "culture",
    tier: "intermediate",
    title: { ar: "النقوش", en: "The Inscriptions", fr: "Les Inscriptions", zh: "铭文", es: "Las Inscripciones" },
    body: {
      ar: "زُيّنت الجدران بنقوش خطّ المسند الجنوبي، تروي أمجاد الملوك وأخبار الآلهة القديمة.",
      en: "Walls were adorned with South Arabian Musnad script, telling of kings' glories and the old gods.",
      fr: "Les murs étaient ornés d'inscriptions en écriture sudarabique musnad, contant la gloire des rois et les anciens dieux.",
      zh: "墙壁饰以南阿拉伯穆斯纳德文字，讲述君王的荣光与古老诸神。",
      es: "Los muros lucían escritura musnad surarábiga, contando las glorias de los reyes y los antiguos dioses.",
    },
  },
  {
    id: "irrigation",
    category: "architecture",
    tier: "intermediate",
    title: { ar: "قنوات المياه", en: "Water Channels", fr: "Canaux d'Eau", zh: "水渠", es: "Canales de Agua" },
    body: {
      ar: "شقّ المهندسون قنواتٍ دقيقة تنقل مياه العيون إلى القصور والبساتين وسط الصحراء القاحلة.",
      en: "Engineers cut precise channels carrying spring water to palaces and orchards in the arid desert.",
      fr: "Les ingénieurs creusèrent des canaux précis amenant l'eau de source aux palais et vergers du désert aride.",
      zh: "工程师开凿精密水渠，将泉水引至干旱沙漠中的宫殿与果园。",
      es: "Los ingenieros abrieron canales precisos que llevaban agua de manantial a palacios y huertos en el desierto árido.",
    },
  },
  {
    id: "shaddad",
    category: "myth",
    tier: "intermediate",
    title: { ar: "الملك شدّاد", en: "King Shaddad", fr: "Le Roi Shaddad", zh: "沙达德王", es: "El Rey Shaddad" },
    body: {
      ar: "يروى أن الملك شدّاد بن عاد أراد أن يبني جنّة تضاهي الموعودة، فأمر بتشييد إرم من الذهب والفضة.",
      en: "It is told that King Shaddad ibn 'Ad sought to build a paradise to rival the promised one, raising Iram of gold and silver.",
      fr: "On raconte que le roi Shaddad ibn 'Ad voulut bâtir un paradis rivalisant avec celui promis, érigeant Iram d'or et d'argent.",
      zh: "相传沙达德·本·阿德欲建造一座媲美应许乐园的天堂，以金银筑起伊拉姆。",
      es: "Se cuenta que el rey Shaddad ibn 'Ad quiso construir un paraíso que rivalizara con el prometido, alzando Iram de oro y plata.",
    },
  },
  {
    id: "astronomy",
    category: "culture",
    tier: "advanced",
    title: { ar: "علم النجوم", en: "Star Lore", fr: "Science des Étoiles", zh: "星象之学", es: "Saber de las Estrellas" },
    body: {
      ar: "رصد كهنة إرم النجوم من أبراج عالية، ونظّموا المواسم والقوافل وفق حركة الأفلاك في سماء الصحراء الصافية.",
      en: "Iram's priests watched the stars from high towers, timing seasons and caravans by the turning heavens over the clear desert sky.",
      fr: "Les prêtres d'Iram observaient les étoiles depuis de hautes tours, réglant saisons et caravanes sur la course des cieux au-dessus du désert.",
      zh: "伊拉姆的祭司在高塔上观星，依据清澈沙漠夜空中天体的运行来安排季节与商队。",
      es: "Los sacerdotes de Iram observaban las estrellas desde altas torres, midiendo estaciones y caravanas por el girar del cielo del desierto.",
    },
  },
  {
    id: "downfall",
    category: "history",
    tier: "advanced",
    title: { ar: "زوال المدينة", en: "The Downfall", fr: "La Chute", zh: "城市的覆灭", es: "La Caída" },
    body: {
      ar: "تقول النصوص إن العاصفة الصرصر عصفت بقوم عاد بعد طغيانهم، فطُمرت إرم وضاع أثرها بين الكثبان.",
      en: "Texts say a roaring wind struck the arrogant people of 'Ad, and Iram was buried, its traces lost among the dunes.",
      fr: "Les textes disent qu'un vent rugissant frappa le peuple orgueilleux de 'Ad, et Iram fut ensevelie, ses traces perdues dans les dunes.",
      zh: "典籍记载，怒吼的狂风降临傲慢的阿德人，伊拉姆被掩埋，踪迹湮没于沙丘之间。",
      es: "Los textos dicen que un viento rugiente azotó al soberbio pueblo de 'Ad, e Iram quedó sepultada, sus huellas perdidas entre las dunas.",
    },
  },
  {
    id: "throne",
    category: "myth",
    tier: "advanced",
    title: { ar: "قاعة العرش", en: "The Throne Hall", fr: "La Salle du Trône", zh: "王座大厅", es: "El Salón del Trono" },
    body: {
      ar: "يُحكى أن في قلب إرم قاعة عرشٍ سقفها مرصّع باللؤلؤ، تعكس ضوء المصابيح فتبدو كسماءٍ من نجوم.",
      en: "It is said the heart of Iram held a throne hall roofed with pearls, reflecting lamplight like a sky of stars.",
      fr: "On dit qu'au cœur d'Iram se trouvait une salle du trône au plafond incrusté de perles, reflétant la lumière comme un ciel étoilé.",
      zh: "相传伊拉姆中心有一座王座大厅，顶饰珍珠，映照灯火宛如星空。",
      es: "Se dice que en el corazón de Iram había un salón del trono con techo de perlas que reflejaba la luz como un cielo estrellado.",
    },
  },
  {
    id: "rediscovery",
    category: "history",
    tier: "advanced",
    title: { ar: "البحث الحديث", en: "Modern Search", fr: "Recherche Moderne", zh: "现代探寻", es: "Búsqueda Moderna" },
    body: {
      ar: "في القرن العشرين، استعان الباحثون بصور الأقمار الصناعية لتتبّع طرق القوافل القديمة بحثاً عن إرم المفقودة.",
      en: "In the 20th century, researchers used satellite imagery to trace ancient caravan routes in search of lost Iram.",
      fr: "Au XXe siècle, les chercheurs utilisèrent l'imagerie satellite pour suivre d'anciennes routes caravanières à la recherche d'Iram.",
      zh: "二十世纪，研究者借助卫星影像追踪古代商道，寻找失落的伊拉姆。",
      es: "En el siglo XX, los investigadores usaron imágenes satelitales para rastrear rutas de caravanas en busca de la Iram perdida.",
    },
  },
  {
    id: "craft",
    category: "culture",
    tier: "basic",
    title: { ar: "الحرف والصناعة", en: "Crafts", fr: "Artisanat", zh: "工艺", es: "Artesanía" },
    body: {
      ar: "برع أهل إرم في صياغة المعادن ونحت الحجر وصناعة الفخار المزخرف بالألوان الترابية.",
      en: "The people of Iram excelled at metalwork, stone carving, and pottery decorated in earthen colors.",
      fr: "Les habitants d'Iram excellaient en orfèvrerie, sculpture sur pierre et poterie aux couleurs de terre.",
      zh: "伊拉姆人精于金工、石雕以及以土色装饰的陶器。",
      es: "La gente de Iram destacó en la metalistería, la talla en piedra y la cerámica decorada con colores terrosos.",
    },
  },
  {
    id: "market",
    category: "daily",
    tier: "intermediate",
    title: { ar: "السوق", en: "The Great Souk", fr: "Le Grand Souk", zh: "大集市", es: "El Gran Zoco" },
    body: {
      ar: "امتلأ سوق إلى بالباعة من كل الأمم، يتبادلون البخور والحرير والأحجار الكريمة تحت ظلال الأعمدة.",
      en: "Iram's souk teemed with merchants from every nation, trading incense, silk, and gems in the shade of the pillars.",
      fr: "Le souk d'Iram grouillait de marchands de toutes nations, échangeant encens, soie et pierres précieuses à l'ombre des piliers.",
      zh: "伊拉姆集市汇聚各国商人，在立柱的荫影下交易香料、丝绸与宝石。",
      es: "El zoco de Iram bullía de mercaderes de toda nación, intercambiando incienso, seda y gemas a la sombra de los pilares.",
    },
  },
]
export const DISCOVERY_IDS = new Set(DISCOVERIES.map((d) => d.id))
export const DISCOVERY_MAP: Record<string, Discovery> = Object.fromEntries(DISCOVERIES.map((d) => [d.id, d]))
export const TOTAL_DISCOVERIES = DISCOVERIES.length

export function discoveriesByTier(tier: Tier): Discovery[] {
  return DISCOVERIES.filter((d) => d.tier === tier)
}

// ---------- simulated companions ----------
export const COMPANION_NAMES = ["Layla", "Zayd", "Noor", "Salim", "Rania", "Karim", "Huda", "Faris"]
export const COMPANION_HUES = [205, 340, 160, 92, 260, 28]

// ---------- rng + procedural generation ----------
export function hashStr(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export type StructKind = "palace" | "room" | "pillar" | "plaza" | "arch"

export interface Structure {
  kind: StructKind
  x: number
  y: number
  w: number
  h: number
  hue: number
}

export interface Marker {
  x: number
  y: number
  tier: Tier
  found: boolean
  discoveryId: string | null
}

export interface CityLayout {
  seed: number
  size: number
  structures: Structure[]
  markers: Marker[]
}

export function makeTourCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  let out = ""
  for (let i = 0; i < 5; i++) out += chars[Math.floor(Math.random() * chars.length)]
  return out
}

// Procedurally generate a unique city layout from a seed string.
export function generateCity(seedStr: string): CityLayout {
  const seed = hashStr(seedStr)
  const rng = mulberry32(seed)
  const size = 2000
  const structures: Structure[] = []
  const cx = size / 2
  const cy = size / 2

  // central plaza
  structures.push({ kind: "plaza", x: cx - 220, y: cy - 220, w: 440, h: 440, hue: 44 })

  // ring of pillars around plaza
  const pillarCount = 10 + Math.floor(rng() * 8)
  for (let i = 0; i < pillarCount; i++) {
    const ang = (i / pillarCount) * Math.PI * 2 + rng() * 0.2
    const r = 300 + rng() * 40
    structures.push({
      kind: "pillar",
      x: cx + Math.cos(ang) * r - 22,
      y: cy + Math.sin(ang) * r - 22,
      w: 44,
      h: 44,
      hue: 40 + rng() * 12,
    })
  }

  // palaces and rooms scattered in rings
  const blockCount = 26 + Math.floor(rng() * 12)
  for (let i = 0; i < blockCount; i++) {
    const ang = rng() * Math.PI * 2
    const r = 420 + rng() * (size / 2 - 520)
    const kind: StructKind = rng() < 0.45 ? "palace" : rng() < 0.75 ? "room" : "arch"
    const w = kind === "palace" ? 160 + rng() * 120 : kind === "arch" ? 90 + rng() * 40 : 90 + rng() * 80
    const h = kind === "palace" ? 160 + rng() * 120 : kind === "arch" ? 40 + rng() * 20 : 90 + rng() * 80
    structures.push({
      kind,
      x: cx + Math.cos(ang) * r - w / 2,
      y: cy + Math.sin(ang) * r - h / 2,
      w,
      h,
      hue: 36 + rng() * 20,
    })
  }

  // discovery markers: 10-13, tier by distance from centre
  const markerCount = 10 + Math.floor(rng() * 4)
  const markers: Marker[] = []
  for (let i = 0; i < markerCount; i++) {
    const ang = rng() * Math.PI * 2
    const r = 260 + rng() * (size / 2 - 340)
    const dist = r / (size / 2)
    const tier: Tier = dist > 0.72 ? "advanced" : dist > 0.45 ? "intermediate" : "basic"
    markers.push({
      x: cx + Math.cos(ang) * r,
      y: cy + Math.sin(ang) * r,
      tier,
      found: false,
      discoveryId: null,
    })
  }

  return { seed, size, structures, markers }
}

// ---------- helpers ----------
export function uid(): string {
  return Math.random().toString(36).slice(2, 10)
}

export function clampNum(v: unknown, min: number, max: number, fallback: number): number {
  const n = typeof v === "number" && Number.isFinite(v) ? v : fallback
  return Math.min(max, Math.max(min, n))
}

export function cleanStr(v: unknown, max: number): string {
  if (typeof v !== "string") return ""
  return v.replace(/[<>]/g, "").slice(0, max)
}

export function formatDuration(totalSeconds: number, lang: Lang): string {
  const s = Math.max(0, Math.floor(totalSeconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  if (h > 0) return `${h}h ${m}m`
  if (m > 0) return `${m}m ${sec}s`
  return `${sec}s`
}

export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds))
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${sec.toString().padStart(2, "0")}`
}

export function formatDate(ts: number, lang: Lang): string {
  try {
    const locale = lang === "ar" ? "ar" : lang === "zh" ? "zh-CN" : lang
    return new Date(ts).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" })
  } catch {
    return new Date(ts).toISOString().slice(0, 10)
  }
}

// ---------- defaults + sanitizers (treat stored blobs as untrusted) ----------
export const DEFAULT_PROFILE: Profile = { name: "", hue: 42, symbol: "falcon", onboarded: false }
export const DEFAULT_PREFS: Prefs = { lang: "ar", sound: true }
export const DEFAULT_STATS: Stats = { journeys: [], totalSeconds: 0, badges: [] }

const SYMBOL_SET = new Set<AvatarSymbol>(AVATAR_SYMBOLS)

export function sanitizeProfile(blob: unknown): Profile {
  const b = (blob ?? {}) as Record<string, unknown>
  const symbol = SYMBOL_SET.has(b.symbol as AvatarSymbol) ? (b.symbol as AvatarSymbol) : "falcon"
  return {
    name: cleanStr(b.name, MAX_NAME),
    hue: clampNum(b.hue, 0, 360, 42),
    symbol,
    onboarded: b.onboarded === true,
  }
}
export function profileToBlob(p: Profile): Record<string, unknown> {
  return { name: p.name, hue: p.hue, symbol: p.symbol, onboarded: p.onboarded }
}

export function sanitizePrefs(blob: unknown): Prefs {
  const b = (blob ?? {}) as Record<string, unknown>
  const langOk = ["ar", "en", "fr", "zh", "es"].includes(b.lang as string)
  return {
    lang: langOk ? (b.lang as Lang) : "ar",
    sound: b.sound !== false,
  }
}
export function prefsToBlob(p: Prefs): Record<string, unknown> {
  return { lang: p.lang, sound: p.sound }
}

export function sanitizeShowcaseState(blob: unknown): UserShowcaseState {
  const b = (blob ?? {}) as Record<string, unknown>
  const rawLiked = Array.isArray(b.liked) ? b.liked : []
  const rawSaved = Array.isArray(b.saved) ? b.saved : []
  return {
    liked: rawLiked.filter((id) => typeof id === "string").map((id) => cleanStr(id, 32)),
    saved: rawSaved.filter((id) => typeof id === "string").map((id) => cleanStr(id, 32)),
  }
}

export function showcaseStateToBlob(s: UserShowcaseState): Record<string, unknown> {
  return { liked: s.liked, saved: s.saved }
}

export function sanitizeWallet(blob: unknown): WalletState {
  const b = (blob ?? {}) as Record<string, unknown>
  const rawTx = Array.isArray(b.transactions) ? b.transactions : []
  const transactions: Transaction[] = rawTx.slice(0, 200).map((t) => {
    const tx = (t ?? {}) as Record<string, unknown>
    return {
      id: cleanStr(tx.id, 32) || uid(),
      type: (["discovery_reward", "badge_reward", "achievement", "sent", "received"].includes(tx.type as string) ? tx.type : "discovery_reward") as TransactionType,
      status: (["completed", "pending"].includes(tx.status as string) ? tx.status : "completed") as TransactionStatus,
      amount: clampNum(tx.amount, 0, 1e6, 0),
      description: (tx.description as Localized) || { ar: "", en: "", fr: "", zh: "", es: "" },
      timestamp: clampNum(tx.timestamp, 0, Number.MAX_SAFE_INTEGER, Date.now()),
      relatedId: typeof tx.relatedId === "string" ? cleanStr(tx.relatedId, 32) : undefined,
    }
  })
  const addr = cleanStr(b.walletAddress, 48) || generateWalletAddress()
  return {
    piBalance: clampNum(b.piBalance, 0, 1e9, 0),
    nftCount: clampNum(b.nftCount, 0, 10000, 0),
    transactions,
    walletAddress: addr,
    blockchainSynced: typeof b.blockchainSynced === "boolean" ? b.blockchainSynced : false,
    lastSyncAt: clampNum(b.lastSyncAt, 0, Number.MAX_SAFE_INTEGER, 0),
  }
}

export function walletToBlob(w: WalletState): Record<string, unknown> {
  return {
    piBalance: w.piBalance,
    nftCount: w.nftCount,
    transactions: w.transactions,
    walletAddress: w.walletAddress,
    blockchainSynced: w.blockchainSynced,
    lastSyncAt: w.lastSyncAt,
  }
}

// ---------- wallet defaults ----------
export function generateWalletAddress(): string {
  return "0x" + Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join("")
}

export const DEFAULT_WALLET: WalletState = {
  piBalance: 0,
  nftCount: 0,
  transactions: [],
  walletAddress: generateWalletAddress(),
  blockchainSynced: false,
  lastSyncAt: 0,
}

// ---------- community seed data ----------
export const SEED_CREATIONS: CommunityCreation[] = [
  {
    id: "creation_1",
    type: "pattern",
    creatorId: "creator_1",
    creatorName: "أحمد المعماري",
    creatorHue: 205,
    title: {
      ar: "نمط الأعمدة المتناظرة",
      en: "Symmetric Pillar Pattern",
      fr: "Motif de Piliers Symétriques",
      zh: "对称柱式",
      es: "Patrón de Pilares Simétricos",
    },
    desc: {
      ar: "تصميم إجرائي يولد أعمدة بنسب ذهبية متناظرة حول القاعات المركزية",
      en: "Procedural design generating pillars in golden ratio symmetry around central halls",
      fr: "Conception procédurale générant des piliers en symétrie de proportion d'or autour de halls centraux",
      zh: "程序化设计，在中央大厅周围以黄金比例对称生成柱子",
      es: "Diseño procedimental que genera pilares en simetría de proporción áurea alrededor de salas centrales",
    },
    likes: 47,
    createdAt: Date.now() - 86400000 * 5,
  },
  {
    id: "creation_2",
    type: "discovery",
    creatorId: "creator_2",
    creatorName: "ليلى المؤرخة",
    creatorHue: 340,
    title: {
      ar: "حكايات السوق القديم",
      en: "Tales of the Ancient Souk",
      fr: "Contes du Vieux Souk",
      zh: "古集市的故事",
      es: "Cuentos del Souk Antiguo",
    },
    desc: {
      ar: "مجموعة اكتشافات تروي قصص التجار والحرفيين في أسواق إرم",
      en: "Collection of discoveries narrating merchant and craftsperson stories in Iram's markets",
      fr: "Collection de découvertes racontant les histoires des marchands et artisans du marché d'Iram",
      zh: "发现合集，讲述伊拉姆市场中商人和工匠的故事",
      es: "Colección de descubrimientos que narran historias de comerciantes y artesanos en los mercados de Iram",
    },
    likes: 62,
    createdAt: Date.now() - 86400000 * 3,
  },
  {
    id: "creation_3",
    type: "architecture",
    creatorId: "creator_3",
    creatorName: "محمد البناء",
    creatorHue: 92,
    title: {
      ar: "قصور الفناء المفتوح",
      en: "Open Courtyard Palaces",
      fr: "Palais à Cour Ouverte",
      zh: "开放庭院宫殿",
      es: "Palacios de Patio Abierto",
    },
    desc: {
      ar: "معمار تقليدي يبني القصور حول فنايات مركزية بنوافير وظلال",
      en: "Traditional architecture building palaces around central courtyards with fountains and shade",
      fr: "Architecture traditionnelle construisant des palais autour de cours centrales avec fontaines et ombre",
      zh: "传统建筑风格，在中央庭院周围建造宫殿，配有喷泉和阴影",
      es: "Arquitectura tradicional que construye palacios alrededor de patios centrales con fuentes y sombra",
    },
    likes: 55,
    createdAt: Date.now() - 86400000 * 2,
  },
]

export function sanitizeStats(blob: unknown): Stats {
  const b = (blob ?? {}) as Record<string, unknown>
  const rawJ = Array.isArray(b.journeys) ? b.journeys : []
  const journeys: JourneyRecord[] = rawJ.slice(0, MAX_JOURNEYS).map((j) => {
    const r = (j ?? {}) as Record<string, unknown>
    return {
      id: cleanStr(r.id, 16) || uid(),
      code: cleanStr(r.code, 8),
      at: clampNum(r.at, 0, Number.MAX_SAFE_INTEGER, Date.now()),
      discovered: clampNum(r.discovered, 0, 999, 0),
      seconds: clampNum(r.seconds, 0, 1e7, 0),
      players: clampNum(r.players, 1, MAX_PLAYERS, 1),
    }
  })
  const rawB = Array.isArray(b.badges) ? b.badges : []
  const badges = rawB.filter((x) => typeof x === "string" && BADGE_IDS.has(x)).slice(0, 32) as string[]
  return {
    journeys,
    totalSeconds: clampNum(b.totalSeconds, 0, 1e9, 0),
    badges: Array.from(new Set(badges)),
  }
}
export function statsToBlob(s: Stats): Record<string, unknown> {
  return { journeys: s.journeys, totalSeconds: s.totalSeconds, badges: s.badges }
}

export function sanitizeDiscovered(blob: unknown): string[] {
  const b = (blob ?? {}) as Record<string, unknown>
  const raw = Array.isArray(b.ids) ? b.ids : []
  const ids = raw.filter((x) => typeof x === "string" && DISCOVERY_IDS.has(x)) as string[]
  return Array.from(new Set(ids)).slice(0, TOTAL_DISCOVERIES)
}
export function discoveredToBlob(ids: string[]): Record<string, unknown> {
  return { ids }
}

// ---------- rank & mastery ----------
export type RankId = "beginner" | "explorer" | "archaeologist" | "guardian"

export interface RankDef {
  id: RankId
  min: number
  label: Localized
  zone: Localized
  unlocksTier: Tier | null
}

export const RANKS: RankDef[] = [
  {
    id: "beginner",
    min: 0,
    label: { ar: "مبتدئ", en: "Beginner", fr: "Débutant", zh: "初学者", es: "Principiante" },
    zone: { ar: "ساحة الأعمدة", en: "Plaza of Pillars", fr: "Place des Piliers", zh: "石柱广场", es: "Plaza de los Pilares" },
    unlocksTier: "basic",
  },
  {
    id: "explorer",
    min: 2,
    label: { ar: "مستكشف", en: "Explorer", fr: "Explorateur", zh: "探索者", es: "Explorador" },
    zone: { ar: "قاعات القصور", en: "Palace Halls", fr: "Salles des Palais", zh: "宫殿大厅", es: "Salas de los Palacios" },
    unlocksTier: "intermediate",
  },
  {
    id: "archaeologist",
    min: Math.max(4, Math.ceil(TOTAL_DISCOVERIES * 0.4)),
    label: { ar: "عالم آثار", en: "Archaeologist", fr: "Archéologue", zh: "考古学家", es: "Arqueólogo" },
    zone: { ar: "المحراب المدفون", en: "Buried Sanctum", fr: "Sanctuaire Enfoui", zh: "埋藏圣殿", es: "Santuario Sepultado" },
    unlocksTier: "advanced",
  },
  {
    id: "guardian",
    min: Math.max(6, Math.ceil(TOTAL_DISCOVERIES * 0.85)),
    label: { ar: "حارس إرم", en: "Guardian of Iram", fr: "Gardien d'Iram", zh: "伊拉姆守护者", es: "Guardián de Iram" },
    zone: { ar: "قلب إرم", en: "Heart of Iram", fr: "Cœur d'Iram", zh: "伊拉姆之心", es: "Corazón de Iram" },
    unlocksTier: null,
  },
]

export interface RankInfo {
  def: RankDef
  index: number
  next: RankDef | null
  progress: number
  count: number
}

export function getRank(count: number): RankInfo {
  let index = 0
  for (let i = 0; i < RANKS.length; i++) if (count >= RANKS[i].min) index = i
  const next = RANKS[index + 1] ?? null
  const base = RANKS[index].min
  const progress = next ? Math.min(1, (count - base) / Math.max(1, next.min - base)) : 1
  return { def: RANKS[index], index, next, progress, count }
}

const TIER_ORDER: Tier[] = ["basic", "intermediate", "advanced"]

export function tierUnlocked(tier: Tier, rankIndex: number): boolean {
  const needed = RANKS.findIndex((r) => r.unlocksTier === tier)
  return needed < 0 ? true : rankIndex >= needed && TIER_ORDER.includes(tier)
}

export function rankForTier(tier: Tier): RankDef {
  return RANKS.find((r) => r.unlocksTier === tier) ?? RANKS[0]
}

// ---------- archaeological codex ----------
export const CODEX_KEY = "iram.codex"
export const MAX_GATE_RECORDS = 40
const CODEX_SYMBOLS = ["sun", "pillars", "palm", "crescent"]

export interface GateRecord {
  id: string
  symbol: string
  at: number
  code: string
  players: number
  solo: boolean
}

export interface CodexState {
  cards: string[]
  gates: GateRecord[]
}

export const DEFAULT_CODEX: CodexState = { cards: [], gates: [] }

export function sanitizeCodex(blob: unknown): CodexState {
  const b = (blob ?? {}) as Record<string, unknown>
  const rawCards = Array.isArray(b.cards) ? b.cards : []
  const cards = Array.from(new Set(rawCards.filter((c) => typeof c === "string" && CODEX_SYMBOLS.includes(c)))) as string[]
  const rawGates = Array.isArray(b.gates) ? b.gates : []
  const gates: GateRecord[] = rawGates.slice(0, MAX_GATE_RECORDS).map((g) => {
    const r = (g ?? {}) as Record<string, unknown>
    return {
      id: cleanStr(r.id, 16) || uid(),
      symbol: CODEX_SYMBOLS.includes(r.symbol as string) ? (r.symbol as string) : "sun",
      at: clampNum(r.at, 0, Number.MAX_SAFE_INTEGER, Date.now()),
      code: cleanStr(r.code, 8),
      players: clampNum(r.players, 1, MAX_PLAYERS, 1),
      solo: r.solo === true,
    }
  })
  return { cards, gates }
}

export function codexToBlob(c: CodexState): Record<string, unknown> {
  return { cards: c.cards, gates: c.gates }
}
