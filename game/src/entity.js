// entity.js — 「住客」AI：不在光锥与视线内时移动，被手电照住僵直，速度随玩家理智下降而提升
import { TILE } from './config.js';
import { isWalkable } from './world.js';
export function createResident(x, y) {
  return { x, y, frozenMs: 0, active: false, exposure: 0 };
}
export function residentSpeed(sanity) { return 26 + (100 - sanity) * 0.55; } // px/s，理智越低它越快
export function updateResident(res, player, dt, litAmount, minute) {
  if (minute < 40) { res.active = false; return; }
  res.active = true;
  const dx = player.x - res.x, dy = player.y - res.y;
  const dist = Math.hypot(dx, dy) || 1;
  if (litAmount > 0.45) { res.frozenMs += dt * 1000; res.exposure += dt; return; } // 被照住：僵直
  res.exposure = Math.max(0, res.exposure - dt * 2);
  const speed = residentSpeed(player.sanity);
  const nx = res.x + (dx / dist) * speed * dt;
  const ny = res.y + (dy / dist) * speed * dt;
  if (isWalkable(Math.floor(nx / TILE), Math.floor(res.y / TILE))) res.x = nx;
  if (isWalkable(Math.floor(res.x / TILE), Math.floor(ny / TILE))) res.y = ny;
}
export function residentDistance(res, player) { return Math.hypot(player.x - res.x, player.y - res.y); }
// 光照驱散：持续照住可暂时驱散住客（嫁接自停尸房草稿的曝光机制，按距离衰减）
export function residentBanished(res) { return res.exposure > 1.8; } // Grok 评审调参：持续照住 1.8 秒驱散（其建议区间 1.6–2.4）
