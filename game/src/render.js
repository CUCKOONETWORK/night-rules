// render.js — 画布渲染：房间剪影、手电光锥（距离衰减+闪烁）、守则墙、双资源 HUD
import { TILE, VIEW_W, VIEW_H, COLORS, FLASHLIGHT_HALF_ANGLE } from './config.js';
import { MAP_ROWS, MAP_W, MAP_H, PROPS } from './world.js';
import { displayedRuleText, mutationClue } from './rules.js';

export function drawWorld(ctx, game) {
  ctx.fillStyle = '#04060a'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const camX = clampCam(game.player.x - VIEW_W / 2, MAP_W * TILE - VIEW_W);
  const camY = clampCam(game.player.y - VIEW_H / 2, MAP_H * TILE - VIEW_H);
  game.camX = camX; game.camY = camY;
  for (let ty = 0; ty < MAP_H; ty++) for (let tx = 0; tx < MAP_W; tx++) {
    const t = MAP_ROWS[ty][tx], x = tx * TILE - camX, y = ty * TILE - camY;
    if (t === '#') { ctx.fillStyle = COLORS.wall; ctx.fillRect(x, y, TILE, TILE); ctx.fillStyle = COLORS.wallEdge; ctx.fillRect(x, y + TILE - 3, TILE, 3); }
    else { ctx.fillStyle = ((tx + ty) % 2 === 0) ? COLORS.floor : COLORS.floorAlt; ctx.fillRect(x, y, TILE, TILE); }
  }
  ctx.font = '11px sans-serif'; ctx.fillStyle = '#5d7186';
  for (const p of PROPS) ctx.fillText(p.label, p.x * TILE - camX + 2, p.y * TILE - camY + 14);
  for (const pk of game.pickups) if (!pk.taken) {
    ctx.fillStyle = pk.kind === 'battery' ? '#c9a227' : '#c93a3a';
    ctx.fillRect(pk.x * TILE - camX + 10, pk.y * TILE - camY + 10, 12, 12);
  }
  drawResident(ctx, game, camX, camY);
  drawPlayer(ctx, game, camX, camY);
  drawLighting(ctx, game, camX, camY);
  drawHud(ctx, game);
  if (game.showRules) drawRuleWall(ctx, game);
}
function clampCam(v, max) { return Math.max(0, Math.min(max, v)); }
export function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}
function drawPlayer(ctx, game, camX, camY) {
  const x = game.player.x - camX, y = game.player.y - camY;
  ctx.fillStyle = COLORS.player; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#22303c'; ctx.fillRect(x - 6, y + 2, 12, 6);
}
export function residentLitAmount(game, res) {
  if (!game.player.lightOn) return 0;
  const dx = res.x - game.player.x, dy = res.y - game.player.y;
  const dist = Math.hypot(dx, dy);
  const reach = flashlightReach(game.player.battery);
  if (dist > reach) return 0;
  let diff = Math.abs(angleDiff(Math.atan2(dy, dx), game.player.angle));
  if (diff > FLASHLIGHT_HALF_ANGLE) return 0;
  return (1 - dist / reach) * (1 - diff / FLASHLIGHT_HALF_ANGLE);
}
export function flashlightReach(battery) { return 235 * (0.65 + 0.35 * (battery / 100)); }
function drawResident(ctx, game, camX, camY) {
  const res = game.resident; if (!res.active) return;
  const lit = residentLitAmount(game, res);
  const x = res.x - camX, y = res.y - camY;
  ctx.globalAlpha = 0.35 + lit * 0.65;
  ctx.fillStyle = COLORS.resident;
  ctx.fillRect(x - 7, y - 16, 14, 26); ctx.beginPath(); ctx.arc(x, y - 20, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8e4d2'; ctx.fillRect(x - 3, y - 21, 2, 2); ctx.fillRect(x + 2, y - 21, 2, 2); // 半隐的眼睛
  ctx.globalAlpha = 1;
}
function drawLighting(ctx, game, camX, camY) {
  const px = game.player.x - camX, py = game.player.y - camY;
  const dark = ctx.createRadialGradient(px, py, 30, px, py, 620);
  dark.addColorStop(0, 'rgba(2,3,6,0.06)'); dark.addColorStop(1, 'rgba(2,3,6,0.97)');
  ctx.fillStyle = dark; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (!game.player.lightOn || game.player.battery <= 0) return;
  const flicker = 0.92 + Math.sin(game.timeMs * 0.021) * 0.03 + (game.rng() - 0.5) * 0.05;
  const reach = flashlightReach(game.player.battery) * flicker;
  const grad = ctx.createRadialGradient(px, py, 8, px, py, reach);
  grad.addColorStop(0, 'rgba(210,228,238,0.34)'); grad.addColorStop(1, 'rgba(210,228,238,0)');
  ctx.save(); ctx.beginPath(); ctx.moveTo(px, py);
  ctx.arc(px, py, reach, game.player.angle - FLASHLIGHT_HALF_ANGLE, game.player.angle + FLASHLIGHT_HALF_ANGLE);
  ctx.closePath(); ctx.clip(); ctx.fillStyle = grad; ctx.fillRect(px - reach, py - reach, reach * 2, reach * 2); ctx.restore();
}
export function drawHud(ctx, game) {
  const p = game.player, mins = Math.floor(game.minute);
  const hh = String(Math.floor(mins / 60)).padStart(2, '0'), mm = String(mins % 60).padStart(2, '0');
  ctx.fillStyle = 'rgba(5,8,12,0.78)'; ctx.fillRect(12, 10, 330, 64);
  ctx.font = 'bold 17px sans-serif'; ctx.fillStyle = COLORS.accent;
  ctx.fillText(`夜班 ${hh}:${mm} / 06:00 交班`, 22, 34);
  ctx.font = '13px sans-serif'; ctx.fillStyle = '#d8d2bd';
  ctx.fillText(`理智 ${Math.ceil(p.sanity)}`, 22, 58); bar(ctx, 62, 48, 90, p.sanity, '#8fb6c9');
  ctx.fillText(`电量 ${Math.ceil(p.battery)}`, 168, 58); bar(ctx, 208, 48, 90, p.battery, '#c9a227');
  ctx.fillStyle = '#9fb2c1'; ctx.font = '13px sans-serif';
  ctx.fillText(game.taskText, 360, 34);
  ctx.fillText(game.hintText, 360, 58);
  if (p.sanity < 30) { ctx.fillStyle = `rgba(160,20,20,${0.10 + 0.06 * Math.sin(game.timeMs * 0.01)})`; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
}
function bar(ctx, x, y, w, v, color) { ctx.fillStyle = '#26303c'; ctx.fillRect(x, y, w, 10); ctx.fillStyle = color; ctx.fillRect(x, y, w * Math.max(0, v) / 100, 10); }
export function drawRuleWall(ctx, game) {
  ctx.fillStyle = 'rgba(4,6,10,0.92)'; ctx.fillRect(90, 36, 780, 468);
  ctx.strokeStyle = COLORS.wallEdge; ctx.strokeRect(90, 36, 780, 468);
  ctx.fillStyle = COLORS.paper; ctx.font = 'bold 20px sans-serif'; ctx.fillText('《夜班守则》— 墙上的字，每天都可能不一样', 120, 70);
  ctx.font = '14px sans-serif';
  game.wall.forEach((rule, i) => {
    const y = 104 + i * 38;
    const fake = rule.mutated && !rule.crossedOut;
    ctx.fillStyle = rule.crossedOut ? '#5d7186' : (fake ? COLORS.danger : COLORS.paper);
    const prefix = rule.crossedOut ? '✕ ' : `${i + 1}. `;
    ctx.fillText(prefix + displayedRuleText(rule), 120, y);
    if (rule.crossedOut) { ctx.strokeStyle = '#5d7186'; ctx.beginPath(); ctx.moveTo(118, y - 5); ctx.lineTo(760, y - 5); ctx.stroke(); }
    const clue = mutationClue(rule);
    if (clue) { ctx.fillStyle = '#c9a227'; ctx.font = '12px sans-serif'; ctx.fillText(clue + ' 按 X 划掉它', 130, y + 16); ctx.font = '14px sans-serif'; }
  });
  ctx.fillStyle = '#9fb2c1'; ctx.font = '13px sans-serif';
  ctx.fillText('回值班室看守则墙（自动打开）· X 划掉最新一条假守则 · 移动键关闭', 120, 486);
}
export function drawEndScreen(ctx, game) {
  ctx.fillStyle = game.ending === 'dawn' ? '#101820' : '#0a0508'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center'; ctx.fillStyle = game.ending === 'hidden' ? COLORS.danger : COLORS.paper;
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(game.endingTitle, VIEW_W / 2, 210);
  ctx.font = '17px sans-serif'; ctx.fillStyle = '#b9c6d0';
  for (let i = 0; i < game.endingLines.length; i++) ctx.fillText(game.endingLines[i], VIEW_W / 2, 262 + i * 30);
  if (game.ending === 'hidden') { ctx.fillStyle = COLORS.danger; ctx.font = '15px sans-serif'; ctx.fillText('守则墙上，新添了第十一条——写的是你。', VIEW_W / 2, 420); }
  ctx.fillStyle = '#8fb6c9'; ctx.font = '15px sans-serif'; ctx.fillText('按任意键重新值夜', VIEW_W / 2, 470);
  ctx.textAlign = 'left';
}
export function drawStartScreen(ctx, game) {
  ctx.fillStyle = '#070a0f'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center'; ctx.fillStyle = COLORS.paper; ctx.font = 'bold 40px sans-serif';
  ctx.fillText('夜 班 守 则', VIEW_W / 2, 170);
  ctx.font = '16px sans-serif'; ctx.fillStyle = '#9fb2c1';
  ctx.fillText('殡仪馆夜班保安 · 规则怪谈', VIEW_W / 2, 205);
  ctx.fillText('WASD 移动 · 鼠标照向 · E 互动 · F 手电 · 回值班室看守则墙，X 划掉假守则', VIEW_W / 2, 280);
  ctx.fillText('撑到 06:00 交班。但墙上的守则，会变字。', VIEW_W / 2, 312);
  ctx.fillStyle = COLORS.danger; ctx.fillText('照假守则做，会招来「住客」。', VIEW_W / 2, 344);
  ctx.fillStyle = COLORS.accent; ctx.fillText('按任意键开始值夜', VIEW_W / 2, 410);
  ctx.textAlign = 'left';
}
