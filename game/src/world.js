// world.js — 殡仪馆平面图：值班室 / 告别厅 / 冷柜区 / 灵堂 / 焚化间 / 长廊
// 图例: # 墙 . 地板 D 门口 o 值班室地板
export const MAP_ROWS = [
  '####################################',
  '#ooooo#........#..........#........#',
  '#ooooo#........#..........#........#',
  '#oooooD........D..........D........#',
  '#ooooo#........#..........#........#',
  '###D#####D########D##########D######',
  '#..................................#',
  '#..................................#',
  '######D##########D##########D#######',
  '#........#..........#..........#...#',
  '#........#..........#..........#...#',
  '#........D..........D..........D...#',
  '#........#..........#..........#...#',
  '#........#..........#..........#...#',
  '####################################',
];
export const MAP_W = MAP_ROWS[0].length;
export const MAP_H = MAP_ROWS.length;
export const ROOMS = [
  { id: 'office', name: '值班室', x: 1, y: 1, w: 5, h: 4 },
  { id: 'farewell', name: '告别厅', x: 7, y: 1, w: 8, h: 4 },
  { id: 'cold', name: '冷柜区', x: 16, y: 1, w: 10, h: 4 },
  { id: 'hall', name: '灵堂', x: 27, y: 1, w: 8, h: 4 },
  { id: 'corridor', name: '长廊', x: 1, y: 6, w: 34, h: 2 },
  { id: 'registry', name: '登记处', x: 1, y: 9, w: 8, h: 5 },
  { id: 'storage', name: '配电间', x: 10, y: 9, w: 10, h: 5 },
  { id: 'cremation', name: '焚化间', x: 21, y: 9, w: 10, h: 5 },
  { id: 'exit', name: '后门', x: 32, y: 9, w: 3, h: 5 },
];
export function tileAt(tx, ty) {
  if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) return '#';
  return MAP_ROWS[ty][tx];
}
export function isWalkable(tx, ty) { const t = tileAt(tx, ty); return t !== '#'; }
export function roomAt(px, py, tile) {
  const tx = Math.floor(px / tile), ty = Math.floor(py / tile);
  return ROOMS.find((r) => tx >= r.x && tx < r.x + r.w && ty >= r.y && ty < r.y + r.h) || null;
}
// 每间房的生活痕迹：截图与巡逻时能看见的家具剪影
export const PROPS = [
  { room: 'office', label: '守则墙', x: 2, y: 1 }, { room: 'office', label: '值班桌', x: 4, y: 3 },
  { room: 'farewell', label: '空椅排', x: 9, y: 2 }, { room: 'farewell', label: '花圈', x: 13, y: 2 },
  { room: 'cold', label: '冷柜 1-6 号', x: 18, y: 1 }, { room: 'cold', label: '冷柜 7-12 号', x: 23, y: 1 },
  { room: 'hall', label: '供桌', x: 30, y: 2 }, { room: 'hall', label: '长明灯', x: 33, y: 3 },
  { room: 'registry', label: '登记簿', x: 3, y: 10 }, { room: 'storage', label: '电池柜', x: 12, y: 10 },
  { room: 'cremation', label: '焚化炉', x: 25, y: 10 }, { room: 'exit', label: '后门', x: 33, y: 11 },
];
export const PICKUPS = [
  { kind: 'battery', room: 'storage', x: 12, y: 12 }, { kind: 'battery', room: 'office', x: 2, y: 4 },
  { kind: 'incense', room: 'hall', x: 30, y: 3 }, { kind: 'incense', room: 'registry', x: 5, y: 12 },
];
