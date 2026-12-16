import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Lightbulb,
  Lock,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  DefinitionQuestion,
  DefinitionWord,
  GOLF_STORY_PANELS,
  OPEN_CLOZE_FULL_TEXT,
  OPEN_CLOZE_SEGMENTS,
  OpenClozeBlank,
  PART3_WORD_BANK,
  VerbFormQuestion,
  WritingBossQuestion,
  checkDecidedToSentence,
  checkPictureStory,
  checkWorldBestSentence,
  countEnglishWords,
  normalizeEnglishAnswer,
} from '../data/flyersBank';
import { playClick, playHint, playLetterPop, speakWord } from '../utils/sound';

const CHIP_PALETTE = [
  { bg: '#FFF7E0', border: '#E5A93B', text: '#6E4506' },
  { bg: '#FDECEF', border: '#E27A8B', text: '#7C2334' },
  { bg: '#E8F9EF', border: '#54BE83', text: '#165834' },
  { bg: '#E8F4FC', border: '#5AAAE0', text: '#144D73' },
  { bg: '#F4ECFC', border: '#A574D4', text: '#4E2278' },
];

// =========================================================================
// PART 2: IRREGULAR & REGULAR VERBS (PAST SIMPLE + PAST PARTICIPLE)
// =========================================================================
export const VerbFormsBoard: React.FC<{
  question: VerbFormQuestion;
  isAnimating: boolean;
  readLocked?: boolean;
  onCorrect: (tip: string) => void;
  onWrong: (label: string, tip: string) => void;
}> = ({ question, isAnimating, readLocked = false, onCorrect, onWrong }) => {
  const [pastVal, setPastVal] = useState('');
  const [ppVal, setPpVal] = useState('');
  const [activeField, setActiveField] = useState<'past' | 'pp'>('past');
  const [fieldError, setFieldError] = useState<{ past: boolean; pp: boolean }>({
    past: false,
    pp: false,
  });
  const [showTip, setShowTip] = useState(false);

  const shuffledChoices = useMemo(
    () => [...question.choices].sort(() => Math.random() - 0.5),
    [question]
  );

  useEffect(() => {
    setPastVal('');
    setPpVal('');
    setActiveField('past');
    setFieldError({ past: false, pp: false });
    setShowTip(false);
    speakWord(question.base);
  }, [question]);

  const handleChipClick = (choice: string) => {
    if (isAnimating || readLocked) return;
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAnimating || readLocked) return;

    const pastOk = normalizeEnglishAnswer(pastVal) === question.pastSimple.toLowerCase();
    const ppOk = normalizeEnglishAnswer(ppVal) === question.pastParticiple.toLowerCase();

    if (pastOk && ppOk) {
      speakWord(`${question.base}, ${question.pastSimple}, ${question.pastParticiple}`);
      onCorrect(
        `${question.base} → ${question.pastSimple} / ${question.pastParticiple}（${question.explanation}）`
      );
    } else {
      setFieldError({ past: !pastOk, pp: !ppOk });
      setShowTip(true);
      if (!pastOk) setActiveField('past');
      else if (!ppOk) setActiveField('pp');
      const hintMsg =
        !pastOk && !ppOk
          ? `再檢查一下「過去式」與「過去分詞」喔！${question.explanation}`
          : !pastOk
          ? `「過去式」不對喔！${question.explanation}`
          : `「過去分詞」不對喔！${question.explanation}`;
      onWrong(`Part 2: ${question.base}`, hintMsg);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#52665B]">
        <span>
          Part 2 動詞三態填空 · 第 {question.id} 題 · 每格 2 分（共 {question.points} 分）
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => speakWord(question.base)}
            className="px-3 py-1.5 rounded-xl bg-[#EDF5F1] hover:bg-[#DCECE4] text-[#163F2D] font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>聽原形發音</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playHint();
              setShowTip(true);
            }}
            className="px-3 py-1.5 rounded-xl bg-[#FFF6DC] hover:bg-[#FFECBA] text-[#8F5A08] font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>三態提示</span>
          </button>
        </div>
      </div>

      {/* Base Verb Display */}
      <div
        className={`rounded-2xl border px-5 py-4 flex flex-wrap items-center justify-center gap-3 transition-all duration-300 ${
          readLocked
            ? 'bg-[#FFFBEF] border-[#F5A623] ring-2 ring-[#F5A623]/35'
            : 'bg-[#F5F9F6] border-[#163F2D]/10'
        }`}
      >
        <span className="text-3xl leading-none select-none">{question.emoji}</span>
        <span className="font-display font-bold text-3xl sm:text-4xl text-[#163F2D] tracking-wide">
          {question.base}
        </span>
        <span className="px-3 py-1 rounded-full bg-white border border-[#163F2D]/10 text-sm font-extrabold text-[#52665B]">
          {question.meaning}
        </span>
      </div>

      {showTip && (
        <div className="px-4 py-2.5 rounded-xl bg-[#FFF8E2] border border-[#F2CF7E] text-xs sm:text-sm font-bold text-[#7D4F09]">
          提示：{question.explanation}
        </div>
      )}

      {/* Two Input Slots: Past Simple + Past Participle */}
      <form
        onSubmit={handleSubmit}
        className={`space-y-3.5 transition-opacity duration-200 ${readLocked ? 'opacity-55' : ''}`}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label
            className={`relative rounded-2xl border-2 p-3.5 flex flex-col gap-1.5 transition-all ${
              readLocked ? 'cursor-not-allowed' : 'cursor-text'
            } ${
              fieldError.past
                ? 'border-[#EC4C5E] bg-[#FFF2F4]'
                : activeField === 'past' && !readLocked
                ? 'border-[#2D9CDB] bg-[#F2F9FE]'
                : 'border-[#163F2D]/12 bg-white'
            }`}
          >
            <span className="text-xs font-extrabold text-[#52665B] flex items-center justify-between">
              <span>過去式 (Past Simple)</span>
              {readLocked && <Lock className="w-3.5 h-3.5 text-[#9BAFA4]" />}
            </span>
            <input
              type="text"
              value={pastVal}
              disabled={readLocked}
              onFocus={() => setActiveField('past')}
              onChange={(e) => {
                setPastVal(e.target.value);
                setFieldError((prev) => ({ ...prev, past: false }));
              }}
              placeholder={readLocked ? '先看題目...' : '輸入或點選下方字卡...'}
              className="w-full bg-transparent font-display font-bold text-xl sm:text-2xl text-[#1F2E26] focus:outline-none lowercase disabled:cursor-not-allowed"
              autoComplete="off"
            />
          </label>

          <label
            className={`relative rounded-2xl border-2 p-3.5 flex flex-col gap-1.5 transition-all ${
              readLocked ? 'cursor-not-allowed' : 'cursor-text'
            } ${
              fieldError.pp
                ? 'border-[#EC4C5E] bg-[#FFF2F4]'
                : activeField === 'pp' && !readLocked
                ? 'border-[#25C16F] bg-[#F1FBF5]'
                : 'border-[#163F2D]/12 bg-white'
            }`}
          >
            <span className="text-xs font-extrabold text-[#52665B] flex items-center justify-between">
              <span>過去分詞 (Past Participle)</span>
              {readLocked && <Lock className="w-3.5 h-3.5 text-[#9BAFA4]" />}
            </span>
            <input
              type="text"
              value={ppVal}
              disabled={readLocked}
              onFocus={() => setActiveField('pp')}
              onChange={(e) => {
                setPpVal(e.target.value);
                setFieldError((prev) => ({ ...prev, pp: false }));
              }}
              placeholder={readLocked ? '先看題目...' : '輸入或點選下方字卡...'}
              className="w-full bg-transparent font-display font-bold text-xl sm:text-2xl text-[#1F2E26] focus:outline-none lowercase disabled:cursor-not-allowed"
              autoComplete="off"
            />
          </label>
        </div>

        {/* Quick-Tap Verb Choices + Submit */}
        <div className="pt-2 border-t border-[#163F2D]/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#52665B]">點選快填：</span>
            {shuffledChoices.map((ch, idx) => {
              const pal = CHIP_PALETTE[idx % CHIP_PALETTE.length];
              return (
                <button
                  key={ch}
                  type="button"
                  disabled={isAnimating || readLocked}
                  onClick={() => handleChipClick(ch)}
                  className="relative px-4 py-2 rounded-xl border-2 font-display font-bold text-base sm:text-lg lowercase transition-transform duration-150 hover:-translate-y-0.5 disabled:hover:translate-y-0 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1.5"
                  style={{
                    backgroundColor: pal.bg,
                    borderColor: pal.border,
                    color: pal.text,
                  }}
                >
                  <span>{ch}</span>
                  {readLocked && <Lock className="w-3 h-3 opacity-60" />}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {(pastVal || ppVal) && !readLocked && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setPastVal('');
                  setPpVal('');
                  setActiveField('past');
                  setFieldError({ past: false, pp: false });
                }}
                aria-label="清除重填"
                className="p-2.5 rounded-xl border border-[#163F2D]/15 bg-white hover:bg-[#F4F8F5] text-[#52665B] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              disabled={isAnimating || readLocked || !pastVal.trim() || !ppVal.trim()}
              className="px-5 py-2.5 rounded-xl bg-[#EC4C5E] hover:bg-[#D63547] text-white font-bold text-sm sm:text-base flex items-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-colors shadow-xs"
            >
              <Send className="w-4 h-4" />
              <span>送出三態</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

// =========================================================================
// PART 3: FLYERS READING — VOCABULARY DEFINITIONS (WORD BANK MATCHING)
// =========================================================================
export const VocabDefinitionsBoard: React.FC<{
  question: DefinitionQuestion;
  matchedWords: DefinitionWord[];
  isAnimating: boolean;
  readLocked?: boolean;
  onCorrect: (tip: string, matchedWord: DefinitionWord) => void;
  onWrong: (label: string, tip: string) => void;
}> = ({ question, matchedWords, isAnimating, readLocked = false, onCorrect, onWrong }) => {
  const [wrongWords, setWrongWords] = useState<string[]>([]);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setWrongWords([]);
    setShowHint(false);
  }, [question.id]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#52665B]">
        <span>
          Part 3 單字定義配對 · 第 {question.id} 題 · {question.points} 分（Word Bank 含 3 個多餘選項）
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => speakWord(question.definition)}
            className="px-3 py-1.5 rounded-xl bg-[#EDF5F1] hover:bg-[#DCECE4] text-[#163F2D] font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>朗讀定義</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playHint();
              setShowHint(true);
            }}
            className="px-3 py-1.5 rounded-xl bg-[#FFF6DC] hover:bg-[#FFECBA] text-[#8F5A08] font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>關鍵線索</span>
          </button>
        </div>
      </div>

      {/* Definition Prompt Box */}
      <div
        className={`rounded-2xl border px-5 py-4 flex items-center justify-between gap-3 transition-all duration-300 ${
          readLocked
            ? 'bg-[#FFFBEF] border-[#F5A623] ring-2 ring-[#F5A623]/35'
            : 'bg-[#F5F9F6] border-[#163F2D]/10'
        }`}
      >
        <p className="m-0 text-lg sm:text-xl font-extrabold text-[#1F2E26] leading-relaxed">
          {question.id}. {question.definition}
        </p>
      </div>

      {showHint && (
        <div className="px-4 py-2.5 rounded-xl bg-[#FFF8E2] border border-[#F2CF7E] text-xs sm:text-sm font-bold text-[#7D4F09]">
          {question.hint}
        </div>
      )}

      {/* 8-Word Bank Grid */}
      <div className="space-y-2">
        <div className="text-xs font-extrabold text-[#52665B]">
          Word Bank（{readLocked ? '先看完上面句子，倒數結束即可點選' : '點擊最符合句意的單字'}）：
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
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
                    onWrong(`Part 3 Q${question.id} (${word})`, question.hint);
                  }
                }}
                className={`relative px-3 py-3 rounded-2xl border-2 font-display font-bold text-base sm:text-lg transition-all duration-150 ${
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
                  <Lock
                    aria-hidden="true"
                    className="w-3.5 h-3.5 absolute top-2 right-2 opacity-65"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// PART 4: FLYERS READING — OPEN CLOZE (1-WORD DIARY STORY)
// =========================================================================
export const OpenClozeBoard: React.FC<{
  question: OpenClozeBlank;
  solvedBlanks: Partial<Record<1 | 2 | 3 | 4 | 5, string>>;
  isAnimating: boolean;
  readLocked?: boolean;
  onCorrect: (tip: string, solved: { id: 1 | 2 | 3 | 4 | 5; word: string }) => void;
  onWrong: (label: string, tip: string) => void;
}> = ({ question, solvedBlanks, isAnimating, readLocked = false, onCorrect, onWrong }) => {
  const [typed, setTyped] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [showNudge, setShowNudge] = useState(false);

  useEffect(() => {
    setTyped('');
    setShowHint(false);
    setShowNudge(false);
  }, [question.id]);

  const wordCount = countEnglishWords(typed);
  const tooMany = wordCount > 1;

  const submitAnswer = (rawVal?: string) => {
    if (isAnimating || readLocked) return;
    const candidate = rawVal !== undefined ? rawVal : typed;
    if (!candidate.trim()) return;
    if (countEnglishWords(candidate) > 1) {
      onWrong(`Part 4 (${question.id})`, '每一格只能填入「一個」英文單字喔！');
      return;
    }
    const norm = normalizeEnglishAnswer(candidate);
    if (question.acceptedAnswers.includes(norm)) {
      speakWord(norm);
      onCorrect(`(${question.id}) ${norm} — ${question.explanation}`, {
        id: question.id,
        word: norm,
      });
    } else {
      setShowHint(true);
      onWrong(`Part 4 (${question.id})`, question.hint);
    }
  };

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#52665B]">
        <span>
          Part 4 短文克漏字填空（每格限填 1 個字）· 第 ({question.id}) 格 · {question.points} 分
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => speakWord(OPEN_CLOZE_FULL_TEXT)}
            className="px-3 py-1.5 rounded-xl bg-[#EDF5F1] hover:bg-[#DCECE4] text-[#163F2D] font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>聽日記朗讀</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playHint();
              setShowHint(true);
            }}
            className="px-3 py-1.5 rounded-xl bg-[#FFF6DC] hover:bg-[#FFECBA] text-[#8F5A08] font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>文法提示</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              setShowNudge((v) => !v);
            }}
            className="px-3 py-1.5 rounded-xl bg-[#EDF6FD] hover:bg-[#D8ECFA] text-[#1A659E] font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{showNudge ? '隱藏參考詞' : '參考詞庫'}</span>
          </button>
        </div>
      </div>

      {/* Diary Passage with Inline Highlighted Blanks */}
      <div
        className={`rounded-2xl border px-4 py-3.5 text-sm sm:text-base leading-loose text-[#1F2E26] font-semibold transition-all duration-300 ${
          readLocked
            ? 'bg-[#FFFBEF] border-[#F5A623] ring-2 ring-[#F5A623]/35'
            : 'bg-[#FAFDFB] border-[#163F2D]/12'
        }`}
      >
        {OPEN_CLOZE_SEGMENTS.map((seg, i) => {
          if (seg.text) return <span key={i}>{seg.text}</span>;
          if (!seg.blankId) return null;
          const bId = seg.blankId;
          const isCurrent = bId === question.id;
          const solved = solvedBlanks[bId];
          return (
            <span
              key={i}
              className={`inline-block mx-1 px-2.5 py-0.5 rounded-lg font-display font-bold leading-snug align-baseline transition-all ${
                solved
                  ? 'bg-[#E6F9EE] text-[#145C36] border border-[#25C16F]/40'
                  : isCurrent
                  ? 'bg-[#2D9CDB] text-white ring-4 ring-[#2D9CDB]/25'
                  : 'bg-[#EDF3EF] text-[#52665B] border border-dashed border-[#9BAFA4]'
              }`}
            >
              {solved
                ? `(${bId}) ${solved}`
                : isCurrent
                ? `(${bId}) ${typed.trim() || '____'}`
                : `(${bId}) ____`}
            </span>
          );
        })}
      </div>

      {showHint && (
        <div className="px-4 py-2 rounded-xl bg-[#FFF8E2] border border-[#F2CF7E] text-xs sm:text-sm font-bold text-[#7D4F09]">
          {question.hint}
        </div>
      )}

      {/* Input Row */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitAnswer();
        }}
        className={`flex flex-wrap items-center gap-2.5 transition-opacity duration-200 ${
          readLocked ? 'opacity-55' : ''
        }`}
      >
        <input
          type="text"
          value={typed}
          disabled={readLocked}
          onChange={(e) => setTyped(e.target.value)}
          placeholder={
            readLocked ? '先閱讀上方日記上下文...' : `輸入第 (${question.id}) 格單字（限 1 個字）...`
          }
          className="flex-1 min-w-[200px] px-4 py-2.5 rounded-xl border-2 border-[#2D9CDB]/35 bg-white font-display font-bold text-lg text-[#1F2E26] focus:outline-none focus:ring-2 focus:ring-[#2D9CDB] lowercase disabled:cursor-not-allowed"
          autoComplete="off"
        />
        <span
          className={`text-xs font-bold tabular-nums px-2 ${
            tooMany ? 'text-[#D63B4F]' : 'text-[#1A659E]'
          }`}
        >
          {wordCount} / 1 字
        </span>
        <button
          type="submit"
          disabled={isAnimating || readLocked || !typed.trim() || tooMany}
          className="px-5 py-2.5 rounded-xl bg-[#2D9CDB] hover:bg-[#1E82BD] text-white font-bold text-sm sm:text-base flex items-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
        >
          {readLocked ? <Lock className="w-4 h-4" /> : <Send className="w-4 h-4" />}
          <span>填入 ({question.id})</span>
        </button>
      </form>

      {/* Optional Helper Word Chips */}
      {showNudge && (
        <div className="flex flex-wrap items-center gap-2 text-xs pt-1 anim-slot-pop">
          <span className="font-bold text-[#1A659E]">點選填入：</span>
          {question.wordNudgePool.map((w) => (
            <button
              key={w}
              type="button"
              disabled={isAnimating || readLocked}
              onClick={() => {
                playClick();
                setTyped(w);
              }}
              className="px-3 py-1.5 rounded-lg border border-[#2D9CDB]/30 bg-white hover:bg-[#EDF7FD] font-bold text-sm text-[#144D73] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {w}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// =========================================================================
// PART 5 (BOSS): FLYERS WRITING — SENTENCE MAKING & PICTURE STORY STUDIO
// =========================================================================
export const WritingBossBoard: React.FC<{
  question: WritingBossQuestion;
  isAnimating: boolean;
  readLocked?: boolean;
  onCorrect: (tip: string) => void;
  onWrong: (label: string, tip: string) => void;
}> = ({ question, isAnimating, readLocked = false, onCorrect, onWrong }) => {
  const [text, setText] = useState('');
  const [showModel, setShowModel] = useState(false);

  useEffect(() => {
    setText('');
    setShowModel(false);
  }, [question.id]);

  const worldCheck = useMemo(() => checkWorldBestSentence(text), [text]);
  const decidedCheck = useMemo(() => checkDecidedToSentence(text), [text]);
  const storyCheck = useMemo(() => checkPictureStory(text), [text]);

  // Part 5-A Q1: "one of the + superlative + plural noun + in the world"
  if (question.kind === 'world-best') {
    return (
      <div className="flex flex-col gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#6C2E9C]">
          <span>
            {question.title} · {question.points}%
          </span>
          <span className="text-[#52665B]">不可抄寫考卷例句</span>
        </div>

        <div className="px-4 py-2.5 rounded-xl bg-[#F5EEFC] border border-[#9B4DCA]/25 text-xs sm:text-sm font-bold text-[#4C1D95]">
          句型公式：<span className="text-[#9B4DCA]">{question.formula}</span>
        </div>

        <p className="m-0 text-sm sm:text-base font-extrabold text-[#1F2E26]">
          {question.prompt}
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (isAnimating || readLocked) return;
            if (worldCheck.isCopiedFromExam) {
              onWrong('Part 5-A Q1', '不可以抄寫 Part 3 考卷上的定義句喔，請自己造一個新句子！');
              return;
            }
            if (worldCheck.isValid) {
              const polished = /[.!?]$/.test(text.trim()) ? text.trim() : `${text.trim()}.`;
              speakWord(polished);
              onCorrect(`造句通過：${polished}`);
            } else {
              onWrong('Part 5-A Q1', question.explanation);
            }
          }}
          className={`flex flex-col sm:flex-row gap-2.5 transition-opacity ${readLocked ? 'opacity-55' : ''}`}
        >
          <input
            type="text"
            value={text}
            disabled={readLocked}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              readLocked
                ? '先看清楚句型公式...'
                : '例如：The Sahara is one of the biggest deserts in the world.'
            }
            className="flex-1 px-4 py-3 rounded-xl border border-[#9B4DCA]/30 bg-white font-bold text-base text-[#1F2E26] focus:outline-none focus:ring-2 focus:ring-[#9B4DCA] disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={isAnimating || readLocked || !text.trim()}
            className="px-5 py-3 rounded-xl bg-[#9B4DCA] hover:bg-[#823BB0] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0 transition-colors"
          >
            {readLocked ? <Lock className="w-4 h-4" /> : <Send className="w-4 h-4" />}
            <span>送出造句</span>
          </button>
        </form>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-bold">
          {[
            { ok: worldCheck.hasSubjectAndBe, label: '主詞 + is/are' },
            { ok: worldCheck.hasOneOfThe, label: 'one of the' },
            { ok: worldCheck.hasSuperlative, label: '最高級 (-est/most)' },
            { ok: worldCheck.hasPluralAndWorld, label: '複數名詞 + in the world' },
          ].map((rule) => (
            <div
              key={rule.label}
              className={`px-3 py-2 rounded-xl border flex items-center gap-1.5 ${
                rule.ok
                  ? 'border-[#25C16F] bg-[#EDFBF3] text-[#145C36]'
                  : 'border-[#163F2D]/10 bg-[#F7FAF8] text-[#6E8277]'
              }`}
            >
              <CheckCircle2
                className={`w-4 h-4 shrink-0 ${rule.ok ? 'text-[#25C16F]' : 'opacity-35'}`}
              />
              <span className="truncate">{rule.label}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-[#52665B] flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#E59B1A]" /> 參考例句靈感：
          </span>
          {question.sampleAnswers.map((idea) => (
            <button
              key={idea}
              type="button"
              onClick={() => {
                playClick();
                setText(idea);
              }}
              className="px-3 py-1 rounded-lg border border-[#9B4DCA]/25 bg-white hover:bg-[#F5EEFC] font-bold text-[#4C1D95] cursor-pointer transition-colors"
            >
              {idea.split(' is ')[0]}...
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Part 5-A Q2: "decided to + base verb (V1)"
  if (question.kind === 'decided-to') {
    return (
      <div className="flex flex-col gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#6C2E9C]">
          <span>
            {question.title} · {question.points}%
          </span>
          <span className="text-[#52665B]">過去式完整句子</span>
        </div>

        <div className="px-4 py-2.5 rounded-xl bg-[#F5EEFC] border border-[#9B4DCA]/25 text-xs sm:text-sm font-bold text-[#4C1D95]">
          句型公式：<span className="text-[#9B4DCA]">{question.formula}</span>
        </div>

        <p className="m-0 text-sm sm:text-base font-extrabold text-[#1F2E26]">
          {question.prompt}
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (isAnimating || readLocked) return;
            if (decidedCheck.hasPastTrap) {
              onWrong('Part 5-A Q2', '小心大魔王陷阱！decided to 後面要接「原形動詞 V1」，不可以加 -ed 或改成過去式喔！');
              return;
            }
            if (decidedCheck.isValid) {
              const polished = /[.!?]$/.test(text.trim()) ? text.trim() : `${text.trim()}.`;
              speakWord(polished);
              onCorrect(`造句通過：${polished}`);
            } else {
              onWrong('Part 5-A Q2', question.explanation);
            }
          }}
          className={`flex flex-col sm:flex-row gap-2.5 transition-opacity ${readLocked ? 'opacity-55' : ''}`}
        >
          <input
            type="text"
            value={text}
            disabled={readLocked}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              readLocked
                ? '先看清楚句型公式...'
                : '例如：Yesterday, we decided to play golf in the park.'
            }
            className="flex-1 px-4 py-3 rounded-xl border border-[#9B4DCA]/30 bg-white font-bold text-base text-[#1F2E26] focus:outline-none focus:ring-2 focus:ring-[#9B4DCA] disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={isAnimating || readLocked || !text.trim()}
            className="px-5 py-3 rounded-xl bg-[#9B4DCA] hover:bg-[#823BB0] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0 transition-colors"
          >
            {readLocked ? <Lock className="w-4 h-4" /> : <Send className="w-4 h-4" />}
            <span>送出造句</span>
          </button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-bold">
          {[
            { ok: decidedCheck.hasSubject, label: '加上主詞 (I / We / He...)' },
            { ok: decidedCheck.hasDecidedTo, label: '使用 decided to' },
            {
              ok: decidedCheck.hasBaseVerb,
              label: decidedCheck.hasPastTrap ? '陷阱：to 後請用原形動詞！' : 'to 後接原形動詞 V1',
              warn: decidedCheck.hasPastTrap,
            },
          ].map((rule) => (
            <div
              key={rule.label}
              className={`px-3 py-2 rounded-xl border flex items-center gap-1.5 ${
                rule.warn
                  ? 'border-[#EC4C5E] bg-[#FFF0F2] text-[#C8374A]'
                  : rule.ok
                  ? 'border-[#25C16F] bg-[#EDFBF3] text-[#145C36]'
                  : 'border-[#163F2D]/10 bg-[#F7FAF8] text-[#6E8277]'
              }`}
            >
              <CheckCircle2
                className={`w-4 h-4 shrink-0 ${
                  rule.warn ? 'text-[#EC4C5E]' : rule.ok ? 'text-[#25C16F]' : 'opacity-35'
                }`}
              />
              <span className="truncate">{rule.label}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-[#52665B] flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#E59B1A]" /> 參考例句靈感：
          </span>
          {question.sampleAnswers.map((idea) => (
            <button
              key={idea}
              type="button"
              onClick={() => {
                playClick();
                setText(idea);
              }}
              className="px-3 py-1 rounded-lg border border-[#9B4DCA]/25 bg-white hover:bg-[#F5EEFC] font-bold text-[#4C1D95] cursor-pointer transition-colors"
            >
              {idea.slice(0, 24)}...
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Part 5-B: Flyers Part 7 Picture Story (Golf & Duck 3-Panel Comic)
  const insertKeyword = (kw: string) => {
    playClick();
    setText((prev) => {
      const trimmed = prev.trimEnd();
      return trimmed ? `${trimmed} ${kw}` : kw;
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#6C2E9C]">
        <span>
          {question.title} · {question.points}%
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playHint();
              setShowModel((v) => !v);
            }}
            className="px-3 py-1.5 rounded-xl bg-[#FFF6DC] hover:bg-[#FFECBA] text-[#8F5A08] font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{showModel ? '隱藏參考範文' : '查看參考範文'}</span>
          </button>
        </div>
      </div>

      {/* 3 Sequential Illustrated Story Panels */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {GOLF_STORY_PANELS.map((panel) => (
          <div
            key={panel.number}
            className="rounded-2xl border border-[#163F2D]/12 bg-[#FAFDFB] overflow-hidden flex flex-col shadow-xs"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#E8F4EC]">
              <img
                src={panel.imageSrc}
                alt={panel.alt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-[#163F2D]/85 text-white font-display font-bold text-xs">
                {panel.title}
              </span>
            </div>
            <div className="p-2 flex flex-wrap gap-1">
              {panel.keywords.map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => insertKeyword(kw)}
                  title="點擊加入故事"
                  className="px-2 py-0.5 rounded-md bg-white hover:bg-[#F5EEFC] border border-[#9B4DCA]/25 text-[11px] font-bold text-[#4C1D95] cursor-pointer transition-colors"
                >
                  + {kw}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {showModel && (
        <div className="px-4 py-2.5 rounded-xl bg-[#FFF8E2] border border-[#F2CF7E] text-xs sm:text-sm font-semibold text-[#6E4506] flex flex-wrap items-center justify-between gap-2 anim-slot-pop">
          <span>
            <strong className="text-[#8F5A08]">參考範文（38 字）：</strong>
            {question.modelStory}
          </span>
          <button
            type="button"
            onClick={() => speakWord(question.modelStory)}
            className="px-2.5 py-1 rounded-lg bg-white border border-[#E5A93B] text-xs font-bold text-[#8F5A08] flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Volume2 className="w-3.5 h-3.5" /> 朗讀範文
          </button>
        </div>
      )}

      {/* Story Writing Area */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (isAnimating || readLocked) return;
          if (!storyCheck.meetsLength) {
            onWrong(
              'Part 5-B 看圖寫故事',
              `目前只有 ${storyCheck.wordCount} 個字，請至少寫滿 20 個英文單字喔！`
            );
            return;
          }
          if (storyCheck.sceneCount < 2) {
            onWrong(
              'Part 5-B 看圖寫故事',
              '請依三張連環圖描述故事內容（例如 golf / ball / water / duck / gave back）！'
            );
            return;
          }
          speakWord(text.trim());
          onCorrect(`太棒了！完成 ${storyCheck.wordCount} 字看圖寫故事，成功打敗寫作大魔王！`);
        }}
        className={`space-y-2.5 transition-opacity ${readLocked ? 'opacity-55' : ''}`}
      >
        <textarea
          value={text}
          disabled={readLocked}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          placeholder={
            readLocked
              ? '先觀察上方三張連環圖...'
              : 'One sunny day, a boy and his grandfather went to play golf...'
          }
          className="w-full rounded-2xl border-2 border-[#9B4DCA]/30 bg-white p-3.5 font-semibold text-sm sm:text-base text-[#1F2E26] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#9B4DCA] disabled:cursor-not-allowed"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Live 3-Rule Story Checklist */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span
              className={`px-2.5 py-1 rounded-lg border tabular-nums ${
                storyCheck.meetsLength
                  ? 'border-[#25C16F] bg-[#EDFBF3] text-[#145C36]'
                  : 'border-[#163F2D]/15 bg-[#F7FAF8] text-[#52665B]'
              }`}
            >
              字數：{storyCheck.wordCount} / {question.minWords}+ 字
            </span>
            <span
              className={`px-2.5 py-1 rounded-lg border ${
                storyCheck.sceneCount >= 2
                  ? 'border-[#25C16F] bg-[#EDFBF3] text-[#145C36]'
                  : 'border-[#163F2D]/15 bg-[#F7FAF8] text-[#52665B]'
              }`}
            >
              三圖情節：{storyCheck.sceneCount} / 3
            </span>
            <span
              className={`px-2.5 py-1 rounded-lg border ${
                storyCheck.usesPastTense
                  ? 'border-[#25C16F] bg-[#EDFBF3] text-[#145C36]'
                  : 'border-[#F5A623]/40 bg-[#FFF8E2] text-[#8F5A08]'
              }`}
            >
              {storyCheck.usesPastTense ? '已使用過去式 ✓' : '建議用過去式 (went/hit/fell/gave)'}
            </span>
          </div>

          <button
            type="submit"
            disabled={isAnimating || readLocked || !text.trim()}
            className="px-5 py-2.5 rounded-xl bg-[#9B4DCA] hover:bg-[#823BB0] text-white font-bold text-sm sm:text-base flex items-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-colors shadow-xs"
          >
            {readLocked ? <Lock className="w-4 h-4" /> : <Send className="w-4 h-4" />}
            <span>送出故事攻擊魔王！</span>
          </button>
        </div>
      </form>
    </div>
  );
};
