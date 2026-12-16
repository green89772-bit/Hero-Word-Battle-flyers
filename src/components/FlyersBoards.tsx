import React, { useEffect, useMemo, useState } from 'react';
import {
  DoorOpen,
  Lightbulb,
  Lock,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  DefinitionQuestion,
  DefinitionWord,
  GOLF_STORY_MODEL,
  GOLF_STORY_PANELS,
  OPEN_CLOZE_FULL_TEXT,
  OPEN_CLOZE_SEGMENTS,
  OpenClozeBlank,
  PART3_WORD_BANK,
  PART4_STORY_GATE_QUESTIONS,
  VerbFormQuestion,
  WritingBossQuestion,
  countEnglishWords,
  normalizeEnglishAnswer,
} from '../data/flyersBank';
import {
  playClick,
  playClueFound,
  playHint,
  playLetterPop,
  playWrongBoing,
  speakWord,
} from '../utils/sound';

const CHIP_PALETTE = [
  { bg: '#FFF7E0', border: '#E5A93B', text: '#6E4506' },
  { bg: '#FDECEF', border: '#E27A8B', text: '#7C2334' },
  { bg: '#E8F9EF', border: '#54BE83', text: '#165834' },
  { bg: '#E8F4FC', border: '#5AAAE0', text: '#144D73' },
  { bg: '#F4ECFC', border: '#A574D4', text: '#4E2278' },
];

function shuffleList<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// =========================================================================
// PART 2: IRREGULAR & REGULAR VERBS — 100% TAP-TO-SLOT (ZERO TYPING)
// =========================================================================
export const VerbFormsBoard: React.FC<{
  question: VerbFormQuestion;
  isAnimating: boolean;
  onCorrect: (tip: string) => void;
  onWrong: (label: string, tip: string) => void;
}> = ({ question, isAnimating, onCorrect, onWrong }) => {
  const [pastVal, setPastVal] = useState('');
  const [ppVal, setPpVal] = useState('');
  const [activeField, setActiveField] = useState<'past' | 'pp'>('past');
  const [fieldError, setFieldError] = useState<{ past: boolean; pp: boolean }>({
    past: false,
    pp: false,
  });
  const [showTip, setShowTip] = useState(false);

  const shuffledChoices = useMemo(() => shuffleList(question.choices), [question]);

  useEffect(() => {
    setPastVal('');
    setPpVal('');
    setActiveField('past');
    setFieldError({ past: false, pp: false });
    setShowTip(false);
    speakWord(question.base);
  }, [question]);

  const handleChipClick = (choice: string) => {
    if (isAnimating) return;
    playLetterPop(activeField === 'past' ? 2 : 5);
    if (activeField === 'past') {
      setPastVal(choice);
      setFieldError((prev) => ({ ...prev, past: false }));
      setActiveField('pp');
    } else {
      setPpVal(choice);
      setFieldError((prev) => ({ ...prev, pp: false }));
    }
  };

  const handleSlotTap = (slot: 'past' | 'pp') => {
    if (isAnimating) return;
    playClick();
    setActiveField(slot);
    if (slot === 'past' && pastVal) {
      setPastVal('');
      setFieldError((prev) => ({ ...prev, past: false }));
    } else if (slot === 'pp' && ppVal) {
      setPpVal('');
      setFieldError((prev) => ({ ...prev, pp: false }));
    }
  };

  const handleSubmit = () => {
    if (isAnimating || !pastVal || !ppVal) return;

    const pastOk = pastVal.toLowerCase() === question.pastSimple.toLowerCase();
    const ppOk = ppVal.toLowerCase() === question.pastParticiple.toLowerCase();

    if (pastOk && ppOk) {
      speakWord(`${question.base}, ${question.pastSimple}, ${question.pastParticiple}`);
      onCorrect(`${question.base} → ${question.pastSimple} → ${question.pastParticiple}`);
    } else {
      setFieldError({ past: !pastOk, pp: !ppOk });
      setShowTip(true);
      if (!pastOk) setActiveField('past');
      else if (!ppOk) setActiveField('pp');
      const hintMsg =
        !pastOk && !ppOk
          ? `再檢查一下「過去式」跟「過去分詞」喔！${question.explanation}`
          : !pastOk
          ? `「過去式」再想想看！${question.explanation}`
          : `「過去分詞」再想想看！${question.explanation}`;
      onWrong(question.base, hintMsg);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => speakWord(question.base)}
          className="px-4 py-2 rounded-xl bg-[#EDF5F1] hover:bg-[#DCECE4] text-[#163F2D] font-bold text-sm sm:text-base flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <Volume2 className="w-4 h-4" />
          <span>聽發音</span>
        </button>
        <button
          type="button"
          onClick={() => {
            playHint();
            setShowTip(true);
          }}
          className="px-4 py-2 rounded-xl bg-[#FFF6DC] hover:bg-[#FFECBA] text-[#8F5A08] font-bold text-sm sm:text-base flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <Lightbulb className="w-4 h-4" />
          <span>小提示</span>
        </button>
      </div>

      {/* Base Verb Display */}
      <div className="rounded-2xl border border-[#163F2D]/10 bg-[#F5F9F6] px-6 py-5 flex flex-wrap items-center justify-center gap-4">
        <span className="text-4xl sm:text-5xl leading-none select-none">{question.emoji}</span>
        <span className="font-display font-bold text-4xl sm:text-5xl text-[#163F2D] tracking-wide">
          {question.base}
        </span>
        <span className="px-4 py-1.5 rounded-full bg-white border border-[#163F2D]/10 text-base sm:text-lg font-extrabold text-[#52665B]">
          {question.meaning}
        </span>
      </div>

      {showTip && (
        <div className="px-4 py-3 rounded-xl bg-[#FFF8E2] border border-[#F2CF7E] text-sm sm:text-base font-bold text-[#7D4F09]">
          💡 {question.explanation}
        </div>
      )}

      {/* Two Big Tappable Slots (No Keyboard Required) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <button
          type="button"
          onClick={() => handleSlotTap('past')}
          className={`rounded-2xl border-2 p-4 flex flex-col items-start gap-1 text-left transition-all cursor-pointer ${
            fieldError.past
              ? 'border-[#EC4C5E] bg-[#FFF2F4]'
              : activeField === 'past'
              ? 'border-[#2D9CDB] bg-[#F2F9FE] ring-4 ring-[#2D9CDB]/15'
              : 'border-[#163F2D]/14 bg-white hover:border-[#2D9CDB]/50'
          }`}
        >
          <span className="text-sm sm:text-base font-extrabold text-[#52665B]">過去式</span>
          <span
            className={`font-display font-bold text-2xl sm:text-3xl lowercase min-h-[38px] flex items-center ${
              pastVal ? 'text-[#1F2E26]' : 'text-[#9BAFA4]'
            }`}
          >
            {pastVal || '點下方字卡'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSlotTap('pp')}
          className={`rounded-2xl border-2 p-4 flex flex-col items-start gap-1 text-left transition-all cursor-pointer ${
            fieldError.pp
              ? 'border-[#EC4C5E] bg-[#FFF2F4]'
              : activeField === 'pp'
              ? 'border-[#25C16F] bg-[#F1FBF5] ring-4 ring-[#25C16F]/15'
              : 'border-[#163F2D]/14 bg-white hover:border-[#25C16F]/50'
          }`}
        >
          <span className="text-sm sm:text-base font-extrabold text-[#52665B]">過去分詞</span>
          <span
            className={`font-display font-bold text-2xl sm:text-3xl lowercase min-h-[38px] flex items-center ${
              ppVal ? 'text-[#1F2E26]' : 'text-[#9BAFA4]'
            }`}
          >
            {ppVal || '點下方字卡'}
          </span>
        </button>
      </div>

      {/* Big Tappable Verb Cards + Attack Button */}
      <div className="pt-3 border-t border-[#163F2D]/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {shuffledChoices.map((ch, idx) => {
            const pal = CHIP_PALETTE[idx % CHIP_PALETTE.length];
            return (
              <button
                key={ch}
                type="button"
                disabled={isAnimating}
                onClick={() => handleChipClick(ch)}
                className="px-5 py-3 rounded-2xl border-2 font-display font-bold text-2xl sm:text-[26px] lowercase transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md active:scale-95 disabled:cursor-not-allowed cursor-pointer"
                style={{
                  backgroundColor: pal.bg,
                  borderColor: pal.border,
                  color: pal.text,
                }}
              >
                {ch}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {(pastVal || ppVal) && (
            <button
              type="button"
              onClick={() => {
                playClick();
                setPastVal('');
                setPpVal('');
                setActiveField('past');
                setFieldError({ past: false, pp: false });
              }}
              aria-label="清除重選"
              className="p-3 rounded-xl border border-[#163F2D]/15 bg-white hover:bg-[#F4F8F5] text-[#52665B] cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          )}
          <button
            type="button"
            disabled={isAnimating || !pastVal || !ppVal}
            onClick={handleSubmit}
            className="px-6 py-3.5 rounded-2xl bg-[#EC4C5E] hover:bg-[#D63547] text-white font-bold text-lg flex items-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-colors shadow-xs"
          >
            <Send className="w-5 h-5" />
            <span>攻擊！</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// PART 3: VOCABULARY DEFINITIONS — DETECTIVE CLUE FINDER + 8 TAP CARDS
// =========================================================================
export const VocabDefinitionsBoard: React.FC<{
  question: DefinitionQuestion;
  matchedWords: DefinitionWord[];
  isAnimating: boolean;
  readLocked?: boolean;
  onReadingPhaseChange?: (isReading: boolean) => void;
  onCorrect: (tip: string, matchedWord: DefinitionWord) => void;
  onWrong: (label: string, tip: string) => void;
}> = ({
  question,
  matchedWords,
  isAnimating,
  readLocked = false,
  onReadingPhaseChange,
  onCorrect,
  onWrong,
}) => {
  const [clueFound, setClueFound] = useState(false);
  const [foundWordIdx, setFoundWordIdx] = useState<number | null>(null);
  const [wrongClueIdx, setWrongClueIdx] = useState<number | null>(null);
  const [clueFeedback, setClueFeedback] = useState<string | null>(null);
  const [wrongWords, setWrongWords] = useState<string[]>([]);
  const [showHint, setShowHint] = useState(false);

  const sentenceWords = useMemo(() => question.definition.split(' '), [question.definition]);

  useEffect(() => {
    setClueFound(false);
    setFoundWordIdx(null);
    setWrongClueIdx(null);
    setClueFeedback(null);
    setWrongWords([]);
    setShowHint(false);
    onReadingPhaseChange?.(true);
    return () => onReadingPhaseChange?.(false);
  }, [question.id, onReadingPhaseChange]);

  const handleTapSentenceWord = (rawWord: string, idx: number) => {
    if (clueFound || isAnimating) return;
    const clean = rawWord.replace(/[^a-zA-Z]/g, '').toLowerCase();
    if (question.clueTargets.includes(clean)) {
      playClueFound();
      speakWord(clean);
      setClueFound(true);
      setFoundWordIdx(idx);
      setClueFeedback(null);
      onReadingPhaseChange?.(false);
    } else {
      playClick();
      setWrongClueIdx(idx);
      setClueFeedback('不是這個字喔，再讀讀句子找找看！');
      window.setTimeout(() => setWrongClueIdx(null), 320);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm sm:text-base transition-all ${
            clueFound
              ? 'bg-[#E6F9EE] text-[#145C36] border border-[#25C16F]/40'
              : 'bg-[#FFF5D6] text-[#7D4A04] border border-[#F5A623]/45'
          }`}
        >
          {clueFound ? (
            <>
              <Sparkles className="w-4 h-4 text-[#25C16F]" />
              <span>找到線索了！點一張單字卡攻擊！</span>
            </>
          ) : (
            <>
              <Search className="w-4 h-4 text-[#D97A07]" />
              <span>偵探任務：{question.cluePrompt}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={() => speakWord(question.definition)}
            className="px-4 py-2 rounded-xl bg-[#EDF5F1] hover:bg-[#DCECE4] text-[#163F2D] font-bold text-sm sm:text-base flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Volume2 className="w-4 h-4" />
            <span>唸給我聽</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playHint();
              setShowHint(true);
            }}
            className="px-4 py-2 rounded-xl bg-[#FFF6DC] hover:bg-[#FFECBA] text-[#8F5A08] font-bold text-sm sm:text-base flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Lightbulb className="w-4 h-4" />
            <span>小提示</span>
          </button>
        </div>
      </div>

      {/* Interactive Detective Sentence Box */}
      <div
        className={`rounded-2xl border px-6 py-5 transition-all duration-300 ${
          !clueFound
            ? 'bg-[#FFFDF5] border-[#F5A623] ring-2 ring-[#F5A623]/25'
            : readLocked
            ? 'bg-[#FFFBEF] border-[#F5A623] ring-2 ring-[#F5A623]/35'
            : 'bg-[#F5F9F6] border-[#163F2D]/10'
        }`}
      >
        <p className="m-0 text-xl sm:text-2xl font-extrabold text-[#1F2E26] leading-[2.05] flex flex-wrap items-center gap-x-1.5 gap-y-1">
          {sentenceWords.map((word, idx) => {
            const isFound = foundWordIdx === idx;
            const isWiggle = wrongClueIdx === idx;
            return (
              <button
                key={`${word}-${idx}`}
                type="button"
                disabled={clueFound}
                onClick={() => handleTapSentenceWord(word, idx)}
                className={`px-1.5 py-0.5 rounded-xl transition-all duration-150 ${
                  isFound
                    ? 'bg-[#D6F7E4] text-[#125B34] ring-2 ring-[#25C16F] scale-105'
                    : clueFound
                    ? 'cursor-default'
                    : 'hover:bg-[#FFEBB3] hover:text-[#6E4506] active:scale-95 cursor-pointer underline decoration-dotted decoration-[#D99B26]/50 underline-offset-4'
                } ${isWiggle ? 'anim-tile-wiggle bg-[#FFE4E8] text-[#B82336]' : ''}`}
              >
                {word}
              </button>
            );
          })}
        </p>
      </div>

      {clueFeedback && !clueFound && (
        <div className="px-4 py-2.5 rounded-xl bg-[#FFF4F6] border border-[#F5B0BA] text-sm sm:text-base font-bold text-[#B82336] text-center anim-slot-pop">
          {clueFeedback}
        </div>
      )}

      {showHint && (
        <div className="px-4 py-3 rounded-xl bg-[#FFF8E2] border border-[#F2CF7E] text-sm sm:text-base font-bold text-[#7D4F09]">
          💡 {question.hint}
        </div>
      )}

      {/* 8-Word Bank Grid — Unlocks ONLY after Detective Clue is found! */}
      {clueFound ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 anim-slot-pop">
          {PART3_WORD_BANK.map((word, idx) => {
            const alreadyMatched = matchedWords.includes(word);
            const triedWrong = wrongWords.includes(word);
            const pal = CHIP_PALETTE[idx % CHIP_PALETTE.length];
            const lockedBtn = readLocked && !alreadyMatched && !triedWrong;
            return (
              <button
                key={word}
                type="button"
                disabled={isAnimating || readLocked || alreadyMatched || triedWrong}
                onClick={() => {
                  if (word === question.answer) {
                    speakWord(word);
                    onCorrect(`${word} — ${question.explanation}`, word);
                  } else {
                    setWrongWords((prev) => [...prev, word]);
                    setShowHint(true);
                    onWrong(word, question.hint);
                  }
                }}
                className={`relative px-4 py-4 rounded-2xl border-2 font-display font-bold text-xl sm:text-2xl transition-all duration-150 ${
                  alreadyMatched
                    ? 'border-[#E5ECE8] bg-[#F2F5F3] text-[#9BAFA4] opacity-45 line-through cursor-not-allowed'
                    : triedWrong
                    ? 'border-[#EC4C5E]/35 bg-[#FFF0F2] text-[#C8374A] opacity-50 line-through cursor-not-allowed'
                    : lockedBtn
                    ? 'opacity-55 cursor-not-allowed'
                    : 'hover:-translate-y-0.5 hover:shadow-md cursor-pointer'
                }`}
                style={
                  alreadyMatched || triedWrong
                    ? undefined
                    : {
                        backgroundColor: pal.bg,
                        borderColor: pal.border,
                        color: pal.text,
                      }
                }
              >
                <span>{word}</span>
                {lockedBtn && (
                  <Lock aria-hidden="true" className="w-4 h-4 absolute top-2 right-2 opacity-65" />
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border-2 border-dashed border-[#CBD8D1] bg-[#F6FAF7] py-6 px-4 text-center text-base sm:text-lg font-bold text-[#667D70] flex items-center justify-center gap-2">
          <Lock className="w-5 h-5 text-[#E38E12]" />
          <span>先在上方句子點出線索字，單字卡就會出現喔！</span>
        </div>
      )}
    </div>
  );
};

// =========================================================================
// PART 4 STORY GATE: READ FULL DIARY + ANSWER 2 FUN STORY QUESTIONS TO ENTER
// =========================================================================
export const DiaryStoryGateBoard: React.FC<{
  onUnlock: () => void;
}> = ({ onUnlock }) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [wrongTip, setWrongTip] = useState<string | null>(null);
  const [wrongOptId, setWrongOptId] = useState<string | null>(null);

  const currentQ = PART4_STORY_GATE_QUESTIONS[stepIdx];

  const handleOptionPick = (opt: { id: string; correct: boolean }) => {
    if (opt.correct) {
      playClueFound();
      setWrongTip(null);
      if (stepIdx + 1 >= PART4_STORY_GATE_QUESTIONS.length) {
        onUnlock();
      } else {
        setStepIdx((i) => i + 1);
      }
    } else {
      playWrongBoing();
      setWrongOptId(opt.id);
      setWrongTip(currentQ.wrongTip);
      window.setTimeout(() => setWrongOptId(null), 350);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#EDF6FD] border border-[#2D9CDB]/35 text-[#14517A] font-bold text-sm sm:text-base">
          <DoorOpen className="w-4 h-4 text-[#2D9CDB]" />
          <span>先讀完日記，答對 2 題打開對戰大門！ ({stepIdx + 1} / {PART4_STORY_GATE_QUESTIONS.length})</span>
        </div>

        <button
          type="button"
          onClick={() => speakWord(OPEN_CLOZE_FULL_TEXT)}
          className="px-4 py-2 rounded-xl bg-[#EDF5F1] hover:bg-[#DCECE4] text-[#163F2D] font-bold text-sm sm:text-base flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <Volume2 className="w-4 h-4" />
          <span>聽整篇故事</span>
        </button>
      </div>

      {/* Big Airy Story Card (blanks kept blank so cloze answers aren't spoiled) */}
      <div className="rounded-2xl border border-[#163F2D]/12 bg-[#FAFDFB] px-5 py-4 space-y-2.5 text-lg sm:text-xl leading-relaxed text-[#1F2E26] font-semibold">
        <p className="m-0">
          Something strange happened to me today. I was cycling along the road by the ocean when my
          wheel hit a rock and I fell{' '}
          <span className="inline-block px-2 py-0.2 rounded-md bg-[#E8F4FC] text-[#2D9CDB] font-bold">
            ___
          </span>{' '}
          my bike. I cut my knee quite badly.
        </p>
        <p className="m-0">
          I got up and started walking back home{' '}
          <span className="inline-block px-2 py-0.2 rounded-md bg-[#E8F4FC] text-[#2D9CDB] font-bold">
            ___
          </span>{' '}
          a big black car appeared on the road. It looked{' '}
          <span className="inline-block px-2 py-0.2 rounded-md bg-[#E8F4FC] text-[#2D9CDB] font-bold">
            ___
          </span>{' '}
          an expensive car. The driver stopped and asked me if I{' '}
          <span className="inline-block px-2 py-0.2 rounded-md bg-[#E8F4FC] text-[#2D9CDB] font-bold">
            ___
          </span>{' '}
          all right.
        </p>
        <p className="m-0">
          It was <strong className="text-[#163F2D]">Frank Roberts</strong>, the famous film star! He
          gave me a lift home, but there was no-one{' '}
          <span className="inline-block px-2 py-0.2 rounded-md bg-[#E8F4FC] text-[#2D9CDB] font-bold">
            ___
          </span>{' '}
          to see it.
        </p>
      </div>

      {/* Comprehension Door Question */}
      <div className="rounded-2xl border-2 border-[#2D9CDB]/30 bg-[#F2F9FE] p-4 space-y-3">
        <div className="text-lg sm:text-xl font-extrabold text-[#144D73] text-center">
          🚪 {currentQ.question}
        </div>

        {wrongTip && (
          <div className="px-4 py-2 rounded-xl bg-[#FFF8E2] border border-[#F2CF7E] text-sm sm:text-base font-bold text-[#7D4F09] text-center anim-slot-pop">
            💡 {wrongTip}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {currentQ.options.map((opt, idx) => {
            const pal = CHIP_PALETTE[idx % CHIP_PALETTE.length];
            const isWiggle = wrongOptId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleOptionPick(opt)}
                className={`px-5 py-4 rounded-2xl border-2 font-bold text-xl flex items-center justify-center gap-3 transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md active:scale-95 cursor-pointer ${
                  isWiggle ? 'anim-tile-wiggle' : ''
                }`}
                style={{
                  backgroundColor: pal.bg,
                  borderColor: pal.border,
                  color: pal.text,
                }}
              >
                <span className="text-3xl leading-none">{opt.emoji}</span>
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// PART 4: DIARY STORY — FULL-PASSAGE READING + SELF-FILL TYPING
// =========================================================================
export const OpenClozeBoard: React.FC<{
  question: OpenClozeBlank;
  solvedBlanks: Partial<Record<1 | 2 | 3 | 4 | 5, string>>;
  isAnimating: boolean;
  onCorrect: (tip: string, solved: { id: 1 | 2 | 3 | 4 | 5; word: string }) => void;
  onWrong: (label: string, tip: string) => void;
}> = ({ question, solvedBlanks, isAnimating, onCorrect, onWrong }) => {
  const [typed, setTyped] = useState('');
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setTyped('');
    setShowHint(false);
  }, [question.id]);

  const tooMany = countEnglishWords(typed) > 1;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAnimating || !typed.trim()) return;
    if (tooMany) {
      onWrong(`日記第 ${question.id} 格`, '這一格只能填「一個」英文單字喔！');
      return;
    }
    const norm = normalizeEnglishAnswer(typed);
    if (question.acceptedAnswers.includes(norm)) {
      speakWord(question.fullSentence);
      onCorrect(`${norm} — ${question.explanation}`, {
        id: question.id,
        word: norm,
      });
    } else {
      setShowHint(true);
      onWrong(`日記第 ${question.id} 格`, question.hint);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Clean 5-Dot Story Progress */}
        <div className="flex items-center gap-1.5" aria-label={`第 ${question.id} 格`}>
          {([1, 2, 3, 4, 5] as const).map((stepId) => {
            const done = Boolean(solvedBlanks[stepId]);
            const active = stepId === question.id;
            return (
              <span
                key={stepId}
                className={`h-2.5 rounded-full transition-all ${
                  active
                    ? 'w-8 bg-[#2D9CDB]'
                    : done
                    ? 'w-2.5 bg-[#25C16F]'
                    : 'w-2.5 bg-[#D4E2DA]'
                }`}
              />
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => speakWord(OPEN_CLOZE_FULL_TEXT)}
            className="px-4 py-2 rounded-xl bg-[#EDF5F1] hover:bg-[#DCECE4] text-[#163F2D] font-bold text-sm sm:text-base flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Volume2 className="w-4 h-4" />
            <span>聽整篇</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playHint();
              setShowHint(true);
            }}
            className="px-4 py-2 rounded-xl bg-[#FFF6DC] hover:bg-[#FFECBA] text-[#8F5A08] font-bold text-sm sm:text-base flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Lightbulb className="w-4 h-4" />
            <span>小提示</span>
          </button>
        </div>
      </div>

      {/* Full Diary Passage — Big Airy Reading Typography */}
      <div className="rounded-2xl border border-[#163F2D]/12 bg-[#FAFDFB] px-5 sm:px-6 py-5 text-lg sm:text-[21px] leading-[2.15] text-[#1F2E26] font-semibold">
        {OPEN_CLOZE_SEGMENTS.map((seg, i) => {
          if (seg.text) return <span key={i}>{seg.text}</span>;
          if (!seg.blankId) return null;
          const bId = seg.blankId;
          const isCurrent = bId === question.id;
          const solved = solvedBlanks[bId];
          return (
            <span
              key={i}
              className={`inline-block mx-1.5 px-3.5 py-0.5 rounded-xl font-display font-bold leading-snug align-baseline transition-all ${
                solved
                  ? 'bg-[#E6F9EE] text-[#145C36] border border-[#25C16F]/40'
                  : isCurrent
                  ? 'bg-[#2D9CDB] text-white ring-4 ring-[#2D9CDB]/25'
                  : 'bg-[#EDF3EF] text-[#6E8277] border border-dashed border-[#9BAFA4]'
              }`}
            >
              {solved ? solved : isCurrent ? typed.trim() || '____' : '____'}
            </span>
          );
        })}
      </div>

      {showHint && (
        <div className="px-4 py-3 rounded-xl bg-[#FFF8E2] border border-[#F2CF7E] text-sm sm:text-base font-bold text-[#7D4F09]">
          💡 {question.hint}
        </div>
      )}

      {/* Self-Fill Typing Input Row */}
      <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          placeholder="填入一個英文單字..."
          className={`flex-1 min-w-[200px] px-5 py-3.5 rounded-2xl border-2 bg-white font-display font-bold text-xl sm:text-2xl text-[#1F2E26] focus:outline-none focus:ring-2 lowercase ${
            tooMany
              ? 'border-[#EC4C5E] focus:ring-[#EC4C5E]'
              : 'border-[#2D9CDB]/40 focus:ring-[#2D9CDB]'
          }`}
          autoComplete="off"
        />
        <button
          type="submit"
          disabled={isAnimating || !typed.trim() || tooMany}
          className="px-6 py-3.5 rounded-2xl bg-[#2D9CDB] hover:bg-[#1E82BD] text-white font-bold text-lg flex items-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-colors shadow-xs"
        >
          <Send className="w-5 h-5" />
          <span>攻擊！</span>
        </button>
      </form>
    </div>
  );
};

// =========================================================================
// PART 5 (BOSS): ZERO-TYPING SENTENCE BLOCK BUILDER + 1-PANEL STORY STEPS
// =========================================================================
interface BlockToken {
  id: number;
  text: string;
  trapTip?: string;
  paletteIdx: number;
}

export const WritingBossBoard: React.FC<{
  question: WritingBossQuestion;
  isAnimating: boolean;
  onCorrect: (tip: string) => void;
  onWrong: (label: string, tip: string) => void;
}> = ({ question, isAnimating, onCorrect, onWrong }) => {
  const [placedIds, setPlacedIds] = useState<number[]>([]);
  const [badBlockId, setBadBlockId] = useState<number | null>(null);
  const [showTip, setShowTip] = useState(false);

  const tokens = useMemo<BlockToken[]>(() => {
    const raw: { text: string; trapTip?: string }[] = [
      ...question.correctBlocks.map((text) => ({ text })),
      ...question.trapBlocks.map((t) => ({ text: t.text, trapTip: t.tip })),
    ];
    return shuffleList(raw).map((item, idx) => ({
      id: idx,
      text: item.text,
      trapTip: item.trapTip,
      paletteIdx: idx % CHIP_PALETTE.length,
    }));
  }, [question]);

  useEffect(() => {
    setPlacedIds([]);
    setBadBlockId(null);
    setShowTip(false);
  }, [question]);

  const placedTokens = placedIds
    .map((id) => tokens.find((t) => t.id === id))
    .filter((t): t is BlockToken => Boolean(t));

  const addBlock = (token: BlockToken) => {
    if (isAnimating || placedIds.includes(token.id)) return;
    playLetterPop(placedIds.length * 2);
    setBadBlockId(null);
    setPlacedIds((prev) => [...prev, token.id]);
  };

  const removeBlock = (id: number) => {
    if (isAnimating) return;
    playClick();
    setBadBlockId(null);
    setPlacedIds((prev) => prev.filter((item) => item !== id));
  };

  const handleSubmit = () => {
    if (isAnimating || placedTokens.length === 0) return;

    // 1. Check if a grammar trap block was included
    const trapHit = placedTokens.find((t) => Boolean(t.trapTip));
    if (trapHit && trapHit.trapTip) {
      setBadBlockId(trapHit.id);
      setShowTip(true);
      onWrong(question.title, trapHit.trapTip);
      return;
    }

    // 2. Check exact length & order
    const builtTexts = placedTokens.map((t) => t.text);
    const isExactMatch =
      builtTexts.length === question.correctBlocks.length &&
      builtTexts.every((t, i) => t === question.correctBlocks[i]);

    if (isExactMatch) {
      if (question.kind === 'picture-story' && question.isFinalPanel) {
        speakWord(GOLF_STORY_MODEL);
        onCorrect('太厲害了！三格故事全部完成，打敗寫作大魔王！');
      } else {
        speakWord(question.targetSentence);
        onCorrect(`拼對了！${question.targetSentence}`);
      }
    } else if (builtTexts.length < question.correctBlocks.length) {
      onWrong(
        question.title,
        `句子還差 ${question.correctBlocks.length - builtTexts.length} 塊積木喔！（小心不要選到陷阱積木）`
      );
    } else {
      setShowTip(true);
      onWrong(question.title, '順序差一點點！點上面的積木可以拿下來重新排喔！');
    }
  };

  const isPictureStep = question.kind === 'picture-story';
  const activePanel = isPictureStep ? GOLF_STORY_PANELS[question.panelIndex] : null;

  return (
    <div className="flex flex-col gap-4">
      {/* Top Row: Story Step Dots (for pictures) or Formula Pill + Audio / Hint */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {isPictureStep ? (
          <div className="flex items-center gap-2">
            {[0, 1, 2].map((idx) => (
              <span
                key={idx}
                className={`px-3 py-1 rounded-full font-display font-bold text-sm transition-all ${
                  idx === question.panelIndex
                    ? 'bg-[#9B4DCA] text-white shadow-xs'
                    : idx < question.panelIndex
                    ? 'bg-[#E6F9EE] text-[#145C36]'
                    : 'bg-[#EEF3F0] text-[#7A9185]'
                }`}
              >
                圖 {idx + 1}
              </span>
            ))}
          </div>
        ) : (
          <div className="px-4 py-1.5 rounded-full bg-[#F5EEFC] border border-[#9B4DCA]/25 text-sm sm:text-base font-bold text-[#6C2E9C]">
            ✨ {question.formula}
          </div>
        )}

        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={() => speakWord(question.targetSentence)}
            className="px-4 py-2 rounded-xl bg-[#EDF5F1] hover:bg-[#DCECE4] text-[#163F2D] font-bold text-sm sm:text-base flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Volume2 className="w-4 h-4" />
            <span>聽句子</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playHint();
              setShowTip(true);
            }}
            className="px-4 py-2 rounded-xl bg-[#FFF6DC] hover:bg-[#FFECBA] text-[#8F5A08] font-bold text-sm sm:text-base flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Lightbulb className="w-4 h-4" />
            <span>小提示</span>
          </button>
        </div>
      </div>

      {/* Main Prompt: Single Big Illustration (for Story Steps) OR Large Prompt Text */}
      {isPictureStep && activePanel ? (
        <div className="rounded-2xl border border-[#163F2D]/10 bg-[#F5F9F6] p-3.5 sm:p-4 flex flex-col sm:flex-row items-center gap-4">
          <div className="w-full sm:w-56 aspect-[4/3] rounded-xl overflow-hidden border-2 border-white shadow-sm shrink-0 bg-[#E8F4EC]">
            <img
              src={activePanel.imageSrc}
              alt={activePanel.alt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1 text-center sm:text-left space-y-1.5">
            <div className="text-xl sm:text-2xl font-extrabold text-[#163F2D] leading-snug">
              {question.prompt}
            </div>
            <div className="text-sm sm:text-base font-bold text-[#52665B]">
              點下方積木照順序排成一句話（小心過去式陷阱！）
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#163F2D]/10 bg-[#F5F9F6] px-6 py-4 text-center">
          <p className="m-0 text-xl sm:text-2xl font-extrabold text-[#163F2D] leading-relaxed">
            {question.prompt}
          </p>
        </div>
      )}

      {showTip && (
        <div className="px-4 py-2.5 rounded-xl bg-[#FFF8E2] border border-[#F2CF7E] text-sm sm:text-base font-bold text-[#7D4F09]">
          💡 {question.explanation}
        </div>
      )}

      {/* Sentence Builder Tray (Tap Placed Block to Remove) */}
      <div className="min-h-[76px] rounded-2xl border-2 border-dashed border-[#9B4DCA]/35 bg-[#FAF7FD] px-4 py-3 flex flex-wrap items-center gap-2.5">
        {placedTokens.length === 0 ? (
          <span className="text-base sm:text-lg font-bold text-[#9A86B0] mx-auto select-none">
            點選下方的彩色積木來排句子...
          </span>
        ) : (
          placedTokens.map((tok) => {
            const pal = CHIP_PALETTE[tok.paletteIdx];
            const isBad = badBlockId === tok.id;
            return (
              <button
                key={tok.id}
                type="button"
                disabled={isAnimating}
                onClick={() => removeBlock(tok.id)}
                title="點擊移回下方"
                className={`px-4 py-2.5 rounded-2xl border-2 font-display font-bold text-lg sm:text-xl transition-transform hover:scale-[0.97] cursor-pointer anim-slot-pop ${
                  isBad ? 'anim-tile-wiggle ring-2 ring-[#EC4C5E]' : ''
                }`}
                style={
                  isBad
                    ? { backgroundColor: '#FFF0F2', borderColor: '#EC4C5E', color: '#B82336' }
                    : { backgroundColor: pal.bg, borderColor: pal.border, color: pal.text }
                }
              >
                {tok.text}
              </button>
            );
          })
        )}
      </div>

      {/* Word Block Pool + Actions */}
      <div className="pt-2 border-t border-[#163F2D]/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {tokens.map((tok) => {
            const used = placedIds.includes(tok.id);
            const pal = CHIP_PALETTE[tok.paletteIdx];
            return (
              <button
                key={tok.id}
                type="button"
                disabled={isAnimating || used}
                onClick={() => addBlock(tok)}
                className={`px-4 py-2.5 rounded-2xl border-2 font-display font-bold text-lg sm:text-xl transition-all duration-150 ${
                  used
                    ? 'opacity-25 scale-95 cursor-not-allowed'
                    : 'hover:-translate-y-0.5 hover:shadow-md active:scale-95 cursor-pointer'
                }`}
                style={{
                  backgroundColor: pal.bg,
                  borderColor: pal.border,
                  color: pal.text,
                }}
              >
                {tok.text}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {placedIds.length > 0 && (
            <button
              type="button"
              onClick={() => {
                playClick();
                setPlacedIds([]);
                setBadBlockId(null);
              }}
              aria-label="重新排列"
              className="p-3 rounded-xl border border-[#163F2D]/15 bg-white hover:bg-[#F4F8F5] text-[#52665B] cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          )}
          <button
            type="button"
            disabled={isAnimating || placedIds.length === 0}
            onClick={handleSubmit}
            className="px-6 py-3.5 rounded-2xl bg-[#9B4DCA] hover:bg-[#823BB0] text-white font-bold text-lg flex items-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-colors shadow-xs"
          >
            <Send className="w-5 h-5" />
            <span>攻擊魔王！</span>
          </button>
        </div>
      </div>
    </div>
  );
};
