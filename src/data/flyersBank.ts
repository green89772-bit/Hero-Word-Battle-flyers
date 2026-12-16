import { DEFAULT_WORDS, WordItem } from '../types';
import storyPic1 from '../assets/images/story_golf_pic1_1797404230318.jpg';
import storyPic2 from '../assets/images/story_golf_pic2_1797404231985.jpg';
import storyPic3 from '../assets/images/story_golf_pic3_1797404232773.jpg';

// =========================================================================
// PART 1: Spelling & Dictation 聽寫與拼字測驗 (20% — 10 題 × 2 分)
// =========================================================================
export interface DictationQuestion extends WordItem {
  id: number;
  points: number;
  answerLabel: string;
}

export const PART1_DICTATION_QUESTIONS: DictationQuestion[] = DEFAULT_WORDS.map((item, idx) => ({
  ...item,
  id: idx + 1,
  points: 2,
  answerLabel: item.acceptedSpellings ? item.acceptedSpellings.join(' / ') : item.word,
}));

// =========================================================================
// PART 2: Irregular & Regular Verbs 動詞三態填空 (20% — 5 題 × 4 分，每格 2 分)
// =========================================================================
export interface VerbFormQuestion {
  id: number;
  points: number;
  base: string;
  meaning: string;
  emoji: string;
  pastSimple: string;
  pastParticiple: string;
  choices: string[];
  explanation: string;
}

export const PART2_VERB_QUESTIONS: VerbFormQuestion[] = [
  {
    id: 1,
    points: 4,
    base: 'fall',
    meaning: '掉落',
    emoji: '🍂',
    pastSimple: 'fell',
    pastParticiple: 'fallen',
    choices: ['fell', 'fallen', 'falled', 'felt'],
    explanation: '不規則動詞 A-B-C 型：fall → fell → fallen。',
  },
  {
    id: 2,
    points: 4,
    base: 'hit',
    meaning: '撞擊',
    emoji: '🏌️',
    pastSimple: 'hit',
    pastParticiple: 'hit',
    choices: ['hit', 'hitted', 'hat', 'hitten'],
    explanation: '不規則動詞 A-A-A 三態同形：hit → hit → hit。',
  },
  {
    id: 3,
    points: 4,
    base: 'camp',
    meaning: '露營',
    emoji: '⛺',
    pastSimple: 'camped',
    pastParticiple: 'camped',
    choices: ['camped', 'camp', 'campt', 'camping'],
    explanation: '規則動詞直接字尾加 -ed：camp → camped → camped。',
  },
  {
    id: 4,
    points: 4,
    base: 'give',
    meaning: '給予',
    emoji: '🎁',
    pastSimple: 'gave',
    pastParticiple: 'given',
    choices: ['gave', 'given', 'gived', 'gaved'],
    explanation: '不規則動詞 A-B-C 型：give → gave → given。',
  },
  {
    id: 5,
    points: 4,
    base: 'take',
    meaning: '拿取 / 拍照',
    emoji: '📸',
    pastSimple: 'took',
    pastParticiple: 'taken',
    choices: ['took', 'taken', 'taked', 'tooked'],
    explanation: '不規則動詞 A-B-C 型：take → took → taken。',
  },
];

// =========================================================================
// PART 3: Flyers Reading — Vocabulary Definitions 單字定義配對 (20% — 5 題 × 4 分)
// =========================================================================
export const PART3_WORD_BANK = [
  'a knee',
  'castles',
  'fur',
  'a tortoise',
  'a desert',
  'a nest',
  'air',
  'planets',
] as const;

export type DefinitionWord = (typeof PART3_WORD_BANK)[number];

export interface DefinitionQuestion {
  id: number;
  points: number;
  definition: string;
  answer: DefinitionWord;
  hint: string;
  explanation: string;
}

export const PART3_DEFINITION_QUESTIONS: DefinitionQuestion[] = [
  {
    id: 1,
    points: 4,
    definition: 'This part of the body is in the middle of the leg.',
    answer: 'a knee',
    hint: '關鍵詞：middle of the leg（腿部中間的身體部位）',
    explanation: '腿中間的關節是「膝蓋」a knee（注意單數冠詞 a）。',
  },
  {
    id: 2,
    points: 4,
    definition:
      'These buildings are usually made of stone and they were the houses of kings and queens.',
    answer: 'castles',
    hint: '關鍵詞：buildings（複數）、stone（石頭）、kings and queens（國王與皇后）',
    explanation: '國王和皇后住的石造建築是「城堡」castles（注意 These buildings 提示複數）。',
  },
  {
    id: 3,
    points: 4,
    definition: 'This is one of the slowest animals that lives on land.',
    answer: 'a tortoise',
    hint: '關鍵詞：slowest animals（最慢的動物之一）、lives on land（住在陸地上）',
    explanation: '住在陸地上最慢的動物之一是「陸龜」a tortoise。',
  },
  {
    id: 4,
    points: 4,
    definition:
      'This place is full of sand and very dry; it has few or no plants growing in it.',
    answer: 'a desert',
    hint: '關鍵詞：full of sand（充滿沙子）、very dry（非常乾燥）、few plants',
    explanation: '滿是沙子又乾燥、幾乎沒有植物的地方是「沙漠」a desert。',
  },
  {
    id: 5,
    points: 4,
    definition:
      'This is where most birds keep their babies, feed them and look after them.',
    answer: 'a nest',
    hint: '關鍵詞：birds keep their babies（鳥類養育幼鳥的地方）',
    explanation: '鳥類照顧小鳥寶寶的地方是「鳥巢」a nest。',
  },
];

// =========================================================================
// PART 4: Flyers Reading — Open Cloze 短文克漏字填空 (20% — 5 題 × 4 分)
// =========================================================================
export interface OpenClozeBlank {
  id: 1 | 2 | 3 | 4 | 5;
  points: number;
  acceptedAnswers: string[];
  modelAnswer: string;
  hint: string;
  explanation: string;
  wordNudgePool: string[];
}

export const OPEN_CLOZE_SEGMENTS: { text?: string; blankId?: 1 | 2 | 3 | 4 | 5 }[] = [
  {
    text: 'Something strange happened to me today. I was cycling along the road by the ocean when my wheel hit a rock and I fell ',
  },
  { blankId: 1 },
  {
    text: ' my bike. I cut my knee quite badly. I got up and started walking back home ',
  },
  { blankId: 2 },
  {
    text: ' a big black car appeared on the road. It looked ',
  },
  { blankId: 3 },
  {
    text: ' an expensive car. The driver stopped and asked me if I ',
  },
  { blankId: 4 },
  {
    text: ' all right. It was Frank Roberts, the famous film star! He gave me a lift home, but there was no-one ',
  },
  { blankId: 5 },
  { text: ' to see it.' },
];

export const OPEN_CLOZE_FULL_TEXT =
  'Something strange happened to me today. I was cycling along the road by the ocean when my wheel hit a rock and I fell off my bike. I cut my knee quite badly. I got up and started walking back home when a big black car appeared on the road. It looked like an expensive car. The driver stopped and asked me if I was all right. It was Frank Roberts, the famous film star! He gave me a lift home, but there was no-one there to see it.';

export const PART4_OPEN_CLOZE_QUESTIONS: OpenClozeBlank[] = [
  {
    id: 1,
    points: 4,
    acceptedAnswers: ['off'],
    modelAnswer: 'off',
    hint: '固定片語：從腳踏車上「摔下來」是 fall ____ my bike。',
    explanation: '片語 fall off（從……摔落）。',
    wordNudgePool: ['off', 'when', 'like', 'was', 'there', 'down'],
  },
  {
    id: 2,
    points: 4,
    acceptedAnswers: ['when'],
    modelAnswer: 'when',
    hint: '連接詞：正開始走回家，「就在這時」一輛黑色大車出現了。',
    explanation: '連接詞 when（當……的時候），表示進行中突然發生另一件事。',
    wordNudgePool: ['when', 'off', 'like', 'was', 'there', 'and'],
  },
  {
    id: 3,
    points: 4,
    acceptedAnswers: ['like'],
    modelAnswer: 'like',
    hint: '固定片語：「看起來像」一輛昂貴的車是 looked ____ an expensive car。',
    explanation: '片語 look like（看起來像……）。',
    wordNudgePool: ['like', 'as', 'off', 'when', 'was', 'there'],
  },
  {
    id: 4,
    points: 4,
    acceptedAnswers: ['was'],
    modelAnswer: 'was',
    hint: 'be 動詞時態：前面是過去式 asked me，主詞是 I，所以 be 動詞用過去式。',
    explanation: '配合前文 asked 使用過去式：if I was all right。',
    wordNudgePool: ['was', 'am', 'were', 'is', 'like', 'there'],
  },
  {
    id: 5,
    points: 4,
    acceptedAnswers: ['there', 'home', 'around'],
    modelAnswer: 'there',
    hint: '副詞：電影明星順道載我回家，但「那裡／家裡」沒半個人看到！',
    explanation: '原文標準答案為 there（也接受 home / around）。',
    wordNudgePool: ['there', 'home', 'around', 'here', 'was', 'off'],
  },
];

// =========================================================================
// PART 5 (BOSS): Flyers Writing — Sentence Making & Story Writing (20%)
// =========================================================================
export const WORLD_BEST_FORMULA = '... is / are one of the + 最高級 + 複數名詞 + in the world.';
export const DECIDED_TO_FORMULA = '主詞 + decided to + 原形動詞 (V1) + ...';

export interface StoryPanelData {
  number: 1 | 2 | 3;
  title: string;
  imageSrc: string;
  alt: string;
  keywords: string[];
}

export const GOLF_STORY_PANELS: StoryPanelData[] = [
  {
    number: 1,
    title: 'Picture 1',
    imageSrc: storyPic1,
    alt: 'A sunny day at the golf course with a boy and his grandfather',
    keywords: ['golf', 'grandfather', 'boy', 'sunny'],
  },
  {
    number: 2,
    title: 'Picture 2',
    imageSrc: storyPic2,
    alt: 'The boy hits the golf ball and it falls into the water near a duck',
    keywords: ['hit the ball', 'fall into the water', 'duck'],
  },
  {
    number: 3,
    title: 'Picture 3',
    imageSrc: storyPic3,
    alt: 'The duck gives the golf ball back to the happy boy and grandfather',
    keywords: ['give back', 'happy'],
  },
];

export const GOLF_STORY_MODEL =
  'One sunny day, a boy and his grandfather went to play golf. The boy hit the ball too hard, and it fell into the water near a duck. Then, the duck swam to the boy and gave the ball back to him.';

export type WritingBossQuestion =
  | {
      id: 1;
      kind: 'world-best';
      points: number;
      title: string;
      prompt: string;
      formula: string;
      sampleAnswers: string[];
      explanation: string;
    }
  | {
      id: 2;
      kind: 'decided-to';
      points: number;
      title: string;
      prompt: string;
      formula: string;
      sampleAnswers: string[];
      explanation: string;
    }
  | {
      id: 3;
      kind: 'picture-story';
      points: number;
      title: string;
      prompt: string;
      minWords: number;
      modelStory: string;
      explanation: string;
    };

export const PART5_WRITING_QUESTIONS: WritingBossQuestion[] = [
  {
    id: 1,
    kind: 'world-best',
    points: 4,
    title: 'Part 5-A · 句型造句複習 (1)',
    prompt:
      '請使用「one of the + 最高級 + 複數名詞 + in the world」造一個全新且完整的英文句子（不可抄寫考卷上的定義句）：',
    formula: WORLD_BEST_FORMULA,
    sampleAnswers: [
      'The tortoise is one of the slowest animals in the world.',
      'The Sahara is one of the biggest deserts in the world.',
    ],
    explanation: '注意主詞單複數搭配 is / are、最高級（-est / most）、複數名詞 + in the world。',
  },
  {
    id: 2,
    kind: 'decided-to',
    points: 4,
    title: 'Part 5-A · 句型造句複習 (2)',
    prompt: '請使用「decided to + 原形動詞」造一個「過去式」完整句子（記得加上主詞）：',
    formula: DECIDED_TO_FORMULA,
    sampleAnswers: [
      'Yesterday, we decided to play golf in the park.',
      'Last weekend, my family decided to camp near the lake.',
    ],
    explanation: '記得有主詞，且 decided to 後面接原形動詞 V1（不可加 -ed 或改成過去式）。',
  },
  {
    id: 3,
    kind: 'picture-story',
    points: 12,
    title: 'Part 5-B · Flyers Part 7 看圖寫故事（最終大魔王）',
    prompt:
      '觀察下方三張連環圖（打高爾夫球與小鴨的故事），用英文寫出完整的故事內容（至少 20 個字以上，建議使用過去式描述）。',
    minWords: 20,
    modelStory: GOLF_STORY_MODEL,
    explanation: '至少 20 個英文單字，依序描寫三張圖片（打高爾夫 → 球掉進水裡 → 小鴨歸還球），並多用過去式（went, hit, fell, swam, gave）。',
  },
];

// =========================================================================
// LIVE CHECKERS FOR WRITING & CLOZE
// =========================================================================
export interface WorldBestCheck {
  hasSubjectAndBe: boolean;
  hasOneOfThe: boolean;
  hasSuperlative: boolean;
  hasPluralAndWorld: boolean;
  isCopiedFromExam: boolean;
  isValid: boolean;
}

const IRREGULAR_PLURALS = [
  'people',
  'children',
  'men',
  'women',
  'mice',
  'teeth',
  'feet',
  'fish',
  'sheep',
  'geese',
  'deer',
];

export function checkWorldBestSentence(raw: string): WorldBestCheck {
  const cleaned = raw.trim().replace(/\s+/g, ' ');
  const lower = cleaned.toLowerCase();

  const isCopiedFromExam =
    lower.includes('this is one of the slowest animals that lives on land');

  const matchStructure = lower.match(/^([a-z0-9'’,\-\s]{2,}?)\s+(is|are)\s+one of the\s+(.+)$/i);
  const hasSubjectAndBe = Boolean(lower.match(/^[a-z0-9'’,\-\s]{2,}?\s+(is|are)\b/i));
  const hasOneOfThe = /\bone of the\b/i.test(lower);

  let hasSuperlative = false;
  let hasPluralAndWorld = false;

  if (matchStructure) {
    const rest = matchStructure[3].replace(/[.!?]+$/, '').trim();
    const worldMatch = rest.match(/^(.+?)\s+in the world$/i);
    const middle = worldMatch ? worldMatch[1].trim() : rest;
    const words = middle.split(/\s+/).filter(Boolean);

    const supIdx = words.findIndex((w, i) => {
      if (['best', 'worst', 'least', 'furthest', 'farthest'].includes(w)) return true;
      if (w.length >= 4 && w.endsWith('est')) return true;
      if (w === 'most' && i + 1 < words.length) return true;
      return false;
    });
    hasSuperlative = supIdx !== -1;

    const nounStart = supIdx !== -1 ? (words[supIdx] === 'most' ? supIdx + 2 : supIdx + 1) : 1;
    const nounWords = words.slice(nounStart);
    const hasPluralNoun = nounWords.some((w) => {
      const cleanW = w.replace(/[^a-z]/g, '');
      if (!cleanW) return false;
      if (IRREGULAR_PLURALS.includes(cleanW)) return true;
      return cleanW.length >= 3 && cleanW.endsWith('s') && !cleanW.endsWith('ss');
    });
    hasPluralAndWorld = Boolean(worldMatch) && hasPluralNoun;
  } else {
    hasSuperlative = /\b(best|worst|least|most\s+[a-z]+|[a-z]+est)\b/i.test(lower);
    hasPluralAndWorld = /\bin the world\b/i.test(lower);
  }

  return {
    hasSubjectAndBe,
    hasOneOfThe,
    hasSuperlative,
    hasPluralAndWorld,
    isCopiedFromExam,
    isValid:
      !isCopiedFromExam &&
      hasSubjectAndBe &&
      hasOneOfThe &&
      hasSuperlative &&
      hasPluralAndWorld,
  };
}

export interface DecidedToCheck {
  hasSubject: boolean;
  hasDecidedTo: boolean;
  hasBaseVerb: boolean;
  hasPastTrap: boolean;
  isValid: boolean;
}

const PAST_VERB_TRAPS = new Set([
  'went',
  'ate',
  'saw',
  'gave',
  'took',
  'fell',
  'swam',
  'did',
  'was',
  'were',
  'had',
  'bought',
  'came',
  'ran',
  'sat',
  'played',
  'camped',
  'walked',
  'visited',
  'stayed',
  'watched',
  'studied',
]);

export function checkDecidedToSentence(raw: string): DecidedToCheck {
  const cleaned = raw.trim().replace(/\s+/g, ' ');
  const lower = cleaned.toLowerCase();

  const match = lower.match(/^(.+?)\s+decided\s+to\s+([a-z']+)(.*)$/i);
  const hasDecidedTo = /\bdecided\s+to\b/i.test(lower);
  const beforeDecided = match ? match[1].replace(/[^a-z\s]/gi, '').trim() : '';
  const hasSubject = beforeDecided.length >= 1;
  const nextWord = match ? match[2].replace(/[^a-z]/gi, '') : '';

  const looksLikePastTrap =
    Boolean(nextWord) &&
    (PAST_VERB_TRAPS.has(nextWord) ||
      (nextWord.length >= 5 &&
        nextWord.endsWith('ed') &&
        !['feed', 'need', 'seed', 'sled', 'speed'].includes(nextWord)));

  const hasBaseVerb = Boolean(nextWord && nextWord.length >= 2 && !looksLikePastTrap);

  return {
    hasSubject,
    hasDecidedTo,
    hasBaseVerb,
    hasPastTrap: looksLikePastTrap,
    isValid: hasSubject && hasDecidedTo && hasBaseVerb && countEnglishWords(cleaned) >= 4,
  };
}

export interface PictureStoryCheck {
  wordCount: number;
  meetsLength: boolean;
  mentionsScene1: boolean;
  mentionsScene2: boolean;
  mentionsScene3: boolean;
  sceneCount: number;
  usesPastTense: boolean;
  isValid: boolean;
}

export function checkPictureStory(raw: string): PictureStoryCheck {
  const cleaned = raw.trim().replace(/\s+/g, ' ');
  const lower = cleaned.toLowerCase();
  const wordCount = countEnglishWords(cleaned);
  const meetsLength = wordCount >= 20;

  const mentionsScene1 = /\b(golf|grandfather|grandpa|boy|sunny)\b/i.test(lower);
  const mentionsScene2 = /\b(hit|ball|fall|fell|water|pond|lake|river|duck)\b/i.test(lower);
  const mentionsScene3 = /\b(give|gave|back|happy|smile|smiled|thank|thanked|swam|swim|duck)\b/i.test(lower);
  const sceneCount = [mentionsScene1, mentionsScene2, mentionsScene3].filter(Boolean).length;

  const usesPastTense =
    /\b(was|were|went|played|hit|fell|swam|gave|took|saw|had|said|smiled|thanked|decided|walked|felt|got)\b/i.test(
      lower
    ) || /\b[a-z]{3,}ed\b/i.test(lower);

  return {
    wordCount,
    meetsLength,
    mentionsScene1,
    mentionsScene2,
    mentionsScene3,
    sceneCount,
    usesPastTense,
    isValid: meetsLength && sceneCount >= 2,
  };
}

export function normalizeEnglishAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[.!?,]+$/g, '')
    .replace(/\s+/g, ' ');
}

export function countEnglishWords(raw: string): number {
  const cleaned = raw.trim();
  if (!cleaned) return 0;
  return cleaned
    .split(/\s+/)
    .map((w) => w.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, ''))
    .filter(Boolean).length;
}
