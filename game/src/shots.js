// shots.js — 确定性截图场景：?shot=start|play|rules|end&seed=N，同一 seed 永远同一画面
export function parseShotRequest(locationSearch) {
  const q = new URLSearchParams(locationSearch);
  const shot = q.get('shot');
  if (!shot) return null;
  return { name: shot, seed: Number(q.get('seed') || 1) };
}
export function setupShotScene(game, shot) {
  if (shot.name === 'start') { game.phase = 'start'; return; }
  if (shot.name === 'play') {
    game.phase = 'play'; game.minute = 168; // 02:48，冷柜区巡逻
    game.player.x = 560; game.player.y = 84; game.player.angle = 0.5;
    game.player.sanity = 34; game.player.battery = 46;
    game.resident.active = true; game.resident.x = 690; game.resident.y = 118;
    game.taskText = '差事：核对冷柜区柜号（7-12 号）';
    game.hintText = '住客在光锥边缘——照住它，别让它靠近';
    return;
  }
  if (shot.name === 'rules') {
    game.phase = 'play'; game.minute = 150; game.showRules = true;
    game.player.x = 96; game.player.y = 96; game.player.sanity = 62; game.player.battery = 71;
    const ledger = game.wall.find((r) => r.id === 'ledger'); if (ledger) ledger.mutated = true;
    const incense = game.wall.find((r) => r.id === 'incense'); if (incense) incense.mutated = true;
    game.taskText = '守则墙：有两条守则的字迹变红了';
    return;
  }
  if (shot.name === 'end') {
    game.phase = 'end'; game.ending = 'hidden';
    game.endingTitle = '你留下来陪它们';
    game.endingLines = ['你念出了登记簿上多出的名字。', '长廊的灯一盏盏熄灭，脚步声停在你身后。', '天亮时，交班的人在守则墙前站了很久。'];
    return;
  }
  game.phase = 'start';
}
