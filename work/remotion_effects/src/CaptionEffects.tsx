import React from 'react';
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export type GenericEffectVariant =
  | 'yellow-pop'
  | 'yellow-paper'
  | 'yellow-shadow'
  | 'yellow-glow'
  | 'blue-stamp'
  | 'blue-sky'
  | 'blue-block'
  | 'blue-outline'
  | 'red-alert'
  | 'red-brush'
  | 'red-banner'
  | 'red-outline'
  | 'comic-badge'
  | 'comic-box'
  | 'comic-burst'
  | 'comic-chat'
  | 'comic-tag'
  | 'comic-underline'
  | 'comic-circle'
  | 'comic-warning'
  | 'authority-red'
  | 'reliable-orange'
  | 'highlight-gold'
  | 'keypoint-yellow'
  | 'keypoint-pink';

export type EffectVariant =
  | GenericEffectVariant
  | 'cause-alert'
  | 'result-burst'
  | 'damaged-function';

export type EffectEvent = {
  text: string;
  startFrame: number;
  endFrame: number;
  variant?: EffectVariant;
};

export type ImageAnimation = 'slide-left' | 'page-flip';

export type ImageExhibitEvent = {
  kind: string;
  source: string;
  startFrame: number;
  endFrame: number;
  animation?: ImageAnimation;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
};

export type CaptionEffectsProps = {
  events: EffectEvent[];
  imageEvents?: ImageExhibitEvent[];
  durationInFrames?: number;
};

export const defaultCaptionEffectsProps: CaptionEffectsProps = {
  events: [
    {
      text: '不是病因',
      startFrame: 25,
      endFrame: 95,
      variant: 'cause-alert',
    },
    {
      text: '血糖高只是结果',
      startFrame: 120,
      endFrame: 190,
      variant: 'result-burst',
    },
    {
      text: '是你受损的胰岛功能',
      startFrame: 215,
      endFrame: 285,
      variant: 'damaged-function',
    },
  ],
  imageEvents: [
    {
      kind: 'xinhuo',
      source: 'backing/薪火.png',
      startFrame: 320,
      endFrame: 395,
      animation: 'slide-left',
    },
    {
      kind: 'patent',
      source: 'backing/专利.png',
      startFrame: 420,
      endFrame: 495,
      animation: 'page-flip',
    },
  ],
};

const FONT_FACE = `
@font-face {
  font-family: "SourceHanSerifCNBold";
  src: url("${staticFile('SourceHanSerifCN-Bold.otf')}") format("opentype");
  font-weight: 700;
}
`;

type StickerShape = 'burst' | 'paper' | 'block' | 'brush';
type StickerPattern = 'none' | 'dots' | 'hatch' | 'stripes' | 'grid' | 'speckle';
type StickerFamily = 'yellow' | 'blue' | 'red' | 'comic' | 'curated';

type GenericStickerPreset = {
  family: StickerFamily;
  backGradient: string;
  frontGradient: string;
  panelGradient: string;
  borderColor: string;
  shadowColor: string;
  glowColor: string;
  textShadowStroke: string;
  textMidStroke: string;
  textTopStroke: string;
  textFill: string;
  backClip: StickerShape;
  frontClip: StickerShape;
  pattern: StickerPattern;
  rotation: number;
  panelRotation: number;
  panelBorder: string;
  insetShadow: string;
  style?: 'classic' | 'comic' | 'curated';
};

const GENERIC_FLOWER_VARIANTS = [
  'yellow-pop',
  'yellow-paper',
  'yellow-shadow',
  'yellow-glow',
  'blue-stamp',
  'blue-sky',
  'blue-block',
  'blue-outline',
  'red-alert',
  'red-brush',
  'red-banner',
  'red-outline',
  'comic-badge',
  'comic-box',
  'comic-burst',
  'comic-chat',
  'comic-tag',
  'comic-underline',
  'comic-circle',
  'comic-warning',
  'authority-red',
  'reliable-orange',
  'highlight-gold',
  'keypoint-yellow',
  'keypoint-pink',
] as const;

const COMIC_FLOWER_VARIANTS = [
  'reliable-orange',
  'keypoint-yellow',
] as const;

const isGenericStickerVariant = (variant: EffectVariant): variant is GenericEffectVariant =>
  (GENERIC_FLOWER_VARIANTS as readonly string[]).includes(variant);

const CLIP_PATHS: Record<StickerShape, string> = {
  burst:
    'polygon(1% 50%, 9% 35%, 6% 12%, 21% 24%, 27% 3%, 38% 25%, 50% 8%, 57% 29%, 72% 5%, 73% 31%, 92% 16%, 84% 41%, 99% 50%, 84% 59%, 91% 84%, 72% 70%, 66% 96%, 55% 73%, 44% 95%, 38% 72%, 22% 91%, 26% 66%, 6% 81%, 13% 58%)',
  paper:
    'polygon(3% 16%, 15% 9%, 32% 12%, 44% 5%, 58% 11%, 71% 7%, 86% 13%, 97% 20%, 95% 86%, 82% 92%, 68% 88%, 52% 95%, 39% 89%, 20% 94%, 6% 83%)',
  block:
    'polygon(2% 8%, 98% 3%, 95% 92%, 3% 97%)',
  brush:
    'polygon(2% 19%, 12% 11%, 28% 15%, 43% 8%, 57% 12%, 72% 7%, 90% 14%, 98% 19%, 96% 86%, 86% 92%, 68% 88%, 52% 94%, 33% 88%, 14% 93%, 4% 84%)',
};

const COMIC_YELLOW = '#f2bd38';
const COMIC_RED = '#86261f';
const COMIC_CREAM = '#fff7cf';

const patternStyle = (pattern: StickerPattern, family: StickerFamily): React.CSSProperties => {
  const light = family === 'blue' ? 'rgba(255,255,255,0.24)' : 'rgba(255,255,255,0.22)';
  const deep = family === 'blue' ? 'rgba(0,44,130,0.12)' : family === 'red' ? 'rgba(120,0,0,0.12)' : 'rgba(138,72,0,0.14)';
  switch (pattern) {
    case 'dots':
      return {
        backgroundImage: `radial-gradient(${light} 1.6px, transparent 1.6px)`,
        backgroundSize: '18px 18px',
      };
    case 'hatch':
      return {
        backgroundImage: `repeating-linear-gradient(-24deg, ${light} 0 7px, transparent 7px 14px)`,
      };
    case 'stripes':
      return {
        backgroundImage: `repeating-linear-gradient(-18deg, ${deep} 0 6px, transparent 6px 18px)`,
      };
    case 'grid':
      return {
        backgroundImage: `linear-gradient(${light} 1.2px, transparent 1.2px), linear-gradient(90deg, ${light} 1.2px, transparent 1.2px)`,
        backgroundSize: '18px 18px',
      };
    case 'speckle':
      return {
        backgroundImage: `radial-gradient(${light} 1.1px, transparent 1.1px), radial-gradient(${deep} 0.9px, transparent 0.9px)`,
        backgroundSize: '17px 17px, 23px 23px',
        backgroundPosition: '0 0, 9px 11px',
      };
    default:
      return {};
  }
};

const GENERIC_TEMPLATE_PRESETS: Record<GenericEffectVariant, GenericStickerPreset> = {
  'yellow-pop': {
    family: 'yellow',
    backGradient: 'linear-gradient(135deg, #ff9200 0%, #ff5200 100%)',
    frontGradient: 'linear-gradient(135deg, #fff858 0%, #ffd200 52%, #ff9200 100%)',
    panelGradient: 'linear-gradient(180deg, rgba(255,255,255,0.99), rgba(255,248,211,0.92))',
    borderColor: '#f24a00',
    shadowColor: 'rgba(179, 44, 0, 0.78)',
    glowColor: 'rgba(255, 154, 36, 0.46)',
    textShadowStroke: '#bb2200',
    textMidStroke: '#ff5d00',
    textTopStroke: '#fff5b3',
    textFill: '#fffdf8',
    backClip: 'burst',
    frontClip: 'burst',
    pattern: 'dots',
    rotation: -4.5,
    panelRotation: -4,
    panelBorder: '7px solid #f24a00',
    insetShadow: 'inset 0 -10px 0 #ffd747',
  },
  'yellow-paper': {
    family: 'yellow',
    backGradient: 'linear-gradient(135deg, #ffcf43 0%, #f3b400 100%)',
    frontGradient: 'linear-gradient(135deg, #fff9a0 0%, #f6d84f 56%, #e2b11a 100%)',
    panelGradient: 'linear-gradient(180deg, rgba(255,255,255,0.98), rgba(255,248,220,0.95))',
    borderColor: '#f0d67a',
    shadowColor: 'rgba(125, 86, 0, 0.55)',
    glowColor: 'rgba(255, 214, 103, 0.34)',
    textShadowStroke: '#1f1f1f',
    textMidStroke: '#ffd142',
    textTopStroke: '#ffffff',
    textFill: '#fffdfa',
    backClip: 'paper',
    frontClip: 'paper',
    pattern: 'speckle',
    rotation: -3.2,
    panelRotation: -2.5,
    panelBorder: '6px solid #ffffff',
    insetShadow: 'inset 0 -7px 0 rgba(255,214,71,0.48)',
  },
  'yellow-shadow': {
    family: 'yellow',
    backGradient: 'linear-gradient(135deg, #ffae00 0%, #ff7b00 100%)',
    frontGradient: 'linear-gradient(135deg, #ffd850 0%, #ffb100 100%)',
    panelGradient: 'linear-gradient(180deg, rgba(255,255,255,0.98), rgba(255,247,208,0.94))',
    borderColor: '#222222',
    shadowColor: 'rgba(0, 0, 0, 0.58)',
    glowColor: 'rgba(255, 163, 50, 0.28)',
    textShadowStroke: '#111111',
    textMidStroke: '#111111',
    textTopStroke: '#ffbf00',
    textFill: '#fffdf7',
    backClip: 'block',
    frontClip: 'burst',
    pattern: 'hatch',
    rotation: -2.2,
    panelRotation: -2.2,
    panelBorder: '7px solid #111111',
    insetShadow: 'inset 0 -8px 0 rgba(255,186,0,0.42)',
  },
  'yellow-glow': {
    family: 'yellow',
    backGradient: 'linear-gradient(135deg, #ffcd38 0%, #ff9a00 100%)',
    frontGradient: 'linear-gradient(135deg, #ffe55f 0%, #ffbc00 100%)',
    panelGradient: 'linear-gradient(180deg, rgba(255,255,255,0.99), rgba(255,248,213,0.95))',
    borderColor: '#cb4f00',
    shadowColor: 'rgba(191, 78, 0, 0.62)',
    glowColor: 'rgba(255, 214, 64, 0.58)',
    textShadowStroke: '#cd4b00',
    textMidStroke: '#ff9d00',
    textTopStroke: '#fff3aa',
    textFill: '#fffef8',
    backClip: 'burst',
    frontClip: 'block',
    pattern: 'none',
    rotation: -1.8,
    panelRotation: -1.2,
    panelBorder: '7px solid #ffcc4b',
    insetShadow: 'inset 0 -9px 0 rgba(255,210,0,0.38)',
  },
  'blue-stamp': {
    family: 'blue',
    backGradient: 'linear-gradient(135deg, #4a8bff 0%, #1655d8 100%)',
    frontGradient: 'linear-gradient(135deg, #aef7ff 0%, #2ec5ff 52%, #0961dc 100%)',
    panelGradient: 'linear-gradient(180deg, rgba(255,255,255,0.99), rgba(221,248,255,0.82))',
    borderColor: '#0362d6',
    shadowColor: 'rgba(3, 34, 121, 0.78)',
    glowColor: 'rgba(33, 136, 255, 0.42)',
    textShadowStroke: '#072d91',
    textMidStroke: '#0fa7ff',
    textTopStroke: '#e8fbff',
    textFill: '#f8feff',
    backClip: 'burst',
    frontClip: 'burst',
    pattern: 'grid',
    rotation: -1.2,
    panelRotation: -1.2,
    panelBorder: '7px solid #0362d6',
    insetShadow: 'inset 0 -10px 0 #7edfff',
  },
  'blue-sky': {
    family: 'blue',
    backGradient: 'linear-gradient(135deg, #8fd8ff 0%, #3ca3ff 100%)',
    frontGradient: 'linear-gradient(135deg, #dff8ff 0%, #79c9ff 58%, #2b78f5 100%)',
    panelGradient: 'linear-gradient(180deg, rgba(255,255,255,0.99), rgba(235,248,255,0.94))',
    borderColor: '#ffffff',
    shadowColor: 'rgba(28, 82, 187, 0.48)',
    glowColor: 'rgba(135, 207, 255, 0.38)',
    textShadowStroke: '#3d74d8',
    textMidStroke: '#ffffff',
    textTopStroke: '#7ec8ff',
    textFill: '#ffffff',
    backClip: 'paper',
    frontClip: 'paper',
    pattern: 'dots',
    rotation: -2.8,
    panelRotation: -2,
    panelBorder: '6px solid #ffffff',
    insetShadow: 'inset 0 -8px 0 rgba(120,200,255,0.44)',
  },
  'blue-block': {
    family: 'blue',
    backGradient: 'linear-gradient(135deg, #2a58cf 0%, #15338c 100%)',
    frontGradient: 'linear-gradient(135deg, #9fd0ff 0%, #4785ff 100%)',
    panelGradient: 'linear-gradient(180deg, rgba(255,255,255,0.99), rgba(236,244,255,0.96))',
    borderColor: '#264acc',
    shadowColor: 'rgba(8, 24, 91, 0.72)',
    glowColor: 'rgba(105, 158, 255, 0.26)',
    textShadowStroke: '#21419a',
    textMidStroke: '#4f7cff',
    textTopStroke: '#ffffff',
    textFill: '#ffffff',
    backClip: 'block',
    frontClip: 'block',
    pattern: 'stripes',
    rotation: -0.8,
    panelRotation: -0.4,
    panelBorder: '7px solid #1b48cf',
    insetShadow: 'inset 0 -8px 0 rgba(102,167,255,0.44)',
  },
  'blue-outline': {
    family: 'blue',
    backGradient: 'linear-gradient(135deg, #2445bf 0%, #142f84 100%)',
    frontGradient: 'linear-gradient(135deg, #ffe98c 0%, #f5d561 100%)',
    panelGradient: 'linear-gradient(180deg, rgba(255,251,226,0.99), rgba(255,241,180,0.96))',
    borderColor: '#2146b7',
    shadowColor: 'rgba(15, 31, 89, 0.68)',
    glowColor: 'rgba(77, 113, 255, 0.24)',
    textShadowStroke: '#1f3d95',
    textMidStroke: '#264cc2',
    textTopStroke: '#ffef9f',
    textFill: '#fff3b8',
    backClip: 'burst',
    frontClip: 'block',
    pattern: 'none',
    rotation: -1.5,
    panelRotation: -0.8,
    panelBorder: '7px solid #2146b7',
    insetShadow: 'inset 0 -8px 0 rgba(45,89,210,0.28)',
  },
  'red-alert': {
    family: 'red',
    backGradient: 'linear-gradient(135deg, #d60017 0%, #8f0012 100%)',
    frontGradient: 'linear-gradient(135deg, #ff5746 0%, #e51322 100%)',
    panelGradient: 'linear-gradient(180deg, rgba(255,255,255,0.99), rgba(255,232,222,0.95))',
    borderColor: '#ffffff',
    shadowColor: 'rgba(88, 0, 0, 0.76)',
    glowColor: 'rgba(255, 76, 76, 0.28)',
    textShadowStroke: '#661400',
    textMidStroke: '#ff3b2b',
    textTopStroke: '#ffe2ce',
    textFill: '#fffefb',
    backClip: 'burst',
    frontClip: 'burst',
    pattern: 'stripes',
    rotation: -2.2,
    panelRotation: -1.6,
    panelBorder: '7px solid #ffffff',
    insetShadow: 'inset 0 -8px 0 rgba(255,132,112,0.34)',
  },
  'red-brush': {
    family: 'red',
    backGradient: 'linear-gradient(135deg, #ff362c 0%, #b30012 100%)',
    frontGradient: 'linear-gradient(135deg, #ff5f46 0%, #ff2e1f 60%, #cc0619 100%)',
    panelGradient: 'linear-gradient(180deg, rgba(255,255,255,0.99), rgba(255,237,232,0.94))',
    borderColor: '#ff3225',
    shadowColor: 'rgba(90, 0, 0, 0.6)',
    glowColor: 'rgba(255, 109, 92, 0.26)',
    textShadowStroke: '#8d0008',
    textMidStroke: '#ff3c2a',
    textTopStroke: '#ffffff',
    textFill: '#ffffff',
    backClip: 'brush',
    frontClip: 'brush',
    pattern: 'speckle',
    rotation: -1.8,
    panelRotation: -1.1,
    panelBorder: '6px solid #ff3d2f',
    insetShadow: 'inset 0 -8px 0 rgba(255,114,92,0.34)',
  },
  'red-banner': {
    family: 'red',
    backGradient: 'linear-gradient(135deg, #ff3f2d 0%, #be0716 100%)',
    frontGradient: 'linear-gradient(135deg, #ff5947 0%, #ff2e1d 100%)',
    panelGradient: 'linear-gradient(180deg, rgba(255,255,255,0.99), rgba(255,238,232,0.95))',
    borderColor: '#ffefe9',
    shadowColor: 'rgba(89, 0, 0, 0.64)',
    glowColor: 'rgba(255, 80, 80, 0.2)',
    textShadowStroke: '#7b0008',
    textMidStroke: '#ff2a1b',
    textTopStroke: '#fff1ea',
    textFill: '#ffffff',
    backClip: 'block',
    frontClip: 'block',
    pattern: 'hatch',
    rotation: -1,
    panelRotation: -0.6,
    panelBorder: '7px solid #ffffff',
    insetShadow: 'inset 0 -9px 0 rgba(255,120,96,0.32)',
  },
  'red-outline': {
    family: 'red',
    backGradient: 'linear-gradient(135deg, #df0017 0%, #9a0010 100%)',
    frontGradient: 'linear-gradient(135deg, #fff4f1 0%, #ffffff 100%)',
    panelGradient: 'linear-gradient(180deg, rgba(255,255,255,0.99), rgba(255,243,239,0.97))',
    borderColor: '#df0017',
    shadowColor: 'rgba(87, 0, 0, 0.58)',
    glowColor: 'rgba(255, 110, 110, 0.22)',
    textShadowStroke: '#8f0010',
    textMidStroke: '#df0017',
    textTopStroke: '#ffffff',
    textFill: '#ffffff',
    backClip: 'burst',
    frontClip: 'block',
    pattern: 'none',
    rotation: -1.4,
    panelRotation: -0.8,
    panelBorder: '7px solid #df0017',
    insetShadow: 'inset 0 -8px 0 rgba(255,160,160,0.24)',
  },
  'comic-badge': {
    family: 'comic',
    style: 'comic',
    backGradient: `linear-gradient(135deg, ${COMIC_YELLOW} 0%, #d99b23 100%)`,
    frontGradient: `linear-gradient(135deg, #ffd85b 0%, ${COMIC_YELLOW} 100%)`,
    panelGradient: `linear-gradient(180deg, ${COMIC_YELLOW} 0%, #e0a82c 100%)`,
    borderColor: COMIC_RED,
    shadowColor: 'rgba(80, 28, 22, 0.34)',
    glowColor: 'rgba(255, 219, 105, 0.38)',
    textShadowStroke: COMIC_RED,
    textMidStroke: '#fff4cf',
    textTopStroke: COMIC_RED,
    textFill: COMIC_YELLOW,
    backClip: 'burst',
    frontClip: 'block',
    pattern: 'none',
    rotation: -4,
    panelRotation: -4,
    panelBorder: `8px solid ${COMIC_RED}`,
    insetShadow: 'inset 0 -8px 0 rgba(126, 46, 29, 0.18)',
  },
  'comic-box': {
    family: 'comic',
    style: 'comic',
    backGradient: `linear-gradient(135deg, #fff2b4 0%, ${COMIC_YELLOW} 100%)`,
    frontGradient: `linear-gradient(135deg, ${COMIC_CREAM} 0%, #ffe691 100%)`,
    panelGradient: `linear-gradient(180deg, ${COMIC_CREAM} 0%, #ffeeb3 100%)`,
    borderColor: COMIC_RED,
    shadowColor: 'rgba(92, 31, 26, 0.28)',
    glowColor: 'rgba(255, 226, 122, 0.42)',
    textShadowStroke: COMIC_RED,
    textMidStroke: COMIC_RED,
    textTopStroke: '#fff7e1',
    textFill: '#fffdf4',
    backClip: 'block',
    frontClip: 'block',
    pattern: 'none',
    rotation: -1.2,
    panelRotation: -1.2,
    panelBorder: `8px solid ${COMIC_RED}`,
    insetShadow: 'inset 0 -8px 0 rgba(223, 163, 48, 0.22)',
  },
  'comic-burst': {
    family: 'comic',
    style: 'comic',
    backGradient: `linear-gradient(135deg, ${COMIC_YELLOW} 0%, #ffdf5c 100%)`,
    frontGradient: `linear-gradient(135deg, #ffe675 0%, ${COMIC_YELLOW} 100%)`,
    panelGradient: `linear-gradient(180deg, #fff2bd 0%, ${COMIC_YELLOW} 100%)`,
    borderColor: COMIC_RED,
    shadowColor: 'rgba(96, 32, 24, 0.32)',
    glowColor: 'rgba(255, 223, 95, 0.48)',
    textShadowStroke: COMIC_RED,
    textMidStroke: '#fff2d0',
    textTopStroke: COMIC_RED,
    textFill: COMIC_YELLOW,
    backClip: 'burst',
    frontClip: 'burst',
    pattern: 'none',
    rotation: -3.5,
    panelRotation: -3,
    panelBorder: `8px solid ${COMIC_RED}`,
    insetShadow: 'inset 0 -7px 0 rgba(117, 39, 31, 0.14)',
  },
  'comic-chat': {
    family: 'comic',
    style: 'comic',
    backGradient: `linear-gradient(135deg, #fff1aa 0%, ${COMIC_YELLOW} 100%)`,
    frontGradient: `linear-gradient(135deg, ${COMIC_CREAM} 0%, #ffe48a 100%)`,
    panelGradient: `linear-gradient(180deg, ${COMIC_CREAM} 0%, #ffe9a0 100%)`,
    borderColor: COMIC_RED,
    shadowColor: 'rgba(84, 29, 22, 0.28)',
    glowColor: 'rgba(255, 223, 111, 0.34)',
    textShadowStroke: COMIC_RED,
    textMidStroke: COMIC_RED,
    textTopStroke: '#fff7e4',
    textFill: '#fffdf3',
    backClip: 'paper',
    frontClip: 'paper',
    pattern: 'none',
    rotation: -2.2,
    panelRotation: -2,
    panelBorder: `8px solid ${COMIC_RED}`,
    insetShadow: 'inset 0 -8px 0 rgba(226, 169, 54, 0.22)',
  },
  'comic-tag': {
    family: 'comic',
    style: 'comic',
    backGradient: `linear-gradient(135deg, ${COMIC_RED} 0%, #5f1915 100%)`,
    frontGradient: `linear-gradient(135deg, ${COMIC_RED} 0%, #7a201b 100%)`,
    panelGradient: `linear-gradient(180deg, ${COMIC_YELLOW} 0%, #dea22e 100%)`,
    borderColor: COMIC_RED,
    shadowColor: 'rgba(77, 22, 18, 0.35)',
    glowColor: 'rgba(255, 221, 104, 0.28)',
    textShadowStroke: COMIC_RED,
    textMidStroke: '#fff1c7',
    textTopStroke: COMIC_RED,
    textFill: COMIC_YELLOW,
    backClip: 'block',
    frontClip: 'block',
    pattern: 'none',
    rotation: -2.8,
    panelRotation: -2.8,
    panelBorder: `7px solid ${COMIC_RED}`,
    insetShadow: 'inset 0 -7px 0 rgba(100, 34, 25, 0.16)',
  },
  'comic-underline': {
    family: 'comic',
    style: 'comic',
    backGradient: `linear-gradient(135deg, #fff0a4 0%, ${COMIC_YELLOW} 100%)`,
    frontGradient: `linear-gradient(135deg, ${COMIC_CREAM} 0%, #ffe79a 100%)`,
    panelGradient: `linear-gradient(180deg, ${COMIC_CREAM} 0%, #fff0b5 100%)`,
    borderColor: COMIC_RED,
    shadowColor: 'rgba(80, 27, 22, 0.26)',
    glowColor: 'rgba(255, 230, 124, 0.36)',
    textShadowStroke: COMIC_RED,
    textMidStroke: COMIC_RED,
    textTopStroke: '#fff7e0',
    textFill: '#fffdf4',
    backClip: 'block',
    frontClip: 'block',
    pattern: 'none',
    rotation: 0,
    panelRotation: 0,
    panelBorder: `7px solid ${COMIC_RED}`,
    insetShadow: 'inset 0 -8px 0 rgba(223, 163, 48, 0.2)',
  },
  'comic-circle': {
    family: 'comic',
    style: 'comic',
    backGradient: `linear-gradient(135deg, ${COMIC_YELLOW} 0%, #ffdf61 100%)`,
    frontGradient: `linear-gradient(135deg, #ffe27a 0%, ${COMIC_YELLOW} 100%)`,
    panelGradient: `linear-gradient(180deg, ${COMIC_YELLOW} 0%, #dca12c 100%)`,
    borderColor: COMIC_RED,
    shadowColor: 'rgba(80, 28, 22, 0.3)',
    glowColor: 'rgba(255, 222, 94, 0.4)',
    textShadowStroke: COMIC_RED,
    textMidStroke: '#fff1c8',
    textTopStroke: COMIC_RED,
    textFill: COMIC_YELLOW,
    backClip: 'paper',
    frontClip: 'paper',
    pattern: 'none',
    rotation: -1.8,
    panelRotation: -1.8,
    panelBorder: `8px solid ${COMIC_RED}`,
    insetShadow: 'inset 0 -8px 0 rgba(103, 34, 26, 0.14)',
  },
  'comic-warning': {
    family: 'comic',
    style: 'comic',
    backGradient: `linear-gradient(135deg, #fff4b6 0%, ${COMIC_YELLOW} 100%)`,
    frontGradient: `linear-gradient(135deg, #ffe06a 0%, ${COMIC_YELLOW} 100%)`,
    panelGradient: `linear-gradient(180deg, #fff6d1 0%, #ffe294 100%)`,
    borderColor: COMIC_RED,
    shadowColor: 'rgba(76, 24, 19, 0.32)',
    glowColor: 'rgba(255, 220, 95, 0.42)',
    textShadowStroke: COMIC_RED,
    textMidStroke: COMIC_RED,
    textTopStroke: '#fff7e3',
    textFill: '#fffdf5',
    backClip: 'burst',
    frontClip: 'block',
    pattern: 'none',
    rotation: -2,
    panelRotation: -1.4,
    panelBorder: `8px solid ${COMIC_RED}`,
    insetShadow: 'inset 0 -8px 0 rgba(223, 161, 46, 0.22)',
  },
  'authority-red': {
    family: 'curated',
    style: 'curated',
    backGradient: 'linear-gradient(135deg, #ff1b17 0%, #b60000 100%)',
    frontGradient: 'linear-gradient(135deg, #fff200 0%, #ffc400 100%)',
    panelGradient: 'linear-gradient(180deg, #fffef1 0%, #fff6bf 100%)',
    borderColor: '#ff150c',
    shadowColor: 'rgba(140, 0, 0, 0.64)',
    glowColor: 'rgba(255, 0, 0, 0.48)',
    textShadowStroke: '#a80000',
    textMidStroke: '#ffe000',
    textTopStroke: '#ff120b',
    textFill: '#fffef4',
    backClip: 'burst',
    frontClip: 'burst',
    pattern: 'none',
    rotation: -5,
    panelRotation: -5,
    panelBorder: '0',
    insetShadow: 'none',
  },
  'reliable-orange': {
    family: 'curated',
    style: 'curated',
    backGradient: 'linear-gradient(135deg, #ffe95b 0%, #ffa800 100%)',
    frontGradient: 'linear-gradient(135deg, #ffffff 0%, #fff9e6 100%)',
    panelGradient: 'linear-gradient(180deg, #fffefa 0%, #fff1c5 100%)',
    borderColor: '#ffffff',
    shadowColor: 'rgba(255, 137, 0, 0.55)',
    glowColor: 'rgba(255, 196, 0, 0.34)',
    textShadowStroke: '#ffb100',
    textMidStroke: '#ffffff',
    textTopStroke: '#ff6a00',
    textFill: '#ff6a00',
    backClip: 'paper',
    frontClip: 'paper',
    pattern: 'none',
    rotation: -1,
    panelRotation: -1,
    panelBorder: '0',
    insetShadow: 'none',
  },
  'highlight-gold': {
    family: 'curated',
    style: 'curated',
    backGradient: 'linear-gradient(135deg, #ffe500 0%, #ffb000 100%)',
    frontGradient: 'linear-gradient(135deg, #fff8aa 0%, #ffce20 100%)',
    panelGradient: 'linear-gradient(180deg, #ffef4c 0%, #ffb61b 100%)',
    borderColor: '#ff8a21',
    shadowColor: 'rgba(255, 185, 0, 0.52)',
    glowColor: 'rgba(255, 220, 38, 0.5)',
    textShadowStroke: '#ffd400',
    textMidStroke: '#ffffff',
    textTopStroke: '#ff8a21',
    textFill: '#ffe23b',
    backClip: 'paper',
    frontClip: 'paper',
    pattern: 'none',
    rotation: -1,
    panelRotation: -1,
    panelBorder: '0',
    insetShadow: 'none',
  },
  'keypoint-yellow': {
    family: 'curated',
    style: 'curated',
    backGradient: 'linear-gradient(135deg, #fff000 0%, #ffcc00 100%)',
    frontGradient: 'linear-gradient(135deg, #fff566 0%, #ffd62c 100%)',
    panelGradient: 'linear-gradient(180deg, #ffef26 0%, #f6ba16 100%)',
    borderColor: '#f23a20',
    shadowColor: 'rgba(255, 145, 0, 0.5)',
    glowColor: 'rgba(255, 232, 0, 0.46)',
    textShadowStroke: '#ffe100',
    textMidStroke: '#f03d20',
    textTopStroke: '#f03d20',
    textFill: '#ffffff',
    backClip: 'paper',
    frontClip: 'paper',
    pattern: 'none',
    rotation: -1,
    panelRotation: -1,
    panelBorder: '0',
    insetShadow: 'none',
  },
  'keypoint-pink': {
    family: 'curated',
    style: 'curated',
    backGradient: 'linear-gradient(135deg, #ff86ad 0%, #e76790 100%)',
    frontGradient: 'linear-gradient(135deg, #ffffff 0%, #fff3f7 100%)',
    panelGradient: 'linear-gradient(180deg, #fff7e6 0%, #fff2df 100%)',
    borderColor: '#f08aaa',
    shadowColor: 'rgba(143, 72, 92, 0.4)',
    glowColor: 'rgba(255, 143, 179, 0.34)',
    textShadowStroke: '#46332d',
    textMidStroke: '#ffffff',
    textTopStroke: '#f08aaa',
    textFill: '#fff7e6',
    backClip: 'paper',
    frontClip: 'paper',
    pattern: 'none',
    rotation: -1.5,
    panelRotation: -1.5,
    panelBorder: '0',
    insetShadow: 'none',
  },
};

const fitFontSize = (text: string, variant: EffectVariant) => {
  const length = Array.from(text).length;
  const isComic = isGenericStickerVariant(variant) && GENERIC_TEMPLATE_PRESETS[variant].style === 'comic';
  const isCurated = isGenericStickerVariant(variant) && GENERIC_TEMPLATE_PRESETS[variant].style === 'curated';
  const base =
    variant === 'result-burst' ? 122 :
    variant === 'cause-alert' ? 118 :
    variant === 'damaged-function' ? 126 :
    variant === 'authority-red' ? 190 :
    variant === 'highlight-gold' ? 156 :
    variant === 'keypoint-yellow' ? 160 :
    isCurated ? 164 :
    isComic ? 126 :
    108;
  const size =
    length <= 6 ? base :
    length <= 9 ? base - 8 :
    length <= 13 ? base - 20 :
    length <= 17 ? base - 32 :
    base - 42;
  const maxTextWidth =
    variant === 'cause-alert' ? 760 :
    variant === 'result-burst' ? 820 :
    variant === 'damaged-function' ? 900 :
    variant === 'authority-red' ? 760 :
    variant === 'highlight-gold' ? 900 :
    variant === 'keypoint-yellow' ? 920 :
    isCurated ? 880 :
    isComic ? 790 :
    900;
  const fitted = Math.floor(maxTextWidth / Math.max(1, length * (isCurated ? 0.9 : 0.96)));
  return Math.max(72, Math.min(size, fitted));
};

const Rays: React.FC<{color: string; progress: number; count?: number}> = ({
  color,
  progress,
  count = 10,
}) => {
  return (
    <>
      {Array.from({length: count}).map((_, index) => {
        const angle = index * (360 / count) - 18;
        const distance = 280 + progress * 24;
        return (
          <div
            key={index}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: index % 2 === 0 ? 10 : 7,
              height: index % 2 === 0 ? 92 : 62,
              borderRadius: 999,
              backgroundColor: color,
              opacity: interpolate(progress, [0, 0.35, 1], [0, 1, 0.9]),
              transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-${distance}px)`,
              transformOrigin: '50% 50%',
            }}
          />
        );
      })}
    </>
  );
};

const Burst: React.FC<{progress: number}> = ({progress}) => {
  const scale = interpolate(progress, [0, 1], [0.78, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        width: 920,
        height: 230,
        backgroundColor: '#ffe600',
        clipPath:
          'polygon(0% 48%, 9% 32%, 6% 4%, 22% 25%, 27% 0%, 38% 27%, 48% 7%, 55% 30%, 68% 2%, 70% 31%, 88% 10%, 82% 39%, 100% 47%, 84% 58%, 92% 88%, 70% 70%, 66% 100%, 54% 73%, 43% 96%, 37% 72%, 22% 96%, 25% 66%, 4% 84%, 12% 58%)',
        filter: 'drop-shadow(0 8px 0 rgba(255, 123, 0, 0.65))',
        transform: `translate(-50%, -50%) scale(${scale}) rotate(-2deg)`,
      }}
    />
  );
};

const ComicStickerBurst: React.FC<{progress: number; variant: GenericEffectVariant}> = ({
  progress,
  variant,
}) => {
  const scale = interpolate(progress, [0, 1], [0.72, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = interpolate(progress, [0, 0.22, 1], [0, 1, 1]);
  const baseTransform = (rotation: number) =>
    `translate(-50%, -50%) scale(${scale}) rotate(${rotation}deg)`;
  const hasBurst = variant === 'comic-burst' || variant === 'comic-warning' || variant === 'comic-badge';
  const hasBox = variant === 'comic-box' || variant === 'comic-underline';
  const hasChat = variant === 'comic-chat';
  const hasCircle = variant === 'comic-circle';
  const hasTag = variant === 'comic-tag';
  const rotation =
    variant === 'comic-badge' ? -5 :
    variant === 'comic-burst' ? -3 :
    variant === 'comic-chat' ? -2 :
    variant === 'comic-tag' ? -4 :
    variant === 'comic-circle' ? -1 :
    variant === 'comic-warning' ? -2 :
    0;

  return (
    <>
      {hasBurst ? (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 930,
            height: 245,
            background: 'linear-gradient(135deg, #ffe071 0%, #f2bd38 54%, #d99a24 100%)',
            clipPath:
              'polygon(0% 48%, 8% 38%, 4% 16%, 20% 27%, 26% 4%, 38% 26%, 48% 8%, 57% 28%, 70% 5%, 73% 31%, 90% 14%, 84% 40%, 100% 50%, 84% 59%, 91% 86%, 71% 70%, 66% 97%, 54% 74%, 43% 96%, 38% 73%, 22% 91%, 26% 67%, 5% 82%, 13% 59%)',
            opacity,
            filter: `drop-shadow(0 10px 0 rgba(117, 39, 31, 0.28)) drop-shadow(0 0 18px rgba(255, 232, 120, 0.42))`,
            transform: baseTransform(rotation),
          }}
        />
      ) : null}
      {hasBox ? (
        <>
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 875,
              height: variant === 'comic-underline' ? 150 : 172,
              borderRadius: variant === 'comic-underline' ? 10 : 22,
              background: variant === 'comic-underline' ? COMIC_CREAM : 'linear-gradient(180deg, #fff6ce, #ffeaa3)',
              border: `8px solid ${COMIC_RED}`,
              opacity,
              boxShadow: '0 9px 0 rgba(117, 39, 31, 0.24), inset 0 -9px 0 rgba(221, 160, 45, 0.2)',
              transform: baseTransform(rotation),
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: variant === 'comic-underline' ? '68%' : '50%',
              width: 900,
              height: variant === 'comic-underline' ? 16 : 188,
              borderBottom: variant === 'comic-underline' ? `10px solid ${COMIC_RED}` : undefined,
              borderLeft: variant === 'comic-box' ? `6px solid ${COMIC_RED}` : undefined,
              borderRight: variant === 'comic-box' ? `6px solid ${COMIC_RED}` : undefined,
              opacity: opacity * 0.9,
              transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
            }}
          />
        </>
      ) : null}
      {hasChat ? (
        <>
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 860,
              height: 178,
              borderRadius: '38px 42px 36px 42px',
              background: 'linear-gradient(180deg, #fff7d3, #ffe89c)',
              border: `8px solid ${COMIC_RED}`,
              opacity,
              boxShadow: '0 10px 0 rgba(118, 42, 31, 0.22)',
              transform: baseTransform(rotation),
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '21%',
              top: '76%',
              width: 96,
              height: 64,
              background: '#ffeaa0',
              borderLeft: `8px solid ${COMIC_RED}`,
              borderBottom: `8px solid ${COMIC_RED}`,
              opacity,
              transform: `translate(-50%, -50%) rotate(16deg) skewX(-18deg) scale(${scale})`,
            }}
          />
        </>
      ) : null}
      {hasCircle ? (
        <>
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 850,
              height: 176,
              borderRadius: 999,
              background: 'linear-gradient(180deg, #ffd75e, #f2bd38)',
              border: `8px solid ${COMIC_RED}`,
              opacity,
              boxShadow: '0 10px 0 rgba(117, 39, 31, 0.22)',
              transform: baseTransform(rotation),
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 782,
              height: 120,
              borderRadius: 999,
              border: `5px solid ${COMIC_RED}`,
              opacity: opacity * 0.9,
              transform: baseTransform(rotation),
            }}
          />
        </>
      ) : null}
      {hasTag ? (
        <>
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 900,
              height: 172,
              background: `linear-gradient(180deg, ${COMIC_RED}, #6b1c17)`,
              clipPath: 'polygon(0% 14%, 94% 0%, 100% 84%, 5% 100%)',
              opacity,
              filter: 'drop-shadow(0 10px 0 rgba(84, 28, 22, 0.25))',
              transform: baseTransform(rotation),
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 848,
              height: 124,
              background: `linear-gradient(180deg, ${COMIC_YELLOW}, #dfa62d)`,
              clipPath: 'polygon(0% 15%, 94% 0%, 100% 84%, 5% 100%)',
              opacity,
              transform: baseTransform(rotation),
            }}
          />
        </>
      ) : null}
      {variant === 'comic-badge' ? (
        <>
          <div
            style={{
              position: 'absolute',
              left: 112,
              top: 30,
              width: 56,
              height: 92,
              borderRight: `8px solid ${COMIC_RED}`,
              borderTop: `8px solid ${COMIC_RED}`,
              opacity,
              transform: `rotate(-18deg) scale(${scale})`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              right: 110,
              bottom: 32,
              width: 54,
              height: 82,
              borderLeft: `8px solid ${COMIC_RED}`,
              borderBottom: `8px solid ${COMIC_RED}`,
              opacity,
              transform: `rotate(-18deg) scale(${scale})`,
            }}
          />
        </>
      ) : null}
      {variant === 'comic-warning' ? (
        <>
          <div
            style={{
              position: 'absolute',
              left: 24,
              top: '50%',
              transform: `translateY(-50%) rotate(-4deg) scale(${scale})`,
              width: 132,
              height: 120,
              background: COMIC_RED,
              clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
              opacity,
              filter: 'drop-shadow(0 7px 0 rgba(96, 30, 22, 0.25))',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 55,
              top: '50%',
              transform: `translateY(-46%) scale(${scale})`,
              color: '#fff8d6',
              fontFamily: 'Arial Black, Arial, sans-serif',
              fontSize: 82,
              fontWeight: 900,
              opacity,
            }}
          >
            !
          </div>
        </>
      ) : null}
      {variant === 'comic-burst' ? (
        <>
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <div
              key={index}
              style={{
                position: 'absolute',
                left: index % 2 === 0 ? 88 + index * 122 : 788 - index * 88,
                top: index % 2 === 0 ? 42 : 174,
                width: 64,
                height: 8,
                borderRadius: 999,
                backgroundColor: COMIC_RED,
                opacity: opacity * 0.9,
                transform: `rotate(${index % 2 === 0 ? -45 : 35}deg) scale(${scale})`,
              }}
            />
          ))}
        </>
      ) : null}
    </>
  );
};

const Sparkle: React.FC<{
  left: number | string;
  top: number | string;
  color: string;
  size?: number;
  progress: number;
}> = ({left, top, color, size = 52, progress}) => (
  <div
    style={{
      position: 'absolute',
      left,
      top,
      width: size,
      height: size,
      opacity: interpolate(progress, [0, 0.3, 1], [0, 1, 1]),
      transform: `translate(-50%, -50%) scale(${interpolate(progress, [0, 1], [0.7, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })})`,
    }}
  >
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: 0,
        width: size * 0.2,
        height: size,
        borderRadius: 999,
        background: color,
        transform: 'translateX(-50%)',
      }}
    />
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: '50%',
        width: size,
        height: size * 0.2,
        borderRadius: 999,
        background: color,
        transform: 'translateY(-50%)',
      }}
    />
    <div
      style={{
        position: 'absolute',
        inset: size * 0.18,
        borderRadius: 999,
        background: '#ffffff',
        opacity: 0.65,
      }}
    />
  </div>
);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const SideBars: React.FC<{
  side: 'left' | 'right';
  colorA: string;
  colorB?: string;
  progress: number;
  panelWidth: number;
}> = ({side, colorA, colorB = colorA, progress, panelWidth}) => {
  const scale = interpolate(progress, [0, 1], [0.72, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const x = clamp(side === 'left' ? 530 - panelWidth / 2 - 72 : 530 + panelWidth / 2 + 72, 54, 1006);
  const rotate = side === 'left' ? -74 : 74;
  return (
    <>
      {[0, 1].map((index) => (
        <div
          key={`${side}-${index}`}
          style={{
            position: 'absolute',
            left: x,
            top: index === 0 ? 86 : 183,
            width: 92,
            height: 34,
            borderRadius: 2,
            background: index === 0 ? colorA : colorB,
            opacity: interpolate(progress, [0, 0.24, 1], [0, 1, 1]),
            transform: `translate(-50%, -50%) rotate(${rotate + (index === 0 ? -8 : 8)}deg) scale(${scale})`,
            filter: 'drop-shadow(0 5px 0 rgba(0, 0, 0, 0.12))',
          }}
        />
      ))}
    </>
  );
};

const CuratedStickerBurst: React.FC<{
  progress: number;
  variant: GenericEffectVariant;
  text?: string;
  fontSize?: number;
}> = ({
  progress,
  variant,
  text = '',
  fontSize = 146,
}) => {
  const scale = interpolate(progress, [0, 1], [0.7, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = interpolate(progress, [0, 0.2, 1], [0, 1, 1]);
  const charCount = Math.max(1, Array.from(text).length);
  const estimatedTextWidth = charCount * fontSize * (
    variant === 'authority-red' ? 0.98 :
    variant === 'highlight-gold' ? 0.96 :
    variant === 'keypoint-yellow' ? 0.94 :
    0.94
  );
  const panelPadding =
    variant === 'authority-red' ? 170 :
    variant === 'reliable-orange' ? 430 :
    variant === 'highlight-gold' ? 250 :
    variant === 'keypoint-yellow' ? 380 :
    230;
  const panelMax =
    variant === 'reliable-orange' ? 1160 :
    variant === 'highlight-gold' ? 1120 :
    variant === 'keypoint-yellow' ? 1140 :
    1020;
  const panelMin =
    variant === 'authority-red' ? 620 :
    variant === 'reliable-orange' ? 760 :
    variant === 'highlight-gold' ? 760 :
    variant === 'keypoint-yellow' ? 760 :
    620;
  const panelWidth = clamp(estimatedTextWidth + panelPadding, panelMin, panelMax);
  const innerPanelWidth = clamp(panelWidth - 74, 540, panelMax - 60);
  const leftMarkX = clamp(530 - panelWidth / 2 - 92, 24, 150);
  const rightMarkX = clamp(530 + panelWidth / 2 + 92, 910, 1036);
  const leftAccentX = clamp(530 - panelWidth / 2 - 44, 42, 190);
  const rightAccentX = clamp(530 + panelWidth / 2 + 44, 870, 1018);

  if (variant === 'authority-red') {
    return (
      <>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: panelWidth,
            height: 220,
            borderRadius: 90,
            opacity: opacity * 0.88,
            background: 'radial-gradient(ellipse at center, rgba(255, 0, 0, 0.5), transparent 68%)',
            filter: 'blur(10px)',
            transform: `translate(-50%, -50%) scale(${scale}) rotate(-4deg)`,
          }}
        />
        {[
          {left: leftMarkX, top: 126, angle: -25},
          {left: rightMarkX, top: 126, angle: 16},
        ].map((mark) => (
          <div
            key={`${mark.left}-${mark.angle}`}
            style={{
              position: 'absolute',
              left: mark.left,
              top: mark.top,
              width: 104,
              height: 188,
              opacity,
              zIndex: 4,
              transform: `translate(-50%, -50%) rotate(${mark.angle}deg) scale(${scale})`,
              filter: 'drop-shadow(0 8px 0 #a40000) drop-shadow(0 0 14px rgba(255, 30, 20, 0.72))',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 26,
                top: 4,
                width: 50,
                height: 118,
                borderRadius: 8,
                background: 'linear-gradient(180deg, #ff2926 0%, #f0000b 100%)',
                border: '6px solid #cf0000',
                boxShadow: 'inset 9px 8px 0 rgba(255,255,255,0.28)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: 21,
                top: 132,
                width: 64,
                height: 64,
                borderRadius: 999,
                background: '#ff1717',
                border: '6px solid #cf0000',
                boxShadow: 'inset 8px 8px 0 rgba(255,255,255,0.18)',
              }}
            />
          </div>
        ))}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '57%',
            width: panelWidth * 0.82,
            height: 38,
            borderRadius: 999,
            background: 'rgba(120, 0, 0, 0.28)',
            opacity,
            transform: `translate(-50%, -50%) rotate(-5deg) scale(${scale})`,
            filter: 'blur(8px)',
          }}
        />
      </>
    );
  }

  if (variant === 'reliable-orange') {
    return (
      <>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '56%',
            width: innerPanelWidth,
            height: 126,
            borderRadius: 34,
            opacity,
            background: '#ffe85a',
            transform: `translate(-50%, -50%) rotate(-2deg) scale(${scale})`,
            filter: 'drop-shadow(12px 13px 0 #ff9c00)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '48%',
            width: panelWidth,
            height: 150,
            borderRadius: 44,
            opacity,
            background: '#ffffff',
            transform: `translate(-50%, -50%) rotate(-1deg) scale(${scale})`,
            filter: 'drop-shadow(9px 10px 0 #ffc400)',
          }}
        />
        <SideBars side="left" colorA="#fff24d" colorB="#ffbd20" progress={progress} panelWidth={panelWidth} />
        <SideBars side="right" colorA="#fff24d" colorB="#ffbd20" progress={progress} panelWidth={panelWidth} />
        <Sparkle left={leftAccentX} top={42} color="#ffba00" size={54} progress={progress} />
        <Sparkle left={rightAccentX} top={226} color="#ff9d00" size={44} progress={progress} />
      </>
    );
  }

  if (variant === 'highlight-gold') {
    return (
      <>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '53%',
            width: panelWidth,
            height: 178,
            borderRadius: 62,
            opacity: opacity * 0.96,
            background: 'linear-gradient(180deg, #fff7a6 0%, #ffdc21 48%, #ffb400 100%)',
            transform: `translate(-50%, -50%) rotate(-1deg) scale(${scale})`,
            filter: 'drop-shadow(0 10px 0 #f6b900) drop-shadow(0 0 18px rgba(255, 218, 0, 0.55))',
            clipPath:
              'polygon(3% 21%, 8% 13%, 16% 15%, 23% 8%, 31% 13%, 39% 7%, 48% 12%, 57% 8%, 66% 14%, 75% 8%, 84% 14%, 94% 12%, 98% 24%, 96% 82%, 88% 91%, 78% 88%, 68% 96%, 57% 90%, 48% 95%, 38% 89%, 28% 94%, 18% 88%, 7% 91%, 2% 78%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: panelWidth - 44,
            height: 150,
            borderRadius: 54,
            opacity: opacity * 0.98,
            border: '13px solid #ffffff',
            boxShadow: '0 0 0 5px #c9eef5, inset 0 -9px 0 rgba(255, 157, 30, 0.28)',
            transform: `translate(-50%, -50%) rotate(-1deg) scale(${scale})`,
          }}
        />
        {[0, 1, 2, 3, 4, 5, 6].map((index) => (
          <Sparkle
            key={`highlight-sparkle-${index}`}
            left={index % 2 === 0 ? clamp(96 + index * 118, 54, 1006) : clamp(930 - index * 78, 54, 1006)}
            top={index % 2 === 0 ? 34 + (index % 3) * 38 : 196 + (index % 2) * 24}
            color="#ffe500"
            size={index % 2 === 0 ? 24 : 18}
            progress={progress}
          />
        ))}
      </>
    );
  }

  if (variant === 'keypoint-yellow') {
    return (
      <>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: panelWidth,
            height: 178,
            borderRadius: 36,
            opacity,
            background:
              'radial-gradient(circle at 20% 35%, rgba(255,255,255,0.22), transparent 28%), linear-gradient(180deg, #ffed22 0%, #ffd52a 54%, #f3b71a 100%)',
            transform: `translate(-50%, -50%) rotate(-1deg) scale(${scale})`,
            filter: 'drop-shadow(0 8px 0 rgba(255, 147, 0, 0.55)) drop-shadow(0 0 16px rgba(255, 224, 0, 0.45))',
            clipPath:
              'polygon(2% 22%, 7% 12%, 17% 16%, 23% 7%, 34% 12%, 43% 6%, 52% 14%, 62% 7%, 73% 15%, 83% 9%, 93% 15%, 98% 29%, 96% 82%, 87% 94%, 76% 90%, 66% 96%, 55% 91%, 45% 96%, 34% 89%, 23% 95%, 13% 88%, 4% 92%, 0% 76%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '77%',
            width: panelWidth * 0.86,
            height: 32,
            borderRadius: '60% 40% 70% 30%',
            opacity,
            background: 'linear-gradient(90deg, #ff1610 0%, #ff7b00 42%, #ffb000 100%)',
            transform: `translate(-50%, -50%) rotate(-2deg) scale(${scale})`,
            filter: 'drop-shadow(0 7px 0 rgba(105, 32, 0, 0.24))',
          }}
        />
        <Sparkle left={clamp(530 - panelWidth / 2 + 38, 84, 976)} top={24} color="#ff5b23" size={66} progress={progress} />
      </>
    );
  }

  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: panelWidth,
          height: 170,
          borderRadius: 72,
          opacity,
          background: '#ef84a4',
          transform: `translate(-50%, -50%) rotate(-1.5deg) scale(${scale})`,
          filter: 'drop-shadow(0 10px 0 rgba(123, 76, 88, 0.28))',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: innerPanelWidth,
          height: 128,
          borderRadius: 58,
          opacity,
          background: '#ffffff',
          transform: `translate(-50%, -50%) rotate(-1.5deg) scale(${scale})`,
        }}
      />
      <SideBars side="left" colorA="#fff03e" colorB="#ff8fb1" progress={progress} panelWidth={panelWidth} />
      <SideBars side="right" colorA="#fff03e" colorB="#ff8fb1" progress={progress} panelWidth={panelWidth} />
      <Sparkle left={leftAccentX} top={58} color="#ff86a8" size={46} progress={progress} />
      <Sparkle left={rightAccentX} top={210} color="#ffd900" size={44} progress={progress} />
    </>
  );
};

const StickerBurst: React.FC<{
  progress: number;
  variant: EffectVariant;
  text?: string;
  fontSize?: number;
}> = ({progress, variant, text, fontSize}) => {
  if (!isGenericStickerVariant(variant)) {
    return null;
  }
  const preset = GENERIC_TEMPLATE_PRESETS[variant];
  if (preset.style === 'curated') {
    return <CuratedStickerBurst progress={progress} variant={variant} text={text} fontSize={fontSize} />;
  }
  if (preset.style === 'comic') {
    return <ComicStickerBurst progress={progress} variant={variant} />;
  }
  const scale = interpolate(progress, [0, 1], [0.72, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const highlightWidth = variant === 'yellow-paper' || variant === 'blue-sky' ? 744 : 780;
  const panelWidth = variant === 'yellow-shadow' || variant === 'blue-block' || variant === 'red-banner' ? 800 : 812;
  const panelRadius = variant === 'yellow-paper' || variant === 'blue-sky' ? 28 : 38;
  const shellClip = CLIP_PATHS[preset.backClip];
  const frontClip = CLIP_PATHS[preset.frontClip];
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: 940,
          height: 250,
          background: preset.backGradient,
          clipPath: shellClip,
          filter: `drop-shadow(0 16px 0 ${preset.shadowColor})`,
          opacity: interpolate(progress, [0, 0.2, 1], [0, 0.9, 0.9]),
          transform: `translate(-50%, -50%) scale(${scale * 1.02}) rotate(${preset.rotation}deg)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: 900,
          height: 230,
          background: preset.frontGradient,
          clipPath: frontClip,
          filter: `drop-shadow(0 10px 0 ${preset.shadowColor})`,
          opacity: interpolate(progress, [0, 0.25, 1], [0, 1, 1]),
          transform: `translate(-50%, -50%) scale(${scale}) rotate(${preset.rotation}deg)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: 900,
          height: 230,
          clipPath: frontClip,
          opacity: interpolate(progress, [0, 0.25, 1], [0, 0.72, 0.72]),
          transform: `translate(-50%, -50%) scale(${scale}) rotate(${preset.rotation}deg)`,
          ...patternStyle(preset.pattern, preset.family),
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: panelWidth,
          height: 136,
          borderRadius: panelRadius,
          background: preset.panelGradient,
          border: preset.panelBorder,
          boxShadow: preset.insetShadow,
          opacity: interpolate(progress, [0, 0.25, 1], [0, 0.96, 0.96]),
          transform: `translate(-50%, -50%) scale(${scale}) rotate(${preset.panelRotation}deg)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: highlightWidth,
          height: 56,
          borderRadius: 999,
          background: 'linear-gradient(180deg, rgba(255,255,255,0.86), rgba(255,255,255,0))',
          opacity: interpolate(progress, [0, 0.3, 1], [0, 0.82, 0.82]),
          transform: `translate(-50%, -42px) scale(${scale}) rotate(${preset.panelRotation}deg)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: 860,
          height: 184,
          borderRadius: 48,
          border: `5px solid ${preset.borderColor}`,
          opacity: interpolate(progress, [0, 0.25, 1], [0, 0.5, 0.5]),
          transform: `translate(-50%, -50%) scale(${scale * 1.03}) rotate(${preset.rotation}deg)`,
          boxShadow: `0 0 30px ${preset.glowColor}`,
        }}
      />
    </>
  );
};

const WarningTriangle: React.FC<{progress: number}> = ({progress}) => {
  const scale = interpolate(progress, [0, 1], [0.75, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div
      style={{
        position: 'absolute',
        left: 40,
        top: '50%',
        width: 150,
        height: 134,
        transform: `translateY(-50%) scale(${scale}) rotate(-3deg)`,
        filter: 'drop-shadow(0 10px 0 rgba(88, 0, 0, 0.75))',
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(180deg, #ff6464 0%, #d90416 88%)',
          clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
          borderRadius: 20,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 12,
          background: 'linear-gradient(180deg, #fff3ef 0%, #ffe1d7 100%)',
          clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
          opacity: 0.96,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 24,
          background: 'linear-gradient(180deg, #ff4b4b 0%, #db0014 100%)',
          clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 62,
          transform: 'translate(-50%, -50%)',
          color: '#fff8da',
          fontFamily: 'SourceHanSerifCNBold, serif',
          fontSize: 80,
          lineHeight: 1,
          textShadow: '0 4px 0 #a8000f',
        }}
      >
        !
      </div>
    </div>
  );
};

const LayeredText: React.FC<{
  text: string;
  fontSize: number;
  variant: EffectVariant;
}> = ({text, fontSize, variant}) => {
  const isCause = variant === 'cause-alert';
  const isResult = variant === 'result-burst';
  const genericPreset = isGenericStickerVariant(variant) ? GENERIC_TEMPLATE_PRESETS[variant] : null;
  const isSticker = Boolean(genericPreset);
  const isComic = genericPreset?.style === 'comic';
  const isAuthority = variant === 'authority-red';
  const isReliable = variant === 'reliable-orange';
  const isHighlight = variant === 'highlight-gold';
  const isKeypointYellow = variant === 'keypoint-yellow';
  const isKeypoint = variant === 'keypoint-pink';
  const shadowStroke =
    isCause ? '#680006' :
    isResult ? '#ff9d00' :
    isAuthority ? '#a90000' :
    isHighlight ? '#ffd400' :
    isKeypointYellow ? '#ffe100' :
    isReliable ? '#ffffff' :
    isKeypoint ? '#f08aaa' :
    isComic ? '#651d18' :
    genericPreset ? genericPreset.textShadowStroke :
    '#111111';
  const midStroke =
    isCause ? '#df0017' :
    isResult ? '#f14a00' :
    isAuthority ? '#ffe600' :
    isHighlight ? '#ffffff' :
    isKeypointYellow ? '#f03d20' :
    isReliable ? '#ffffff' :
    isKeypoint ? '#ffffff' :
    isComic ? COMIC_CREAM :
    genericPreset ? genericPreset.textMidStroke :
    '#ffdf2e';
  const topStroke =
    isCause ? '#ffd9d2' :
    isResult ? '#fff3b0' :
    isAuthority ? '#ff160d' :
    isHighlight ? '#ff8a21' :
    isKeypointYellow ? '#f03d20' :
    isReliable ? '#ff6a00' :
    isKeypoint ? '#46322c' :
    isComic ? COMIC_RED :
    genericPreset ? genericPreset.textTopStroke :
    '#ffffff';
  const fill =
    isCause ? '#fff7ec' :
    isAuthority ? '#fffef5' :
    isHighlight ? '#ffe23b' :
    isKeypointYellow ? '#ffffff' :
    isReliable ? '#ff6a00' :
    isKeypoint ? '#fff7e8' :
    isComic ? '#b92c24' :
    genericPreset ? genericPreset.textFill :
    '#fff8e8';
  const stroke1 =
    isHighlight ? 44 :
    isKeypointYellow ? 42 :
    isAuthority ? 34 :
    isReliable ? 34 :
    isKeypoint ? 32 :
    isComic ? 22 :
    isSticker ? 28 :
    26;
  const stroke2 =
    isHighlight ? 32 :
    isKeypointYellow ? 26 :
    isAuthority ? 23 :
    isReliable ? 24 :
    isKeypoint ? 21 :
    isComic ? 12 :
    isSticker ? 17 :
    16;
  const stroke3 =
    isHighlight ? 16 :
    isKeypointYellow ? 12 :
    isAuthority ? 10 :
    isReliable ? 7 :
    isKeypoint ? 7 :
    isComic ? 4 :
    isSticker ? 5 :
    6;
  const textShadow =
    isAuthority ? '8px 8px 0 #a80000, 0 0 18px rgba(255, 0, 0, 0.55)' :
    isHighlight ? '0 6px 0 #fff589, 0 10px 0 rgba(40, 26, 9, 0.35)' :
    isKeypointYellow ? '0 7px 0 #e02a13, 0 10px 0 rgba(83, 24, 0, 0.28)' :
    isReliable ? '9px 8px 0 #ff9e00' :
    isKeypoint ? '0 7px 0 #ef89a8' :
    isComic ? '0 5px 0 rgba(255, 247, 207, 0.9), 0 8px 0 rgba(84, 28, 22, 0.2)' :
    isSticker ? '0 6px 0 rgba(0, 0, 0, 0.16)' :
    undefined;
  const skew =
    isAuthority ? 'skewX(-8deg)' :
    isReliable ? 'skewX(-3deg)' :
    isHighlight ? 'skewX(-2deg)' :
    isKeypointYellow ? 'skewX(-2deg)' :
    isKeypoint ? 'skewX(-2deg)' :
    undefined;
  const innerStroke =
    isHighlight ? '#281b13' :
    isKeypointYellow ? '#f03d20' :
    null;
  const innerStrokeWidth =
    isHighlight ? 5 :
    isKeypointYellow ? 5 :
    0;
  const fillGradient =
    isHighlight ? 'linear-gradient(180deg, #fff37a 0%, #ffd923 42%, #f7a914 100%)' :
    null;

  return (
    <div style={{position: 'relative', display: 'inline-block', transform: skew}}>
      <span
        style={{
          fontFamily: 'SourceHanSerifCNBold, serif',
          fontSize,
          lineHeight: 1.02,
          whiteSpace: 'nowrap',
          color: fill,
          WebkitTextStroke: `${stroke1}px ${shadowStroke}`,
          paintOrder: 'stroke fill',
          textShadow,
        }}
      >
        {text}
      </span>
      <span
        style={{
          position: 'absolute',
          inset: 0,
          fontFamily: 'SourceHanSerifCNBold, serif',
          fontSize,
          lineHeight: 1.02,
          whiteSpace: 'nowrap',
          color: fill,
          WebkitTextStroke: `${stroke2}px ${midStroke}`,
          paintOrder: 'stroke fill',
        }}
      >
        {text}
      </span>
      <span
        style={{
          position: 'absolute',
          inset: 0,
          fontFamily: 'SourceHanSerifCNBold, serif',
          fontSize,
          lineHeight: 1.02,
          whiteSpace: 'nowrap',
          color: fill,
          WebkitTextStroke: `${stroke3}px ${topStroke}`,
          paintOrder: 'stroke fill',
        }}
      >
        {text}
      </span>
      {innerStroke ? (
        <span
          style={{
            position: 'absolute',
            inset: 0,
            fontFamily: 'SourceHanSerifCNBold, serif',
            fontSize,
            lineHeight: 1.02,
            whiteSpace: 'nowrap',
            color: fillGradient ? 'transparent' : fill,
            background: fillGradient ?? undefined,
            WebkitBackgroundClip: fillGradient ? 'text' : undefined,
            WebkitTextStroke: `${innerStrokeWidth}px ${innerStroke}`,
            paintOrder: 'stroke fill',
          }}
        >
          {text}
        </span>
      ) : null}
    </div>
  );
};

const NO_SPLIT_PHRASES = [
  '胰岛素抵抗',
  '自身胰岛功能',
  '胰岛功能',
  '受损胰岛功能',
  '受损的胰岛功能',
  '受损胰岛和胰岛素抵抗',
  '看看胰岛还有没有功能',
  '看胰岛还有没有功能',
  '看看胰岛有没有功能',
  '看胰岛有没有功能',
  '胰岛还有没有功能',
  '胰岛有没有功能',
  '还有没有功能',
  '有没有功能',
  '还能不能重新干活',
  '会不会自己干活',
  '还会不会自己干活',
  '胰岛还会不会自己干活',
  '自己干活',
  '是不是一直没接上',
  '一直没接上',
  '胰岛有没有劲',
  '看胰岛有没有劲',
  '有没有劲接住',
  '还有没有恢复机会',
  '没有恢复机会',
  '胰岛还有没有劲',
  '看看胰岛还有没有劲',
  '还有没有劲',
  '还能不能接上',
  '糖尿病中医医生胡天宝',
  '中医医生胡天宝',
  '基层老中医传承工作室',
  '基层老中醫传承工作室',
  '老中医传承工作室',
  '老中醫传承工作室',
  '相关方向获批专利',
  '方向获批专利',
  '获批专利',
  '二二年我们科研出的',
  '我们科研出的',
  '科研出的',
  '这样的糖友',
  '不少这样的糖友',
  '见过不少',
  '见过',
  '身体自己调糖的劲',
  '调糖的劲',
  '专攻糖尿病这个领域',
  '专攻糖尿病',
  '专攻',
  '3+3工程',
  '3加3工程',
  '三加三工程',
  '不管',
  '不是',
  '不要',
  '不能',
  '不会',
  '不敢',
  '不够',
  '不稳',
  '不高',
  '不忌口',
  '没管',
  '没有',
  '没底',
  '没劲',
  '别只',
  '先别',
  '也别',
  '千万别',
  '自己',
  '乱改',
  '乱减',
  '乱加',
  '乱停',
  '停药',
  '加药',
  '减药',
  '换药',
  '吃药',
  '药方',
  '打针',
  '减针',
  '多打',
  '少打',
  '三加三',
  '3加3',
  '3+3',
  '血糖',
  '糖化',
  '空腹',
  '饭前',
  '饭后',
  '糖友',
  '二糖',
  '二型',
  '老糖友',
  '刚发现',
  '先看看',
  '你要先看看',
  '看看',
  '看看胰岛',
  '先看看胰岛',
  '很多人',
  '很多糖友',
  '有些糖友',
  '这样的糖友',
  '越来越',
  '一直',
  '更明显',
  '真该',
  '听一下',
  '名老中医',
  '名老中醫',
  '特聘名中医',
  '特聘名中醫',
];

const BAD_LINE_ENDINGS = [
  '不',
  '没',
  '别',
  '先',
  '也',
  '还',
  '都',
  '再',
  '又',
  '越',
  '被',
  '让',
  '把',
  '只',
  '有没有',
  '还有没有',
  '能不能',
  '是不是',
  '看看',
  '发明',
  '专',
];

const BAD_LINE_STARTS = [
  '管',
  '功能',
  '抵抗',
  '医生',
  '醫生',
  '劲',
  '接上',
  '干活',
  '结果',
  '原因',
  '问题',
  '专利',
  '传承',
  '攻',
  '工程',
  '建设',
];

const safeCenterSplit = (text: string) => {
  if (text.length <= 8) {
    return [text];
  }
  const ranges: Array<{start: number; end: number}> = [];
  for (const phrase of NO_SPLIT_PHRASES) {
    let pos = text.indexOf(phrase);
    while (pos >= 0) {
      ranges.push({start: pos, end: pos + phrase.length});
      pos = text.indexOf(phrase, pos + 1);
    }
  }
  const insideProtected = (index: number) =>
    ranges.some((range) => index > range.start && index < range.end);
  const middle = Math.ceil(text.length / 2);
  const candidates: Array<{score: number; index: number}> = [];
  for (let index = 2; index < text.length - 1; index++) {
    if (insideProtected(index)) {
      continue;
    }
    const left = text.slice(0, index).trim();
    const right = text.slice(index).trim();
    if (!left || !right) {
      continue;
    }
    let score = Math.abs(index - middle) * 2 + Math.abs(left.length - right.length);
    if (BAD_LINE_ENDINGS.some((term) => left.endsWith(term))) {
      score += 260;
    }
    if (BAD_LINE_STARTS.some((term) => right.startsWith(term))) {
      score += 220;
    }
    if (left.length <= 3 || right.length <= 3) {
      score += 40;
    }
    candidates.push({score, index});
  }
  if (candidates.length === 0) {
    return [text];
  }
  const split = candidates.sort((a, b) => a.score - b.score)[0].index;
  return [text.slice(0, split).trim(), text.slice(split).trim()].filter(Boolean);
};

const damageLines = (text: string) => {
  const chars = Array.from(text);
  if (text.includes('胰岛功能')) {
    const index = text.indexOf('胰岛功能');
    const first = text.slice(0, index).trim();
    const second = text.slice(index).trim();
    if (first && first.length <= 8) {
      return [first, second].filter(Boolean);
    }
    return safeCenterSplit(text);
  }
  if (chars.length <= 8) {
    return [text];
  }
  return safeCenterSplit(text);
};

const DamageText: React.FC<{text: string; progress: number}> = ({text, progress}) => {
  const lines = damageLines(text);
  const maxLine = Math.max(...lines.map((line) => Array.from(line).length));
  const fontSize = maxLine <= 6 ? 134 : maxLine <= 9 ? 118 : maxLine <= 12 ? 102 : 88;
  const skew = interpolate(progress, [0, 1], [-8, -2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        transform: `translate(-50%, -50%) skewX(${skew}deg)`,
        textAlign: 'center',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: 910,
          height: lines.length > 1 ? 250 : 150,
          transform: 'translate(-50%, -50%) rotate(-2deg)',
          background: 'linear-gradient(180deg, rgba(0,0,0,0.88), rgba(0,0,0,0.28))',
          clipPath: 'polygon(3% 8%, 100% 0%, 96% 92%, 0% 100%)',
          filter: 'blur(0.2px)',
        }}
      />
      {lines.map((line, index) => (
        <div
          key={line}
          style={{
            position: 'relative',
            height: fontSize * 0.98,
            marginTop: index === 0 ? 0 : 4,
          }}
        >
          <span
            style={{
              fontFamily: 'SourceHanSerifCNBold, serif',
              fontSize,
              lineHeight: 0.96,
              whiteSpace: 'nowrap',
              color: '#ff312e',
              WebkitTextStroke: '24px #060606',
              paintOrder: 'stroke fill',
            }}
          >
            {line}
          </span>
          <span
            style={{
              position: 'absolute',
              inset: 0,
              fontFamily: 'SourceHanSerifCNBold, serif',
              fontSize,
              lineHeight: 0.96,
              whiteSpace: 'nowrap',
              color: '#ff312e',
              WebkitTextStroke: '12px #ff241e',
              paintOrder: 'stroke fill',
            }}
          >
            {line}
          </span>
          <span
            style={{
              position: 'absolute',
              inset: 0,
              fontFamily: 'SourceHanSerifCNBold, serif',
              fontSize,
              lineHeight: 0.96,
              whiteSpace: 'nowrap',
              background: 'linear-gradient(180deg, #ff5349 0%, #ffffff 58%, #ff302b 100%)',
              WebkitBackgroundClip: 'text',
              color: 'transparent',
              WebkitTextStroke: '3px #0a0a0a',
              paintOrder: 'stroke fill',
              textShadow: '0 7px 0 #090909',
            }}
          >
            {line}
          </span>
        </div>
      ))}
    </div>
  );
};

const imageSource = (source: string) => {
  if (source.startsWith('http://') || source.startsWith('https://') || source.startsWith('data:')) {
    return source;
  }
  return staticFile(source.startsWith('/') ? source.slice(1) : source);
};

const ImageExhibit: React.FC<{event: ImageExhibitEvent}> = ({event}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const duration = Math.max(1, event.endFrame - event.startFrame);
  const pop = spring({
    frame,
    fps,
    config: {damping: 15, stiffness: 160, mass: 0.8},
  });
  const enter = interpolate(pop, [0, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exit = interpolate(frame, [duration - 8, duration], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const x = event.x ?? 210;
  const y = event.y ?? 980;
  const width = event.width ?? 660;
  const height = event.height ?? 372;
  const isPatent = event.kind === 'patent';
  const isPageFlip = event.animation === 'page-flip';
  const translateX = interpolate(enter, [0, 1], [isPageFlip ? -170 : -760, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const rotateY = isPageFlip
    ? interpolate(enter, [0, 1], [-78, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const rotateZ = isPageFlip
    ? interpolate(enter, [0, 1], [-7, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const scale = interpolate(enter, [0, 1], [0.94, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width,
          height,
          opacity: exit,
          transform: `translateX(${translateX}px) perspective(900px) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) scale(${scale})`,
          transformOrigin: 'left center',
          overflow: 'hidden',
          borderRadius: isPatent ? 0 : 8,
          backgroundColor: 'transparent',
          filter: 'drop-shadow(0 14px 24px rgba(0, 0, 0, 0.36))',
        }}
      >
        <Img
          src={imageSource(event.source)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            display: 'block',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

const FlowerKeyword: React.FC<{event: EffectEvent}> = ({event}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const duration = Math.max(1, event.endFrame - event.startFrame);
  const variant = event.variant ?? 'reliable-orange';
  const pop = spring({
    frame,
    fps,
    config: {damping: 12, stiffness: 190, mass: 0.72},
  });
  const exit = interpolate(frame, [duration - 10, duration], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const settle = interpolate(pop, [0, 1], [0.74, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const wobble = Math.sin(frame * 0.16) * (variant === 'result-burst' ? 0.9 : 0.38);
  const breathe = 1 + Math.sin(frame * 0.11) * 0.01;
  const progress = Math.min(1, frame / 12);
  const fontSize = fitFontSize(event.text, variant);
  const isCause = variant === 'cause-alert';
  const isResult = variant === 'result-burst';
  const isDamage = variant === 'damaged-function';
  const isSticker = isGenericStickerVariant(variant);
  const isCuratedSticker = isSticker && GENERIC_TEMPLATE_PRESETS[variant].style === 'curated';

  return (
    <AbsoluteFill>
      <style>{FONT_FACE}</style>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 1365,
          width: 1060,
          height: 260,
          transform: `translate(-50%, -50%) scale(${settle * breathe}) rotate(${wobble}deg)`,
          opacity: exit,
        }}
      >
        {isDamage ? <Rays color="#050505" progress={progress} count={10} /> : null}
        {isSticker ? <StickerBurst progress={progress} variant={variant} text={event.text} fontSize={fontSize} /> : null}
        {isSticker && !isCuratedSticker ? <Rays color="#fff6ca" progress={progress} count={8} /> : null}
        {isResult ? <Burst progress={progress} /> : null}
        {isCause ? <Rays color="#ffffff" progress={progress} count={12} /> : null}
        {isCause ? <WarningTriangle progress={progress} /> : null}
        {isResult ? <Rays color="#fff4a6" progress={progress} count={10} /> : null}
        {isDamage ? <DamageText text={event.text} progress={progress} /> : null}
        {!isDamage ? (
        <div
          style={{
            position: 'absolute',
            left: isCause ? 182 : '50%',
            top: '50%',
            transform: isCause ? 'translateY(-50%)' : 'translate(-50%, -50%) rotate(-2deg)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          {isResult ? (
            <span
              style={{
                fontFamily: 'SourceHanSerifCNBold, serif',
                fontSize: fontSize + 18,
                color: '#ff4a00',
                WebkitTextStroke: '7px #ffe600',
                paintOrder: 'stroke fill',
                textShadow: '0 5px 0 #d21b00',
              }}
            >
              !
            </span>
          ) : null}
          <LayeredText text={event.text} fontSize={fontSize} variant={variant} />
          {isResult ? (
            <span
              style={{
                fontFamily: 'SourceHanSerifCNBold, serif',
                fontSize: fontSize + 18,
                color: '#ff4a00',
                WebkitTextStroke: '7px #ffe600',
                paintOrder: 'stroke fill',
                textShadow: '0 5px 0 #d21b00',
              }}
            >
              !
            </span>
          ) : null}
        </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

export const CaptionEffects: React.FC<CaptionEffectsProps> = ({events, imageEvents = []}) => {
  return (
    <AbsoluteFill style={{backgroundColor: 'transparent'}}>
      {imageEvents.map((event, index) => (
        <Sequence
          key={`${event.kind}-${event.source}-${index}`}
          from={event.startFrame}
          durationInFrames={Math.max(1, event.endFrame - event.startFrame)}
        >
          <ImageExhibit event={event} />
        </Sequence>
      ))}
      {events.map((event, index) => (
        <Sequence
          key={`${event.text}-${index}`}
          from={event.startFrame}
          durationInFrames={Math.max(1, event.endFrame - event.startFrame)}
        >
          <FlowerKeyword event={event} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const FlowerTemplateSheet: React.FC<{text?: string}> = ({text = '糖化一会儿高'}) => {
  const variants = GENERIC_FLOWER_VARIANTS;
  const rows = Math.ceil(variants.length / 4);
  return (
    <AbsoluteFill style={{backgroundColor: '#171717'}}>
      <style>{FONT_FACE}</style>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gridTemplateRows: `repeat(${rows}, 1fr)`,
          width: '100%',
          height: '100%',
          padding: 54,
          gap: 34,
        }}
      >
        {variants.map((variant) => (
          <div
            key={variant}
            style={{
              position: 'relative',
              overflow: 'hidden',
              borderRadius: 24,
              background: 'linear-gradient(180deg, #303030, #242424)',
              boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.06)',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 24,
                top: 22,
                zIndex: 5,
                color: '#d9d9d9',
                fontFamily: 'Arial, sans-serif',
                fontSize: 26,
                fontWeight: 700,
              }}
            >
              {variant}
            </div>
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '52%',
                width: 1060,
                height: 280,
                transform: 'translate(-50%, -50%) scale(0.54)',
              }}
            >
              <StickerBurst progress={1} variant={variant} text={text} fontSize={fitFontSize(text, variant)} />
              <Rays color="#fff6ca" progress={1} count={8} />
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-50%, -50%) rotate(-2deg)',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <LayeredText text={text} fontSize={fitFontSize(text, variant)} variant={variant} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const ComicTemplateSheet: React.FC<{text?: string}> = ({text = ''}) => {
  const variants = COMIC_FLOWER_VARIANTS;
  const sampleText: Record<(typeof COMIC_FLOWER_VARIANTS)[number], string> = {
    'reliable-orange': '靠谱',
    'keypoint-yellow': '划重点',
  };
  const rows = Math.ceil(variants.length / 2);
  return (
    <AbsoluteFill style={{backgroundColor: '#101010'}}>
      <style>{FONT_FACE}</style>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.08), transparent 58%)',
        }}
      />
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gridTemplateRows: `repeat(${rows}, 1fr)`,
          width: '100%',
          height: '100%',
          padding: '58px 62px',
          gap: 34,
        }}
      >
        {variants.map((variant) => (
          <div
            key={variant}
            style={{
              position: 'relative',
              overflow: 'hidden',
              borderRadius: 20,
              background: 'rgba(0, 0, 0, 0.78)',
              boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.08)',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 26,
                top: 20,
                zIndex: 5,
                color: 'rgba(255,255,255,0.64)',
                fontFamily: 'Arial, sans-serif',
                fontSize: 24,
                fontWeight: 800,
              }}
            >
              {variant}
            </div>
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '54%',
                width: 1180,
                height: 280,
                transform: 'translate(-50%, -50%) scale(0.68)',
              }}
            >
              <StickerBurst
                progress={1}
                variant={variant}
                text={text || sampleText[variant]}
                fontSize={fitFontSize(text || sampleText[variant], variant)}
              />
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-50%, -50%) rotate(-2deg)',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <LayeredText
                  text={text || sampleText[variant]}
                  fontSize={fitFontSize(text || sampleText[variant], variant)}
                  variant={variant}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
