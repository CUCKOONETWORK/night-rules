// rules.js — 本作灵魂：守则库、变字时间表、真假判定
// 真守则违反会招来「住客」；假守则照做同样危险，识破后按 X 划掉可恢复理智。
export const TRUE_RULES = [
  { id: 'name-call', text: '听见告别厅有人叫你的名字，不要回应，也不要回头。', trigger: 'nameCall' },
  { id: 'cold-lights', text: '冷柜区的灯坏了两盏。第三盏也灭时，立刻回值班室。', trigger: 'coldLights' },
  { id: 'incense', text: '每整点去灵堂上一次香。香灭超过十分钟，住客会醒。', trigger: 'incense' },
  { id: 'ledger', text: '登记簿上多出的名字，不要念出声，不要登记。', trigger: 'ledger' },
  { id: 'mirror', text: '长廊尽头的镜子蒙着布。布掉了，不要照，绕过去。', trigger: 'mirror' },
  { id: 'knock', text: '冷柜里传出敲击声是热胀冷缩，不要打开柜门确认。', trigger: 'knock' },
  { id: 'phone', text: '值班电话只在整点响。其它时间响起，不要接。', trigger: 'phone' },
  { id: 'footsteps', text: '身后有脚步声时不要停下，走进最近的亮处再回头。', trigger: 'footsteps' },
  { id: 'shift', text: '交班的人会敲三下门。敲两下或四下，都不要开门。', trigger: 'shift' },
  { id: 'stay-office', text: '凌晨三点到四点，不要离开值班室。', trigger: 'stayOffice' },
];
// 假守则：变字后的版本（红字、错字、与监控矛盾），照做 = 主动招怪
export const FAKE_VARIANTS = {
  'name-call': '听见告别厅有人叫你的名字，要大声答应，让它知道你听见了。',
  'incense': '每整点去灵堂上一次香。香灭了也设关系，住客睡得很沉。',
  'ledger': '登记簿上多出的名字，要念出声并登记入册，这是规矩。',
  'cold-lights': '冷柜区的灯全灭时，留在原地等它自己亮起来，不要乱跑。',
  'stay-office': '凌晨三点到四点，不要留在值班室，去长廊透透气。',
};
// 变字时间表（游戏分钟）：夜越深，变字的守则越多
export const MUTATION_SCHEDULE = [
  { atMinute: 65, ruleId: 'name-call' },
  { atMinute: 135, ruleId: 'incense' },
  { atMinute: 190, ruleId: 'cold-lights' },
  { atMinute: 245, ruleId: 'ledger' },
  { atMinute: 305, ruleId: 'stay-office' },
];
export function buildRuleWall(rng) {
  return TRUE_RULES.map((r) => ({ ...r, mutated: false, crossedOut: false, fakeText: FAKE_VARIANTS[r.id] || null }));
}
export function applyMutations(wall, minute) {
  const changed = [];
  for (const m of MUTATION_SCHEDULE) {
    const rule = wall.find((r) => r.id === m.ruleId);
    if (rule && minute >= m.atMinute && !rule.mutated && !rule.crossedOut) { rule.mutated = true; changed.push(rule); }
  }
  return changed;
}
export function displayedRuleText(rule) { return rule.mutated && !rule.crossedOut ? rule.fakeText : rule.text; }
export function isRuleTrustworthy(rule) { return !rule.mutated || rule.crossedOut; }
// 识破线索：假守则带有错字或与事实矛盾，玩家近看守则墙时能察觉
export function mutationClue(rule) {
  if (!rule.mutated || rule.crossedOut) return '';
  if (rule.id === 'incense') return '（这条有个错字，而且字迹是红的）';
  if (rule.id === 'ledger') return '（红字。和上一条真守则正好相反）';
  return '（字迹发红，笔画比其它守则新）';
}
