// config.js — 夜班守则的常量：画布、时钟、资源与配色（冷蓝灰 + 警示红）
export const VIEW_W = 960;
export const VIEW_H = 540;
export const TILE = 32;
export const NIGHT_START_MIN = 0;        // 00:00 上班
export const NIGHT_END_MIN = 360;        // 06:00 交班
export const MINUTES_PER_SECOND = 2.2;   // 游戏时钟流速
export const PLAYER_SPEED = 118;         // px / s
export const SANITY_MAX = 100;
export const BATTERY_MAX = 100;
export const BATTERY_DRAIN_PER_SEC = 1.15;
export const SANITY_REGEN_IN_OFFICE = 3.2;
export const FLASHLIGHT_HALF_ANGLE = 0.62;
export const COLORS = {
  floor: '#1a2029', floorAlt: '#161c25', wall: '#05070a', wallEdge: '#2b3646',
  accent: '#8fb6c9', danger: '#c93a3a', paper: '#d8d2bd', paperDim: '#8f8a76',
  player: '#cfe3ec', resident: '#0b0d10',
};
export const SHOT_SEED = 20261221;
