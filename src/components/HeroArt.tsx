import React, { useId, useState } from 'react';
import { GearId, HeroId } from '../types';
import { HeroCharacterSvg } from './HeroSvgs';
import meadowBg from '../assets/images/meadow_sunlit_bg_1797396593841.jpg';
import chickyImg from '../assets/images/hero_chicky_3d_1797396596006.jpg';
import bunnyImg from '../assets/images/hero_bunny_3d_1797396595369.jpg';
import bearImg from '../assets/images/hero_bear_3d_1797396599384.jpg';
import kittyImg from '../assets/images/hero_kitty_3d_1797396597874.jpg';
import bossImg from '../assets/images/boss_dragon_3d_1797396596346.jpg';

export const MEADOW_BG_SRC = meadowBg;

export const HERO_ART_SRC: Record<HeroId, string> = {
  chicky: chickyImg,
  bunny: bunnyImg,
  bear: bearImg,
  kitty: kittyImg,
  boss: bossImg,
};

export const HERO_DISPLAY_NAME: Record<HeroId, string> = {
  chicky: 'Chicky',
  bunny: 'Bunny',
  bear: 'Bear',
  kitty: 'Kitty',
  boss: 'King Dragon',
};

export const HERO_FALLBACK_GRADIENT: Record<HeroId, string> = {
  chicky: 'linear-gradient(180deg, #FFF7CC 0%, #DDF0A4 100%)',
  bunny: 'linear-gradient(180deg, #FFE4EF 0%, #D9EFA8 100%)',
  bear: 'linear-gradient(180deg, #F5E1C8 0%, #CEE89C 100%)',
  kitty: 'linear-gradient(180deg, #D9F7ED 0%, #CBEAA0 100%)',
  boss: 'linear-gradient(180deg, #EAD6FF 0%, #C6A9F0 100%)',
};

interface GearAnchor {
  crown: { x: number; y: number; scale: number; rotate?: number };
  shades: { x: number; y: number; scale: number; rotate?: number };
  wings: { x: number; y: number; scale: number };
  aura: { cx: number; cy: number; r: number };
}

/**
 * Calibrated 0..100 coordinates matched to each 1:1 generated 3D character image
 * so crowns rest on top of the head, shades sit across both eyes, and wings flare from shoulders.
 */
const HERO_GEAR_ANCHORS: Record<HeroId, GearAnchor> = {
  chicky: {
    crown: { x: 50, y: 24.5, scale: 0.92, rotate: -2 },
    shades: { x: 49.5, y: 41.2, scale: 1.0, rotate: 0 },
    wings: { x: 50, y: 55.5, scale: 1.08 },
    aura: { cx: 50, cy: 52, r: 34 },
  },
  bunny: {
    crown: { x: 50, y: 31.5, scale: 0.84, rotate: 0 },
    shades: { x: 50, y: 47.2, scale: 0.94, rotate: 0 },
    wings: { x: 50, y: 65, scale: 0.94 },
    aura: { cx: 50, cy: 54, r: 34 },
  },
  bear: {
    crown: { x: 50, y: 19.5, scale: 0.94, rotate: 0 },
    shades: { x: 50, y: 35.5, scale: 0.98, rotate: 0 },
    wings: { x: 50, y: 60.5, scale: 1.02 },
    aura: { cx: 50, cy: 50, r: 35 },
  },
  kitty: {
    crown: { x: 46.5, y: 25.5, scale: 0.88, rotate: -4 },
    shades: { x: 42.5, y: 44.5, scale: 1.02, rotate: 2 },
    wings: { x: 56, y: 62, scale: 0.94 },
    aura: { cx: 49, cy: 53, r: 34 },
  },
  boss: {
    crown: { x: 50, y: 18, scale: 0.92, rotate: 0 },
    shades: { x: 50, y: 36, scale: 1.02, rotate: 0 },
    wings: { x: 50, y: 56, scale: 1.05 },
    aura: { cx: 50, cy: 52, r: 35 },
  },
};

/** 3D-shaded sculpted SVG wearable gear that renders directly on top of the 1:1 hero frame */
export const Hero3DGearOverlay: React.FC<{
  id: HeroId;
  gear: GearId[];
  flip?: boolean;
}> = ({ id, gear, flip = false }) => {
  const uid = useId().replace(/:/g, '');
  if (!gear || gear.length === 0) return null;

  const anchor = HERO_GEAR_ANCHORS[id];
  const hasAura = gear.includes('aura');
  const hasWings = gear.includes('wings');
  const hasShades = gear.includes('shades');
  const hasCrown = gear.includes('crown');

  return (
    <svg
      viewBox="0 0 100 100"
      className={`pointer-events-none absolute inset-0 w-full h-full overflow-visible ${
        flip ? '-scale-x-100' : ''
      }`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`aura_${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="55%" stopColor="#FFE066" stopOpacity="0" />
          <stop offset="78%" stopColor="#FFBA26" stopOpacity="0.48" />
          <stop offset="92%" stopColor="#FF6B35" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#FF6B35" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`crownGold_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFF08A" />
          <stop offset="48%" stopColor="#F7BA2A" />
          <stop offset="100%" stopColor="#CC7A08" />
        </linearGradient>

        <linearGradient id={`wingLeft_${uid}`} x1="100%" y1="15%" x2="0%" y2="85%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
          <stop offset="35%" stopColor="#B8F3FF" stopOpacity="0.88" />
          <stop offset="70%" stopColor="#FFD1EB" stopOpacity="0.86" />
          <stop offset="100%" stopColor="#FFF099" stopOpacity="0.82" />
        </linearGradient>

        <linearGradient id={`wingRight_${uid}`} x1="0%" y1="15%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
          <stop offset="35%" stopColor="#B8F3FF" stopOpacity="0.88" />
          <stop offset="70%" stopColor="#FFD1EB" stopOpacity="0.86" />
          <stop offset="100%" stopColor="#FFF099" stopOpacity="0.82" />
        </linearGradient>

        <linearGradient id={`lens_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B4254" />
          <stop offset="50%" stopColor="#1A1E2B" />
          <stop offset="100%" stopColor="#0E111A" />
        </linearGradient>

        <filter id={`softShadow_${uid}`} x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="1.4" stdDeviation="1.3" floodColor="#1A2E1A" floodOpacity="0.35" />
        </filter>
      </defs>

      {/* 1. Legendary Flame Aura */}
      {hasAura && (
        <g>
          <circle
            cx={anchor.aura.cx}
            cy={anchor.aura.cy}
            r={anchor.aura.r + 8}
            fill={`url(#aura_${uid})`}
          />
          <circle
            cx={anchor.aura.cx}
            cy={anchor.aura.cy}
            r={anchor.aura.r}
            fill="none"
            stroke="#FFE066"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            opacity="0.85"
          />
          {/* Floating golden sparkles */}
          <path
            d="M21 26 L22.2 29 L25 30 L22.2 31 L21 34 L19.8 31 L17 30 L19.8 29 Z"
            fill="#FFF3A1"
            opacity="0.92"
          />
          <path
            d="M80 28 L81 30.5 L83.5 31.5 L81 32.5 L80 35 L79 32.5 L76.5 31.5 L79 30.5 Z"
            fill="#FFE066"
            opacity="0.92"
          />
          <circle cx="24" cy="70" r="1.5" fill="#FF9E44" opacity="0.9" />
          <circle cx="77" cy="68" r="1.8" fill="#FFE066" opacity="0.9" />
        </g>
      )}

      {/* 2. Rainbow Angel Wings */}
      {hasWings && (
        <g
          transform={`translate(${anchor.wings.x}, ${anchor.wings.y}) scale(${anchor.wings.scale})`}
          filter={`url(#softShadow_${uid})`}
        >
          {/* Left Wing */}
          <g transform="translate(-19, 0)">
            <path
              d="M0 2 C-8 -12 -21 -14 -24 -4 C-26 3 -19 7 -14 6 C-21 10 -20 17 -12 16 C-15 21 -9 24 -2 17 C2 13 3 7 0 2 Z"
              fill={`url(#wingLeft_${uid})`}
              stroke="#FFFFFF"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M-3 4 C-10 -4 -17 -5 -20 -1"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1"
              strokeLinecap="round"
              opacity="0.85"
            />
          </g>
          {/* Right Wing */}
          <g transform="translate(19, 0)">
            <path
              d="M0 2 C8 -12 21 -14 24 -4 C26 3 19 7 14 6 C21 10 20 17 12 16 C15 21 9 24 2 17 C-2 13 -3 7 0 2 Z"
              fill={`url(#wingRight_${uid})`}
              stroke="#FFFFFF"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M3 4 C10 -4 17 -5 20 -1"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1"
              strokeLinecap="round"
              opacity="0.85"
            />
          </g>
        </g>
      )}

      {/* 3. Cool 3D Sunglasses */}
      {hasShades && (
        <g
          transform={`translate(${anchor.shades.x}, ${anchor.shades.y}) rotate(${
            anchor.shades.rotate || 0
          }) scale(${anchor.shades.scale})`}
          filter={`url(#softShadow_${uid})`}
        >
          {/* Arms */}
          <path d="M-16.5 -1.5 L-14.5 -1.5" stroke="#222633" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M14.5 -1.5 L16.5 -1.5" stroke="#222633" strokeWidth="1.8" strokeLinecap="round" />
          {/* Gold bridge */}
          <path
            d="M-2.8 -1.2 Q0 -3.2 2.8 -1.2"
            fill="none"
            stroke="#F5B82E"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Left lens */}
          <rect
            x="-15"
            y="-4.6"
            width="12.6"
            height="8.6"
            rx="4.2"
            fill={`url(#lens_${uid})`}
            stroke="#F5B82E"
            strokeWidth="1.3"
          />
          {/* Right lens */}
          <rect
            x="2.4"
            y="-4.6"
            width="12.6"
            height="8.6"
            rx="4.2"
            fill={`url(#lens_${uid})`}
            stroke="#F5B82E"
            strokeWidth="1.3"
          />
          {/* Glossy diagonal shine streaks */}
          <path
            d="M-12.5 -2.2 L-8.5 1.8 M-9.5 -2.6 L-6.8 0.2"
            stroke="#FFFFFF"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.58"
          />
          <path
            d="M4.9 -2.2 L8.9 1.8 M7.9 -2.6 L10.6 0.2"
            stroke="#FFFFFF"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.58"
          />
        </g>
      )}

      {/* 4. Sculpted 3D Golden Crown */}
      {hasCrown && (
        <g
          transform={`translate(${anchor.crown.x}, ${anchor.crown.y}) rotate(${
            anchor.crown.rotate || 0
          }) scale(${anchor.crown.scale})`}
          filter={`url(#softShadow_${uid})`}
        >
          {/* Crown body */}
          <path
            d="M-11 5.5 L-13 -5.5 L-5.5 -0.5 L0 -9.5 L5.5 -0.5 L13 -5.5 L11 5.5 Q0 8 -11 5.5 Z"
            fill={`url(#crownGold_${uid})`}
            stroke="#9E5B05"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          {/* Rounded pearl/gold tips */}
          <circle cx="-13" cy="-6" r="2" fill="#FFF3A1" stroke="#9E5B05" strokeWidth="0.9" />
          <circle cx="0" cy="-10" r="2.3" fill="#FFF3A1" stroke="#9E5B05" strokeWidth="0.9" />
          <circle cx="13" cy="-6" r="2" fill="#FFF3A1" stroke="#9E5B05" strokeWidth="0.9" />
          {/* Crown band highlight */}
          <path
            d="M-9.5 3.6 Q0 5.6 9.5 3.6"
            fill="none"
            stroke="#FFF4B0"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.8"
          />
          {/* Center ruby & side emerald gems */}
          <circle cx="0" cy="1.8" r="2.1" fill="#EC4C5E" stroke="#9E1C2D" strokeWidth="0.6" />
          <circle cx="-0.6" cy="1.2" r="0.6" fill="#FFFFFF" opacity="0.8" />
          <circle cx="-6" cy="2.6" r="1.35" fill="#25C16F" stroke="#12693B" strokeWidth="0.5" />
          <circle cx="6" cy="2.6" r="1.35" fill="#2D9CDB" stroke="#135A85" strokeWidth="0.5" />
        </g>
      )}
    </svg>
  );
};

/** Square 1:1 3D Hero Portrait with pixel-locked wearable gear overlay */
export const Hero3DPortrait: React.FC<{
  id: HeroId;
  alt?: string;
  flip?: boolean;
  gear?: GearId[];
  className?: string;
  imgClassName?: string;
}> = ({ id, alt, flip = false, gear = [], className = '', imgClassName = '' }) => {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative aspect-square overflow-hidden select-none ${className}`}
      style={{ background: HERO_FALLBACK_GRADIENT[id] }}
    >
      {!failed ? (
        <img
          src={HERO_ART_SRC[id]}
          alt={alt || HERO_DISPLAY_NAME[id]}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover ${flip ? '-scale-x-100' : ''} ${imgClassName}`}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center p-3">
          <HeroCharacterSvg id={id} flip={flip} className="w-full h-full" />
        </div>
      )}

      {!failed && <Hero3DGearOverlay id={id} gear={gear} flip={flip} />}
    </div>
  );
};

/**
 * Full-bleed Right-Half Lobby Spotlight Stage:
 * Renders the sunlit meadow behind a pixel-locked 1:1 hero stage so wearable gear
 * stays 100% aligned to the hero's head, eyes, and shoulders on every viewport aspect ratio!
 */
export const HeroSpotlightStage: React.FC<{
  id: HeroId;
  gear: GearId[];
}> = ({ id, gear }) => {
  const [failed, setFailed] = useState(false);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden flex items-center justify-center">
      {/* Seamless sunlit meadow fill for ultra-wide or ultra-tall viewports */}
      <img
        src={MEADOW_BG_SRC}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover scale-105 brightness-105"
      />

      {/* Exact 1:1 Hero + Pixel-Locked Wearable Gear Container */}
      <div
        className="relative w-full h-full flex items-center justify-center"
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 74% 82% at 50% 48%, #000 66%, transparent 100%)',
          maskImage:
            'radial-gradient(ellipse 74% 82% at 50% 48%, #000 66%, transparent 100%)',
        }}
      >
        <div className="relative aspect-square h-[92%] max-h-[680px] max-w-[96%] -mt-6">
          {!failed ? (
            <>
              <img
                key={id}
                src={HERO_ART_SRC[id]}
                alt={HERO_DISPLAY_NAME[id]}
                referrerPolicy="no-referrer"
                onError={() => setFailed(true)}
                className="w-full h-full object-cover rounded-[36px]"
              />
              <Hero3DGearOverlay id={id} gear={gear} />
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center p-10">
              <HeroCharacterSvg id={id} className="w-full h-full" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
