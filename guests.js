// Customers: round smiley faces that pop out of the window. All original, built from simple shapes.
import * as THREE from 'three';
import { dress } from './look.js?v=89b15bb4';
const M = (c, k = .30) => dress(new THREE.MeshStandardMaterial({ color: c, roughness: .6 }), { key: 'guest' + k, emissive: `totalEmissiveRadiance+=diffuseColor.rgb*${k.toFixed(2)};` });
const S = new THREE.SphereGeometry(1, 28, 20), ARC = new THREE.TorusGeometry(1, .19, 8, 20, Math.PI), RING = new THREE.TorusGeometry(1, .12, 8, 28), CONE = new THREE.ConeGeometry(1, 1, 20), CYL = new THREE.CylinderGeometry(1, 1, 1, 20);
export const LOOKS = [{ c: '#ffcf7a', h: 'sprout', p: 1.35 }, { c: '#9fdcc4', h: 'cap', p: .75 }, { c: '#f6a98f', h: 'phones', p: 1.1 }, { c: '#c3b4f0', h: 'bun', p: 1.55 }, { c: '#9cc9f2', h: 'glasses', p: .95 }, { c: '#f4b8cf', h: 'bow', p: 1.75 }];
export class Guest {
  constructor(scene) {
    const g = this.g = new THREE.Group(), ink = M('#2a1c18', .02), add = (geo, m, p, s, r = [0, 0, 0], to = this.head) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.scale.set(...(Array.isArray(s) ? s : [s, s, s])); o.rotation.set(...r); o.castShadow = true; to.add(o); return o; };
    this.skin = M('#ffcf7a'); this.cloth = M('#fff4df', .2); this.head = new THREE.Group(); this.head.position.y = .62; g.add(this.head); add(S, this.skin, [0, 0, 0], [.52, .49, .44]); add(S, this.cloth, [0, -.02, 0], [.36, .46, .30], [0, 0, 0], g);
    this.eyes = [-1, 1].map(x => add(S, ink, [x * .17, .07, .405], [.045, .068, .03])); this.joy = [-1, 1].map(x => add(ARC, ink, [x * .17, .05, .42], [.062, .062, .062])); for (const x of [-1, 1]) add(S, M('#ff8f7d'), [x * .30, -.06, .345], [.075, .05, .03]);
    this.smile = add(ARC, ink, [0, -.075, .425], [.115, .10, .1], [0, 0, Math.PI]); this.mouth = add(S, M('#8c2f2a', .1), [0, -.13, .415], [.085, .07, .035]);
    this.hands = [-1, 1].map(x => { const h = new THREE.Group(); add(S, this.skin, [0, 0, 0], [.12, .13, .08], [0, 0, 0], h); add(S, this.skin, [-x * .10, .02, .01], [.045, .07, .045], [0, 0, x * .6], h); g.add(h); return h; });
    const H = this.hats = {}, hat = (n, f) => { const q = H[n] = new THREE.Group(); this.head.add(q); f(q); }, a = (q, geo, m, p, s, r = [0, 0, 0]) => add(geo, m, p, s, r, q);
    hat('sprout', q => { a(q, CYL, M('#5f8a4a'), [0, .54, 0], [.018, .16, .018], [0, 0, 0]); a(q, S, M('#6fa355'), [.09, .64, 0], [.10, .035, .06], [0, 0, .5]); a(q, S, M('#6fa355'), [-.09, .64, 0], [.10, .035, .06], [0, 0, -.5]); });
    hat('cap', q => { a(q, CONE, M('#2f6f8a'), [.10, .55, 0], [.36, .50, .33], [0, 0, -.35]); a(q, S, M('#fff4df'), [.27, .78, 0], .085); a(q, RING, M('#fff4df'), [0, .33, 0], [.36, .34, .55], [Math.PI / 2, 0, 0]); });
    hat('phones', q => { a(q, ARC, M('#2a2f33'), [0, .02, 0], [.54, .56, .4]); for (const x of [-1, 1]) a(q, CYL, M('#e9a70f'), [x * .53, 0, 0], [.14, .11, .14], [0, 0, Math.PI / 2]); });
    hat('bun', q => { a(q, S, M('#4a332b', .15), [0, .20, -.08], [.50, .36, .40]); a(q, S, M('#4a332b', .15), [0, .60, -.04], .17); });
    hat('glasses', q => { for (const x of [-1, 1]) a(q, RING, M('#2a1c18', .05), [x * .17, .07, .43], [.125, .125, .2]); a(q, CYL, M('#2a1c18', .05), [0, .08, .44], [.014, .10, .014], [0, 0, Math.PI / 2]); a(q, S, M('#5a4a42', .15), [0, .34, -.04], [.40, .20, .34]); });
    hat('bow', q => { for (const x of [-1, 1]) a(q, CONE, M('#d8482f'), [x * .13 + .16, .46, .12], [.11, .20, .07], [0, 0, x * Math.PI / 2]); a(q, S, M('#ffd23f'), [.16, .46, .13], .05); });
    g.visible = false; scene.add(g); this.t = 9; this.life = 0; this.say = 0; this.mood = 'smile'; this.five = null; this.v = new THREE.Vector3();
  }
  show(dock, id, life, off = 0) { const L = this.L = LOOKS[id % LOOKS.length]; this.skin.color.set(L.c); for (const k in this.hats) this.hats[k].visible = k === L.h; this.dock = dock; this.off = off; this.t = 0; this.life = life; this.say = 0; this.mood = 'smile'; this.five = null; this.g.rotation.y = dock.r; this.g.visible = true; return this; }
  at(x, y, z, o = this.v) { const d = this.dock, s = Math.sin(d.r), c = Math.cos(d.r); return o.set(d.x + x * c + z * s, d.y + y, d.z - x * s + z * c); }
  update(dt, clock) {
    if (!this.g.visible) return; this.t += dt; this.say -= dt; if (this.t > this.life) { this.g.visible = false; return; }
    const a = Math.min(1, this.t / .34), out = Math.min(1, Math.max(0, (this.life - this.t) / .25)), k = Math.min(1 + 2.2 * Math.pow(a - 1, 3) + 1.2 * Math.pow(a - 1, 2), 1.2) * out, talk = this.say > 0, joy = this.mood === 'joy'; this.g.position.copy(this.at(this.off, .62 + (joy ? Math.abs(Math.sin(clock * 9)) * .16 : Math.sin(clock * 2.6) * .025), .15 + .85 * k)); this.g.scale.setScalar(Math.max(.01, k) * 1.05);
    this.head.rotation.set(talk ? Math.sin(clock * 11) * .05 : 0, Math.sin(clock * 1.4) * .10, Math.sin(clock * (talk ? 5 : 2)) * .06); const open = talk ? .35 + .65 * Math.abs(Math.sin(clock * 15) * Math.sin(clock * 6.3 + 1)) : joy ? .9 : 0; this.mouth.visible = open > .05; this.smile.visible = !this.mouth.visible; this.mouth.scale.set(.10, .02 + .085 * open, .035); const bl = (clock * .37 % 1) > .965; this.eyes.forEach(e => { e.visible = !joy; e.scale.y = bl ? .01 : .068; }); this.joy.forEach(e => e.visible = joy);
    const [l, r] = this.hands; l.position.set(-.56, .30 + Math.sin(clock * 3) * .03, .16); r.position.set(.56, .30, .16); r.rotation.z = 0; if (this.five) { const q = this.g.worldToLocal(this.v.copy(this.five.p)), w = this.five.k; r.position.lerp(q, w); } else if (joy || !talk) { r.position.set(.60, .74, .14); r.rotation.z = Math.sin(clock * 12) * .5; }
  }
}
// Real speech where the browser has a Chinese voice; soft blips otherwise.
export class Voice {
  constructor(snd) { this.s = snd; this.q = 0; try { this.sy = window.speechSynthesis; this.pick(); this.sy?.addEventListener?.('voiceschanged', () => this.pick()); } catch { } }
  pick() { const v = this.sy?.getVoices() || []; this.v = v.find(x => /zh[-_]TW/i.test(x.lang)) || v.find(x => /^zh/i.test(x.lang)); }
  say(t, pitch = 1, on = true, vol = 1) { const d = Math.max(1.3, t.length * .19); if (!on) return d; if (this.v) try { this.sy.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/[…]+/g, '，')); u.voice = this.v; u.lang = this.v.lang; u.pitch = Math.min(2, pitch); u.rate = 1.12; u.volume = vol; this.sy.speak(u); return d; } catch { } this.q = d * .8; this.p = pitch; this.n = 0; return d; }
  tick(dt) { if (this.q > 0) { this.q -= dt; this.n -= dt; if (this.n <= 0) { this.n = .085; if (Math.random() < .85) this.s.fx('blip', this.p); } } }
  stop() { this.q = 0; try { this.sy?.cancel(); } catch { } }
}
