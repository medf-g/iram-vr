// lib/iram/ranks-and-relics.ts

export type TokenType = 'SBT' | 'NFT';

export interface SbtRank {
  id: string;
  level: number;
  titleAr: string;
  titleEn: string;
  tokenType: 'SBT';
  tradable: false;
  descriptionAr: string;
  descriptionEn: string;
  unlockCondition: {
    minTours?: number;
    minDiscoveries?: number;
    minInscriptions?: number;
    requiredNftIds?: string[];
    requiresSurahAlFajrPuzzle?: boolean;
  };
  perkAr: string;
  badgeColor: string;
}

export interface NftRelic {
  id: string;
  nameAr: string;
  nameEn: string;
  tokenType: 'NFT';
  tradable: true;
  rarity: 'rare' | 'epic' | 'legendary';
  sourceAr: string;
  descriptionAr: string;
}

export interface AlFajrClue {
  id: string;
  order: number;
  clueAr: string;
  referenceHint: string;
}

/**
 * 1. خريطة الرتب والشارات الدائمة (SBT - غير قابلة للتداول)
 */
export const SBT_RANKS: SbtRank[] = [
  {
    id: 'sbt_sand_explorer',
    level: 1,
    titleAr: 'مستكشف الرمال',
    titleEn: 'Sand Explorer',
    tokenType: 'SBT',
    tradable: false,
    descriptionAr: 'أولى خطواتك في استكشاف آثار إرم المفقودة تحت رمال الربع الخالي.',
    descriptionEn: 'Your first steps uncovering the traces of lost Iram beneath the sands.',
    unlockCondition: {
      minTours: 1,
      minDiscoveries: 3,
    },
    perkAr: 'فتح سجل الاكتشافات (Codex) الأساسي',
    badgeColor: '#C29B61',
  },
  {
    id: 'sbt_relic_chronicler',
    level: 2,
    titleAr: 'راوي الأثر',
    titleEn: 'Relic Chronicler',
    tokenType: 'SBT',
    tradable: false,
    descriptionAr: 'توثّق النقوش القديمة وتجمع شظايا التاريخ المنسية.',
    descriptionEn: 'Documenting ancient inscriptions and gathering forgotten shards of history.',
    unlockCondition: {
      minTours: 5,
      minInscriptions: 10,
    },
    perkAr: 'إتاحة ألغاز البوابات التعاونية (2–4 لاعبين)',
    badgeColor: '#7C93B0',
  },
  {
    id: 'sbt_guardian_of_iram',
    level: 3,
    titleAr: 'حارس إرم',
    titleEn: 'Guardian of Iram',
    tokenType: 'SBT',
    tradable: false,
    descriptionAr: 'حافظت على أسرار المدينة وامتلكت أول مخطوطة نادرة.',
    descriptionEn: 'Safeguarding the city secrets and claiming your first rare relic.',
    unlockCondition: {
      requiredNftIds: ['nft_pillar_fragment'],
    },
    perkAr: 'شارة ذهبية بجانب الاسم ومضاعفة نقاط الاكتشاف',
    badgeColor: '#D4AF37',
  },
  {
    id: 'sbt_pillar_seeker',
    level: 4,
    titleAr: 'باحث الأعمدة',
    titleEn: 'Pillar Seeker',
    tokenType: 'SBT',
    tradable: false,
    descriptionAr: 'أكملت جميع القطع النادرة لخريطة ذات العماد ووصلت إلى عتبة السرّ.',
    descriptionEn: 'Completed all rare relics of the Pillars map and reached the secret threshold.',
    unlockCondition: {
      requiredNftIds: [
        'nft_pillar_fragment',
        'nft_seal_of_ad',
        'nft_empty_quarter_map',
        'nft_lantern_of_dawn',
      ],
    },
    perkAr: 'فتح بوابة «غرفة السرّ» للوصول إلى اللغز الأعظم',
    badgeColor: '#9B59B6',
  },
  {
    id: 'sbt_secret_of_dawn',
    level: 5,
    titleAr: 'سرّ الفجر (حارس الفجر)',
    titleEn: 'Secret of Al-Fajr',
    tokenType: 'SBT',
    tradable: false,
    descriptionAr: 'أعلى مرتبة في IRAM VR، تُمنح فقط لمن حلّ اللغز التاريخي المرتبط بسورة الفجر وقصة إرم وقوم عاد.',
    descriptionEn: 'The highest SBT rank in IRAM VR, awarded for solving the historical Al-Fajr riddle.',
    unlockCondition: {
      requiresSurahAlFajrPuzzle: true,
    },
    perkAr: 'أعلى شارة SBT أسطورية دائمة + فتح المنطقة التأملية الحصرية + أولوية في مكافآت المواسم القادمة',
    badgeColor: '#FFD700',
  },
];

/**
 * 2. المقتنيات النادرة (NFT - قابلة للتداول مستقبلاً في Marketplace / DEX)
 */
export const NFT_RELICS: NftRelic[] = [
  {
    id: 'nft_pillar_fragment',
    nameAr: 'شظية العمود',
    nameEn: 'Fragment of the Pillar',
    tokenType: 'NFT',
    tradable: true,
    rarity: 'rare',
    sourceAr: 'تُكتشف في الجولات الجماعية داخل المدينة',
    descriptionAr: 'قطعة معمارية منقوشة تعود إلى أعمدة إرم الأسطورية.',
  },
  {
    id: 'nft_seal_of_ad',
    nameAr: 'ختم عاد',
    nameEn: "Seal of 'Ad",
    tokenType: 'NFT',
    tradable: true,
    rarity: 'rare',
    sourceAr: 'تُفتح بعد حل ألغاز البوابات التعاونية',
    descriptionAr: 'رمز أثري يفتح القصة المخفية لقوم عاد في سجل Codex.',
  },
  {
    id: 'nft_empty_quarter_map',
    nameAr: 'خريطة الربع الخالي',
    nameEn: 'Empty Quarter Map',
    tokenType: 'NFT',
    tradable: true,
    rarity: 'epic',
    sourceAr: 'تُجمع من استكشاف المناطق المتقدمة أو عبر التبادل',
    descriptionAr: 'خريطة قديمة تحدد الإحداثيات السرية لبوابة المدينة المدفونة.',
  },
  {
    id: 'nft_lantern_of_dawn',
    nameAr: 'مصباح الفجر',
    nameEn: 'Lantern of Dawn',
    tokenType: 'NFT',
    tradable: true,
    rarity: 'legendary',
    sourceAr: 'مكافأة نادرة لإتمام التحديات أو عبر التبادل بين اللاعبين',
    descriptionAr: 'المفتاح الأخير لإضاءة «غرفة السرّ» وحل لغز سورة الفجر.',
  },
];

/**
 * 3. أدلة اللغز الثمين (سورة الفجر) داخل صفحة Codex
 */
export const AL_FAJR_PUZZLE = {
  titleAr: 'لغز سرّ الفجر',
  questionAr: 'ما هي السورة القرآنية التي جمعت قصة إرم ذات العماد وقوم عاد؟',
  acceptedAnswers: ['الفجر', 'سورة الفجر', 'al-fajr', 'alfajr', 'fajr'],
  clues: [
    {
      id: 'clue_1',
      order: 1,
      clueAr: 'مدينة وُصفت بأنها «ذات العماد» التي لم يُخلق مثلها في البلاد.',
      referenceHint: 'دلالة البناء والعمارة',
    },
    {
      id: 'clue_2',
      order: 2,
      clueAr: 'ارتبطت بقصة قوم عاد وثمود الذين جابوا الصخر بالواد.',
      referenceHint: 'دلالة الأقوام القديمة',
    },
    {
      id: 'clue_3',
      order: 3,
      clueAr: 'تبدأ السورة بقسم بوقت انبلاج النور الأول بعد الليل.',
      referenceHint: 'اسم السورة',
    },
  ] as AlFajrClue[],
};

/**
 * دالة بسيطة للتحقق من إجابة اللاعب في لغز سورة الفجر
 */
export function verifyAlFajrAnswer(userInput: string): boolean {
  const normalized = userInput.trim().toLowerCase();
  return AL_FAJR_PUZZLE.acceptedAnswers.some(
    (ans) => normalized === ans.toLowerCase()
  );
}
