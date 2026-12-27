// Orders: fly past a stall to pick up, fly past a dock to deliver. No phone, no stopping.
import { NOTES, LATE } from './notes.js?v=89b15bb4';
export const FOOD = [{ n: '便當', T: 82 }, { n: '奶茶', T: 76 }, { n: '剉冰', T: 48 }], COL = ['#4fe0cf', '#ff7d55', '#ffd23f'], SHIFT = 360;
export class Orders {
  constructor(city, ev) { this.c = city; this.ev = ev; this.reset(); }
  reset(train = false) { this.train = train; this.bag = []; this.offers = []; this.done = this.money = this.tips = this.chain = this.best = 0; this.last = 99; this.wait = .4; this.id = 0; this.notes = [...NOTES].sort(() => Math.random() - .5); this.c.stalls.forEach(s => s.cool = 0); }
  get cap() { return this.train ? 1 : this.done < 3 ? 1 : this.done < 6 ? 2 : 3; }
  get tea() { return this.bag.find(o => o.type === 1); }
  update(dt, p) {
    this.last += dt; this.wait -= dt; if (this.last > 15) this.chain = 0; for (const s of this.c.stalls) s.cool -= dt;
    if (this.bag.length >= this.cap) this.offers.length = 0; else if (this.wait <= 0 && this.offers.length < (this.train ? 1 : 2) && !(this.train && this.done)) { const L = this.c.stalls.filter(s => s.cool <= 0 && !this.offers.includes(s) && (!this.train || s.type === 0)).map(s => [Math.abs(Math.hypot(s.x - p.x, s.z - p.z) - (this.train ? 0 : 130)) + (this.train ? 0 : Math.random() * 110), s]).sort((a, b) => a[0] - b[0]); if (L[0]) { this.offers.push(L[0][1]); this.ev('offer', L[0][1]); } this.wait = 1.2; }
    for (const s of [...this.offers]) if (Math.hypot(s.x - p.x, s.z - p.z) < 10 && p.y < 17 && this.bag.length < this.cap) this.pick(s);
    for (const o of [...this.bag]) { const was = o.heat; o.heat = Math.max(0, o.heat - (this.train ? 0 : dt / o.T)); if (was > 0 && o.heat === 0) this.ev('cold', o); const d = o.dock, x = d.x + d.nx * 1.6, z = d.z + d.nz * 1.6; if (Math.hypot(x - p.x, z - p.z) < 8.5 && Math.abs(d.y + .5 - p.y) < 8) this.drop(o); }
  }
  pick(s) {
    const used = new Set(this.bag.map(o => o.dock)), L = this.c.docks.filter(d => !used.has(d) && d !== this.lastDock).map(d => { const r = Math.hypot(d.x - s.x, d.z - s.z); let k = Math.random() * 1.3 + (r < 110 ? 2 : 0) + (r > 330 ? (r - 330) / 60 : 0); if (this.train) k = Math.abs(r - 120) / 40; else if (this.bag.length) k += Math.min(...this.bag.map(o => Math.hypot(o.dock.x - d.x, o.dock.z - d.z))) / 260; return [k, d, r]; }).sort((a, b) => a[0] - b[0]);
    const [, dock, dist] = L[0], c = [0, 1, 2].find(i => !this.bag.some(o => o.c === i)), o = { id: this.id++, type: s.type, stall: s, dock, dist, c, heat: 1, T: FOOD[s.type].T * (.5 + dist / 340), spill: 0 }; this.bag.push(o); this.offers = this.offers.filter(q => q !== s); s.cool = 25; this.wait = Math.max(this.wait, 2.2); this.ev('pick', o);
  }
  spill() { const o = this.tea; if (!o || o.spill >= .75) return; o.spill += .25; this.ev('spill', o); }
  drop(o) {
    this.bag = this.bag.filter(q => q !== o); this.lastDock = o.dock; this.chain = this.last < 15 ? this.chain + 1 : 1; this.last = 0; this.best = Math.max(this.best, this.chain); const mul = Math.min(this.chain, 4), fee = Math.round(30 + o.dist * .1), tip = Math.round(60 * o.heat * (1 - o.spill)) * mul; this.done++; this.money += fee + tip; this.tips += tip; const late = o.heat <= 0; this.ev('drop', o, { fee, tip, mul, late, note: late ? LATE[Math.min(o.type === 2 ? 2 : this.done % 2, 2)] : this.notes[(this.done - 1) % this.notes.length] });
  }
}
