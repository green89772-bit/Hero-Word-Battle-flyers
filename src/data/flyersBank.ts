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
  cluePrompt: string;
  clueTargets: string[];
  hint: string;
  explanation: string;
}

export const PART3_DEFINITION_QUESTIONS: DefinitionQuestion[] = [
  {
    id: 1,
    points: 4,
    definition: 'This part of the body is in the middle of the leg.',
    answer: 'a knee',
    cluePrompt: '先在句子裡點出「腿」的英文單字！',
    clueTargets: ['leg'],
    hint: '關鍵詞：middle of the leg（腿部中間的身體部位）',
    explanation: '腿中間的關節是「膝蓋」a knee（注意單數冠詞 a）。',
  },
  {
    id: 2,
    points: 4,
    definition:
      'These buildings are usually made of stone and they were the houses of kings and queens.',
    answer: 'castles',
    cluePrompt: '先在句子裡點出「石頭」或「國王」的英文！',
    clueTargets: ['stone', 'kings', 'queens'],
    hint: '關鍵詞：buildings（複數）、stone（石頭）、kings and queens（國王與皇后）',
    explanation: '國王和皇后住的石造建築是「城堡」castles（注意 These buildings 提示複數）。',
  },
  {
    id: 3,
    points: 4,
    definition: 'This is one of the slowest animals that lives on land.',
    answer: 'a tortoise',
    cluePrompt: '先在句子裡點出「最慢的」的英文單字！',
    clueTargets: ['slowest'],
    hint: '關鍵詞：slowest animals（最慢的動物之一）、lives on land（住在陸地上）',
    explanation: '住在陸地上最慢的動物之一是「陸龜」a tortoise。',
  },
  {
    id: 4,
    points: 4,
    definition:
      'This place is full of sand and very dry; it has few or no plants growing in it.',
    answer: 'a desert',
    cluePrompt: '先在句子裡點出「沙子」或「乾燥的」的英文！',
    clueTargets: ['sand', 'dry'],
    hint: '關鍵詞：full of sand（充滿沙子）、very dry（非常乾燥）、few plants',
    explanation: '滿是沙子又乾燥、幾乎沒有植物的地方是「沙漠」a desert。',
  },
  {
    id: 5,
    points: 4,
    definition:
      'This is where most birds keep their babies, feed them and look after them.',
    answer: 'a nest',
    cluePrompt: '先在句子裡點出「鳥類」或「寶寶」的英文！',
    clueTargets: ['birds', 'babies'],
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
  sentenceBefore: string;
  sentenceAfter: string;
  fullSentence: string;
  acceptedAnswers: string[];
  modelAnswer: string;
  choices: string[];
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

export interface StoryGateQuestion {
  id: number;
  question: string;
  options: { id: string; emoji: string; label: string; correct: boolean }[];
  wrongTip: string;
}

export const PART4_STORY_GATE_QUESTIONS: StoryGateQuestion[] = [
  {
    id: 1,
    question: '主角今天是騎什麼不小心摔倒的？',
    options: [
      { id: 'bike', emoji: '🚲', label: '腳踏車 (bike)', correct: true },
      { id: 'skate', emoji: '🛹', label: '滑板 (skateboard)', correct: false },
    ],
    wrongTip: '再看一下第一段喔！找找看 cycling 和 bike 在哪裡～',
  },
  {
    id: 2,
    question: '後來開黑色大車停下來載他回家的是誰？',
    options: [
      { id: 'star', emoji: '🎬', label: '電影明星 (film star)', correct: true },
      { id: 'police', emoji: '👮', label: '警察叔叔 (police)', correct: false },
    ],
    wrongTip: '再看一下最後一句！Frank Roberts 是 famous ____！',
  },
];

export const PART4_OPEN_CLOZE_QUESTIONS: OpenClozeBlank[] = [
  {
    id: 1,
    points: 4,
    sentenceBefore: 'My wheel hit a rock and I fell',
    sentenceAfter: 'my bike.',
    fullSentence: 'My wheel hit a rock and I fell off my bike.',
    acceptedAnswers: ['off'],
    modelAnswer: 'off',
    choices: ['off', 'on', 'down', 'out'],
    hint: '從腳踏車上「摔下來」是 fall ____ my bike。',
    explanation: '片語 fall off（從……摔落）。',
    wordNudgePool: ['off', 'on', 'down', 'out'],
  },
  {
    id: 2,
    points: 4,
    sentenceBefore: 'I started walking back home',
    sentenceAfter: 'a big black car appeared on the road.',
    fullSentence: 'I started walking back home when a big black car appeared on the road.',
    acceptedAnswers: ['when'],
    modelAnswer: 'when',
    choices: ['when', 'because', 'but', 'and'],
    hint: '正在走回家，「就在這時」一輛黑色大車出現了。',
    explanation: 'when（當……的時候），表示進行中突然發生另一件事。',
    wordNudgePool: ['when', 'because', 'but', 'and'],
  },
  {
    id: 3,
    points: 4,
    sentenceBefore: 'It looked',
    sentenceAfter: 'an expensive car.',
    fullSentence: 'It looked like an expensive car.',
    acceptedAnswers: ['like'],
    modelAnswer: 'like',
    choices: ['like', 'as', 'for', 'at'],
    hint: '「看起來像」是 looked ____ an expensive car。',
    explanation: '片語 look like（看起來像……）。',
    wordNudgePool: ['like', 'as', 'for', 'at'],
  },
  {
    id: 4,
    points: 4,
    sentenceBefore: 'The driver stopped and asked me if I',
    sentenceAfter: 'all right.',
    fullSentence: 'The driver stopped and asked me if I was all right.',
    acceptedAnswers: ['was'],
    modelAnswer: 'was',
    choices: ['was', 'am', 'is', 'were'],
    hint: '前面是過去式 asked me，主詞是 I，be 動詞要用過去式喔！',
    explanation: '配合前文 asked 使用過去式：if I was all right。',
    wordNudgePool: ['was', 'am', 'is', 'were'],
  },
  {
    id: 5,
    points: 4,
    sentenceBefore: 'He gave me a lift home, but there was no-one',
    sentenceAfter: 'to see it.',
    fullSentence: 'He gave me a lift home, but there was no-one there to see it.',
    acceptedAnswers: ['there', 'home', 'around'],
    modelAnswer: 'there',
    choices: ['there', 'here', 'was', 'off'],
    hint: '電影明星載我回家，但「那裡」沒有半個人看到！',
    explanation: 'there（在那裡），no-one there to see it。',
    wordNudgePool: ['there', 'here', 'was', 'off'],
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

export interface TrapBlock {
  text: string;
  tip: string;
}

export type WritingBossQuestion =
  | {
      id: number;
      kind: 'world-best';
      points: number;
      title: string;
      prompt: string;
      formula: string;
      correctBlocks: string[];
      trapBlocks: TrapBlock[];
      targetSentence: string;
      sampleAnswers: string[];
      explanation: string;
    }
  | {
      id: number;
      kind: 'decided-to';
      points: number;
      title: string;
      prompt: string;
      formula: string;
      correctBlocks: string[];
      trapBlocks: TrapBlock[];
      targetSentence: string;
      sampleAnswers: string[];
      explanation: string;
    }
  | {
      id: number;
      kind: 'picture-story';
      points: number;
      title: string;
      prompt: string;
      panelIndex: 0 | 1 | 2;
      correctBlocks: string[];
      trapBlocks: TrapBlock[];
      targetSentence: string;
      isFinalPanel?: boolean;
      minWords: number;
      modelStory: string;
      explanation: string;
    };

export const PART5_WRITING_QUESTIONS: WritingBossQuestion[] = [
  {
    id: 1,
    kind: 'world-best',
    points: 4,
    title: '句型積木 1',
    prompt: '點積木拼出「撒哈拉是世界上最大的沙漠之一」',
    formula: WORLD_BEST_FORMULA,
    correctBlocks: ['The Sahara', 'is', 'one of the', 'biggest', 'deserts', 'in the world.'],
    trapBlocks: [
      {
        text: 'desert',
        tip: '小心陷阱！one of the 後面要用複數名詞 deserts 喔！',
      },
    ],
    targetSentence: 'The Sahara is one of the biggest deserts in the world.',
    sampleAnswers: [
      'The tortoise is one of the slowest animals in the world.',
      'The Sahara is one of the biggest deserts in the world.',
    ],
    explanation: '記得 one of the 後面接最高級＋複數名詞（deserts）＋ in the world！',
  },
  {
    id: 2,
    kind: 'decided-to',
    points: 4,
    title: '句型積木 2',
    prompt: '點積木拼出「昨天我們決定在公園打高爾夫球」',
    formula: DECIDED_TO_FORMULA,
    correctBlocks: ['Yesterday,', 'we', 'decided to', 'play', 'golf', 'in the park.'],
    trapBlocks: [
      {
        text: 'played',
        tip: '小心陷阱！decided to 後面要接原形動詞 play，不能加 -ed 喔！',
      },
    ],
    targetSentence: 'Yesterday, we decided to play golf in the park.',
    sampleAnswers: [
      'Yesterday, we decided to play golf in the park.',
      'Last weekend, my family decided to camp near the lake.',
    ],
    explanation: 'decided to 後面要接原形動詞 play 喔！',
  },
  {
    id: 3,
    kind: 'picture-story',
    points: 4,
    title: '看圖拼故事（1 / 3）',
    prompt: '看圖 1，點積木拼出故事開頭！',
    panelIndex: 0,
    correctBlocks: ['One sunny day,', 'a boy and his grandfather', 'went', 'to play golf.'],
    trapBlocks: [
      {
        text: 'go',
        tip: '講過去發生的故事要用過去式 went，不是 go 喔！',
      },
    ],
    targetSentence: 'One sunny day, a boy and his grandfather went to play golf.',
    minWords: 20,
    modelStory: GOLF_STORY_MODEL,
    explanation: '圖 1：One sunny day, a boy and his grandfather went to play golf.',
  },
  {
    id: 4,
    kind: 'picture-story',
    points: 4,
    title: '看圖拼故事（2 / 3）',
    prompt: '看圖 2，球發生什麼事了？',
    panelIndex: 1,
    correctBlocks: ['The boy', 'hit the ball', 'too hard,', 'and it fell', 'into the water near a duck.'],
    trapBlocks: [
      {
        text: 'and it fall',
        tip: '講故事要用過去式！fall 的過去式是 fell 喔！',
      },
    ],
    targetSentence: 'The boy hit the ball too hard, and it fell into the water near a duck.',
    minWords: 20,
    modelStory: GOLF_STORY_MODEL,
    explanation: '圖 2：hit 的過去式還是 hit，fall 的過去式是 fell！',
  },
  {
    id: 5,
    kind: 'picture-story',
    points: 4,
    title: '看圖拼故事（3 / 3）',
    prompt: '看圖 3，最後小鴨幫了什麼忙？',
    panelIndex: 2,
    correctBlocks: ['Then,', 'the duck swam', 'to the boy', 'and gave', 'the ball back to him.'],
    trapBlocks: [
      {
        text: 'and give',
        tip: '講故事要用過去式！give 的過去式是 gave 喔！',
      },
    ],
    targetSentence: 'Then, the duck swam to the boy and gave the ball back to him.',
    isFinalPanel: true,
    minWords: 20,
    modelStory: GOLF_STORY_MODEL,
    explanation: '圖 3：swim → swam、give → gave，故事完成囉！',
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
