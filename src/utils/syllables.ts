import { WordItem } from '../types';

export interface ParsedSyllableWord {
  prefix: string | null; // e.g., 'a' or 'an'
  syllables: string[]; // lowercase syllable chunks, e.g. ['pho', 'tog', 'ra', 'pher']
  cleanWord: string; // full spoken phrase without hyphens
}

const KNOWN_SYLLABLES: Record<string, string[]> = {
  photographer: ['pho', 'tog', 'ra', 'pher'],
  veterinarian: ['vet', 'er', 'in', 'ar', 'ian'],
  mechanic: ['me', 'chan', 'ic'],
  salesclerk: ['sales', 'clerk'],
  factory: ['fac', 'to', 'ry'],
  worker: ['work', 'er'],
  baker: ['ba', 'ker'],
  teacher: ['tea', 'cher'],
  doctor: ['doc', 'tor'],
  nurse: ['nur', 'se'],
  farmer: ['far', 'mer'],
  singer: ['sing', 'er'],
  driver: ['dri', 'ver'],
  student: ['stu', 'dent'],
  dentist: ['den', 'tist'],
  police: ['po', 'lice'],
  officer: ['of', 'fi', 'cer'],
  firefighter: ['fire', 'fight', 'er'],
  scientist: ['sci', 'en', 'tist'],
  astronaut: ['as', 'tro', 'naut'],
  engineer: ['en', 'gi', 'neer'],
  artist: ['ar', 'tist'],
  cook: ['co', 'ok'],
  chef: ['ch', 'ef'],
  pilot: ['pi', 'lot'],
  apple: ['ap', 'ple'],
  banana: ['ba', 'na', 'na'],
  elephant: ['el', 'e', 'phant'],
  extinct: ['ex', 'tinct'],
  autumn: ['au', 'tumn'],
  centre: ['cen', 'tre'],
  center: ['cen', 'ter'],
  century: ['cen', 'tu', 'ry'],
  knee: ['kn', 'ee'],
  elbow: ['el', 'bow'],
  tortoise: ['tor', 'toise'],
  nest: ['ne', 'st'],
  desert: ['de', 'sert'],
  planet: ['pla', 'net'],
  planets: ['pla', 'nets'],
  dark: ['da', 'rk'],
  everywhere: ['ev', 'ery', 'where'],
  bridge: ['bri', 'dge'],
  fog: ['f', 'og'],
  stadium: ['sta', 'di', 'um'],
  pizza: ['piz', 'za'],
};

const DISTRACTOR_SYLLABLES = [
  'ter',
  'man',
  'ing',
  'er',
  'tion',
  'ly',
  'ble',
  'con',
  'pre',
  'or',
  'al',
  'en',
  'ist',
  'ment',
  'per',
  'ra',
  'to',
  'ba',
  'ver',
  'kin',
];

function splitSingleEnglishWord(raw: string): string[] {
  const lower = raw.toLowerCase().trim();
  if (!lower) return [];

  if (lower.includes('-')) {
    return lower.split('-').map((s) => s.trim()).filter(Boolean);
  }

  if (KNOWN_SYLLABLES[lower]) {
    return [...KNOWN_SYLLABLES[lower]];
  }

  if (lower.length <= 3) {
    return lower.length === 3 ? [lower.slice(0, 1), lower.slice(1)] : [lower];
  }

  const rawChunks = lower.match(/[^aeiouy]*[aeiouy]+(?:[^aeiouy](?![aeiouy]))*/gi);
  if (!rawChunks || rawChunks.length <= 1) {
    const mid = Math.ceil(lower.length / 2);
    return [lower.slice(0, mid), lower.slice(mid)].filter(Boolean);
  }

  const merged: string[] = [];
  for (let i = 0; i < rawChunks.length; i++) {
    const piece = rawChunks[i];
    if (merged.length > 0 && piece === 'e' && i === rawChunks.length - 1) {
      merged[merged.length - 1] += piece;
    } else if (merged.length > 0 && !/[aeiouy]/.test(piece)) {
      merged[merged.length - 1] += piece;
    } else {
      merged.push(piece);
    }
  }

  if (merged.length === 1 && merged[0].length >= 4) {
    const mid = Math.ceil(merged[0].length / 2);
    return [merged[0].slice(0, mid), merged[0].slice(mid)];
  }

  return merged;
}

export function parseSyllableWord(item: WordItem): ParsedSyllableWord {
  const raw = item.word.trim();
  const match = raw.match(/^(a|an)\s+(.+)$/i);
  const prefix = match ? match[1].toLowerCase() : null;
  const remainder = match ? match[2].trim() : raw;
  const cleanWord = raw.replace(/-/g, '');

  if (item.syllables && item.syllables.length > 0) {
    return {
      prefix,
      syllables: item.syllables.map((s) => s.toLowerCase()),
      cleanWord,
    };
  }

  const words = remainder.split(/\s+/).filter(Boolean);
  const syllables = words.flatMap((w) => splitSingleEnglishWord(w));
  return {
    prefix,
    syllables: syllables.length > 0 ? syllables : [remainder.toLowerCase()],
    cleanWord,
  };
}

export function buildDistractorSyllables(realSyllables: string[], count = 2): string[] {
  const used = new Set(realSyllables.map((s) => s.toLowerCase()));
  const pool = DISTRACTOR_SYLLABLES.filter((d) => !used.has(d));
  return pool.sort(() => Math.random() - 0.5).slice(0, count);
}

export interface ParsedBossLetters {
  prefix: string | null;
  groups: string[];
  letters: string[];
  cleanWord: string;
}

export function parseBossLetters(item: WordItem): ParsedBossLetters {
  const cleanWord = item.word.trim().replace(/-/g, '');
  const match = cleanWord.match(/^(a|an)\s+(.+)$/i);
  const prefix = match ? match[1].toLowerCase() : null;
  const remainder = match ? match[2].trim() : cleanWord;
  const groups = remainder
    .split(/\s+/)
    .map((g) => g.toLowerCase().replace(/[^a-z]/g, ''))
    .filter(Boolean);
  const letters = groups.join('').split('');
  return { prefix, groups, letters, cleanWord };
}

export function buildDistractorLetters(realLetters: string[], count = 2): string[] {
  const freq = new Set(realLetters.map((c) => c.toLowerCase()));
  const common = 'aeiourstlnpmcbdfghk'.split('').filter((c) => !freq.has(c));
  return common.sort(() => Math.random() - 0.5).slice(0, count);
}

export interface FillSlotItem {
  ch: string;
  blank: boolean;
  blankOrder: number; // 0..blankCount-1 if blank, else -1
}

export interface ParsedFillWord {
  prefix: string | null;
  groups: FillSlotItem[][];
  missingLetters: string[];
  cleanWord: string;
}

/**
 * Part 1 Dictation format: all letters are blanks so students listen and spell the complete word.
 */
export function parseDictationWord(item: WordItem, overrideSpelling?: string): ParsedFillWord {
  const effectiveItem = overrideSpelling ? { ...item, word: overrideSpelling } : item;
  const boss = parseBossLetters(effectiveItem);
  let blankOrder = 0;
  const missingLetters: string[] = [];

  const groups: FillSlotItem[][] = boss.groups.map((grp) =>
    grp.split('').map((ch) => {
      missingLetters.push(ch);
      return { ch, blank: true, blankOrder: blankOrder++ };
    })
  );

  return {
    prefix: boss.prefix,
    groups,
    missingLetters,
    cleanWord: boss.cleanWord,
  };
}

export function parseClozeFirstLetterWord(item: WordItem): ParsedFillWord {
  const boss = parseBossLetters(item);
  let blankOrder = 0;
  const missingLetters: string[] = [];

  const groups: FillSlotItem[][] = boss.groups.map((grp) =>
    grp.split('').map((ch, i) => {
      const isBlank = i > 0 || grp.length === 1;
      if (isBlank) {
        missingLetters.push(ch);
        return { ch, blank: true, blankOrder: blankOrder++ };
      }
      return { ch, blank: false, blankOrder: -1 };
    })
  );

  return {
    prefix: boss.prefix,
    groups,
    missingLetters,
    cleanWord: boss.cleanWord,
  };
}

export function parseFillInWord(item: WordItem): ParsedFillWord {
  return parseDictationWord(item);
}


