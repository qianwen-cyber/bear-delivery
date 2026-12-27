// 到職訓練: ten lessons, one move each. A translucent instructor loops the move with the same physics as the player.
import * as THREE from 'three';
import { Player } from './player.js?v=89b15bb4';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export function lessons(C, touch) {
  const J = touch ? '飛索' : '空白鍵', E = touch ? '拉近' : 'E', S = touch ? '俯衝' : 'Shift', run = (i, p) => { i.x = 0; i.y = 1; };
  const ang = P => { const f = V(P.v.x, 0, P.v.z).normalize(), r = P.p.clone().sub(P.VA); return Math.atan2(r.dot(f), -r.y) * 57.3; };
  const swing = (i, p) => { run(i); if (p.st === 'ground') { i.jump = false; if (p.p.z > p._edge && p.t > .1) { p.press(); i.jump = true; } } else if (p.st === 'swing') i.jump = !(ang(p) > 43 && p.v.y > 2); else if (p.st === 'wall') p.press(); else i.jump = true; };
  return [
    { t: '看一看，走過去', d: touch ? '拖曳畫面轉視角，用左邊搖桿走路。鏡頭朝哪裡，往前就是哪裡。' : '滑鼠轉視角，W A S D 走路。鏡頭朝哪裡，W 就往哪裡走。', keys: touch ? [['搖桿', 1]] : [['W', 1]], alt: '走到前面發光的圓圈裡。', s: [C, 40, -314], mark: [C, 40, -298], bot: (i, p) => { i.x = 0; i.y = p.p.z < -298.5 ? 1 : 0; }, ok: P => P.st === 'ground' && Math.hypot(P.p.x - C, P.p.z + 298) < 3 },
    { t: '衝刺起跳', d: `先按住 ${S} 往前衝，快到邊緣時按一下${J}。有衝刺才跳得過去。`, keys: [[S, 1], [J, 0]], alt: `別太早跳。按住 ${S} 不放，跑到黃色邊緣再按${J}。`, s: [C, 40, -312], mark: [C, 40, -268], bot: (i, p) => { run(i); i.dive = p.st === 'ground'; if (p.st === 'ground' && p.p.z > -293 && p.p.z < -289) p.press(); if (p.p.z > -272) i.y = 0; }, ok: P => P.st === 'ground' && P.p.z > -279.5 && P.p.y > 39 },
    { t: '拋出飛索', d: `往前跳出屋頂，在空中按住${J}不放。飛索會自己勾住旁邊的高樓。`, keys: [[J, 1, '按住不放']], alt: `重點是「按住」。跳出去之後，再按一次${J}，手指不要放開。`, s: [C, 40, -266], edge: -257, bot: (i, p) => { swing(i, p); if (p.st === 'swing' && p.t < 1.2) i.jump = true; }, ok: P => P.st === 'swing' && P.t > .7 },
    { t: '抓準時機放手', d: `盪過最低點、開始往上揚時放開${J}。圓圈縮到底變成黃色，就是最好的瞬間。`, keys: [[J, 1, '上揚時放開']], alt: '太早放會往下掉，太晚放會變慢。等身體往上飛的時候再放。', s: [C, 40, -266], edge: -257, ring: 'swing', bot: swing, on: e => e === 'perfect' },
    { t: '連續擺盪', d: `放開之後往前飛，開始往下掉時再按住${J}，接下一條飛索。連續三次不落地。`, keys: [[J, 1, '按住、放開、再按住']], alt: `來不及的話，一直按住${J}也會自動接下一條，先感受節奏。`, s: [C, 40, -266], edge: -257, n: 3, bot: swing, on: e => e === 'attach', wipe: 'land' },
    { t: '拉近屋頂', d: `鏡頭對準前面的屋頂，看到青色圓框時按一下 ${E}，就會直接飛過去。`, keys: [[E, 0]], alt: `圓框要出現才能拉。把鏡頭轉到正前方，再按 ${E}。`, s: [C, 34, 97], zipTo: [C, 46, 135.7], bot: (i, p, t) => { i.y = 0; i.jump = false; if (t > .7 && p.st === 'ground' && p.p.z < 120) p.zip(V(C, 46, 135.7)); }, on: (e, P) => (e === 'ziphit' || e === 'launch') && P.p.z > 130 },
    { t: '拉近彈射', d: `按 ${E} 飛過去，抵達屋頂的那一瞬間按${J}，會直接噴射出去，不用停下來。`, keys: [[E, 0], [J, 0, '抵達瞬間']], alt: `先按 ${E}，看著圓圈縮小，縮到底再按${J}。早一點按也算。`, s: [C, 46, 152], ring: 'zip', bot: (i, p, t) => { i.y = 0; if (t > .7 && p.st === 'ground' && p.p.z < 160) p.zip(V(C, 52, 195.7)); if (p.st === 'zip' && p.p.z > 189) p.press(); }, on: e => e === 'launch' },
    { t: '俯衝換速度', d: `從高塔往前跳，在空中按住 ${S} 往下衝，速度夠快了再按住${J}拋飛索。`, keys: [[S, 1, '往下衝'], [J, 1, '接飛索']], alt: `先按住 ${S} 大約一秒，放開後馬上按住${J}。`, s: [C, 120, 253], bot: (i, p) => { run(i); if (p.st === 'ground') { i.jump = false; i.dive = false; if (p.p.z > 254.6) p.press(); } else if (p.p.y > 72 && p.st === 'air') { i.dive = true; i.jump = false; } else { i.dive = false; i.jump = true; } }, tick: (P, m) => { if (P.st === 'ground') m.dv = 0; if (P.st === 'air' && P.in.dive && P.v.y < -34) m.dv = 1; }, on: (e, P, m) => e === 'attach' && m.dv },
    { t: '跑牆', d: `往前跳，撞上高牆後繼續往前推，就會往上跑。左右推可以隨時轉方向，往外推或按${J}就離開牆面。`, keys: touch ? [['搖桿往前', 1]] : [['W', 1, '一直按住']], alt: '不用按其他鍵。撞到牆以後，前進不要放開，會自己翻上牆頂。', s: [C, 30, 424], bot: (i, p) => { run(i); i.jump = false; i.dive = p.st === 'ground'; if (p.st === 'ground' && p.p.z > 438 && p.p.y < 32) p.press(); if (p.p.y > 52 && p.st === 'ground') i.y = 0; }, ok: P => P.st === 'ground' && P.p.y > 52 },
    { t: '第一單', d: '往奶油色光柱飛，經過小吃攤就會接到餐。再跟著熊眼睛的顏色，送到高樓上的送餐台。', keys: [], alt: '', city: 1 }
  ];
}
export class Training {
  constructor(city, touch, api) { this.L = lessons(city.CX, touch); this.api = api; this.i = -1; this.g = new Player(city, e => { if (e === 'land' && this.gt > 1.5) this.gEnd = .7; }); }
  go(i) { this.i = i; this.n = this.fail = 0; this.m = {}; this.won = 0; this.retry(true); }
  get L0() { return this.L[this.i]; }
  retry(first) { const l = this.L0; if (!first) this.fail++; this.m = {}; if (l.wipe) this.n = 0; this.dead = 0; if (!l.city) { this.api.place(l.s, 0); this.ghost(); } this.api.card(l, this.i, this.n, this.fail); }
  ghost() { const g = this.g, l = this.L0; g.p.set(...l.s); g.p.x += 3.2; g.v.set(0, 0, 0); g.st = 'ground'; g.perch = false; g.t = 0; g.flip = g.roll = 0; g._edge = l.edge; g.yaw = 0; g.steady = true; g.side = 1; Object.assign(g.in, { x: 0, y: 0, jump: false, dive: false }); this.gt = 0; this.gEnd = 0; }
  event(e, a, P) { const l = this.L0; if (!l || l.city || this.won || this.dead) return; if (l.on && l.on(e, P, this.m)) { this.n++; this.api.card(l, this.i, this.n, this.fail); if (this.n >= (l.n || 1)) this.win(); } else if (l.wipe && e === l.wipe && this.n) { this.n = 0; this.api.card(l, this.i, 0, this.fail); } }
  win() { this.won = 1.15; this.api.win(this.i); }
  tick(dt, P) {
    const l = this.L0; if (!l || l.city) return; if (this.won) { this.won -= dt; if (this.won <= 0) { this.won = 0; this.api.next(this.i + 1); } return; } if (this.dead) { this.dead -= dt; if (this.dead <= 0) this.retry(); return; }
    l.tick?.(P, this.m); if (l.ok?.(P)) { this.win(); return; } if (P.p.y < 3 || (P.st === 'ground' && P.t > 1.2 && !P.perch && P.p.y < l.s[1] - 9)) { this.dead = .5; this.api.oops(); }
    const g = this.g; this.gt += dt; if (this.gEnd) { this.gEnd -= dt; if (this.gEnd <= 0) this.ghost(); } if (this.gt > (l.n ? 11 : 6.5) || g.p.y < 3) this.ghost(); if (this.gt > .45) { l.bot(g.in, g, this.gt); let a = dt; while (a > 0) { g.step(Math.min(a, 1 / 120)); a -= 1 / 120; } }
  }
}
