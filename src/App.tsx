import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Backpack,
  Eye,
  Lightbulb,
  Lock,
  RotateCcw,
  Settings,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  BOSS_HERO,
  DEFAULT_WORDS,
  GameMode,
  GearId,
  HERO_GEARS,
  HEROES,
  HeroConfig,
  HeroProgress,
  STAGE_LIST,
  WordItem,
} from './types';
import {
  DefinitionWord,
  PART2_VERB_QUESTIONS,
  PART3_DEFINITION_QUESTIONS,
  PART4_OPEN_CLOZE_QUESTIONS,
  PART5_WRITING_QUESTIONS,
} from './data/flyersBank';
import {
  HERO_DISPLAY_NAME,
  Hero3DPortrait,
  HeroSpotlightStage,
  MEADOW_BG_SRC,
} from './components/HeroArt';
import {
  OpenClozeBoard,
  VerbFormsBoard,
  VocabDefinitionsBoard,
  WritingBossBoard,
} from './components/FlyersBoards';
import { AnswerKeyModal } from './components/AnswerKeyModal';
import { BackpackModal, SettingsModal } from './components/DrawerModals';
import { ParsedFillWord, parseDictationWord } from './utils/syllables';
import {
  playBotWarning,
  playClashParry,
  playClick,
  playHint,
  playLetterPop,
  playPoofHit,
  playSuperHit,
  playVictory,
  playWrongBoing,
  setMuted,
  speakWord,
} from './utils/sound';

const PROGRESS_STORAGE_KEY = 'flyers_hero_progress_v2';
const WORDS_STORAGE_KEY = 'flyers_battle_words_v3';

const DEFAULT_PROGRESS: HeroProgress = {
  stageStars: { vocab: 0, grammar: 0, error: 0, sentence: 0, reading: 0 },
  totalWins: 0,
  bossWins: 0,
  equippedGear: [],
};

const SEGMENT_CONFIG: {
  id: GameMode;
  pillLabel: string;
  bg: string;
  activeBg: string;
}[] = [
  { id: 'vocab', pillLabel: 'Part 1', bg: '#F5A623', activeBg: '#E38E12' },
  { id: 'grammar', pillLabel: 'Part 2', bg: '#EC4C5E', activeBg: '#D63547' },
  { id: 'error', pillLabel: 'Part 3', bg: '#25C16F', activeBg: '#1BA85D' },
  { id: 'sentence', pillLabel: 'Part 4', bg: '#2D9CDB', activeBg: '#1E82BD' },
  { id: 'reading', pillLabel: 'BOSS', bg: '#9B4DCA', activeBg: '#7E35AD' },
];

const LETTER_TILE_THEMES = [
  { bg: '#FFF7DF', border: '#E5A93B', text: '#6B4206' },
  { bg: '#FDECEF', border: '#E27A8B', text: '#7C2334' },
  { bg: '#E8F9EF', border: '#54BE83', text: '#165834' },
  { bg: '#E8F4FC', border: '#5AAAE0', text: '#144D73' },
  { bg: '#F4ECFC', border: '#A574D4', text: '#4E2278' },
];

function loadHeroProgress(): HeroProgress {
  if (typeof window === 'undefined') return { ...DEFAULT_PROGRESS };
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw);
    return {
      stageStars: {
        vocab: Number(parsed?.stageStars?.vocab || 0),
        grammar: Number(parsed?.stageStars?.grammar || 0),
        error: Number(parsed?.stageStars?.error || 0),
        sentence: Number(parsed?.stageStars?.sentence || 0),
        reading: Number(parsed?.stageStars?.reading || 0),
      },
      totalWins: Number(parsed?.totalWins || 0),
      bossWins: Number(parsed?.bossWins || 0),
      equippedGear: Array.isArray(parsed?.equippedGear) ? parsed.equippedGear : [],
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

function getUnlockedGears(p: HeroProgress): GearId[] {
  const list: GearId[] = ['crown', 'shades'];
  if (p.totalWins >= 1) list.push('wings');
  if (p.bossWins >= 1) list.push('aura');
  return list;
}

function enrichWord(item: WordItem): WordItem {
  const clean = item.word.trim().toLowerCase().replace(/-/g, '');
  const matched = DEFAULT_WORDS.find(
    (d) =>
      d.word.toLowerCase() === clean ||
      d.acceptedSpellings?.some((s) => s.toLowerCase() === clean)
  );
  return {
    word: item.word.trim(),
    emoji: (item.emoji || matched?.emoji || '⭐').trim(),
    meaning: item.meaning !== undefined ? item.meaning : matched?.meaning,
    syllables: item.syllables || matched?.syllables,
    acceptedSpellings: item.acceptedSpellings || matched?.acceptedSpellings,
    note: item.note || matched?.note,
    sentence: item.sentence || matched?.sentence,
    blankDisplay: item.blankDisplay || matched?.blankDisplay,
    fullSentence: item.fullSentence || matched?.fullSentence,
  };
}

function loadInitialWords(): WordItem[] {
  if (typeof window === 'undefined') return [...DEFAULT_WORDS];
  const params = new URLSearchParams(window.location.search);
  const encoded = params.get('w');
  if (encoded) {
    try {
      const json = decodeURIComponent(escape(atob(encoded)));
      const parsed = JSON.parse(json);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
          .slice(0, 15)
          .filter((x) => x && typeof x.word === 'string' && x.word.trim())
          .map((x) => enrichWord(x));
      }
    } catch {
      try {
        const parsed = JSON.parse(decodeURIComponent(atob(encoded)));
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.slice(0, 15).map((x: WordItem) => enrichWord(x));
        }
      } catch {
        // Fallback
      }
    }
  }
  const saved = window.localStorage.getItem(WORDS_STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.slice(0, 15).map((x: WordItem) => enrichWord(x));
      }
    } catch {
      // Fallback
    }
  }
  return [...DEFAULT_WORDS];
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getStageQuestionCount(mode: GameMode, vocabWords: WordItem[]): number {
  if (mode === 'vocab') return vocabWords.length || DEFAULT_WORDS.length;
  if (mode === 'grammar') return PART2_VERB_QUESTIONS.length;
  if (mode === 'error') return PART3_DEFINITION_QUESTIONS.length;
  if (mode === 'sentence') return PART4_OPEN_CLOZE_QUESTIONS.length;
  return PART5_WRITING_QUESTIONS.length;
}

interface LetterTile {
  id: number;
  ch: string;
  used: boolean;
  themeIdx: number;
}

type FighterAnim = 'idle' | 'dash' | 'hit' | 'clash';

/** Crisp golden 4-corner frame bracket matching the reference image */
const GoldenCornerBrackets: React.FC = () => (
  <>
    <span className="pointer-events-none absolute -top-1.5 -left-1.5 w-7 h-7 rounded-tl-2xl border-t-[5px] border-l-[5px] border-[#FFD24C] drop-shadow-[0_2px_4px_rgba(180,105,0,0.65)]" />
    <span className="pointer-events-none absolute -top-1.5 -right-1.5 w-7 h-7 rounded-tr-2xl border-t-[5px] border-r-[5px] border-[#FFD24C] drop-shadow-[0_2px_4px_rgba(180,105,0,0.65)]" />
    <span className="pointer-events-none absolute -bottom-1.5 -left-1.5 w-7 h-7 rounded-bl-2xl border-b-[5px] border-l-[5px] border-[#FFD24C] drop-shadow-[0_2px_4px_rgba(180,105,0,0.65)]" />
    <span className="pointer-events-none absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-br-2xl border-b-[5px] border-r-[5px] border-[#FFD24C] drop-shadow-[0_2px_4px_rgba(180,105,0,0.65)]" />
  </>
);

export default function App() {
  const [screen, setScreen] = useState<'lobby' | 'battle'>('lobby');
  const [selectedHero, setSelectedHero] = useState<HeroConfig>(HEROES[0]);
  const [botHero, setBotHero] = useState<HeroConfig>(HEROES[1]);
  const [gameMode, setGameMode] = useState<GameMode>('vocab');
  const [focusGuardEnabled, setFocusGuardEnabled] = useState(true);
  const [readLockSeconds, setReadLockSeconds] = useState(0);
  const [words, setWords] = useState<WordItem[]>(() => loadInitialWords());
  const [muted, setMutedState] = useState(false);

  // Persistent Progress
  const [progress, setProgress] = useState<HeroProgress>(() => loadHeroProgress());
  const [earnedStars, setEarnedStars] = useState(3);
  const [newlyUnlockedGear, setNewlyUnlockedGear] = useState<GearId[]>([]);

  // Battle state
  const [p1Hp, setP1Hp] = useState(100);
  const [botHp, setBotHp] = useState(200);
  const [botMaxHp, setBotMaxHp] = useState(200);
  const [p1Combo, setP1Combo] = useState(0);
  const [botCharge, setBotCharge] = useState(0);
  const [timeLeft, setTimeLeft] = useState(180);
  const [battleOver, setBattleOver] = useState<'win' | 'lose' | null>(null);
  const [questionQueue, setQuestionQueue] = useState<number[]>(() =>
    DEFAULT_WORDS.map((_, i) => i)
  );
  const [queuePos, setQueuePos] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(DEFAULT_WORDS.length);
  const [peeksUsed, setPeeksUsed] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [roundMistakes, setRoundMistakes] = useState(0);
  const [reviewNotes, setReviewNotes] = useState<string[]>([]);
  const [feedbackBanner, setFeedbackBanner] = useState<{ text: string; tone: 'ok' | 'warn' } | null>(
    null
  );

  // Part 3 matched definitions & Part 4 solved open-cloze blanks
  const [matchedDefinitions, setMatchedDefinitions] = useState<DefinitionWord[]>([]);
  const [solvedCloze, setSolvedCloze] = useState<Partial<Record<1 | 2 | 3 | 4 | 5, string>>>({});

  // Part 1 Spelling & Dictation state
  const [activeVocabList, setActiveVocabList] = useState<WordItem[]>(words);
  const [currentItem, setCurrentItem] = useState<WordItem>(words[0] || DEFAULT_WORDS[0]);
  const [fillData, setFillData] = useState<ParsedFillWord>(() =>
    parseDictationWord(words[0] || DEFAULT_WORDS[0])
  );
  const [fillTyped, setFillTyped] = useState<
    { ch: string; tileId: number | null; themeIdx: number }[]
  >([]);
  const [fillLetterPool, setFillLetterPool] = useState<LetterTile[]>([]);

  const [wordHintsLeft, setWordHintsLeft] = useState(2);
  const [wordPeeksLeft, setWordPeeksLeft] = useState(1);
  const [activeHintTileId, setActiveHintTileId] = useState<number | null>(null);
  const [slotMissCount, setSlotMissCount] = useState(0);
  const [wrongTileId, setWrongTileId] = useState<number | null>(null);
  const [peekVisible, setPeekVisible] = useState(false);

  // Combat FX state
  const [p1Anim, setP1Anim] = useState<FighterAnim>('idle');
  const [botAnim, setBotAnim] = useState<FighterAnim>('idle');
  const [projectile, setProjectile] = useState<{
    dir: 'right' | 'left';
    icon: string;
  } | null>(null);
  const [moveCallout, setMoveCallout] = useState<string | null>(null);
  const [damagePopup, setDamagePopup] = useState<{ side: 'p1' | 'bot'; text: string } | null>(null);
  const [boardShake, setBoardShake] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  // Modals (Backpack, Settings, Teacher Answer Key)
  const [backpackOpen, setBackpackOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [answerKeyOpen, setAnswerKeyOpen] = useState(false);
  const [wordDraft, setWordDraft] = useState('');
  const [shareUrl, setShareUrl] = useState('');
  const [copiedBanner, setCopiedBanner] = useState(false);

  const botWarnedRef = useRef(false);
  const botChargeRef = useRef(0);
  const peekTimerRef = useRef<number | null>(null);
  const wrongTileTimerRef = useRef<number | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const peeksUsedRef = useRef(0);
  const hintsUsedRef = useRef(0);
  const roundMistakesRef = useRef(0);
  const currentAttemptMistakesRef = useRef(0);

  const anyModalOpen = backpackOpen || settingsOpen || answerKeyOpen;
  const readLocked = focusGuardEnabled && readLockSeconds > 0 && screen === 'battle' && !battleOver;
  const isRetryQuestion = queuePos >= totalQuestions;
  const pendingRetryCount = battleOver
    ? 0
    : Math.max(0, questionQueue.length - Math.max(queuePos, totalQuestions));
  const activeQuestionIdx =
    questionQueue[Math.min(queuePos, Math.max(0, questionQueue.length - 1))] ?? 0;
  const isBossStage = gameMode === 'reading';
  const bossEnraged = isBossStage && botHp > 0 && botHp <= Math.floor(botMaxHp / 2);
  const unlockedGears = useMemo(() => getUnlockedGears(progress), [progress]);
  const activeGear = useMemo(
    () => progress.equippedGear.filter((g) => unlockedGears.includes(g)),
    [progress.equippedGear, unlockedGears]
  );

  // Persist progress
  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage errors
    }
  }, [progress]);

  useEffect(() => {
    botChargeRef.current = botCharge;
  }, [botCharge]);

  useEffect(() => {
    peeksUsedRef.current = peeksUsed;
  }, [peeksUsed]);

  useEffect(() => {
    hintsUsedRef.current = hintsUsed;
  }, [hintsUsed]);

  useEffect(() => {
    roundMistakesRef.current = roundMistakes;
  }, [roundMistakes]);

  useEffect(() => {
    return () => {
      if (peekTimerRef.current) window.clearTimeout(peekTimerRef.current);
      if (wrongTileTimerRef.current) window.clearTimeout(wrongTileTimerRef.current);
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  // 2-Second Read-First Gate Countdown
  useEffect(() => {
    if (screen !== 'battle' || battleOver || anyModalOpen || !focusGuardEnabled) return;
    if (readLockSeconds <= 0) return;
    const id = window.setTimeout(() => {
      setReadLockSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [screen, battleOver, anyModalOpen, focusGuardEnabled, readLockSeconds]);

  const flashFeedback = useCallback((text: string, tone: 'ok' | 'warn', durationMs = 2600) => {
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    setFeedbackBanner({ text, tone });
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedbackBanner(null);
      feedbackTimerRef.current = null;
    }, durationMs);
  }, []);

  const toggleMute = () => {
    const next = !muted;
    setMutedState(next);
    setMuted(next);
  };

  const toggleGear = (gearId: GearId) => {
    if (!unlockedGears.includes(gearId)) return;
    playClick();
    setProgress((prev) => {
      const exists = prev.equippedGear.includes(gearId);
      return {
        ...prev,
        equippedGear: exists
          ? prev.equippedGear.filter((g) => g !== gearId)
          : [...prev.equippedGear, gearId],
      };
    });
  };

  const clearPeekAndWiggle = useCallback(() => {
    if (peekTimerRef.current) {
      window.clearTimeout(peekTimerRef.current);
      peekTimerRef.current = null;
    }
    if (wrongTileTimerRef.current) {
      window.clearTimeout(wrongTileTimerRef.current);
      wrongTileTimerRef.current = null;
    }
    setPeekVisible(false);
    setWrongTileId(null);
    setSlotMissCount(0);
    setActiveHintTileId(null);
  }, []);

  const markForReview = useCallback((label: string) => {
    const clean = label.trim();
    if (!clean) return;
    setReviewNotes((prev) => (prev.includes(clean) ? prev : [...prev, clean]));
  }, []);

  const setupVocabItem = useCallback(
    (item: WordItem, overrideSpelling?: string) => {
      clearPeekAndWiggle();
      setWordHintsLeft(2);
      setWordPeeksLeft(1);
      setCurrentItem(item);
      const parsedFill = parseDictationWord(item, overrideSpelling);
      setFillData(parsedFill);
      const shuffled = shuffleArray(parsedFill.missingLetters);
      setFillLetterPool(
        shuffled.map((ch, idx) => ({
          id: idx,
          ch,
          used: false,
          themeIdx: idx % LETTER_TILE_THEMES.length,
        }))
      );
      setFillTyped([]);
      speakWord(parsedFill.cleanWord);
    },
    [clearPeekAndWiggle]
  );

  const startBattle = useCallback(
    (overrideMode?: GameMode, overrideWords?: WordItem[]) => {
      playClick();
      const activeMode = overrideMode || gameMode;
      const activeWords = overrideWords && overrideWords.length > 0 ? overrideWords : words;
      if (overrideMode && overrideMode !== gameMode) {
        setGameMode(overrideMode);
      }

      const qCount = getStageQuestionCount(activeMode, activeWords);
      const bossActive = activeMode === 'reading';
      const scaledMaxHp = qCount * (bossActive ? 40 : 30);
      const scaledTime = bossActive ? Math.max(300, qCount * 80) : Math.max(150, qCount * 28);

      if (bossActive) {
        setBotHero(BOSS_HERO);
      } else {
        const others = HEROES.filter((h) => h.id !== selectedHero.id);
        setBotHero(others[Math.floor(Math.random() * others.length)]);
      }

      const initialQueue = Array.from({ length: qCount }, (_, i) => i);
      setActiveVocabList(activeWords);
      setQuestionQueue(initialQueue);
      setQueuePos(0);
      setTotalQuestions(qCount);
      setBotMaxHp(scaledMaxHp);
      setBotHp(scaledMaxHp);
      setTimeLeft(scaledTime);
      setP1Hp(100);
      setP1Combo(0);
      setBotCharge(0);
      botChargeRef.current = 0;
      botWarnedRef.current = false;
      setBattleOver(null);
      setPeeksUsed(0);
      peeksUsedRef.current = 0;
      setHintsUsed(0);
      hintsUsedRef.current = 0;
      setRoundMistakes(0);
      roundMistakesRef.current = 0;
      currentAttemptMistakesRef.current = 0;
      setReviewNotes([]);
      setMatchedDefinitions([]);
      setSolvedCloze({});
      setFeedbackBanner(null);
      setNewlyUnlockedGear([]);
      setProjectile(null);
      setMoveCallout(null);
      setDamagePopup(null);
      setIsAnimating(false);
      setReadLockSeconds(focusGuardEnabled ? 2 : 0);
      setScreen('battle');

      if (activeMode === 'vocab') {
        setupVocabItem(activeWords[0] || DEFAULT_WORDS[0]);
      } else {
        clearPeekAndWiggle();
      }
    },
    [selectedHero, words, gameMode, focusGuardEnabled, setupVocabItem, clearPeekAndWiggle]
  );

  const recordVictoryRewards = useCallback((mode: GameMode) => {
    const totalHelps = peeksUsedRef.current + hintsUsedRef.current;
    const mistakes = roundMistakesRef.current;
    const stars = totalHelps === 0 && mistakes <= 2 ? 3 : totalHelps <= 3 && mistakes <= 6 ? 2 : 1;
    setEarnedStars(stars);

    setProgress((prev) => {
      const prevUnlocked = new Set(getUnlockedGears(prev));
      const nextProgress: HeroProgress = {
        stageStars: {
          ...prev.stageStars,
          [mode]: Math.max(prev.stageStars[mode] || 0, stars),
        },
        totalWins: prev.totalWins + 1,
        bossWins: prev.bossWins + (mode === 'reading' ? 1 : 0),
        equippedGear: [...prev.equippedGear],
      };
      const nextUnlocked = getUnlockedGears(nextProgress);
      const fresh = nextUnlocked.filter((g) => !prevUnlocked.has(g));
      if (fresh.length > 0) {
        setNewlyUnlockedGear(fresh);
        nextProgress.equippedGear = Array.from(new Set([...nextProgress.equippedGear, ...fresh]));
      }
      return nextProgress;
    });
  }, []);

  // Battle Countdown Timer (pauses during 2s read lock or modals)
  useEffect(() => {
    if (screen !== 'battle' || battleOver || anyModalOpen || readLocked) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [screen, battleOver, anyModalOpen, readLocked]);

  useEffect(() => {
    if (screen === 'battle' && timeLeft === 0 && !battleOver) {
      const p1Ratio = p1Hp / 100;
      const botRatio = botHp / Math.max(1, botMaxHp);
      const won = !isBossStage && p1Ratio >= botRatio;
      setBattleOver(won ? 'win' : 'lose');
      if (won) {
        recordVictoryRewards(gameMode);
        playVictory();
      }
    }
  }, [
    screen,
    timeLeft,
    battleOver,
    p1Hp,
    botHp,
    botMaxHp,
    isBossStage,
    gameMode,
    recordVictoryRewards,
  ]);

  // Live Bot Attack
  const triggerBotLiveStrike = useCallback(() => {
    if (battleOver) return;
    playWrongBoing();
    const dmg = isBossStage ? (bossEnraged ? 10 : 8) : 6 + Math.floor(botHero.pwr / 2);
    setBotCharge(0);
    botChargeRef.current = 0;
    botWarnedRef.current = false;

    setBotAnim('dash');
    setP1Anim('hit');
    setProjectile({ dir: 'left', icon: botHero.attackIcon });
    setMoveCallout(`${HERO_DISPLAY_NAME[botHero.id]} 反擊！`);
    setDamagePopup({ side: 'p1', text: `-${dmg} HP` });

    setP1Hp((prev) => {
      const next = Math.max(0, prev - dmg);
      if (next <= 0) {
        window.setTimeout(() => setBattleOver('lose'), 420);
      }
      return next;
    });

    window.setTimeout(() => {
      setBotAnim('idle');
      setP1Anim('idle');
      setProjectile(null);
      setMoveCallout(null);
      setDamagePopup(null);
    }, 560);
  }, [battleOver, botHero, isBossStage, bossEnraged]);

  useEffect(() => {
    if (screen !== 'battle' || battleOver || anyModalOpen) return;
    const tickMs = 150;
    const stepPerTick =
      gameMode === 'reading' ? (bossEnraged ? 0.52 : 0.4) : gameMode === 'sentence' ? 0.6 : 0.85;
    const id = window.setInterval(() => {
      if (isAnimating || readLocked) return;
      setBotCharge((prev) => {
        const next = prev + stepPerTick;
        if (next >= 76 && !botWarnedRef.current) {
          botWarnedRef.current = true;
          playBotWarning();
        }
        if (next >= 100) {
          window.setTimeout(() => triggerBotLiveStrike(), 0);
          return 0;
        }
        return next;
      });
    }, tickMs);
    return () => window.clearInterval(id);
  }, [
    screen,
    battleOver,
    anyModalOpen,
    gameMode,
    bossEnraged,
    isAnimating,
    readLocked,
    triggerBotLiveStrike,
  ]);

  // Unified Correct Answer Handler
  const handleCorrectQuestion = useCallback(
    (
      tipMessage?: string,
      bypassAnimLock = false,
      extras?: {
        matchedDefinition?: DefinitionWord;
        clozeSolved?: { id: 1 | 2 | 3 | 4 | 5; word: string };
      }
    ) => {
      if ((!bypassAnimLock && isAnimating) || battleOver) return;
      setIsAnimating(true);
      clearPeekAndWiggle();

      if (extras?.matchedDefinition) {
        const word = extras.matchedDefinition;
        setMatchedDefinitions((prev) => (prev.includes(word) ? prev : [...prev, word]));
      }
      if (extras?.clozeSolved) {
        const { id, word } = extras.clozeSolved;
        setSolvedCloze((prev) => ({ ...prev, [id]: word }));
      }

      const currentIdx = questionQueue[queuePos] ?? 0;
      const mistakeThreshold = gameMode === 'vocab' ? 2 : 1;
      const shouldQueueRetry =
        focusGuardEnabled &&
        currentAttemptMistakesRef.current >= mistakeThreshold &&
        questionQueue.length < totalQuestions * 2;

      const updatedQueue = shouldQueueRetry ? [...questionQueue, currentIdx] : questionQueue;
      if (shouldQueueRetry) {
        setQuestionQueue(updatedQueue);
      }

      if (tipMessage) {
        const retrySuffix = shouldQueueRetry ? '（已加入關末錯題重考）' : '';
        flashFeedback(`${tipMessage}${retrySuffix}`, 'ok', 2800);
      } else if (shouldQueueRetry) {
        flashFeedback('答對了！因為剛剛有失誤，這題會在關末再重考一次喔！', 'ok', 2800);
      }

      const nextPos = queuePos + 1;
      const remaining = Math.max(0, updatedQueue.length - nextPos);
      const isFinalQuestion = remaining === 0;

      const isClash = botChargeRef.current >= 76;
      const nextCombo = p1Combo + 1;
      const isSuper = nextCombo >= 3;

      let totalDmg: number;
      let nextBotHp: number;
      if (isFinalQuestion) {
        totalDmg = Math.max(1, botHp);
        nextBotHp = 0;
      } else {
        const avgChunk = Math.round(botHp / (remaining + 1));
        const comboBonus = nextCombo === 2 ? 3 : isSuper ? 6 : 0;
        const clashBonus = isClash ? 4 : 0;
        const minHpToKeep = Math.max(10, remaining * (isBossStage ? 14 : 10));
        const maxAllowedDmg = Math.max(4, botHp - minHpToKeep);
        totalDmg = Math.min(maxAllowedDmg, Math.max(6, avgChunk + comboBonus + clashBonus));
        nextBotHp = Math.max(minHpToKeep, botHp - totalDmg);
      }

      setP1Combo(nextCombo);

      if (isClash) {
        playClashParry();
        setBotCharge(0);
        botChargeRef.current = 0;
        botWarnedRef.current = false;
        setP1Anim('clash');
        setBotAnim('clash');
        setMoveCallout('格擋反擊！');
      } else if (isSuper || isFinalQuestion) {
        playSuperHit();
        setBotCharge((prev) => Math.max(0, prev - 45));
        botWarnedRef.current = false;
        setP1Anim('dash');
        setBotAnim('hit');
        setProjectile({ dir: 'right', icon: selectedHero.attackIcon });
        setMoveCallout(isFinalQuestion ? '終結一擊！' : `${nextCombo} 連擊必殺！`);
      } else {
        playPoofHit();
        setBotCharge((prev) => Math.max(0, prev - 28));
        if (botChargeRef.current - 28 < 76) botWarnedRef.current = false;
        setP1Anim('dash');
        setBotAnim('hit');
        setProjectile({ dir: 'right', icon: selectedHero.attackIcon });
        setMoveCallout(`${HERO_DISPLAY_NAME[selectedHero.id]} 命中！`);
      }

      setDamagePopup({ side: 'bot', text: `-${totalDmg} HP` });
      setBotHp(nextBotHp);

      window.setTimeout(() => {
        setP1Anim('idle');
        setBotAnim('idle');
        setProjectile(null);
        setMoveCallout(null);
        setDamagePopup(null);
        setIsAnimating(false);
        currentAttemptMistakesRef.current = 0;

        if (isFinalQuestion || nextBotHp <= 0) {
          setQueuePos(updatedQueue.length);
          setReadLockSeconds(0);
          recordVictoryRewards(gameMode);
          setBattleOver('win');
          playVictory();
        } else {
          const nextQIdx = updatedQueue[nextPos] ?? 0;
          const enteringRetry = nextPos >= totalQuestions;
          setQueuePos(nextPos);
          setReadLockSeconds(focusGuardEnabled ? 2 : 0);

          if (enteringRetry && gameMode === 'error') {
            const retryWord = PART3_DEFINITION_QUESTIONS[nextQIdx]?.answer;
            if (retryWord) {
              setMatchedDefinitions((prev) => prev.filter((w) => w !== retryWord));
            }
          }
          if (enteringRetry && gameMode === 'sentence') {
            const retryBlankId = PART4_OPEN_CLOZE_QUESTIONS[nextQIdx]?.id;
            if (retryBlankId) {
              setSolvedCloze((prev) => {
                const copy = { ...prev };
                delete copy[retryBlankId];
                return copy;
              });
            }
          }
          if (gameMode === 'vocab') {
            const nextWord =
              activeVocabList[nextQIdx] || DEFAULT_WORDS[nextQIdx % DEFAULT_WORDS.length];
            setupVocabItem(nextWord);
          }
        }
      }, isSuper || isClash || isFinalQuestion ? 720 : 600);
    },
    [
      isAnimating,
      battleOver,
      clearPeekAndWiggle,
      flashFeedback,
      questionQueue,
      queuePos,
      totalQuestions,
      focusGuardEnabled,
      p1Combo,
      botHp,
      isBossStage,
      selectedHero,
      gameMode,
      activeVocabList,
      setupVocabItem,
      recordVictoryRewards,
    ]
  );

  // Unified Wrong Attempt Handler
  const handleWrongAttempt = useCallback(
    (reviewLabel: string, tipText: string) => {
      if (isAnimating || battleOver || readLocked) return;
      playWrongBoing();
      currentAttemptMistakesRef.current += 1;
      setRoundMistakes((m) => m + 1);
      markForReview(reviewLabel);
      setBoardShake(true);
      flashFeedback(tipText, 'warn', 3200);

      setP1Combo(0);
      const dmg = 8;
      setP1Hp((prev) => {
        const next = Math.max(0, prev - dmg);
        if (next <= 0) window.setTimeout(() => setBattleOver('lose'), 420);
        return next;
      });
      setDamagePopup({ side: 'p1', text: `-${dmg} HP` });
      window.setTimeout(() => setDamagePopup(null), 500);

      window.setTimeout(() => setBoardShake(false), 380);
    },
    [isAnimating, battleOver, readLocked, markForReview, flashFeedback]
  );

  // Part 1 Wrong Letter Tap
  const handleWrongTileTap = useCallback(
    (tileId: number) => {
      if (readLocked) return;
      playWrongBoing();
      const nextMiss = slotMissCount + 1;
      setSlotMissCount(nextMiss);
      currentAttemptMistakesRef.current += 1;
      setRoundMistakes((m) => m + 1);
      setWrongTileId(tileId);
      if (nextMiss >= 2) {
        speakWord(fillData.cleanWord);
        markForReview(fillData.cleanWord);
      }
      if (wrongTileTimerRef.current) window.clearTimeout(wrongTileTimerRef.current);
      wrongTileTimerRef.current = window.setTimeout(() => setWrongTileId(null), 320);

      setP1Combo(0);
      setP1Hp((prev) => Math.max(10, prev - 5));
      setDamagePopup({ side: 'p1', text: '-5 HP' });
      window.setTimeout(() => setDamagePopup(null), 500);
    },
    [readLocked, slotMissCount, fillData.cleanWord, markForReview]
  );

  const triggerPeek = useCallback(() => {
    if (isAnimating || battleOver || peekVisible || wordPeeksLeft <= 0) return;
    playHint();
    speakWord(fillData.cleanWord);
    currentAttemptMistakesRef.current += 2;
    setWordPeeksLeft((n) => Math.max(0, n - 1));
    setPeeksUsed((c) => c + 1);
    markForReview(fillData.cleanWord);
    setPeekVisible(true);
    if (peekTimerRef.current) window.clearTimeout(peekTimerRef.current);
    peekTimerRef.current = window.setTimeout(() => {
      setPeekVisible(false);
      peekTimerRef.current = null;
    }, 2500);
  }, [isAnimating, battleOver, peekVisible, wordPeeksLeft, fillData.cleanWord, markForReview]);

  const pickFillLetter = useCallback(
    (tile: LetterTile) => {
      if (isAnimating || battleOver || peekVisible || readLocked || tile.used) return;
      const nextIdx = fillTyped.length;
      if (nextIdx >= fillData.missingLetters.length) return;
      const expected = fillData.missingLetters[nextIdx].toLowerCase();

      if (tile.ch.toLowerCase() !== expected) {
        handleWrongTileTap(tile.id);
        return;
      }

      playLetterPop(nextIdx * 2);
      setSlotMissCount(0);
      setActiveHintTileId(null);
      setFillLetterPool((prev) => prev.map((t) => (t.id === tile.id ? { ...t, used: true } : t)));
      setFillTyped((prev) => [...prev, { ch: tile.ch, tileId: tile.id, themeIdx: tile.themeIdx }]);

      if (nextIdx + 1 === fillData.missingLetters.length) {
        setIsAnimating(true);
        speakWord(fillData.cleanWord);
        const detail = [
          `${fillData.cleanWord}${currentItem.meaning ? `（${currentItem.meaning}）` : ''}`,
          currentItem.note,
        ]
          .filter(Boolean)
          .join(' · ');
        window.setTimeout(() => {
          handleCorrectQuestion(detail, true);
        }, 220);
      }
    },
    [
      isAnimating,
      battleOver,
      peekVisible,
      readLocked,
      fillTyped.length,
      fillData.missingLetters,
      fillData.cleanWord,
      currentItem.meaning,
      currentItem.note,
      handleWrongTileTap,
      handleCorrectQuestion,
    ]
  );

  const handleAutoNextHint = useCallback(() => {
    if (
      isAnimating ||
      battleOver ||
      peekVisible ||
      readLocked ||
      wordHintsLeft <= 0 ||
      activeHintTileId !== null
    ) {
      return;
    }
    const target = fillData.missingLetters[fillTyped.length]?.toLowerCase();
    const matchId = fillLetterPool.find((t) => !t.used && t.ch.toLowerCase() === target)?.id ?? null;
    if (matchId === null) return;
    playHint();
    speakWord(fillData.cleanWord);
    setActiveHintTileId(matchId);
    setWordHintsLeft((n) => Math.max(0, n - 1));
    setHintsUsed((c) => c + 1);
    markForReview(fillData.cleanWord);
  }, [
    isAnimating,
    battleOver,
    peekVisible,
    readLocked,
    wordHintsLeft,
    activeHintTileId,
    fillData.missingLetters,
    fillData.cleanWord,
    fillTyped.length,
    fillLetterPool,
    markForReview,
  ]);

  // Keyboard typing support for Part 1
  useEffect(() => {
    if (screen !== 'battle' || anyModalOpen || battleOver || isAnimating || peekVisible || readLocked)
      return;
    if (gameMode !== 'vocab') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!/^[a-zA-Z]$/.test(e.key)) return;
      const ch = e.key.toLowerCase();
      const expected = fillData.missingLetters[fillTyped.length]?.toLowerCase();
      const avail =
        fillLetterPool.find((t) => !t.used && t.ch === ch) ||
        (ch !== expected ? fillLetterPool.find((t) => !t.used) : undefined);
      if (avail) {
        if (ch === expected && avail.ch === ch) pickFillLetter(avail);
        else handleWrongTileTap(avail.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    anyModalOpen,
    battleOver,
    isAnimating,
    peekVisible,
    readLocked,
    gameMode,
    fillData.missingLetters,
    fillTyped.length,
    fillLetterPool,
    pickFillLetter,
    handleWrongTileTap,
  ]);

  // Settings / Word Bank helpers
  const openSettings = () => {
    playClick();
    setWordDraft(
      words
        .map((w) =>
          w.meaning ? `${w.word} | ${w.emoji || '⭐'} | ${w.meaning}` : `${w.word} | ${w.emoji || '⭐'}`
        )
        .join('\n')
    );
    setShareUrl('');
    setCopiedBanner(false);
    setSettingsOpen(true);
  };

  const parseDraftWords = (raw: string): WordItem[] => {
    return raw
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 15)
      .map((line) => {
        const [wPart, ePart, mPart] = line.split('|');
        const wordStr = (wPart || '').trim();
        const emojiStr = (ePart || '').trim();
        const meaningStr = mPart !== undefined ? mPart.trim() : undefined;
        return enrichWord({
          word: wordStr,
          emoji: emojiStr || '⭐',
          meaning: meaningStr,
        });
      })
      .filter((item) => item.word.length > 0);
  };

  const saveWords = (closeAfter = true): WordItem[] => {
    const parsed = parseDraftWords(wordDraft);
    if (parsed.length === 0) return words;
    setWords(parsed);
    window.localStorage.setItem(WORDS_STORAGE_KEY, JSON.stringify(parsed));
    if (closeAfter) setSettingsOpen(false);
    if (screen === 'battle' && gameMode === 'vocab') {
      startBattle('vocab', parsed);
    }
    return parsed;
  };

  const copyShareLink = () => {
    const saved = saveWords(false);
    const json = JSON.stringify(saved);
    const b64 = btoa(unescape(encodeURIComponent(json)));
    const url = `${window.location.origin}${window.location.pathname}?w=${encodeURIComponent(b64)}`;
    setShareUrl(url);
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedBanner(true);
    playClick();
    window.setTimeout(() => setCopiedBanner(false), 2400);
  };

  const resetDefaultWords = () => {
    playClick();
    setWordDraft(
      DEFAULT_WORDS.map((w) => `${w.word} | ${w.emoji} | ${w.meaning || ''}`).join('\n')
    );
  };

  const draftCount = useMemo(() => parseDraftWords(wordDraft).length, [wordDraft]);
  const activeStageMeta = STAGE_LIST.find((s) => s.id === gameMode) || STAGE_LIST[0];

  const nextStageAfterCurrent: GameMode | null =
    gameMode === 'vocab'
      ? 'grammar'
      : gameMode === 'grammar'
      ? 'error'
      : gameMode === 'error'
      ? 'sentence'
      : gameMode === 'sentence'
      ? 'reading'
      : null;

  const nextStageMeta = nextStageAfterCurrent
    ? STAGE_LIST.find((s) => s.id === nextStageAfterCurrent)
    : null;

  const currentVerbQ =
    PART2_VERB_QUESTIONS[Math.min(activeQuestionIdx, PART2_VERB_QUESTIONS.length - 1)];
  const currentDefinitionQ =
    PART3_DEFINITION_QUESTIONS[Math.min(activeQuestionIdx, PART3_DEFINITION_QUESTIONS.length - 1)];
  const currentOpenClozeQ =
    PART4_OPEN_CLOZE_QUESTIONS[Math.min(activeQuestionIdx, PART4_OPEN_CLOZE_QUESTIONS.length - 1)];
  const currentWritingQ =
    PART5_WRITING_QUESTIONS[Math.min(activeQuestionIdx, PART5_WRITING_QUESTIONS.length - 1)];

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#163F2D] overflow-x-hidden">
      {/* ================= MINIMAL DEEP FOREST GREEN TOP BAR ================= */}
      <header className="relative z-30 h-16 px-4 sm:px-7 bg-[#163F2D] text-white flex items-center justify-between gap-4 shadow-[0_2px_12px_rgba(10,32,20,0.25)] shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {screen === 'battle' && (
            <button
              type="button"
              onClick={() => {
                playClick();
                clearPeekAndWiggle();
                setScreen('lobby');
              }}
              aria-label="返回英雄選擇"
              className="w-10 h-10 rounded-full bg-white/12 hover:bg-white/22 flex items-center justify-center text-white cursor-pointer transition-colors shrink-0"
            >
              <ArrowLeft className="w-5 h-5 stroke-[2.6]" />
            </button>
          )}

          <h1 className="m-0 font-display text-2xl sm:text-[28px] font-bold tracking-tight text-white whitespace-nowrap truncate">
            {screen === 'lobby' ? 'Flyers Quiz' : activeStageMeta.label.replace(/^[^\w\u4e00-\u9fff]+/, '')}
          </h1>

          {screen === 'battle' && !battleOver && (
            <span className="hidden sm:inline text-sm font-semibold text-white/75 whitespace-nowrap tabular-nums">
              {isRetryQuestion
                ? `· 錯題重考 (${queuePos - totalQuestions + 1} / ${Math.max(1, questionQueue.length - totalQuestions)})`
                : `· 第 ${Math.min(queuePos + 1, totalQuestions)} / ${totalQuestions} 題`}
            </span>
          )}
        </div>

        {/* Right: Exactly 3 Clean White Utility Icons */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? '開啟音效' : '靜音'}
            title={muted ? '開啟音效' : '靜音'}
            className="w-10 h-10 rounded-xl hover:bg-white/12 flex items-center justify-center text-white cursor-pointer transition-colors"
          >
            {muted ? (
              <VolumeX className="w-6 h-6 stroke-[2.3]" />
            ) : (
              <Volume2 className="w-6 h-6 stroke-[2.3]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              playClick();
              setBackpackOpen(true);
            }}
            aria-label="英雄背包與教師解答"
            title="英雄背包與教師解答"
            className="w-10 h-10 rounded-xl hover:bg-white/12 flex items-center justify-center text-white cursor-pointer transition-colors"
          >
            <Backpack className="w-6 h-6 stroke-[2.3]" />
          </button>

          <button
            type="button"
            onClick={openSettings}
            aria-label="遊戲設定與單字庫"
            title="遊戲設定與單字庫"
            className="w-10 h-10 rounded-xl hover:bg-white/12 flex items-center justify-center text-white cursor-pointer transition-colors"
          >
            <Settings className="w-6 h-6 stroke-[2.3]" />
          </button>
        </div>
      </header>

      {/* ================= LOBBY: 50/50 SPLIT SUNLIT SHOWCASE ================= */}
      {screen === 'lobby' && (
        <main className="relative flex-1 grid grid-cols-1 lg:grid-cols-2 min-h-[calc(100vh-4rem)]">
          {/* LEFT HALF: Softly Frosted Meadow + 2x2 Portraits + 5-Part Capsule */}
          <section className="relative flex flex-col items-center justify-between px-5 sm:px-10 py-7 sm:py-9 overflow-hidden">
            {/* Soft blurred sunlit meadow background */}
            <img
              src={MEADOW_BG_SRC}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-105 blur-[4px] brightness-90"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(44, 79, 40, 0.36) 0%, rgba(28, 66, 36, 0.52) 100%)',
              }}
            />

            {/* 2x2 Frosted Hero Grid */}
            <div className="relative z-10 w-full max-w-[430px] my-auto grid grid-cols-2 gap-5 sm:gap-6">
              {HEROES.map((hero) => {
                const isSelected = hero.id === selectedHero.id;
                return (
                  <button
                    key={hero.id}
                    type="button"
                    onClick={() => {
                      setSelectedHero(hero);
                      playClick();
                      speakWord(HERO_DISPLAY_NAME[hero.id]);
                    }}
                    aria-label={`選擇 ${HERO_DISPLAY_NAME[hero.id]}`}
                    className={`group relative aspect-square rounded-[26px] transition-transform duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFE44D] ${
                      isSelected ? 'scale-[1.03]' : 'hover:scale-[1.02]'
                    }`}
                  >
                    {/* Frosted glass card frame */}
                    <div
                      className={`w-full h-full rounded-[26px] overflow-hidden border-2 transition-all duration-200 ${
                        isSelected
                          ? 'border-white/90 shadow-[0_14px_34px_rgba(12,38,20,0.38)]'
                          : 'border-white/55 shadow-[0_10px_24px_rgba(12,38,20,0.24)] opacity-92 hover:opacity-100'
                      }`}
                    >
                      <Hero3DPortrait
                        id={hero.id}
                        alt={HERO_DISPLAY_NAME[hero.id]}
                        gear={isSelected ? activeGear : []}
                        className="w-full h-full"
                        imgClassName="transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>

                    {/* Selected Hero Golden 4-Corner Brackets + Red ! Speech Badge */}
                    {isSelected && (
                      <>
                        <GoldenCornerBrackets />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-2.5 -right-2.5 z-20 w-10 h-10 rounded-full bg-gradient-to-b from-[#FF6B6B] to-[#D93848] border-2 border-white text-white font-display font-bold text-xl flex items-center justify-center shadow-[0_4px_12px_rgba(180,25,40,0.45)]"
                        >
                          !
                        </span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Unified 5-Part White-Bordered Segmented Capsule */}
            <div className="relative z-10 w-full max-w-[490px] mt-7 flex flex-col items-center gap-2.5">
              <div
                role="tablist"
                aria-label="選擇 Flyers 關卡"
                className="w-full p-1.5 rounded-full bg-white shadow-[0_10px_28px_rgba(10,36,18,0.34)] grid grid-cols-5"
              >
                {SEGMENT_CONFIG.map((seg, idx) => {
                  const isActive = gameMode === seg.id;
                  const isFirst = idx === 0;
                  const isLast = idx === SEGMENT_CONFIG.length - 1;
                  return (
                    <button
                      key={seg.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        playClick();
                        setGameMode(seg.id);
                      }}
                      className={`py-2.5 px-1.5 font-display font-bold text-xs sm:text-sm text-white whitespace-nowrap transition-all duration-150 cursor-pointer ${
                        isFirst ? 'rounded-l-full' : ''
                      } ${isLast ? 'rounded-r-full' : ''} ${
                        isActive
                          ? 'scale-[1.04] z-10 ring-2 ring-white shadow-md rounded-full'
                          : 'opacity-88 hover:opacity-100'
                      }`}
                      style={{
                        backgroundColor: isActive ? seg.activeBg : seg.bg,
                      }}
                    >
                      {seg.pillLabel}
                    </button>
                  );
                })}
              </div>

              {/* Quiet unboxed stage summary line */}
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-white/95 drop-shadow-[0_1px_4px_rgba(10,32,18,0.6)]">
                <span>{activeStageMeta.shortLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{activeStageMeta.subtitle}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-0.5 tabular-nums">
                  {[0, 1, 2].map((i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < (progress.stageStars[gameMode] || 0)
                          ? 'fill-[#FFE44D] text-[#FFE44D]'
                          : 'fill-white/25 text-white/40'
                      }`}
                    />
                  ))}
                </span>
              </div>
            </div>
          </section>

          {/* RIGHT HALF: Seamless Full-Bleed Sunlit 3D Hero Stage */}
          <section className="relative min-h-[420px] lg:min-h-0 flex flex-col items-center justify-end overflow-hidden px-6 pb-8 sm:pb-10 pt-10">
            {/* Full-bleed sunlit meadow + pixel-locked 3D hero wearing equipped gear */}
            <HeroSpotlightStage id={selectedHero.id} gear={activeGear} />

            {/* Subtle bottom sunlit scrim so ribbon & BATTLE CTA read cleanly */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-56 z-10"
              style={{
                background:
                  'linear-gradient(180deg, rgba(16, 48, 28, 0) 0%, rgba(16, 48, 28, 0.42) 100%)',
              }}
            />

            {/* Deep Forest Green Swallowtail Ribbon + Glossy Golden BATTLE CTA */}
            <div className="relative z-20 flex flex-col items-center gap-4 w-full max-w-[340px]">
              <div className="hero-ribbon px-12 py-2.5 rounded-xl text-center">
                <span className="font-display font-bold text-3xl sm:text-4xl tracking-wide text-[#FFE44D] drop-shadow-[0_2px_4px_rgba(0,0,0,0.35)]">
                  {HERO_DISPLAY_NAME[selectedHero.id]}
                </span>
              </div>

              <button
                type="button"
                onClick={() => startBattle()}
                className="w-56 sm:w-64 py-3.5 rounded-full font-display font-bold text-2xl sm:text-[28px] tracking-wider transition-transform duration-150 hover:scale-105 active:scale-[0.98] cursor-pointer whitespace-nowrap"
                style={
                  isBossStage
                    ? {
                        background:
                          'linear-gradient(180deg, #C77DFF 0%, #9B4DCA 55%, #7B2CBF 100%)',
                        color: '#FFFFFF',
                        border: '3px solid #F3D9FF',
                        boxShadow:
                          '0 6px 0 #531B82, 0 14px 28px rgba(76, 29, 149, 0.45), inset 0 2px 0 rgba(255,255,255,0.45)',
                      }
                    : {
                        background:
                          'linear-gradient(180deg, #FFE46B 0%, #F7B724 55%, #DF8B10 100%)',
                        color: '#6E3E05',
                        border: '3px solid #FFF3B0',
                        boxShadow:
                          '0 6px 0 #A66008, 0 14px 28px rgba(130, 74, 6, 0.38), inset 0 2px 0 rgba(255,255,255,0.65)',
                      }
                }
              >
                {isBossStage ? 'BOSS BATTLE' : 'BATTLE'}
              </button>
            </div>
          </section>
        </main>
      )}

      {/* ================= BATTLE ARENA: SUNLIT MEADOW + FROSTED QUIZ CARD ================= */}
      {screen === 'battle' && (
        <main className="relative flex-1 flex flex-col justify-between px-3 sm:px-6 py-4 sm:py-5 overflow-hidden">
          {/* Sunlit Meadow Full-Bleed Backdrop */}
          <img
            src={MEADOW_BG_SRC}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(20, 56, 36, 0.25) 0%, rgba(20, 56, 36, 0.42) 100%)',
            }}
          />

          <div className="relative z-10 w-full max-w-[960px] mx-auto flex-1 flex flex-col justify-between gap-4">
            {/* TOP COMPACT BATTLE STAGE */}
            <section className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6 bg-[#163F2D]/70 backdrop-blur-md border border-white/20 rounded-[24px] px-4 sm:px-6 py-3.5 text-white shadow-[0_12px_32px_rgba(10,36,18,0.28)]">
              {/* LEFT: PLAYER 1 */}
              <div className="relative flex items-center gap-3 min-w-0">
                <div
                  className={`relative shrink-0 ${
                    p1Anim === 'dash'
                      ? 'anim-dash-right'
                      : p1Anim === 'clash'
                      ? 'anim-clash-right'
                      : p1Anim === 'hit'
                      ? 'anim-hit-left'
                      : 'anim-float-soft'
                  }`}
                >
                  <Hero3DPortrait
                    id={selectedHero.id}
                    gear={activeGear}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 border-[#FFE44D] shadow-md"
                  />
                  {damagePopup?.side === 'p1' && (
                    <span className="absolute -top-4 left-1/2 -translate-x-1/2 font-display font-bold text-lg text-[#FF7A88] drop-shadow anim-dmg whitespace-nowrap">
                      {damagePopup.text}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-base sm:text-lg text-[#FFE44D] truncate">
                      {HERO_DISPLAY_NAME[selectedHero.id]}
                    </span>
                    <span className="text-xs font-bold text-white/85 tabular-nums whitespace-nowrap">
                      {p1Hp} / 100
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-black/30 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(0, p1Hp)}%`,
                        background:
                          p1Hp > 35
                            ? 'linear-gradient(90deg, #4ADE80 0%, #22C55E 100%)'
                            : 'linear-gradient(90deg, #FB7185 0%, #E11D48 100%)',
                      }}
                    />
                  </div>
                  <div className="text-[11px] font-bold text-white/75 flex items-center justify-between">
                    <span>{p1Combo >= 2 ? `連擊 ×${p1Combo}` : '準備出擊'}</span>
                  </div>
                </div>
              </div>

              {/* CENTER: VS / TIMER / ATTACK CALLOUT */}
              <div className="relative flex flex-col items-center justify-center px-1 sm:px-3 text-center">
                {projectile && (
                  <div
                    className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-3xl sm:text-4xl z-20 ${
                      projectile.dir === 'right' ? 'anim-fly-right' : 'anim-fly-left'
                    }`}
                  >
                    {projectile.icon}
                  </div>
                )}
                {moveCallout ? (
                  <span className="font-display font-bold text-xs sm:text-sm text-[#FFE44D] whitespace-nowrap anim-move-banner">
                    {moveCallout}
                  </span>
                ) : (
                  <span className="font-display font-bold text-xl sm:text-2xl text-white/95 tracking-wide">
                    VS
                  </span>
                )}
                <span className="text-[11px] font-bold text-white/75 tabular-nums whitespace-nowrap mt-0.5">
                  {timeLeft}s
                </span>
              </div>

              {/* RIGHT: OPPONENT / BOSS */}
              <div className="relative flex items-center gap-3 flex-row-reverse min-w-0">
                <div
                  className={`relative shrink-0 ${
                    botAnim === 'dash'
                      ? 'anim-dash-left'
                      : botAnim === 'clash'
                      ? 'anim-clash-left'
                      : botAnim === 'hit'
                      ? 'anim-hit-right'
                      : 'anim-float-soft'
                  }`}
                >
                  <Hero3DPortrait
                    id={botHero.id}
                    flip
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 shadow-md ${
                      isBossStage ? 'border-[#D8B4FE]' : 'border-white/60'
                    }`}
                  />
                  {damagePopup?.side === 'bot' && (
                    <span className="absolute -top-4 left-1/2 -translate-x-1/2 font-display font-bold text-lg text-[#FFE44D] drop-shadow anim-dmg whitespace-nowrap">
                      {damagePopup.text}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-1.5 text-right">
                  <div className="flex items-center justify-between gap-2 flex-row-reverse">
                    <span className="font-display font-bold text-base sm:text-lg text-white truncate">
                      {HERO_DISPLAY_NAME[botHero.id]}
                    </span>
                    <span className="text-xs font-bold text-white/85 tabular-nums whitespace-nowrap">
                      {botHp} / {botMaxHp}
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-black/30 overflow-hidden flex justify-end">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(0, (botHp / Math.max(1, botMaxHp)) * 100)}%`,
                        background: isBossStage
                          ? 'linear-gradient(90deg, #C084FC 0%, #9333EA 100%)'
                          : 'linear-gradient(90deg, #FBBF24 0%, #F97316 100%)',
                      }}
                    />
                  </div>
                  <div className="text-[11px] font-bold text-white/75 flex items-center justify-end gap-2">
                    <div className="w-24 h-1.5 rounded-full bg-black/30 overflow-hidden flex justify-end">
                      <div
                        className="h-full rounded-full bg-[#FF7A88] transition-all duration-150"
                        style={{ width: `${Math.min(100, botCharge)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* BOTTOM CRISP FROSTED-GLASS QUIZ CARD */}
            <section
              className={`relative flex-1 flex flex-col justify-center rounded-[28px] bg-white/94 backdrop-blur-md border border-white/80 shadow-[0_20px_50px_rgba(12,38,20,0.26)] p-5 sm:p-7 ${
                boardShake ? 'anim-tile-wiggle' : ''
              }`}
            >
              {/* Floating Golden 2-Second Read-First Countdown Pill (Mockup 1) */}
              {readLocked && (
                <div
                  role="status"
                  aria-live="polite"
                  className="absolute -top-4 left-1/2 -translate-x-1/2 z-20 px-5 py-1.5 rounded-full bg-gradient-to-b from-[#FFD24C] to-[#F5A623] text-[#4A2903] font-display font-bold text-sm sm:text-base shadow-[0_6px_18px_rgba(245,166,35,0.42)] border-2 border-[#FFF6D6] flex items-center gap-1.5 whitespace-nowrap anim-slot-pop"
                >
                  <Lock className="w-4 h-4 stroke-[2.5]" />
                  <span>讀題倒數 {readLockSeconds} 秒...</span>
                </div>
              )}

              {/* Quiet Feedback Strip */}
              {feedbackBanner && !battleOver && (
                <div
                  className={`mb-4 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-center anim-slot-pop ${
                    feedbackBanner.tone === 'ok'
                      ? 'bg-[#E9F9F0] text-[#145C36] border border-[#25C16F]/30'
                      : 'bg-[#FFF6DC] text-[#8F5A08] border border-[#F5A623]/40'
                  }`}
                >
                  {feedbackBanner.text}
                </div>
              )}

              {/* Part I 2.5s Peek Memory Card */}
              {peekVisible && !battleOver && gameMode === 'vocab' && (
                <div className="mb-4 px-4 py-3 rounded-2xl bg-[#FFF8E2] border border-[#E59B1A] flex flex-wrap items-center justify-center gap-3 anim-slot-pop">
                  <span className="text-xs font-extrabold text-[#8F5A08]">
                    記住拼法（2.5 秒後收起）：
                  </span>
                  <span className="font-display font-bold text-2xl sm:text-3xl text-[#1F2E26] lowercase tracking-wide">
                    {fillData.cleanWord.toLowerCase()}
                  </span>
                </div>
              )}

              {battleOver ? (
                /* CLEAN VICTORY / RETRY SUMMARY */
                <div className="flex flex-col items-center text-center py-4 gap-4">
                  {battleOver === 'win' && (
                    <div className="flex items-center justify-center gap-2 anim-slot-pop">
                      {[0, 1, 2].map((i) => (
                        <Star
                          key={i}
                          className={`w-11 h-11 ${
                            i < earnedStars
                              ? 'fill-[#F5A623] text-[#E38E12] drop-shadow-sm'
                              : 'fill-[#E5ECE8] text-[#CBD8D1]'
                          }`}
                        />
                      ))}
                    </div>
                  )}

                  <h2 className="m-0 font-display text-2xl sm:text-3xl font-bold text-[#163F2D]">
                    {battleOver === 'win'
                      ? isBossStage
                        ? `${HERO_DISPLAY_NAME[selectedHero.id]} 打敗寫作大魔王！`
                        : `${HERO_DISPLAY_NAME[selectedHero.id]} 過關成功！`
                      : `再試一次，${HERO_DISPLAY_NAME[selectedHero.id]}！`}
                  </h2>

                  {newlyUnlockedGear.length > 0 && (
                    <div className="px-4 py-2 rounded-xl bg-[#FFF7DF] border border-[#E5A93B] text-sm font-bold text-[#7A4904]">
                      解鎖並穿戴新裝備：
                      {newlyUnlockedGear
                        .map((gid) => {
                          const cfg = HERO_GEARS.find((g) => g.id === gid);
                          return cfg ? `${cfg.emoji} ${cfg.name}` : gid;
                        })
                        .join('、')}
                    </div>
                  )}

                  <p className="m-0 text-sm font-semibold text-[#52665B] tabular-nums">
                    完成 {Math.min(queuePos, totalQuestions)} / {totalQuestions} 題
                    {questionQueue.length > totalQuestions
                      ? `（含重考 ${questionQueue.length - totalQuestions} 題）`
                      : ''}{' '}
                    · 失誤 {roundMistakes} 次 · 累計勝場 {progress.totalWins}
                  </p>

                  {reviewNotes.length > 0 && (
                    <div className="px-4 py-2 rounded-xl bg-[#F5F9F6] border border-[#163F2D]/10 text-xs sm:text-sm font-bold text-[#52665B]">
                      考前加強複習：{reviewNotes.join('、')}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    {battleOver === 'win' && nextStageMeta && (
                      <button
                        type="button"
                        onClick={() => startBattle(nextStageMeta.id)}
                        className="px-6 py-2.5 rounded-xl bg-[#25C16F] hover:bg-[#1FA860] text-white font-bold text-base cursor-pointer transition-colors shadow-sm"
                      >
                        挑戰下一關：{nextStageMeta.shortLabel} →
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => startBattle()}
                      className="px-6 py-2.5 rounded-xl bg-[#F5A623] hover:bg-[#E38E12] text-white font-bold text-base cursor-pointer transition-colors shadow-sm"
                    >
                      再玩一次
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        setScreen('lobby');
                      }}
                      className="px-5 py-2.5 rounded-xl border border-[#163F2D]/15 bg-white hover:bg-[#F4F8F5] text-[#1F2E26] font-bold text-base cursor-pointer transition-colors"
                    >
                      回首頁
                    </button>
                  </div>
                </div>
              ) : gameMode === 'vocab' ? (
                /* PART 1: SPELLING & DICTATION */
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#52665B]">
                    <span>
                      Part 1 聽寫與拼字測驗 · 第 {activeQuestionIdx + 1} 題 · 2 分
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {currentItem.acceptedSpellings && currentItem.acceptedSpellings.length > 1 && (
                        <div className="flex items-center gap-1 rounded-xl bg-[#F4F8F5] border border-[#163F2D]/12 p-0.5">
                          {currentItem.acceptedSpellings.map((variant) => {
                            const isCurrent =
                              fillData.cleanWord.toLowerCase() === variant.toLowerCase();
                            return (
                              <button
                                key={variant}
                                type="button"
                                onClick={() => {
                                  playClick();
                                  setupVocabItem(currentItem, variant);
                                }}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                                  isCurrent
                                    ? 'bg-[#163F2D] text-white'
                                    : 'text-[#52665B] hover:text-[#163F2D]'
                                }`}
                              >
                                拼 {variant}
                              </button>
                            );
                          })}
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => speakWord(fillData.cleanWord)}
                        className="px-3 py-1.5 rounded-xl bg-[#EDF5F1] hover:bg-[#DCECE4] text-[#163F2D] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>再聽發音</span>
                      </button>
                      <button
                        type="button"
                        onClick={triggerPeek}
                        disabled={wordPeeksLeft <= 0 || peekVisible}
                        className="px-3 py-1.5 rounded-xl bg-[#FFF6DC] hover:bg-[#FFECBA] text-[#8F5A08] font-bold flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>偷看 {wordPeeksLeft}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleAutoNextHint}
                        disabled={
                          wordHintsLeft <= 0 ||
                          activeHintTileId !== null ||
                          peekVisible ||
                          readLocked
                        }
                        className="px-3 py-1.5 rounded-xl bg-[#EDF6FD] hover:bg-[#D8ECFA] text-[#1A659E] font-bold flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                      >
                        <Lightbulb className="w-3.5 h-3.5" />
                        <span>{activeHintTileId !== null ? '亮燈中' : `提示 ${wordHintsLeft}`}</span>
                      </button>
                    </div>
                  </div>

                  {/* Dictation Audio + Chinese Clue Card */}
                  <div
                    className={`rounded-2xl border px-5 py-4 flex flex-wrap items-center justify-between gap-3 transition-all duration-300 ${
                      readLocked
                        ? 'bg-[#FFFBEF] border-[#F5A623] ring-2 ring-[#F5A623]/35'
                        : 'bg-[#F5F9F6] border-[#163F2D]/10'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-4xl leading-none select-none">
                        {currentItem.emoji || '⭐'}
                      </span>
                      <div>
                        <div className="text-xs font-bold text-[#52665B]">請聽發音並依中文提示拼字</div>
                        <div className="font-extrabold text-xl sm:text-2xl text-[#163F2D]">
                          {currentItem.meaning || '請拼出聽到的單字'}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => speakWord(fillData.cleanWord)}
                      className="px-4 py-2.5 rounded-xl bg-[#163F2D] hover:bg-[#1E543C] text-white font-bold text-sm flex items-center gap-2 cursor-pointer transition-colors shadow-xs"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>播放英文發音</span>
                    </button>
                  </div>

                  {/* Blank Spelling Slots (Full Dictation) */}
                  <div className="flex flex-wrap items-center justify-center gap-1.5 py-1">
                    {fillData.groups.map((grp, gIdx) => (
                      <div key={gIdx} className="flex flex-wrap items-center gap-1.5 mr-2 last:mr-0">
                        {grp.map((slot, cIdx) => {
                          const ent = fillTyped[slot.blankOrder];
                          const isNext = slot.blankOrder === fillTyped.length;
                          const pal = ent
                            ? LETTER_TILE_THEMES[ent.themeIdx % LETTER_TILE_THEMES.length]
                            : null;
                          return ent && pal ? (
                            <div
                              key={cIdx}
                              className="w-10 h-12 sm:w-12 sm:h-14 rounded-xl border-2 font-display font-bold text-2xl sm:text-3xl lowercase flex items-center justify-center anim-slot-pop"
                              style={{
                                backgroundColor: pal.bg,
                                borderColor: pal.border,
                                color: pal.text,
                              }}
                            >
                              {ent.ch}
                            </div>
                          ) : (
                            <div
                              key={cIdx}
                              className={`w-10 h-12 sm:w-12 sm:h-14 rounded-xl border-2 border-dashed flex items-end justify-center pb-2 ${
                                isNext
                                  ? 'border-[#2D9CDB] bg-[#EDF7FD]'
                                  : 'border-[#CBD8D1] bg-[#F7FAF8]'
                              }`}
                            >
                              <span
                                className={`w-4 h-0.5 rounded-full ${
                                  isNext ? 'bg-[#2D9CDB]' : 'bg-[#CBD8D1]'
                                }`}
                              />
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>

                  {/* Tappable Letter Tiles */}
                  <div
                    className={`pt-3 border-t border-[#163F2D]/10 flex flex-wrap items-center justify-center gap-2 transition-opacity ${
                      readLocked ? 'opacity-55' : ''
                    }`}
                  >
                    {fillLetterPool.map((tile) => {
                      const pal = LETTER_TILE_THEMES[tile.themeIdx % LETTER_TILE_THEMES.length];
                      const isRescue = activeHintTileId === tile.id;
                      const isWiggle = wrongTileId === tile.id;
                      const showPadlock = readLocked && !tile.used;
                      return (
                        <button
                          key={tile.id}
                          type="button"
                          disabled={tile.used || isAnimating || peekVisible || readLocked}
                          onClick={() => pickFillLetter(tile)}
                          className={`relative w-12 h-12 sm:w-13 sm:h-13 rounded-xl border-2 font-display font-bold text-2xl sm:text-[28px] lowercase flex items-center justify-center transition-transform duration-150 hover:-translate-y-0.5 disabled:hover:translate-y-0 disabled:cursor-not-allowed cursor-pointer ${
                            tile.used ? 'opacity-25 scale-95' : ''
                          } ${
                            isRescue && !tile.used ? 'anim-rescue-glow ring-2 ring-[#F5A623]' : ''
                          } ${isWiggle ? 'anim-tile-wiggle' : ''}`}
                          style={{
                            backgroundColor: pal.bg,
                            borderColor: isRescue ? '#E38E12' : pal.border,
                            color: pal.text,
                          }}
                        >
                          <span>{tile.ch}</span>
                          {showPadlock && (
                            <Lock
                              aria-hidden="true"
                              className="w-3 h-3 absolute top-1 right-1 opacity-65"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : gameMode === 'grammar' ? (
                <VerbFormsBoard
                  key={`grammar-${queuePos}`}
                  question={currentVerbQ}
                  isAnimating={isAnimating}
                  readLocked={readLocked}
                  onCorrect={(tip) => handleCorrectQuestion(tip)}
                  onWrong={(label, tip) => handleWrongAttempt(label, tip)}
                />
              ) : gameMode === 'error' ? (
                <VocabDefinitionsBoard
                  key={`error-${queuePos}`}
                  question={currentDefinitionQ}
                  matchedWords={matchedDefinitions}
                  isAnimating={isAnimating}
                  readLocked={readLocked}
                  onCorrect={(tip, matchedWord) =>
                    handleCorrectQuestion(tip, false, { matchedDefinition: matchedWord })
                  }
                  onWrong={(label, tip) => handleWrongAttempt(label, tip)}
                />
              ) : gameMode === 'sentence' ? (
                <OpenClozeBoard
                  key={`sentence-${queuePos}`}
                  question={currentOpenClozeQ}
                  solvedBlanks={solvedCloze}
                  isAnimating={isAnimating}
                  readLocked={readLocked}
                  onCorrect={(tip, solved) =>
                    handleCorrectQuestion(tip, false, { clozeSolved: solved })
                  }
                  onWrong={(label, tip) => handleWrongAttempt(label, tip)}
                />
              ) : (
                <WritingBossBoard
                  key={`reading-${queuePos}`}
                  question={currentWritingQ}
                  isAnimating={isAnimating}
                  readLocked={readLocked}
                  onCorrect={(tip) => handleCorrectQuestion(tip)}
                  onWrong={(label, tip) => handleWrongAttempt(label, tip)}
                />
              )}

              {/* Bottom-Left Wrong-Answer Retry Queue Pill (Mockup 1) */}
              {!battleOver && pendingRetryCount > 0 && (
                <div className="mt-4 pt-2.5 border-t border-[#163F2D]/8 flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold tabular-nums ${
                      isRetryQuestion
                        ? 'bg-[#FFF3D1] text-[#9A5B06] border border-[#F5A623]/45'
                        : 'bg-[#EEF3F0] text-[#354E41] border border-[#163F2D]/12'
                    }`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>
                      {isRetryQuestion
                        ? `錯題重考中 · 剩餘 ${pendingRetryCount} 題`
                        : `錯題待重考：${pendingRetryCount}`}
                    </span>
                  </span>
                  {isRetryQuestion && (
                    <span className="text-xs font-bold text-[#8F5A08]">
                      這次一次答對就過關！
                    </span>
                  )}
                </div>
              )}
            </section>
          </div>
        </main>
      )}

      {/* ================= CLEAN MODALS (BACKPACK, SETTINGS, ANSWER KEY) ================= */}
      <BackpackModal
        open={backpackOpen}
        onClose={() => setBackpackOpen(false)}
        selectedHeroId={selectedHero.id}
        progress={progress}
        unlockedGears={unlockedGears}
        activeGear={activeGear}
        onToggleGear={toggleGear}
        onOpenAnswerKey={() => setAnswerKeyOpen(true)}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        focusGuardEnabled={focusGuardEnabled}
        onToggleFocusGuard={(next) => {
          playClick();
          setFocusGuardEnabled(next);
          if (!next) setReadLockSeconds(0);
        }}
        wordDraft={wordDraft}
        onChangeWordDraft={setWordDraft}
        draftCount={draftCount}
        shareUrl={shareUrl}
        copiedBanner={copiedBanner}
        onCopyShareLink={copyShareLink}
        onResetDefaultWords={resetDefaultWords}
        onSaveWords={() => saveWords(true)}
      />

      <AnswerKeyModal open={answerKeyOpen} onClose={() => setAnswerKeyOpen(false)} />
    </div>
  );
}
