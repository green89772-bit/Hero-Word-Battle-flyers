import React from 'react';
import {
  Backpack,
  BookOpenCheck,
  Check,
  Copy,
  Lock,
  Music,
  RotateCcw,
  Settings,
  Star,
  X,
} from 'lucide-react';
import { GearId, HERO_GEARS, HeroId, HeroProgress, STAGE_LIST } from '../types';
import { HERO_DISPLAY_NAME, Hero3DPortrait } from './HeroArt';

export const BackpackModal: React.FC<{
  open: boolean;
  onClose: () => void;
  selectedHeroId: HeroId;
  progress: HeroProgress;
  unlockedGears: GearId[];
  activeGear: GearId[];
  onToggleGear: (id: GearId) => void;
  onOpenAnswerKey: () => void;
}> = ({
  open,
  onClose,
  selectedHeroId,
  progress,
  unlockedGears,
  activeGear,
  onToggleGear,
  onOpenAnswerKey,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D2419]/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[560px] max-h-[88vh] flex flex-col rounded-[28px] bg-white border border-[#163F2D]/12 shadow-[0_24px_60px_rgba(10,32,20,0.35)] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-[#163F2D] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Backpack className="w-5 h-5" />
            <h2 className="m-0 text-lg font-bold">英雄衣櫃與教師解答</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉背包"
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 bg-[#F7FAF8]">
          {/* Live 3D Fitting Mirror + Wearable Gear */}
          <div className="rounded-2xl bg-white border border-[#163F2D]/10 p-4 space-y-4">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <Hero3DPortrait
                id={selectedHeroId}
                gear={activeGear}
                className="w-32 h-32 rounded-2xl border-2 border-[#E59B1A]/60 shadow-md shrink-0"
              />
              <div className="flex-1 text-center sm:text-left space-y-1">
                <div className="font-display font-bold text-lg text-[#163F2D]">
                  {HERO_DISPLAY_NAME[selectedHeroId]} 的即時試衣間
                </div>
                <p className="m-0 text-xs text-[#52665B] leading-relaxed">
                  點擊下方裝備即可立刻幫角色戴上皇冠、墨鏡或穿上翅膀，首頁與對戰都會同步顯示！
                </p>
                <div className="text-xs font-bold text-[#1E7A48] tabular-nums pt-0.5">
                  已穿戴 {activeGear.length} 件 · 累計勝場 {progress.totalWins}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {HERO_GEARS.map((g) => {
                const isUnlocked = unlockedGears.includes(g.id);
                const isWorn = activeGear.includes(g.id);
                return (
                  <button
                    key={g.id}
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => onToggleGear(g.id)}
                    className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                      isUnlocked
                        ? isWorn
                          ? 'border-[#E59B1A] bg-[#FFF9E6] cursor-pointer shadow-xs'
                          : 'border-[#163F2D]/12 bg-white hover:bg-[#F4F8F5] cursor-pointer'
                        : 'border-[#163F2D]/8 bg-[#F4F6F5] opacity-65 cursor-not-allowed'
                    }`}
                  >
                    <span className="text-2xl leading-none">{g.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-sm text-[#1F2E26] truncate">{g.name}</div>
                      <div className="text-[11px] font-semibold text-[#52665B] flex items-center gap-1">
                        {isUnlocked ? (
                          isWorn ? (
                            <span className="text-[#C97608] flex items-center gap-0.5">
                              <Check className="w-3 h-3" /> 已穿上（點擊脫下）
                            </span>
                          ) : (
                            <span>點擊穿上</span>
                          )
                        ) : (
                          <>
                            <Lock className="w-3 h-3" />
                            <span>{g.unlockHint}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Teacher Answer Key Quick Access */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAnswerKey();
            }}
            className="w-full p-4 rounded-2xl bg-[#163F2D] hover:bg-[#1E543C] text-white flex items-center justify-between gap-3 cursor-pointer transition-colors shadow-sm"
          >
            <div className="flex items-center gap-3 text-left">
              <span className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <BookOpenCheck className="w-5 h-5" />
              </span>
              <div>
                <div className="font-bold text-base">教師用解答與考點解析</div>
                <div className="text-xs text-white/75">查看 Part I–V 標準答案與考卷陷阱說明</div>
              </div>
            </div>
            <span className="text-sm font-bold text-[#FFE44D] shrink-0">開啟 →</span>
          </button>

          {/* Stage Progress Overview */}
          <div className="rounded-2xl bg-white border border-[#163F2D]/10 p-4 space-y-2.5">
            <h3 className="m-0 text-sm font-bold text-[#1F2E26]">關卡星等紀錄</h3>
            <div className="divide-y divide-[#163F2D]/8">
              {STAGE_LIST.map((st) => {
                const stars = progress.stageStars[st.id] || 0;
                return (
                  <div
                    key={st.id}
                    className="py-2 flex items-center justify-between gap-2 text-sm"
                  >
                    <div className="font-semibold text-[#1F2E26]">
                      {st.shortLabel}{' '}
                      <span className="text-xs text-[#52665B] font-normal">· {st.subtitle}</span>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {[0, 1, 2].map((i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < stars
                              ? 'fill-[#F5A623] text-[#E38E12]'
                              : 'fill-[#E5ECE8] text-[#CBD8D1]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const SettingsModal: React.FC<{
  open: boolean;
  onClose: () => void;
  focusGuardEnabled: boolean;
  onToggleFocusGuard: (nextFocus: boolean) => void;
  bgmEnabled: boolean;
  onToggleBgm: (nextBgm: boolean) => void;
  wordDraft: string;
  onChangeWordDraft: (val: string) => void;
  draftCount: number;
  shareUrl: string;
  copiedBanner: boolean;
  onCopyShareLink: () => void;
  onResetDefaultWords: () => void;
  onSaveWords: () => void;
}> = ({
  open,
  onClose,
  focusGuardEnabled,
  onToggleFocusGuard,
  bgmEnabled,
  onToggleBgm,
  wordDraft,
  onChangeWordDraft,
  draftCount,
  shareUrl,
  copiedBanner,
  onCopyShareLink,
  onResetDefaultWords,
  onSaveWords,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D2419]/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[560px] max-h-[88vh] flex flex-col rounded-[28px] bg-white border border-[#163F2D]/12 shadow-[0_24px_60px_rgba(10,32,20,0.35)] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-[#163F2D] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Settings className="w-5 h-5" />
            <h2 className="m-0 text-lg font-bold">遊戲設定與單字庫</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉設定"
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 bg-[#F7FAF8]">
          {/* Gentle Background Music Toggle */}
          <div className="rounded-2xl bg-white border border-[#163F2D]/10 p-4 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <h3 className="m-0 text-sm font-bold text-[#1F2E26] flex items-center gap-1.5">
                <Music className="w-4 h-4 text-[#25C16F]" /> 陽光草地輕音樂
              </h3>
              <p className="m-0 text-xs text-[#52665B] leading-relaxed">
                柔和的背景輕音樂，播放英文發音時會自動變小聲不干擾聽力。
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={bgmEnabled}
              onClick={() => onToggleBgm(!bgmEnabled)}
              className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer shrink-0 ${
                bgmEnabled ? 'bg-[#25C16F]' : 'bg-[#CBD8D1]'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  bgmEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Anti-Mash Focus Guard */}
          <div className="rounded-2xl bg-white border border-[#163F2D]/10 p-4 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <h3 className="m-0 text-sm font-bold text-[#1F2E26] flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-[#E38E12]" /> 防亂點專注機制
              </h3>
              <p className="m-0 text-xs text-[#52665B] leading-relaxed">
                單字配對選擇題出現時先鎖定 1 秒看題目，答錯的題目會安排在關末再挑戰一次。
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={focusGuardEnabled}
              onClick={() => onToggleFocusGuard(!focusGuardEnabled)}
              className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer shrink-0 ${
                focusGuardEnabled ? 'bg-[#25C16F]' : 'bg-[#CBD8D1]'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  focusGuardEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Part 1 Word Bank Editor */}
          <div className="rounded-2xl bg-white border border-[#163F2D]/10 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="m-0 text-sm font-bold text-[#1F2E26]">Part 1 聽寫單字題庫 (1–15 字)</h3>
              <span className="text-xs font-bold text-[#52665B] tabular-nums">
                {draftCount} / 15
              </span>
            </div>

            <p className="m-0 text-xs text-[#52665B] leading-relaxed">
              格式：<code className="px-1.5 py-0.5 rounded bg-[#EDF3EF] text-[#163F2D]">英文單字 | Emoji | 中文</code>。預設為本次 Flyers Part 1 完整 10 題聽寫單字。
            </p>

            <textarea
              value={wordDraft}
              onChange={(e) => onChangeWordDraft(e.target.value)}
              rows={7}
              className="w-full rounded-xl border border-[#163F2D]/20 bg-[#FAFDFB] p-3 text-sm font-semibold text-[#1F2E26] focus:outline-none focus:ring-2 focus:ring-[#25C16F]"
              placeholder="autumn | 🍂🍁 | 秋天"
            />

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onCopyShareLink}
                className="px-3.5 py-2 rounded-xl bg-[#2D9CDB] hover:bg-[#2388C2] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedBanner ? '已複製分享網址！' : '產生並複製分享網址'}</span>
              </button>
              <button
                type="button"
                onClick={onResetDefaultWords}
                className="px-3.5 py-2 rounded-xl border border-[#163F2D]/15 bg-white hover:bg-[#F4F8F5] text-[#52665B] font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>重設 Flyers 預設 10 字</span>
              </button>
            </div>

            {shareUrl && (
              <input
                readOnly
                value={shareUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="w-full rounded-xl border border-[#163F2D]/15 bg-[#F4F8F5] px-3 py-2 text-xs font-mono text-[#1F2E26]"
              />
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[#163F2D]/10 bg-white flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl border border-[#163F2D]/15 bg-white hover:bg-[#F4F8F5] font-bold text-sm text-[#52665B] cursor-pointer transition-colors"
          >
            取消
          </button>
          <button
            type="button"
            onClick={onSaveWords}
            className="px-6 py-2 rounded-xl bg-[#25C16F] hover:bg-[#1FA860] text-white font-bold text-sm cursor-pointer transition-colors shadow-xs"
          >
            儲存設定
          </button>
        </div>
      </div>
    </div>
  );
};
