export type HeroId = 'chicky' | 'bunny' | 'bear' | 'kitty' | 'boss';

export interface HeroConfig {
  id: HeroId;
  name: string;
  pwr: number; // 1..5
  spd: number; // 1..5
  stars: number; // 1..5
  cardBg: string;
  cardInnerBg: string;
  cardBorder: string;
  ribbonBg: string;
  ribbonShadow: string;
  hudRingBg: string;
  hudRingBorder: string;
  hudBarBg: string;
  cornerIcon: 'star' | 'carrot' | 'paw';
  attackIcon: string;
  moves: [string, string, string]; // Tier 1, Tier 2, Tier 3 Ultimate
}

export interface WordItem {
  word: string;
  emoji: string;
  meaning?: string;
  syllables?: string[];
  acceptedSpellings?: string[];
  note?: string;
  sentence?: string;
  blankDisplay?: string;
  fullSentence?: string;
}

export type SceneId = 'meadow' | 'forest' | 'ocean' | 'space';

export interface SceneConfig {
  id: SceneId;
  name: string;
  emoji: string;
}

export type GameMode = 'vocab' | 'grammar' | 'error' | 'sentence' | 'reading';

export type GearId = 'crown' | 'shades' | 'wings' | 'aura';

export interface HeroGearConfig {
  id: GearId;
  name: string;
  emoji: string;
  unlockHint: string;
}

export const HERO_GEARS: HeroGearConfig[] = [
  { id: 'crown', name: '黃金皇冠', emoji: '👑', unlockHint: '初始即可穿戴' },
  { id: 'shades', name: '酷炫墨鏡', emoji: '🕶️', unlockHint: '初始即可穿戴' },
  { id: 'wings', name: '彩虹翅膀', emoji: '🪽', unlockHint: '贏得 1 場解鎖' },
  { id: 'aura', name: '傳說光環', emoji: '🔥', unlockHint: '打敗寫作魔王解鎖' },
];

export interface StageMeta {
  id: GameMode;
  step: number;
  shortLabel: string;
  label: string;
  emoji: string;
  subtitle: string;
  points: number;
}

export const STAGE_LIST: StageMeta[] = [
  { id: 'vocab', step: 1, shortLabel: '1.聽寫拼字', label: '🎧 Part 1 聽寫與拼字', emoji: '🎧', subtitle: '10題·20%', points: 20 },
  { id: 'grammar', step: 2, shortLabel: '2.動詞三態', label: '⚡ Part 2 動詞三態', emoji: '⚡', subtitle: '5題·20%', points: 20 },
  { id: 'error', step: 3, shortLabel: '3.定義配對', label: '📖 Part 3 單字定義', emoji: '📖', subtitle: '5題·20%', points: 20 },
  { id: 'sentence', step: 4, shortLabel: '4.短文填空', label: '✍️ Part 4 短文克漏字', emoji: '✍️', subtitle: '5題·20%', points: 20 },
  { id: 'reading', step: 5, shortLabel: '5.寫作魔王', label: '👑 Part 5 句型與看圖寫作', emoji: '👑', subtitle: '3題·20%', points: 20 },
];

export interface HeroProgress {
  stageStars: Record<GameMode, number>;
  totalWins: number;
  bossWins: number;
  equippedGear: GearId[];
}

export const BOSS_MAX_HP = 180;

export const BOSS_HERO: HeroConfig = {
  id: 'boss',
  name: 'KING DRAGON',
  pwr: 5,
  spd: 4,
  stars: 5,
  cardBg: 'linear-gradient(180deg, #E8C5FF 0%, #B46CF2 100%)',
  cardInnerBg: 'radial-gradient(circle at 50% 42%, #F9ECFF 0%, #CFA2FF 100%)',
  cardBorder: '#6D2E9C',
  ribbonBg: 'linear-gradient(180deg, #FF7B54 0%, #D93B4E 100%)',
  ribbonShadow: '#871E2E',
  hudRingBg: 'linear-gradient(180deg, #D58CFF 0%, #7C3AED 100%)',
  hudRingBorder: '#4C1D95',
  hudBarBg: 'linear-gradient(180deg, #C084FC 0%, #7E22CE 100%)',
  cornerIcon: 'star',
  attackIcon: '🔥',
  moves: ['FIRE BREATH!', 'TAIL SMASH!', 'MEGA METEOR!'],
};

export const HEROES: HeroConfig[] = [
  {
    id: 'chicky',
    name: 'CHICKY',
    pwr: 3,
    spd: 5,
    stars: 5,
    cardBg: 'linear-gradient(180deg, #FFF7C2 0%, #FFE07A 100%)',
    cardInnerBg: 'radial-gradient(circle at 50% 42%, #FFFBE0 0%, #FFE382 100%)',
    cardBorder: '#D48A1A',
    ribbonBg: 'linear-gradient(180deg, #FFD452 0%, #F5A623 100%)',
    ribbonShadow: '#B56B0C',
    hudRingBg: 'linear-gradient(180deg, #FFE878 0%, #F4B32A 100%)',
    hudRingBorder: '#A96312',
    hudBarBg: 'linear-gradient(180deg, #FFDF73 0%, #EBA631 100%)',
    cornerIcon: 'star',
    attackIcon: '🥊',
    moves: ['QUICK JAB!', 'DOUBLE PUNCH!', 'GOLDEN UPPERCUT!'],
  },
  {
    id: 'bunny',
    name: 'BUNNY',
    pwr: 4,
    spd: 4,
    stars: 5,
    cardBg: 'linear-gradient(180deg, #FFE4EE 0%, #FFB8D2 100%)',
    cardInnerBg: 'radial-gradient(circle at 50% 42%, #FFF5F8 0%, #FFCEDF 100%)',
    cardBorder: '#C75C85',
    ribbonBg: 'linear-gradient(180deg, #FFA2C4 0%, #EA709E 100%)',
    ribbonShadow: '#A63E68',
    hudRingBg: 'linear-gradient(180deg, #FFC3D9 0%, #EC7EA8 100%)',
    hudRingBorder: '#A63E68',
    hudBarBg: 'linear-gradient(180deg, #FFB8D2 0%, #E779A2 100%)',
    cornerIcon: 'carrot',
    attackIcon: '🥕',
    moves: ['CARROT TOSS!', 'BUNNY KICK!', 'MEGA CARROT BEAM!'],
  },
  {
    id: 'bear',
    name: 'BEAR',
    pwr: 5,
    spd: 3,
    stars: 5,
    cardBg: 'linear-gradient(180deg, #F6DFC2 0%, #DEB07D 100%)',
    cardInnerBg: 'radial-gradient(circle at 50% 42%, #FCF0E0 0%, #E8C094 100%)',
    cardBorder: '#8D582C',
    ribbonBg: 'linear-gradient(180deg, #D99B62 0%, #B3703B 100%)',
    ribbonShadow: '#74421C',
    hudRingBg: 'linear-gradient(180deg, #E8BA88 0%, #BC7D45 100%)',
    hudRingBorder: '#74421C',
    hudBarBg: 'linear-gradient(180deg, #E3B07E 0%, #BA7A43 100%)',
    cornerIcon: 'paw',
    attackIcon: '🐾',
    moves: ['PAW SLAM!', 'BEAR CRUSH!', 'THUNDER ROAR!'],
  },
  {
    id: 'kitty',
    name: 'KITTY',
    pwr: 3,
    spd: 5,
    stars: 5,
    cardBg: 'linear-gradient(180deg, #DAF7EE 0%, #9DE0CB 100%)',
    cardInnerBg: 'radial-gradient(circle at 50% 42%, #F3FCF9 0%, #BFECE0 100%)',
    cardBorder: '#4C9A82',
    ribbonBg: 'linear-gradient(180deg, #FFA998 0%, #EE7C6B 100%)',
    ribbonShadow: '#AD483B',
    hudRingBg: 'linear-gradient(180deg, #A9EBD7 0%, #58B89A 100%)',
    hudRingBorder: '#347A64',
    hudBarBg: 'linear-gradient(180deg, #A3E5D0 0%, #57B496 100%)',
    cornerIcon: 'star',
    attackIcon: '⭐',
    moves: ['STAR CLAW!', 'COMET DASH!', 'SUPER STAR BEAM!'],
  },
];

export const SCENES: SceneConfig[] = [
  { id: 'meadow', name: 'Candy Meadow', emoji: '🍭' },
  { id: 'forest', name: 'Magic Forest', emoji: '🌲' },
  { id: 'ocean', name: 'Sunny Beach', emoji: '🏖️' },
  { id: 'space', name: 'Starry Space', emoji: '🪐' },
];

export const DEFAULT_WORDS: WordItem[] = [
  {
    word: 'autumn',
    emoji: '🍂🍁',
    meaning: '秋天',
    syllables: ['au', 'tumn'],
    note: '檢核上次錯字：字尾 -mn（n 不發音）',
  },
  {
    word: 'centre',
    emoji: '🏙️📍',
    meaning: '中心（市中心）',
    syllables: ['cen', 'tre'],
    acceptedSpellings: ['centre', 'center'],
    note: '檢核上次錯字：中心（英式 centre / 美式 center 皆正確）',
  },
  {
    word: 'century',
    emoji: '⏳🏛️',
    meaning: '世紀（一百年）',
    syllables: ['cen', 'tu', 'ry'],
    note: '檢核上次錯字：世紀',
  },
  {
    word: 'knee',
    emoji: '🦵',
    meaning: '膝蓋',
    syllables: ['kn', 'ee'],
    note: '字首 k 不發音',
  },
  {
    word: 'elbow',
    emoji: '💪',
    meaning: '手肘',
    syllables: ['el', 'bow'],
    note: '注意字尾 -bow 拼法',
  },
  {
    word: 'tortoise',
    emoji: '🐢🌿',
    meaning: '烏龜（陸龜）',
    syllables: ['tor', 'toise'],
    note: '注意拼字 -toise',
  },
  {
    word: 'nest',
    emoji: '🪺🐦',
    meaning: '鳥巢',
    syllables: ['ne', 'st'],
    note: '鳥巢 nest',
  },
  {
    word: 'desert',
    emoji: '🏜️🌵',
    meaning: '沙漠',
    syllables: ['de', 'sert'],
    note: '單數一個 s（小心別拼成 dessert 甜點）',
  },
  {
    word: 'planet',
    emoji: '🪐🌍',
    meaning: '行星',
    syllables: ['pla', 'net'],
    acceptedSpellings: ['planet', 'planets'],
    note: 'planet / planets 皆可',
  },
  {
    word: 'fog',
    emoji: '🌫️',
    meaning: '濃霧',
    syllables: ['f', 'og'],
    note: '濃霧 fog',
  },
];
