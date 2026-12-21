// main.js — 游戏循环：时钟推进、巡逻差事、守则变字、理智/电量、三结局
import { TILE, VIEW_W, VIEW_H, PLAYER_SPEED, BATTERY_DRAIN_PER_SEC, SANITY_REGEN_IN_OFFICE, MINUTES_PER_SECOND, NIGHT_END_MIN, SHOT_SEED } from './config.js';
import { createRng } from './random.js';
import { isWalkable, roomAt, PICKUPS } from './world.js';
import { buildRuleWall, applyMutations } from './rules.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createResident, updateResident, residentDistance, residentBanished } from './entity.js';
import { drawWorld, drawStartScreen, drawEndScreen, residentLitAmount } from './render.js';
import { parseShotRequest, setupShotScene } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W; canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();
const shot = parseShotRequest(location.search);

function newGame(seed) {
  const rng = createRng(seed);
  return {
    rng, timeMs: 0, minute: 0, phase: 'start', camX: 0, camY: 0,
    player: { x: 96, y: 96, angle: 0, sanity: 100, battery: 100, lightOn: true },
    resident: createResident(760, 96),
    wall: buildRuleWall(rng),
    pickups: PICKUPS.map((p) => ({ ...p, taken: false })),
    showRules: false, taskText: '差事：先去值班室看清守则墙', hintText: 'WASD 移动 · 鼠标照向 · E 互动',
    task: null, taskDoneCount: 0, nameCallAt: 70 + rng() * 20, ending: null, endingTitle: '', endingLines: [],
    incenseLitUntil: 30, hiddenTriggered: false,
  };
}
let game = newGame(shot ? shot.seed * 1000 + 7 : SHOT_SEED);
if (shot) setupShotScene(game, shot);

const HOURLY_TASKS = [
  { at: 60, id: 'cold-check', text: '差事：核对冷柜区柜号（去冷柜区按 E）', room: 'cold' },
  { at: 120, id: 'incense', text: '差事：去灵堂上香（去灵堂按 E）', room: 'hall' },
  { at: 180, id: 'ledger-check', text: '差事：检查登记簿（去登记处按 E，别念出声）', room: 'registry' },
  { at: 240, id: 'cremation', text: '差事：检查焚化间炉温（去焚化间按 E）', room: 'cremation' },
  { at: 300, id: 'cold-check-2', text: '差事：再核对一次冷柜区柜号', room: 'cold' },
];
function currentRoom(g) { return roomAt(g.player.x, g.player.y, TILE); }

function endGame(g, ending, title, lines) { g.phase = 'end'; g.ending = ending; g.endingTitle = title; g.endingLines = lines; }

function update(dt) {
  const g = game, p = g.player;
  g.timeMs += dt * 1000;
  if (g.phase === 'start') { if (input.state.anyKey) { g.phase = 'play'; audio.unlock(); } return; }
  if (g.phase === 'end') { if (input.state.anyKey && !shot) { game = newGame(SHOT_SEED + Math.floor(g.timeMs)); } return; }
  // 时钟
  g.minute += dt * MINUTES_PER_SECOND;
  if (g.minute >= NIGHT_END_MIN) { endGame(g, 'dawn', '活着下班', ['06:00。交班的人敲了三下门，是活人。', `你完成了 ${g.taskDoneCount} 项差事，划掉了墙上的假守则。`, '你把手电放回值班桌，决定明天辞职。']); return; }
  applyMutations(g.wall, g.minute);
  // 移动与碰撞
  const mv = input.moveVector();
  if (mv.moving) {
    const nx = p.x + mv.x * PLAYER_SPEED * dt, ny = p.y + mv.y * PLAYER_SPEED * dt;
    if (isWalkable(Math.floor(nx / TILE), Math.floor(p.y / TILE))) p.x = nx;
    if (isWalkable(Math.floor(p.x / TILE), Math.floor(ny / TILE))) p.y = ny;
    g.showRules = false;
  }
  const sx = input.state.mouseX + g.camX, sy = input.state.mouseY + g.camY;
  p.angle = Math.atan2(sy - p.y, sx - p.x);
  if (input.consume('toggleLight')) p.lightOn = !p.lightOn;
  // 资源
  if (p.lightOn && p.battery > 0) p.battery = Math.max(0, p.battery - BATTERY_DRAIN_PER_SEC * dt);
  const room = currentRoom(g);
  const inOffice = room && room.id === 'office';
  if (inOffice) { p.sanity = Math.min(100, p.sanity + SANITY_REGEN_IN_OFFICE * dt); g.showRules = true; }
  // 差事
  if (!g.task) { const next = HOURLY_TASKS.find((t) => g.minute >= t.at && !t.done); if (next) { g.task = next; g.taskText = next.text; } }
  if (input.consume('interact')) {
    audio.unlock();
    if (g.task && room && room.id === g.task.room) {
      if (g.task.id === 'ledger-check') {
        // 隐藏结局线：登记簿上多出的名字——互动即视为念出声（守则第四条）
        const ledgerFake = g.wall.find((r) => r.id === 'ledger');
        if (ledgerFake && ledgerFake.mutated && !ledgerFake.crossedOut) {
          endGame(g, 'hidden', '你留下来陪它们', ['登记簿最后一页，多出的名字被你念出了声。', '冷柜区的灯，全灭了。', '从今晚起，夜班守则为你而写。']); return;
        }
      }
      if (g.task.id === 'incense') { g.incenseLitUntil = g.minute + 65; audio.lightIncense(); }
      g.task.done = true; g.task = null; g.taskDoneCount++; g.taskText = '差事完成。回值班室歇口气，看一眼守则墙。'; p.sanity = Math.min(100, p.sanity + 6);
    }
    for (const pk of g.pickups) {
      if (!pk.taken && Math.hypot(pk.x * TILE + 16 - p.x, pk.y * TILE + 16 - p.y) < 30) {
        pk.taken = true; audio.pickup();
        if (pk.kind === 'battery') p.battery = 100; else p.sanity = Math.min(100, p.sanity + 12);
      }
    }
  }
  // 划掉假守则（在值班室看墙时）
  if (input.consume('crossOut') && g.showRules) {
    const fake = [...g.wall].reverse().find((r) => r.mutated && !r.crossedOut);
    if (fake) { fake.crossedOut = true; p.sanity = Math.min(100, p.sanity + 10); audio.tearPaper(); g.hintText = '划掉了一条假守则，理智恢复'; }
  }
  // 守则事件：远处叫名（不回应则平安；久留告别厅则掉理智）
  if (g.minute >= g.nameCallAt && !g.nameCallDone) {
    g.nameCallDone = true; audio.distantNameCall(); g.hintText = '告别厅方向，有人叫你的名字——别回应，别回头';
  }
  if (room && room.id === 'farewell' && g.minute > 65 && g.minute < 110) p.sanity -= dt * 2.4;
  // 凌晨三点到四点离开值班室：违反真守则，住客加速逼近
  const stayRule = g.wall.find((r) => r.id === 'stay-office');
  if (g.minute >= 180 && g.minute < 240 && !inOffice && stayRule && !stayRule.mutated) p.sanity -= dt * 3.0;
  // 香灭太久
  if (g.minute > 120 && g.minute > g.incenseLitUntil + 10) p.sanity -= dt * 1.6;
  // 住客
  const lit = residentLitAmount(g, g.resident);
  updateResident(g.resident, p, dt, lit, g.minute);
  if (residentBanished(g.resident)) { g.resident.x = 900; g.resident.y = 400; g.resident.exposure = 0; p.sanity = Math.min(100, p.sanity + 4); g.hintText = '手电照散了它——暂时安全'; }
  const dist = residentDistance(g.resident, p);
  if (g.resident.active) {
    if (dist < 26) { endGame(g, 'taken', '你留下来陪它们', ['它站在你面前，像等了你一整夜。', '手电滚落在地，光柱里只剩空荡的长廊。']); return; }
    if (dist < 130) p.sanity -= dt * (6 + (1 - dist / 130) * 14); // 靠近耗理智（Grok 分层公式）
    if (lit > 0.3) p.sanity -= dt * 3.0; // 注视它也耗理智
    if (!p.lightOn) p.sanity -= dt * 2.2; // 黑暗中更不安
    if (!p.lightOn && g.task) p.sanity -= dt * 1.2; // Gemini 评审建议：差事在身又关灯，电量与理智的取舍更尖锐
    audio.setHeartbeat(dist / 320, g.timeMs);
  }
  if (p.sanity <= 0) { endGame(g, 'mad', '你留下来陪它们', ['理智归零时，你听见自己在告别厅里叫自己的名字。', '你决定留下来，陪它们值完每一个夜班。']); return; }
  document.getElementById('status').textContent = `夜班 ${Math.floor(g.minute / 60)}点 理智${Math.ceil(p.sanity)} 电量${Math.ceil(p.battery)}`;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) update(dt); else if (game.phase === 'play') { game.timeMs += dt * 1000; }
  if (game.phase === 'start') drawStartScreen(ctx, game);
  else if (game.phase === 'end') drawEndScreen(ctx, game);
  else drawWorld(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
