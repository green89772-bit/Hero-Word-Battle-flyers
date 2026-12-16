import React from 'react';
import { BookOpenCheck, X } from 'lucide-react';
import {
  DECIDED_TO_FORMULA,
  GOLF_STORY_MODEL,
  PART1_DICTATION_QUESTIONS,
  PART2_VERB_QUESTIONS,
  PART3_DEFINITION_QUESTIONS,
  PART4_OPEN_CLOZE_QUESTIONS,
  PART5_WRITING_QUESTIONS,
  WORLD_BEST_FORMULA,
} from '../data/flyersBank';

export const AnswerKeyModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D2419]/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[800px] max-h-[88vh] flex flex-col rounded-[28px] bg-white border border-[#163F2D]/12 shadow-[0_24px_60px_rgba(10,32,20,0.35)] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-[#163F2D] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <BookOpenCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="m-0 text-lg sm:text-xl font-bold leading-tight">
                教師用解答與批改標準
              </h2>
              <p className="m-0 text-xs text-white/75">
                Cambridge Flyers 全卷五大題型 · 總分 100%
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉教師解答"
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-sm text-[#1F2E26] select-text bg-[#F7FAF8]">
          {/* Part 1 */}
          <section className="rounded-2xl border border-[#163F2D]/10 bg-white p-4">
            <h3 className="m-0 mb-3 text-base font-bold text-[#163F2D]">
              Part 1: Spelling &amp; Dictation 聽寫與拼字測驗（20% — 每題 2 分）
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PART1_DICTATION_QUESTIONS.map((q) => (
                <div
                  key={q.id}
                  className="px-3 py-2 rounded-xl bg-[#F4F8F5] flex flex-col gap-0.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">
                      {q.id}. <span className="text-[#C97608] font-extrabold">{q.answerLabel}</span>
                      <span className="text-[#52665B] ml-1.5">（{q.meaning}）</span>
                    </span>
                    <span className="text-base">{q.emoji}</span>
                  </div>
                  {q.note && <span className="text-xs text-[#52665B]">{q.note}</span>}
                </div>
              ))}
            </div>
          </section>

          {/* Part 2 */}
          <section className="rounded-2xl border border-[#163F2D]/10 bg-white p-4">
            <h3 className="m-0 mb-2.5 text-base font-bold text-[#163F2D]">
              Part 2: Irregular &amp; Regular Verbs 動詞三態填空（20% — 每格 2 分）
            </h3>
            <ol className="m-0 pl-5 space-y-2">
              {PART2_VERB_QUESTIONS.map((q) => (
                <li key={q.id} className="leading-relaxed">
                  <span className="font-extrabold text-[#1F2E26]">{q.base}</span>
                  <span className="text-[#52665B]">（{q.meaning}）→ </span>
                  <span className="font-extrabold text-[#1E7A48]">
                    {q.pastSimple} / {q.pastParticiple}
                  </span>
                  <span className="text-xs text-[#52665B] ml-2">{q.explanation}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* Part 3 */}
          <section className="rounded-2xl border border-[#163F2D]/10 bg-white p-4">
            <h3 className="m-0 mb-2.5 text-base font-bold text-[#163F2D]">
              Part 3: Vocabulary Definitions 單字定義配對（20% — 每題 4 分）
            </h3>
            <ol className="m-0 pl-5 space-y-2">
              {PART3_DEFINITION_QUESTIONS.map((q) => (
                <li key={q.id} className="leading-relaxed">
                  <span className="font-extrabold text-[#1E7A48]">{q.answer}</span>
                  <span className="text-[#52665B]"> — {q.explanation}</span>
                </li>
              ))}
            </ol>
            <p className="m-0 mt-2 text-xs text-[#52665B]">
              多餘干擾選項：fur、air、planets
            </p>
          </section>

          {/* Part 4 */}
          <section className="rounded-2xl border border-[#163F2D]/10 bg-white p-4">
            <h3 className="m-0 mb-2.5 text-base font-bold text-[#163F2D]">
              Part 4: Open Cloze 短文克漏字填空（20% — 每題 4 分）
            </h3>
            <ol className="m-0 pl-5 space-y-1.5">
              {PART4_OPEN_CLOZE_QUESTIONS.map((q) => (
                <li key={q.id} className="leading-relaxed">
                  <span className="font-extrabold text-[#1A659E]">{q.modelAnswer}</span>
                  <span className="text-[#52665B]"> — {q.explanation}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* Part 5 */}
          <section className="rounded-2xl border border-[#8E44AD]/20 bg-[#FAF6FE] p-4 space-y-3">
            <h3 className="m-0 text-base font-bold text-[#6C2E9C]">
              Part 5: Flyers Writing 句型造句與看圖寫作（20%）
            </h3>

            <div className="space-y-1.5">
              <div className="font-bold text-xs text-[#7E3CB5]">
                A. 句型造句複習參考答案（8% — 每題 4 分）
              </div>
              <ol className="m-0 pl-5 space-y-1.5">
                {PART5_WRITING_QUESTIONS.filter((q) => q.kind !== 'picture-story').map((q) => (
                  <li key={q.id} className="leading-relaxed">
                    <div className="text-xs font-bold text-[#C97608]">
                      公式：{q.kind === 'world-best' ? WORLD_BEST_FORMULA : DECIDED_TO_FORMULA}
                    </div>
                    {q.sampleAnswers.map((ans) => (
                      <div key={ans} className="font-bold text-[#1F2E26]">
                        • {ans}
                      </div>
                    ))}
                  </li>
                ))}
              </ol>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[#8E44AD]/15">
              <div className="font-bold text-xs text-[#7E3CB5]">
                B. Flyers Part 7 看圖寫故事參考範文（12% · 約 38 字）
              </div>
              <p className="m-0 p-3 rounded-xl bg-white border border-[#8E44AD]/15 font-semibold text-[#1F2E26] leading-relaxed">
                {GOLF_STORY_MODEL}
              </p>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[#163F2D]/10 bg-white flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 rounded-xl bg-[#163F2D] hover:bg-[#1E543C] text-white font-bold text-sm cursor-pointer transition-colors"
          >
            關閉
          </button>
        </div>
      </div>
    </div>
  );
};
