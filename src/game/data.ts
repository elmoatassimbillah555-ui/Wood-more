import type { LangCode, PlayerSave, ShopCategory, ShopItem, SummonDef, VehicleDef, ZoneDef } from './types';

export const ASSETS = {
  heroBg: '/src/assets/images/oued_morra_hero_bg_1798406556596.jpg',
  bossAntar: '/src/assets/images/boss_antar_portrait_1798406556794.jpg',
  summonKhaled: '/src/assets/images/summon_khaled_portrait_1798406556882.jpg',
  summonYoussef: '/src/assets/images/summon_youssef_portrait_1798406556858.jpg',
  summonMuhammad: '/src/assets/images/summon_muhammad_portrait_1798406558055.jpg',
  baytHadjYoussef: '/src/assets/images/bayt_hadj_youssef_1798406557265.jpg',
} as const;

export const SAVE_STORAGE_KEY = 'oued_morra_legend_save_v1';

export const WORLD_WIDTH = 2200;
export const WORLD_HEIGHT = 1320;

export const LANDMARKS = {
  baytHadj: { x: 480, y: 420, r: 120 },
  oasisPool: { x: 1080, y: 690, rx: 195, ry: 110 },
  marketSquare: { x: 1060, y: 360, r: 110 },
  footballPitch: { x: 640, y: 940, w: 280, h: 170 },
  antarGate: { x: 1760, y: 640, r: 190 },
} as const;

export const INITIAL_LANTERNS: ReadonlyArray<{ x: number; y: number }> = [
  { x: 740, y: 470 },
  { x: 1120, y: 340 },
  { x: 1380, y: 520 },
  { x: 1280, y: 920 },
  { x: 420, y: 760 },
];

export const SUMMON_DEFS: Record<SummonDef['id'], SummonDef> = {
  khaled: {
    id: 'khaled',
    cooldownSec: 26,
    portrait: ASSETS.summonKhaled,
    accent: '#f97316',
    hotkey: '1',
    name: {
      AR: 'خالد المدمر',
      DZ: 'خالد المدمر',
      FR: 'Khaled le Destructeur',
      EN: 'Khaled Al-Mudammar',
    },
    role: {
      AR: 'انفجار ناري شامل',
      DZ: 'تفجير واعر بزاف',
      FR: 'Explosion de zone',
      EN: 'Heavy AoE Blast',
    },
    quote: {
      AR: 'جهّز نفسك... واد مرة لا يرحم!',
      DZ: 'وِجّد روحك... واد مرة ما يرحمش!',
      FR: 'Prépare-toi... Oued Morra ne pardonne pas !',
      EN: 'Brace yourself... Oued Morra shows no mercy!',
    },
  },
  youssef: {
    id: 'youssef',
    cooldownSec: 20,
    portrait: ASSETS.summonYoussef,
    accent: '#14b8a6',
    hotkey: '2',
    name: {
      AR: 'يوسف الحقار',
      DZ: 'يوسف الحقار',
      FR: 'Youssef Al-Haqqar',
      EN: 'Youssef Al-Haqqar',
    },
    role: {
      AR: 'هجوم خاطف وكسر دروع',
      DZ: 'ضربة خفيفة تقطّع الدرع',
      FR: 'Frappe éclair',
      EN: 'Swift Armor Break',
    },
    quote: {
      AR: 'في رمشة عين ينتهي القتال!',
      DZ: 'في طرفة عين نكملوهم!',
      FR: 'En un clin d’œil, c’est réglé !',
      EN: 'Over in the blink of an eye!',
    },
  },
  muhammad: {
    id: 'muhammad',
    cooldownSec: 18,
    portrait: ASSETS.summonMuhammad,
    accent: '#10b981',
    hotkey: '3',
    name: {
      AR: 'محمد بايع صامد',
      DZ: 'محمد بايع صامد',
      FR: 'Muhammad Baya’ Samid',
      EN: "Muhammad Baya' Samid",
    },
    role: {
      AR: 'درع صمود واستعادة طاقة',
      DZ: 'درع واقي ويرجع الهمة',
      FR: 'Bouclier & énergie',
      EN: 'Shield & Morale',
    },
    quote: {
      AR: 'اثبت مكانك... الدرع معنا!',
      DZ: 'اصمد بلاصتك... رانا هنا!',
      FR: 'Tiens bon... le bouclier est levé !',
      EN: 'Stand firm... the shield holds!',
    },
  },
  bayt_hadj: {
    id: 'bayt_hadj',
    cooldownSec: 24,
    portrait: ASSETS.baytHadjYoussef,
    accent: '#eab308',
    hotkey: '4',
    name: {
      AR: 'بيت الحاج يوسف',
      DZ: 'دار الحاج يوسف',
      FR: 'Maison El-Hadj Youssef',
      EN: 'Bayt El-Hadj Youssef',
    },
    role: {
      AR: 'بركة الدار: شفاء ودعم',
      DZ: 'بركة الدار: تشفي وتقوي',
      FR: 'Bénédiction : soin & force',
      EN: 'Sanctuary Heal & Buff',
    },
    quote: {
      AR: 'أبواب بيت الحاج يوسف مفتوحة لنصرتك!',
      DZ: 'بيبان دار الحاج يوسف مفتوحة ليك ديما!',
      FR: 'Les portes de la maison s’ouvrent pour toi !',
      EN: 'Bayt El-Hadj Youssef answers your call!',
    },
  },
};

export const SHOP_ITEMS: ShopItem[] = [
  // Clothing
  {
    id: 'white_burnous',
    category: 'clothing',
    icon: 'burnous',
    price: 0,
    defBonus: 4,
    maxHpBonus: 15,
    accent: '#e2e8f0',
    name: {
      AR: 'البرنوس الأبيض',
      DZ: 'البرنوس الأبيض',
      FR: 'Burnous Blanc',
      EN: 'White Burnous',
    },
    desc: {
      AR: 'لباس أصيل يمنح خفة وحماية متوازنة.',
      DZ: 'لبسة أولاد البلاد، خفيفة وتحمي مليح.',
      FR: 'Tenue traditionnelle offrant équilibre et défense.',
      EN: 'Classic heritage cloak with balanced protection.',
    },
  },
  {
    id: 'golden_falcon_cloak',
    category: 'clothing',
    icon: 'falcon_cloak',
    price: 650,
    defBonus: 9,
    speedBonus: 14,
    maxHpBonus: 35,
    accent: '#f59e0b',
    name: {
      AR: 'عباءة الصقر الذهبي',
      DZ: 'عباية الصقر الذهبي',
      FR: 'Cape du Faucon Doré',
      EN: 'Golden Falcon Cloak',
    },
    desc: {
      AR: 'تزيد السرعة والهيبة مع مقاومة عالية.',
      DZ: 'تزيدلك السرعة والهيبة في الصحراء.',
      FR: 'Augmente la vitesse et la résistance.',
      EN: 'Boosts desert speed and resilience.',
    },
  },
  {
    id: 'guard_armor',
    category: 'clothing',
    icon: 'guard_armor',
    price: 1100,
    defBonus: 16,
    maxHpBonus: 70,
    accent: '#14b8a6',
    name: {
      AR: 'درع الحارس',
      DZ: 'درع الحارس',
      FR: 'Armure du Gardien',
      EN: 'Guard Armor',
    },
    desc: {
      AR: 'أقصى حماية لمواجهة ضربات الزعيم عنتر.',
      DZ: 'أقوى حماية باش تصمد قدّام عنتر.',
      FR: 'Défense maximale face au boss Antar.',
      EN: 'Heavy fortification built to endure Antar.',
    },
  },
  // Weapons
  {
    id: 'arab_sword',
    category: 'weapons',
    icon: 'arab_sword',
    price: 0,
    atkBonus: 18,
    accent: '#cbd5e1',
    name: {
      AR: 'السيف العربي',
      DZ: 'السيف العربي',
      FR: 'Épée Arabe',
      EN: 'Arab Sword',
    },
    desc: {
      AR: 'نصل متقن وسريع مناسب لكل المعارك.',
      DZ: 'سيف خفيف وماضي ينفع في كلش.',
      FR: 'Lame courbée fiable et rapide.',
      EN: 'Reliable, swift curved desert blade.',
    },
  },
  {
    id: 'lightning_sword',
    category: 'weapons',
    icon: 'lightning_sword',
    price: 980,
    atkBonus: 36,
    speedBonus: 8,
    accent: '#38bdf8',
    name: {
      AR: 'سيف البرق',
      DZ: 'سيف البرق',
      FR: 'Épée de Foudre',
      EN: 'Lightning Sword',
    },
    desc: {
      AR: 'نصل مشحون يضرب بمدى أوسع وشرر أزرق.',
      DZ: 'سيف يضرب بالبرق ويفرّق الأعداء في ثانية.',
      FR: 'Lame électrisée à dégâts amplifiés.',
      EN: 'Charged blade delivering crackling wide slashes.',
    },
  },
  // Skills
  {
    id: 'weapon_sharpening',
    category: 'skills',
    icon: 'sharpen',
    price: 300,
    atkBonus: 8,
    maxLevel: 5,
    accent: '#f97316',
    name: {
      AR: 'شحذ السلاح',
      DZ: 'تحديد السيف',
      FR: 'Affûtage de l’arme',
      EN: 'Weapon Sharpening',
    },
    desc: {
      AR: 'ترقية دائمة لقوة الضربة (+8 هجوم لكل مستوى).',
      DZ: 'يزيد في مضى السلاح ديما (+8 قوة في كل نيفو).',
      FR: 'Amélioration permanente (+8 ATQ par niveau).',
      EN: 'Permanent edge upgrade (+8 ATK per tier).',
    },
  },
  {
    id: 'oasis_resilience',
    category: 'skills',
    icon: 'shield_skill',
    price: 350,
    maxHpBonus: 25,
    defBonus: 3,
    maxLevel: 4,
    accent: '#10b981',
    name: {
      AR: 'صمود الواحة',
      DZ: 'صمود الواحة',
      FR: 'Endurance de l’Oasis',
      EN: 'Oasis Resilience',
    },
    desc: {
      AR: 'يعزز الصحة القصوى (+25) والدفاع (+3).',
      DZ: 'يقوي قلبك ويزيد الصحة (+25) والدفاع.',
      FR: 'Renforce la santé (+25 PV) et la défense.',
      EN: 'Increases max HP (+25) and armor (+3).',
    },
  },
  {
    id: 'desert_momentum',
    category: 'skills',
    icon: 'speed_skill',
    price: 280,
    speedBonus: 14,
    maxLevel: 3,
    accent: '#eab308',
    name: {
      AR: 'سرعة الصحراء',
      DZ: 'خفة الصحراء',
      FR: 'Élan du Désert',
      EN: 'Desert Momentum',
    },
    desc: {
      AR: 'يزيد سرعة الحركة والاندفاع في الميدان.',
      DZ: 'تولي تطير في واد مرة وما يشدك حد.',
      FR: 'Accélère la course et l’esquive.',
      EN: 'Enhances run speed and dash responsiveness.',
    },
  },
  {
    id: 'summon_mastery',
    category: 'skills',
    icon: 'strike_skill',
    price: 420,
    atkBonus: 6,
    maxLevel: 3,
    accent: '#a855f7',
    name: {
      AR: 'نداء الأبطال',
      DZ: 'فزعة الأبطال',
      FR: 'Maîtrise des Invocations',
      EN: 'Summon Mastery',
    },
    desc: {
      AR: 'يقلّص وقت انتظار الاستدعاءات ويرفع ضررها.',
      DZ: 'يخلي خالد ويوسف ومحمد يرجعو أسرع وأقوى.',
      FR: 'Réduit les recharges et amplifie les alliés.',
      EN: 'Shortens summon cooldowns and boosts impact.',
    },
  },
  // Food
  {
    id: 'mint_tea',
    category: 'food',
    icon: 'mint_tea',
    price: 90,
    healAmount: 55,
    energyAmount: 60,
    accent: '#22c55e',
    name: {
      AR: 'شاي بالنعناع',
      DZ: 'تاي بالنعناع',
      FR: 'Thé à la Menthe',
      EN: 'Mint Tea',
    },
    desc: {
      AR: 'شاي الأغواط الأصيل: يستعيد 55 صحة و60 طاقة فوراً.',
      DZ: 'كاس تاي سخون بالنعناع: يرجعلك الصحة والطاقة.',
      FR: 'Restaure instantanément 55 PV et 60 énergie.',
      EN: 'Restores 55 HP and 60 Energy instantly.',
    },
  },
];

export const ZONES: ZoneDef[] = [
  {
    id: 'oued_morra',
    spawnX: 980,
    spawnY: 620,
    mapX: 48,
    mapY: 50,
    accent: '#f59e0b',
    name: {
      AR: 'واد مرة - الأغواط',
      DZ: 'واد مرة - الأغواط',
      FR: 'Oued Morra - Laghouat',
      EN: 'Oued Morra - Laghouat',
    },
    desc: {
      AR: 'المركز الرئيسي بين الكثبان والنخيل وساحة القتال.',
      DZ: 'وسط البلاد بين الرمل والنخيل وين تبدا الحكاية.',
      FR: 'Cœur de la région entre dunes et palmeraie.',
      EN: 'Central crossroads between golden dunes and palms.',
    },
  },
  {
    id: 'bayt_hadj',
    spawnX: 520,
    spawnY: 520,
    mapX: 22,
    mapY: 32,
    accent: '#eab308',
    name: {
      AR: 'بيت الحاج يوسف',
      DZ: 'دار الحاج يوسف',
      FR: 'Maison El-Hadj Youssef',
      EN: 'Bayt El-Hadj Youssef',
    },
    desc: {
      AR: 'ملاذ الأمان ومصدر الاستدعاء المبارك لتجديد القوى.',
      DZ: 'الدار الكبيرة، تدخل ليها ترتاح وتدّي البركة.',
      FR: 'Refuge sûr et source de bénédiction.',
      EN: 'Sanctuary courtyard radiating healing strength.',
    },
  },
  {
    id: 'oasis_palms',
    spawnX: 1120,
    spawnY: 860,
    mapX: 52,
    mapY: 74,
    accent: '#14b8a6',
    name: {
      AR: 'واحة النخيل',
      DZ: 'واحة النخيل',
      FR: 'Oasis des Palmiers',
      EN: 'Palm Oasis',
    },
    desc: {
      AR: 'ضفاف الوادي الهادئة، مكان مثالي لتجميع الذهب.',
      DZ: 'حذى الما والنخيل، مليحة باش تجمع الدراهم.',
      FR: 'Rives calmes riches en pièces et escarmouches.',
      EN: 'Shimmering wadi banks rich with gold pickups.',
    },
  },
  {
    id: 'antar_arena',
    spawnX: 1520,
    spawnY: 640,
    mapX: 78,
    mapY: 50,
    accent: '#ef4444',
    name: {
      AR: 'ميدان عنتر',
      DZ: 'ميدان عنتر',
      FR: 'Arène d’Antar',
      EN: 'Antar Arena',
    },
    desc: {
      AR: 'ساحة الزعيم النهائي عنتر... جهّز أبطالك وسيفك!',
      DZ: 'وين راه يستنى الزعيم عنتر... حضّر سيفك!',
      FR: 'Le duel ultime contre Antar vous attend.',
      EN: 'Final boss stronghold guarded by Antar.',
    },
  },
  {
    id: 'laghouat_ksar',
    spawnX: 980,
    spawnY: 620,
    mapX: 76,
    mapY: 22,
    accent: '#94a3b8',
    locked: true,
    name: {
      AR: 'قصر الأغواط القديم',
      DZ: 'القصر القديم - الأغواط',
      FR: 'Ancien Ksar de Laghouat',
      EN: 'Old Laghouat Ksar',
    },
    desc: {
      AR: 'منطقة توسعة قادمة — قريباً!',
      DZ: 'توسعة جديدة جاية — قريباً!',
      FR: 'Extension à venir — Bientôt !',
      EN: 'Upcoming expansion district — Coming Soon!',
    },
  },
];

export const VEHICLES: VehicleDef[] = [
  {
    id: 'desert_horse',
    speedBonus: 0,
    unlocked: true,
    accent: '#f59e0b',
    name: {
      AR: 'مهر الصحراء',
      DZ: 'عود الصحراء',
      FR: 'Cheval du Désert',
      EN: 'Desert Steed',
    },
    desc: {
      AR: 'رفيق سريع للتنقل بين كثبان واد مرة.',
      DZ: 'سريع وخفيف بين الرمال والنخيل.',
      FR: 'Monture agile adaptée aux dunes.',
      EN: 'Swift companion tuned for Oued Morra dunes.',
    },
  },
  {
    id: 'sand_buggy',
    speedBonus: 24,
    unlocked: false,
    price: 1200,
    accent: '#14b8a6',
    name: {
      AR: 'باغي الكثبان',
      DZ: 'باغي الرمل',
      FR: 'Buggy des Dunes',
      EN: 'Dune Buggy',
    },
    desc: {
      AR: 'مركبة صحراوية خفيفة تزيد سرعة الحركة داخل الخريطة.',
      DZ: 'تمشي بيها في الرمل بسرعة كبيرة.',
      FR: 'Véhicule léger boostant la vitesse.',
      EN: 'Lightweight desert buggy boosting traversal speed.',
    },
  },
  {
    id: 'golden_4x4',
    speedBonus: 40,
    unlocked: false,
    comingSoon: true,
    accent: '#94a3b8',
    name: {
      AR: 'دفع رباعي الصحراء الذهبي',
      DZ: '4x4 صحراوية ذهبية',
      FR: '4x4 Sahara Doré',
      EN: 'Golden Sahara 4x4',
    },
    desc: {
      AR: 'طور القيادة المفتوحة قيد الإعداد — قريباً!',
      DZ: 'السياقة الحرة راهي توجد — قريباً!',
      FR: 'Mode conduite libre en préparation — Bientôt !',
      EN: 'Free-roam driving update — Coming Soon!',
    },
  },
];

export const DEFAULT_SAVE: PlayerSave = {
  lang: 'AR',
  playerName: 'فارس واد مرة',
  level: 1,
  xp: 0,
  gold: 950,
  hp: 160,
  maxHp: 160,
  energy: 100,
  maxEnergy: 100,
  zoneId: 'oued_morra',
  ownedItems: ['white_burnous', 'arab_sword'],
  equippedClothing: 'white_burnous',
  equippedWeapon: 'arab_sword',
  equippedVehicle: 'desert_horse',
  ownedVehicles: ['desert_horse'],
  skillLevels: {},
  mintTeaCount: 3,
  antarWins: 0,
  raidersDefeated: 0,
  totalSummons: 0,
  lanternsCollected: 0,
  goalsScored: 0,
  soundEnabled: true,
  graphicsQuality: '720p',
  compactTouch: false,
};

export function loadSave(): PlayerSave {
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SAVE };
    const parsed = JSON.parse(raw) as Partial<PlayerSave>;
    return {
      ...DEFAULT_SAVE,
      ...parsed,
      ownedItems: Array.isArray(parsed.ownedItems)
        ? Array.from(new Set(['white_burnous', 'arab_sword', ...parsed.ownedItems]))
        : [...DEFAULT_SAVE.ownedItems],
      ownedVehicles: Array.isArray(parsed.ownedVehicles)
        ? Array.from(new Set(['desert_horse', ...parsed.ownedVehicles]))
        : [...DEFAULT_SAVE.ownedVehicles],
      skillLevels: parsed.skillLevels && typeof parsed.skillLevels === 'object' ? parsed.skillLevels : {},
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function persistSave(save: PlayerSave): void {
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota errors
  }
}

export function computePlayerStats(save: PlayerSave) {
  let atk = 16 + (save.level - 1) * 4;
  let def = 4 + (save.level - 1) * 2;
  let maxHp = 145 + (save.level - 1) * 18;
  let speed = 250;

  const weapon = SHOP_ITEMS.find((i) => i.id === save.equippedWeapon);
  if (weapon?.atkBonus) atk += weapon.atkBonus;
  if (weapon?.speedBonus) speed += weapon.speedBonus;

  const clothing = SHOP_ITEMS.find((i) => i.id === save.equippedClothing);
  if (clothing?.defBonus) def += clothing.defBonus;
  if (clothing?.maxHpBonus) maxHp += clothing.maxHpBonus;
  if (clothing?.speedBonus) speed += clothing.speedBonus;

  const sharpenLvl = save.skillLevels.weapon_sharpening || 0;
  const resilienceLvl = save.skillLevels.oasis_resilience || 0;
  const momentumLvl = save.skillLevels.desert_momentum || 0;
  const summonLvl = save.skillLevels.summon_mastery || 0;

  atk += sharpenLvl * 8 + summonLvl * 6;
  maxHp += resilienceLvl * 25;
  def += resilienceLvl * 3;
  speed += momentumLvl * 14;

  const vehicle = VEHICLES.find((v) => v.id === save.equippedVehicle);
  if (vehicle?.speedBonus) speed += vehicle.speedBonus * 0.45;

  const cooldownScale = Math.max(0.68, 1 - summonLvl * 0.08);
  const summonPowerScale = 1 + summonLvl * 0.18;

  return { atk, def, maxHp, speed, cooldownScale, summonPowerScale };
}

export const UI_TEXT: Record<
  LangCode,
  {
    gameTitle: string;
    gameSubtitle: string;
    zoneLabel: string;
    levelLabel: string;
    currency: string;
    playNow: string;
    bossDuel: string;
    garage: string;
    character: string;
    shop: string;
    map: string;
    profile: string;
    settings: string;
    voiceGuide: string;
    backToMenu: string;
    comingSoon: string;
    close: string;
    buy: string;
    equip: string;
    equipped: string;
    upgrade: string;
    maxed: string;
    drinkTea: string;
    teaStock: string;
    attack: string;
    dash: string;
    wave: string;
    finisher: string;
    city3dBtn: string;
    city3dHint: string;
    lanternsLabel: string;
    goalsLabel: string;
    clansTitle: string;
    clansDesc: string;
    rankingTitle: string;
    rankingDesc: string;
    summonsTitle: string;
    categories: Record<ShopCategory, string>;
    stats: { atk: string; def: string; hp: string; spd: string; energy: string; shield: string };
    antarTitle: string;
    finisherBanner: string;
    victoryTitle: string;
    defeatTitle: string;
    playAgain: string;
    travel: string;
    lockedZone: string;
    resetSave: string;
    resetConfirm: string;
    sound: string;
    quality: string;
    quality720: string;
    qualityBalanced: string;
    touchSize: string;
    touchNormal: string;
    touchCompact: string;
    nameLabel: string;
    winsLabel: string;
    raidersLabel: string;
    summonsCountLabel: string;
    rotateHint: string;
    voiceTitle: string;
    voiceSubtitle: string;
    voiceStart: string;
    voiceStop: string;
    voiceConnecting: string;
    voiceListening: string;
    voiceIdle: string;
    voiceError: string;
    voicePromptHint: string;
    sendTextPlaceholder: string;
    sendBtn: string;
    savedToast: string;
    boughtToast: string;
    equippedToast: string;
    teaToast: string;
  }
> = {
  AR: {
    gameTitle: 'أسطورة واد مرة',
    gameSubtitle: 'الأغواط · عالم مفتوح وأكشن صحراوي',
    zoneLabel: 'واد مرة - الأغواط',
    levelLabel: 'المستوى',
    currency: 'دج',
    playNow: 'العب دروك',
    bossDuel: 'مواجهة عنتر',
    garage: 'القراج',
    character: 'الكاراكتر',
    shop: 'المتجر',
    map: 'لاكارط / الخريطة',
    profile: 'البروفيل',
    settings: 'الإعدادات',
    voiceGuide: 'الحكيم الصوتي',
    backToMenu: 'القائمة',
    comingSoon: 'قريباً',
    close: 'إغلاق',
    buy: 'شراء',
    equip: 'تجهيز',
    equipped: 'مجهّز',
    upgrade: 'ترقية',
    maxed: 'أقصى مستوى',
    drinkTea: 'شاي',
    teaStock: 'الرصيد',
    attack: 'ضرب',
    dash: 'اندفاع',
    wave: 'موجة',
    finisher: 'القاضية',
    city3dBtn: 'المدينة 3D',
    city3dHint: 'النسخة ثلاثية الأبعاد الكلاسيكية (السيارات والفوانيس والملعب)',
    lanternsLabel: 'الفوانيس',
    goalsLabel: 'الأهداف',
    clansTitle: 'العشائر والأحلاف',
    clansDesc: 'انضم لأصدقاء واد مرة في مهام جماعية — قريباً!',
    rankingTitle: 'الترتيب الوطني',
    rankingDesc: 'تنافس على صدارة فرسان الأغواط — قريباً!',
    summonsTitle: 'الاستدعاءات',
    categories: { clothing: 'الملابس', weapons: 'الأسلحة', skills: 'المهارات', food: 'الطعام' },
    stats: { atk: 'الهجوم', def: 'الدفاع', hp: 'الصحة', spd: 'السرعة', energy: 'الطاقة', shield: 'الدرع' },
    antarTitle: 'الزعيم عنتر',
    finisherBanner: 'الضربة القاضية · سقوط عنتر!',
    victoryTitle: 'انتصار أسطوري في واد مرة!',
    defeatTitle: 'سقطت في الميدان',
    playAgain: 'العب مجدداً',
    travel: 'انتقال',
    lockedZone: 'قريباً',
    resetSave: 'إعادة ضبط الحفظ',
    resetConfirm: 'اضغط مرة أخرى للتأكيد',
    sound: 'المؤثرات الصوتية',
    quality: 'دقة العرض للهاتف',
    quality720: 'خفيف 720p',
    qualityBalanced: 'متوازن',
    touchSize: 'حجم أزرار اللمس',
    touchNormal: 'قياسي',
    touchCompact: 'مضغوط',
    nameLabel: 'اسم البطل',
    winsLabel: 'انتصارات عنتر',
    raidersLabel: 'المواجهات المنجزة',
    summonsCountLabel: 'مرات الاستدعاء',
    rotateHint: 'يفضّل تدوير الهاتف للوضع الأفقي لأفضل تجربة',
    voiceTitle: 'حكيم واد مرة (صوت مباشر)',
    voiceSubtitle: 'تحدث مباشرة بالصوت حول الخريطة، الاستدعاءات، والمتجر',
    voiceStart: 'بدء المحادثة',
    voiceStop: 'إنهاء',
    voiceConnecting: 'جارٍ الاتصال...',
    voiceListening: 'متصل · تحدث الآن',
    voiceIdle: 'جاهز للاتصال',
    voiceError: 'تعذر الاتصال',
    voicePromptHint: 'اسأل مثلاً: كيف أهزم عنتر؟ أو من أستدعي أولاً؟',
    sendTextPlaceholder: 'أو اكتب سؤالاً قصيراً...',
    sendBtn: 'إرسال',
    savedToast: 'تم الحفظ تلقائياً',
    boughtToast: 'تم الشراء بنجاح',
    equippedToast: 'تم التجهيز',
    teaToast: 'شربت شاي بالنعناع (+55 صحة)',
  },
  DZ: {
    gameTitle: 'أسطورة واد مرة',
    gameSubtitle: 'الأغواط · لعب حر وضحك وأكشن',
    zoneLabel: 'واد مرة - الأغواط',
    levelLabel: 'النيفو',
    currency: 'دج',
    playNow: 'العب دروك',
    bossDuel: 'ارواح لعنتر',
    garage: 'القراج',
    character: 'الكاراكتر',
    shop: 'المتجر',
    map: 'لاكارط',
    profile: 'البروفيل',
    settings: 'الإعدادات',
    voiceGuide: 'صوت الحكيم',
    backToMenu: 'الرجوع',
    comingSoon: 'قريباً',
    close: 'غلق',
    buy: 'اشري',
    equip: 'البس',
    equipped: 'راك دايرو',
    upgrade: 'طوّر',
    maxed: 'ماكس',
    drinkTea: 'تاي',
    teaStock: 'عندك',
    attack: 'اضرب',
    dash: 'اهرب',
    wave: 'موجة',
    finisher: 'القاضية',
    city3dBtn: 'المدينة 3D',
    city3dHint: 'نسخة ثلاثية الأبعاد بالسيارات والفوانيس والبالو',
    lanternsLabel: 'الفوانيس',
    goalsLabel: 'البيوت',
    clansTitle: 'العشائر',
    clansDesc: 'العب مع صحابك في واد مرة — قريباً!',
    rankingTitle: 'الترتيب',
    rankingDesc: 'شوف شكون أحسن فارس في الأغواط — قريباً!',
    summonsTitle: 'الفزعة',
    categories: { clothing: 'الحوايج', weapons: 'السلاح', skills: 'المهارات', food: 'الماكلة والتاي' },
    stats: { atk: 'الضربة', def: 'الحماية', hp: 'الصحة', spd: 'الخفة', energy: 'الطاقة', shield: 'الدرع' },
    antarTitle: 'البوص عنتر',
    finisherBanner: 'الضربة القاضية · طاح عنتر!',
    victoryTitle: 'ربحتها يا بطل واد مرة!',
    defeatTitle: 'طحت في الميدان',
    playAgain: 'عاود العب',
    travel: 'روح لهنا',
    lockedZone: 'قريباً',
    resetSave: 'امسح السايف',
    resetConfirm: 'زيد اضغط باش تأكد',
    sound: 'الأصوات',
    quality: 'جودة الصورة',
    quality720: 'خفيف 720p',
    qualityBalanced: 'مليح',
    touchSize: 'أزرار اللمس',
    touchNormal: 'كبار',
    touchCompact: 'صغار',
    nameLabel: 'اسمك',
    winsLabel: 'مرات ربحت عنتر',
    raidersLabel: 'اللي غلبتهم',
    summonsCountLabel: 'الفزعات',
    rotateHint: 'دوّر التليفون بالعرض باش تلعب مرتاح',
    voiceTitle: 'حكيم واد مرة (بالصوت)',
    voiceSubtitle: 'اهدر معاه مباشرة يعطيك الخطط والنصايح',
    voiceStart: 'ابدا الهدرة',
    voiceStop: 'حبّس',
    voiceConnecting: 'راه يتصل...',
    voiceListening: 'متصل · اهدر دروك',
    voiceIdle: 'واجد',
    voiceError: 'كاين مشكل في الاتصال',
    voicePromptHint: 'سقسيه مثلاً: وقتاش نجبد خالد المدمر؟',
    sendTextPlaceholder: 'ولا اكتب سؤالك هنا...',
    sendBtn: 'ابعث',
    savedToast: 'تسجّل تلقائياً',
    boughtToast: 'بصحتك الشرية!',
    equippedToast: 'راك لبستو',
    teaToast: 'شربت كاس تاي بالنعناع (+55 صحة)',
  },
  FR: {
    gameTitle: 'Légende d’Oued Morra',
    gameSubtitle: 'Laghouat · Monde ouvert & action saharienne',
    zoneLabel: 'Oued Morra - Laghouat',
    levelLabel: 'Niveau',
    currency: 'DZD',
    playNow: 'Jouer',
    bossDuel: 'Duel Antar',
    garage: 'Garage',
    character: 'Personnage',
    shop: 'Boutique',
    map: 'La Carte',
    profile: 'Profil',
    settings: 'Réglages',
    voiceGuide: 'Guide Vocal',
    backToMenu: 'Menu',
    comingSoon: 'Bientôt',
    close: 'Fermer',
    buy: 'Acheter',
    equip: 'Équiper',
    equipped: 'Équipé',
    upgrade: 'Améliorer',
    maxed: 'Max',
    drinkTea: 'Thé',
    teaStock: 'Stock',
    attack: 'Attaquer',
    dash: 'Esquive',
    wave: 'Onde',
    finisher: 'Finition',
    city3dBtn: 'Ville 3D',
    city3dHint: 'Version 3D WebGL classique (voitures, lanternes et foot)',
    lanternsLabel: 'Lanternes',
    goalsLabel: 'Buts',
    clansTitle: 'Clans & Alliances',
    clansDesc: 'Missions coopératives entre amis — Bientôt !',
    rankingTitle: 'Classement',
    rankingDesc: 'Défiez les champions de Laghouat — Bientôt !',
    summonsTitle: 'Invocations',
    categories: { clothing: 'Tenues', weapons: 'Armes', skills: 'Compétences', food: 'Vivres' },
    stats: { atk: 'ATQ', def: 'DÉF', hp: 'PV', spd: 'VIT', energy: 'Énergie', shield: 'Bouclier' },
    antarTitle: 'Boss Antar',
    finisherBanner: 'Coup de grâce · Antar est vaincu !',
    victoryTitle: 'Victoire légendaire à Oued Morra !',
    defeatTitle: 'Tombé au combat',
    playAgain: 'Rejouer',
    travel: 'Voyager',
    lockedZone: 'Bientôt',
    resetSave: 'Réinitialiser',
    resetConfirm: 'Cliquer pour confirmer',
    sound: 'Effets sonores',
    quality: 'Qualité mobile',
    quality720: 'Léger 720p',
    qualityBalanced: 'Équilibré',
    touchSize: 'Contrôles tactiles',
    touchNormal: 'Standard',
    touchCompact: 'Compact',
    nameLabel: 'Nom du héros',
    winsLabel: 'Victoires vs Antar',
    raidersLabel: 'Ennemis vaincus',
    summonsCountLabel: 'Invocations',
    rotateHint: 'Tournez votre téléphone en paysage pour jouer confortablement',
    voiceTitle: 'Sage d’Oued Morra (Voix)',
    voiceSubtitle: 'Discutez en direct sur les combats, alliés et la boutique',
    voiceStart: 'Parler',
    voiceStop: 'Arrêter',
    voiceConnecting: 'Connexion...',
    voiceListening: 'Connecté · Parlez',
    voiceIdle: 'Prêt',
    voiceError: 'Erreur de connexion',
    voicePromptHint: 'Demandez : comment battre Antar ?',
    sendTextPlaceholder: 'Ou écrivez une question...',
    sendBtn: 'Envoyer',
    savedToast: 'Sauvegardé',
    boughtToast: 'Achat confirmé',
    equippedToast: 'Équipé',
    teaToast: 'Thé à la menthe (+55 PV)',
  },
  EN: {
    gameTitle: 'Oued Morra Legend',
    gameSubtitle: 'Laghouat · Desert Open-World Action',
    zoneLabel: 'Oued Morra - Laghouat',
    levelLabel: 'Level',
    currency: 'DZD',
    playNow: 'Play Now',
    bossDuel: 'Fight Antar',
    garage: 'Garage',
    character: 'Character',
    shop: 'Shop',
    map: 'Map',
    profile: 'Profile',
    settings: 'Settings',
    voiceGuide: 'Voice Guide',
    backToMenu: 'Menu',
    comingSoon: 'Coming Soon',
    close: 'Close',
    buy: 'Buy',
    equip: 'Equip',
    equipped: 'Equipped',
    upgrade: 'Upgrade',
    maxed: 'Maxed',
    drinkTea: 'Tea',
    teaStock: 'Stock',
    attack: 'Strike',
    dash: 'Dash',
    wave: 'Wave',
    finisher: 'Finisher',
    city3dBtn: '3D City',
    city3dHint: 'Classic 3D WebGL mode (cars, lanterns & football)',
    lanternsLabel: 'Lanterns',
    goalsLabel: 'Goals',
    clansTitle: 'Clans & Squads',
    clansDesc: 'Co-op missions with Oued Morra friends — Soon!',
    rankingTitle: 'Leaderboard',
    rankingDesc: 'Compete across Laghouat — Soon!',
    summonsTitle: 'Summons',
    categories: { clothing: 'Clothing', weapons: 'Weapons', skills: 'Skills', food: 'Food' },
    stats: { atk: 'ATK', def: 'DEF', hp: 'HP', spd: 'SPD', energy: 'Energy', shield: 'Shield' },
    antarTitle: 'Boss Antar',
    finisherBanner: 'Finisher · Antar Falls!',
    victoryTitle: 'Legendary Victory in Oued Morra!',
    defeatTitle: 'Fallen in Battle',
    playAgain: 'Play Again',
    travel: 'Travel',
    lockedZone: 'Soon',
    resetSave: 'Reset Save',
    resetConfirm: 'Tap again to confirm',
    sound: 'Sound Effects',
    quality: 'Graphics Quality',
    quality720: 'Light 720p',
    qualityBalanced: 'Balanced',
    touchSize: 'Touch Controls',
    touchNormal: 'Standard',
    touchCompact: 'Compact',
    nameLabel: 'Hero Name',
    winsLabel: 'Antar Victories',
    raidersLabel: 'Foes Defeated',
    summonsCountLabel: 'Total Summons',
    rotateHint: 'Rotate your phone to landscape for the best experience',
    voiceTitle: 'Oued Morra Sage (Live Voice)',
    voiceSubtitle: 'Real-time voice tips for summons, shop gear, and Antar',
    voiceStart: 'Start Voice',
    voiceStop: 'End Call',
    voiceConnecting: 'Connecting...',
    voiceListening: 'Live · Speak now',
    voiceIdle: 'Ready',
    voiceError: 'Connection error',
    voicePromptHint: 'Ask: When should I summon Khaled Al-Mudammar?',
    sendTextPlaceholder: 'Or type a quick question...',
    sendBtn: 'Send',
    savedToast: 'Auto-saved',
    boughtToast: 'Purchased',
    equippedToast: 'Equipped',
    teaToast: 'Mint Tea (+55 HP)',
  },
};
