// City layout, colliders and all instanced scenery.
import * as THREE from 'three';
import { U, dress, facade, ground, water } from './look.js?v=89b15bb4';
export const P = 84, W = 22, N = 13, HALF = P * N / 2;
export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const SIGNS = ['海霧旅社', '阿港麵店', '晚潮咖啡', '燈塔藥局', '銀線鐘錶', '月台書局', '鹽風冰室', '南風照相', '夜航戲院', '潮聲唱片', '老船長茶', '白浪洗衣', '星屑電器', '港口卡拉', '小島牙科', '渡口酒家'];
const SC = [['#c8371f', '#fff1d6'], ['#0f5f5c', '#ffe9b8'], ['#f2e7cf', '#a32c18'], ['#e59a1a', '#2a1508'], ['#143b45', '#8ff0df'], ['#f6efe0', '#0d5a57']];
export class City {
  constructor(scene, kit) {
    this.scene = scene; this.kit = kit; this.boxes = []; this.grid = new Map(); this.movers = []; this.trims = []; this.props = {}; this.signs = []; this.R = rng(7291); this.blocks = new Uint8Array(N * N * 4);
    this.layout(); this.build(); this.street();
  }
  add(x0, y0, z0, x1, y1, z1, o) {
    const b = { x0, y0, z0, x1, y1, z1, ...o }; this.boxes.push(b);
    for (let i = Math.floor(x0 / 28); i <= Math.floor(x1 / 28); i++) for (let j = Math.floor(z0 / 28); j <= Math.floor(z1 / 28); j++) { const k = i * 1000 + j; (this.grid.get(k) || this.grid.set(k, []).get(k)).push(b); } return b;
  }
  put(n, x, y, z, r = 0, s = 1) { (this.props[n] ||= []).push([x, y, z, r, s]); }
  trim(x0, y0, z0, x1, y1, z1, c) { this.trims.push([x0, y0, z0, x1, y1, z1, c]); }
  tower(x0, z0, x1, z1, h) {
    const R = this.R, seed = R(), pal = R(); let style = h > 85 ? (R() < .62 ? 1 : 2) : h > 45 ? [0, 1, 2, 3, 0][R() * 5 | 0] : (R() < .5 ? 0 : 3); const w = Math.min(x1 - x0, z1 - z0);
    const tiers = h > 60 && w > 17 ? [[0, h * (.18 + .12 * R())], [2 + 2.5 * R(), h * (.72 + .12 * R())], [4.5 + 2.5 * R(), h]] : h > 34 && R() < .5 && w > 13 ? [[0, h * .72], [2.6, h]] : [[0, h]];
    let y = 0; const tc = style === 1 ? '#4c5654' : ['#a39782', '#86776a', '#b4ab99', '#5d6866'][R() * 4 | 0];
    tiers.forEach(([ins, top], i) => {
      const a = x0 + ins, b = z0 + ins, c = x1 - ins, d = z1 - ins; this.add(a, y, b, c, top, d, { style, seed, pal, base: y });
      const t = .45, e = .3; this.trim(a - e, top - .5, b - e, c + e, top + .9, b + t, tc); this.trim(a - e, top - .5, d - t, c + e, top + .9, d + e, tc); this.trim(a - e, top - .5, b + t, a + t, top + .9, d - t, tc); this.trim(c - t, top - .5, b + t, c + e, top + .9, d - t, tc);
      if (i === 0) this.trim(a - .55, 4.35, b - .55, c + .55, 4.75, d + .55, tc);
      if (style === 2) for (let v = y + 10.8 + 4.6; v < top - 4; v += 10.8) this.trim(a - .35, v, b - .35, c + .35, v + .45, d + .35, tc);
      if (style === 1 && R() < .7) { const n = Math.max(2, Math.round((c - a) / 7)), m = Math.max(2, Math.round((d - b) / 7)); for (let k = 0; k <= n; k++) { const u = a + (c - a) * k / n; this.trim(u - .18, y + 4.7, b - .5, u + .18, top, b, tc); this.trim(u - .18, y + 4.7, d, u + .18, top, d + .5, tc); } for (let k = 0; k <= m; k++) { const u = b + (d - b) * k / m; this.trim(a - .5, y + 4.7, u - .18, a, top, u + .18, tc); this.trim(c, y + 4.7, u - .18, c + .5, top, u + .18, tc); } }
      if ((style === 0 || style === 3) && top - y > 10) { const side = R() * 4 | 0, L = side < 2 ? c - a : d - b, n = Math.max(1, Math.floor(L / 7)); for (let v = Math.max(y, 0) + 4.6 + 3.3; v < top - 3; v += 3.3) for (let k = 0; k < n; k++) if (R() < .72) { const u = (side < 2 ? a : b) + L * (k + .5) / n, q = 1.7; if (side === 0) this.trim(u - q, v, b - 1.1, u + q, v + .95, b, '#8f8474'); else if (side === 1) this.trim(u - q, v, d, u + q, v + .95, d + 1.1, '#8f8474'); else if (side === 2) this.trim(a - 1.1, v, u - q, a, v + .95, u + q, '#8f8474'); else this.trim(c, v, u - q, c + 1.1, v + .95, u + q, '#8f8474'); } }
      y = top;
    });
    const ins = tiers.at(-1)[0], a = x0 + ins, b = z0 + ins, c = x1 - ins, d = z1 - ins, cx = (a + c) / 2, cz = (b + d) / 2, rw = c - a, rd = d - b, used = [];
    const spot = (r) => { for (let i = 0; i < 12; i++) { const x = a + r + 1 + R() * (rw - 2 * r - 2), z = b + r + 1 + R() * (rd - 2 * r - 2); if (rw > 2 * r + 2 && rd > 2 * r + 2 && used.every(u => Math.hypot(u[0] - x, u[1] - z) > u[2] + r + .4)) { used.push([x, z, r]); return [x, z]; } } };
    const roof = { x: cx, z: cz, y: h, w: rw, d: rd }; this.roofs.push(roof); roof.dress = () => {
      let s; if (roof.beacon) used.push([cx, cz, 4.5]);
      if (h < 60 && R() < .5 && (s = spot(4))) { this.put('tin', s[0], h, s[1], (R() * 4 | 0) * Math.PI / 2); this.add(s[0] - 2.8, h, s[1] - 2.8, s[0] + 2.8, h + 3, s[1] + 2.8, { hide: 1 }); }
      if (R() < .75 && (s = spot(2.7))) { this.put('shed', s[0], h, s[1], (R() * 4 | 0) * Math.PI / 2); this.add(s[0] - 2, h, s[1] - 1.9, s[0] + 2, h + 3.3, s[1] + 1.9, { hide: 1 }); }
      for (let i = 0; i < 3; i++) if (R() < (h < 70 ? .75 : .3) && (s = spot(1.4))) this.put('tank', s[0], h, s[1], R() * 6);
      for (let i = 0; i < 2; i++) if (R() < .7 && (s = spot(2.1))) this.put('ac', s[0], h, s[1], (R() * 4 | 0) * Math.PI / 2); if (R() < .5 && (s = spot(3))) this.put('duct', s[0], h, s[1], (R() * 4 | 0) * Math.PI / 2);
      if (!roof.beacon && h > 50 && R() < .6 && (s = spot(1))) this.put('mast', s[0], h, s[1], R() * 6, 1 + R());
    };
    // hanging signs on the street faces
    const n = 1 + (R() * 5 | 0); for (let i = 0; i < n; i++) { const sd = R() * 4 | 0, L = sd < 2 ? x1 - x0 : z1 - z0, u = 2 + R() * (L - 4), sh = 5 + R() * 5, y = 5.4 + R() * Math.max(0, Math.min(h - sh - 7, 16)), q = 1.15; if (y + sh > tiers[0][1]) continue; const t = [(R() * 8) | 0, (R() * 2) | 0], sw = sh * .25;
      if (sd < 2) this.signs.push([x0 + u, y + sh / 2, sd ? z1 + q : z0 - q, .22, sh, sw, t]); else this.signs.push([sd === 3 ? x1 + q : x0 - q, y + sh / 2, z0 + u, sw, sh, .22, t]); }
  }
  layout() {
    const R = this.R; this.roofs = []; const S = P - W, parks = new Set(['2,9', '9,3', '5,5']);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const x0 = -HALF + i * P + W / 2, z0 = -HALF + j * P + W / 2, k = (j * N + i) * 4; this.blocks[k + 3] = 255;
      if (parks.has(i + ',' + j)) { this.blocks[k] = 255; for (let q = 0; q < 26; q++) { const x = x0 + 4 + R() * (S - 8), z = z0 + 4 + R() * (S - 8); if (Math.abs(Math.abs(x - x0 - S / 2) - Math.abs(z - z0 - S / 2)) > 3.5) this.put('tree', x, 0, z, R() * 6, 1.1 + R() * .8); } continue; }
      if (i === 7 && j === 6) { this.landmark(x0 + S / 2, z0 + S / 2); continue; }
      const d = Math.hypot(i - 6.6, j - 5.8), core = Math.exp(-d * d / 11), H = () => (24 + 118 * core) * (.62 + R() * .78);
      const m = R(), g = 1.4 + R() * 2.4, cut = .4 + R() * .2, m0 = 3.4, A = x0 + m0 - 3, B = z0 + m0 - 3, C = x0 + S - m0 + 3, D = z0 + S - m0 + 3, X = A + (C - A) * cut, Z = B + (D - B) * (.4 + R() * .2);
      if (m < .16 + core * .2) this.tower(A + 6, B + 6, C - 6, D - 6, H() * 1.25); else if (m < .42) { this.tower(A, B, X - g, D, H()); this.tower(X + g, B, C, D, H()); } else if (m < .6) { this.tower(A, B, C, Z - g, H()); this.tower(A, Z + g, C, D, H()); }
      else { this.tower(A, B, X - g, Z - g, H()); this.tower(X + g, B, C, Z - g, H()); this.tower(A, Z + g, X - g, D, H()); this.tower(X + g, Z + g, C, D, H()); }
    }
    this.roofs.forEach(r => r.dress()); this.beacons = []; this.course(); this.places();
  }
  // training pier: a straight course out at sea, one stretch per lesson
  course() {
    const C = this.CX = 690, plat = (z0, z1, h, w = 9) => { const s = this.R(); this.add(C - w, 0, z0, C + w, h, z1, { style: 3, seed: s, pal: .6, base: 0 }); for (const x of [C - w - .3, C + w - .15]) this.trim(x, h - .5, z0 - .3, x + .45, h + .25, z1 + .3, '#e9a70f'); this.trim(C - w - .3, h - .5, z1 - .15, C + w + .3, h + .25, z1 + .3, '#e9a70f'); };
    this.add(C - 45, -6, -345, C + 45, .1, 625, { hide: 1 }); plat(-320, -290, 40); plat(-279, -255, 40); plat(70, 100, 34); plat(135, 155, 46); plat(195, 215, 52); plat(240, 256, 120, 8); plat(420, 440, 30); plat(449, 475, 53, 12);
    const row = (z0, z1, h) => { for (let z = z0; z < z1; z += 38) for (const s of [-1, 1]) this.tower(s < 0 ? C - 35 : C + 15, z, s < 0 ? C - 15 : C + 35, z + 31, h * (.88 + this.R() * .24)); }; row(-250, 50, 96); row(262, 400, 88);
  }
  places() { // food stalls on the pavement, delivery docks high on street-facing walls
    const R = this.R, S = [['阿港便當', 0], ['晚潮奶茶', 1], ['白浪剉冰', 2], ['月台排骨', 0], ['三分甜號', 1], ['鹽風冰室', 2]], at = [[4, 7, 1], [6, 8, -1], [8, 6, 1], [9, 4, -1], [6, 3, 1], [4, 5, -1]];
    this.stalls = S.map(([name, type], q) => { const [i, j, sd] = at[q], x = -HALF + i * P + sd * 9.1, z = -HALF + (j + .5) * P + 14, r = -sd * Math.PI / 2; this.put('stall', x, 0, z, r); this.add(x - .9, 0, z - 1.7, x + .9, 2.7, z + 1.7, { hide: 1, soft: 1 }); return { name, type, x, z, r, sd, cool: 0 }; });
    const names = ['望潮大樓', '星屑公寓', '燈塔新村', '銀線大廈', '霧見華廈', '南風國宅', '鯨尾商辦', '鹽山社區', '回聲公寓', '白鷺大廈', '晚霞新城', '小島華廈', '浮標大樓', '雲梯公寓', '港心大廈', '月見新村'], cand = [];
    for (const b of this.boxes) { if (b.hide || b.y0 > 0 || b.y1 < 46 || Math.abs(b.x0) > 430 || Math.abs(b.z0) > 430 || b.x1 > 440) continue; const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2; for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const w = nx ? b.z1 - b.z0 : b.x1 - b.x0; if (w < 12) continue; const x = nx ? (nx > 0 ? b.x1 : b.x0) : cx, z = nz ? (nz > 0 ? b.z1 : b.z0) : cz, y = Math.round((Math.min(b.y1 - 9, 34 + R() * 44) - 4.6) / 3.3) * 3.3 + 4.6; const h = this.ray(new THREE.Vector3(x + nx * .3, y + 1, z + nz * .3), new THREE.Vector3(nx, 0, nz), 30); if (h && h.t < 17) continue; cand.push({ b, x, y, z, nx, nz, k: R() }); } }
    cand.sort((a, b) => a.k - b.k); this.docks = []; for (const c of cand) { if (this.docks.length >= 16) break; if (this.docks.some(d => Math.hypot(d.x - c.x, d.z - c.z) < 85)) continue; const r = Math.atan2(c.nx, c.nz); this.put('dock', c.x, c.y, c.z, r); const a = Math.abs(c.nx) > .5; this.add(a ? Math.min(c.x, c.x + c.nx * 2.7) : c.x - 2.3, c.y - .25, a ? c.z - 2.3 : Math.min(c.z, c.z + c.nz * 2.7), a ? Math.max(c.x, c.x + c.nx * 2.7) : c.x + 2.3, c.y, a ? c.z + 2.3 : Math.max(c.z, c.z + c.nz * 2.7), { hide: 1, soft: 1, zip: 1 }); this.docks.push({ ...c, r, name: names[this.docks.length], fl: Math.round((c.y - 4.6) / 3.3) + 2 }); }
  }
  lightFloor(d) { const a = this.glow.array, i = d.b.vi * 2; a[i] = d.y + 1.5; a[i + 1] = Math.min(9, a[i + 1] + 3.4); this.glow.needsUpdate = true; }
  darken() { this.glow.array.fill(0); this.glow.needsUpdate = true; }
  landmark(x, z) { // stepped harbour tower with fins
    let y = 0; [[27, 16], [20, 70], [17, 120], [13.5, 165], [9, 196], [5, 214]].forEach(([r, t], i) => { this.add(x - r, y, z - r, x + r, t, z + r, { style: i === 0 ? 2 : 1, seed: .37, pal: .5, base: y }); for (const s of [-1, 1]) for (const o of [-.72, -.24, .24, .72]) { this.trim(x + o * r - .35, y, z + s * r - (s < 0 ? 1.1 : 0), x + o * r + .35, t + 2.5, z + s * r + (s > 0 ? 1.1 : 0), '#b9a98a'); this.trim(x + s * r - (s < 0 ? 1.1 : 0), y, z + o * r - .35, x + s * r + (s > 0 ? 1.1 : 0), t + 2.5, z + o * r + .35, '#b9a98a'); } this.trim(x - r - .5, t - .6, z - r - .5, x + r + .5, t + .25, z + r + .5, '#8d8069'); y = t; }); this.put('mast', x, 214, z, 0, 4); this.top = { x, z, y: 214 };
  }
  inst(geo, mat, n, sh) { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = !!sh; m.receiveShadow = true; m.frustumCulled = false; this.scene.add(m); return m; }
  build() {
    const g = new THREE.BoxGeometry(1, 1, 1).translate(.5, .5, .5), vis = this.boxes.filter(b => !b.hide), M = new THREE.Matrix4(), size = [], seed = [];
    vis.forEach((b, i) => { b.vi = i; size.push(b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0); seed.push(b.style, b.seed, b.pal, b.base); }); g.setAttribute('aSize', new THREE.InstancedBufferAttribute(new Float32Array(size), 3)); g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(new Float32Array(seed), 4));
    this.glow = new THREE.InstancedBufferAttribute(new Float32Array(vis.length * 2), 2); g.setAttribute('aGlow', this.glow);
    const im = this.inst(g, facade(), vis.length, true); vis.forEach((b, i) => im.setMatrixAt(i, M.makeScale(b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0).setPosition(b.x0, b.y0, b.z0)));
    const tg = new THREE.BoxGeometry(1, 1, 1).translate(.5, .5, .5), tm = this.inst(tg, dress(new THREE.MeshStandardMaterial({ roughness: .8 }), { key: 'trim', color: 'diffuseColor.rgb*=.72+.5*fbm(vWp.xz*.4+vWp.y*.15);' }), this.trims.length, true), c = new THREE.Color();
    this.trims.forEach((t, i) => { tm.setMatrixAt(i, M.makeScale(t[3] - t[0], t[4] - t[1], t[5] - t[2]).setPosition(t[0], t[1], t[2])); tm.setColorAt(i, c.set(t[6])); });
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 1024; const x = cv.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle';
    SIGNS.forEach((s, i) => { const [bg, fg] = SC[(i * 5 + (i >> 2)) % 6], X = i % 8 * 128, Y = (i >> 3) * 512; x.fillStyle = bg; x.fillRect(X, Y, 128, 512); x.strokeStyle = fg; x.lineWidth = 5; x.strokeRect(X + 10, Y + 10, 108, 492); x.fillStyle = fg; x.font = '900 88px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif'; [...s].forEach((ch, k) => x.fillText(ch, X + 64, Y + 76 + k * 121)); });
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; const sg = new THREE.BoxGeometry(1, 1, 1); sg.setAttribute('aTile', new THREE.InstancedBufferAttribute(new Float32Array(this.signs.flatMap(s => s[6])), 2));
    const sm = this.inst(sg, dress(new THREE.MeshStandardMaterial({ map: tex, roughness: .5 }), { key: 'sign', vpars: 'attribute vec2 aTile;', vert: 'vMapUv=(uv+aTile)/vec2(8.,2.);', emissive: 'totalEmissiveRadiance+=diffuseColor.rgb*(.08+uNight*.85);' }), this.signs.length, true); this.signs.forEach((s, i) => sm.setMatrixAt(i, M.makeScale(s[3], s[4], s[5]).setPosition(s[0], s[1], s[2])));
  }
  street() {
    const s = this.scene, bt = new THREE.DataTexture(this.blocks, N, N); bt.magFilter = bt.minFilter = THREE.NearestFilter; bt.needsUpdate = true; const ext = HALF + 24;
    const g = new THREE.Mesh(new THREE.PlaneGeometry(ext * 2, ext * 2).rotateX(-Math.PI / 2), ground(bt, P, W, N)); g.receiveShadow = true; s.add(g);
    const q = new THREE.Mesh(new THREE.BoxGeometry(ext * 2, 6, ext * 2).translate(0, -3.02, 0), dress(new THREE.MeshStandardMaterial({ color: '#6d6659', roughness: .9 }))); s.add(q);
    const w = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2), water()); w.position.y = -3.2; s.add(w); const R = this.R;
    for (let i = 0; i <= N; i++) for (let j = 0; j < N * 3; j++) { const a = -HALF + i * P, b = -HALF + (j + .5) * P / 3, sd = j % 2 ? -1 : 1; if (Math.abs(((b + HALF) / P + .5) % 1 - .5) * P < W / 2) continue; this.put('lamp', a + sd * (W / 2 - 3.3), 0, b, sd > 0 ? Math.PI : 0); this.put('lamp', b, 0, a + sd * (W / 2 - 3.3), sd > 0 ? Math.PI / 2 : -Math.PI / 2); if (R() < .5) this.put('tree', a - sd * (W / 2 - 2.4), 0, b + 4, R() * 6, .75 + R() * .4); if (R() < .5) this.put('tree', b + 4, 0, a - sd * (W / 2 - 2.4), R() * 6, .75 + R() * .4); }
    // elevated railway along x
    const rz = -HALF + 8 * P; this.railZ = rz; this.add(-HALF - 20, 8.6, rz - 4.4, HALF + 20, 10, rz + 4.4, { hide: 1 }); const deck = (y0, y1, z0, z1, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(HALF * 2 + 40, y1 - y0, z1 - z0).translate(0, (y0 + y1) / 2, rz + (z0 + z1) / 2), dress(new THREE.MeshStandardMaterial({ color: c, roughness: .8 }))); m.castShadow = m.receiveShadow = true; s.add(m); };
    deck(8.6, 9.6, -4.4, 4.4, '#8b867a'); deck(9.6, 10.6, -4.6, -4.3, '#a39d8f'); deck(9.6, 10.6, 4.3, 4.6, '#a39d8f'); for (const z of [-2.75, -1.35, 1.35, 2.75]) deck(9.6, 9.82, z - .06, z + .06, '#4d4b47');
    const pg = new THREE.CylinderGeometry(.95, 1.1, 8.6, 14).translate(0, 4.3, 0), pn = N * 4, pm = this.inst(pg, dress(new THREE.MeshStandardMaterial({ color: '#8b867a', roughness: .85 })), pn, true), M = new THREE.Matrix4(); let c = 0; for (let i = 0; i < pn; i++) { const x = -HALF + (i + .5) * P / 4; pm.setMatrixAt(c++, M.makeTranslation(x, 0, rz)); this.add(x - .9, 0, rz - .9, x + .9, 8.6, rz + .9, { hide: 1 }); }
    { const m = new THREE.Mesh(new THREE.BoxGeometry(90, 6, 970).translate(this.CX, -2.9, 140), dress(new THREE.MeshStandardMaterial({ color: '#7d776b', roughness: .85 }), { key: 'slab', color: 'diffuseColor.rgb*=.6+.6*fbm(vWp.xz*.25);vec2 q=abs(fract(vWp.xz/9.)-.5);diffuseColor.rgb*=1.-.3*step(.49,max(q.x,q.y));' })); m.receiveShadow = true; s.add(m); }
    for (const t of this.stalls) { const c = document.createElement('canvas'); c.width = 512; c.height = 112; const x = c.getContext('2d'); x.fillStyle = ['#b7452a', '#1d6f74', '#f3e7cd'][t.type]; x.fillRect(0, 0, 512, 112); x.fillStyle = t.type === 2 ? '#1d4f74' : '#fff1d6'; x.font = '900 84px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t.name, 256, 60); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const m = new THREE.Mesh(new THREE.BoxGeometry(3.7, .81, .12), dress(new THREE.MeshStandardMaterial({ map: tx, roughness: .5 }), { key: 'sname', emissive: 'totalEmissiveRadiance+=diffuseColor.rgb*(.25+uNight*.9);' })); m.position.set(t.x - t.sd * 1.05, 3.35, t.z); m.rotation.y = t.r; s.add(m); }
    // instanced kit parts
    const body = this.kitMat = dress(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, metalness: .1 }), { key: 'kit' }), glow = this.glowMat = dress(new THREE.MeshStandardMaterial({ vertexColors: true }), { key: 'glow', emissive: 'totalEmissiveRadiance+=diffuseColor.rgb*(.25+uNight*1.0);' });
    const lit = dress(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6 }), { key: 'kitlit', emissive: 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.78,.5)*(.12+uNight*.5);' });
    const Q = new THREE.Quaternion(), Yx = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), Sc = new THREE.Vector3(); for (const n in this.props) { if (!this.kit[n]) continue; const L = this.props[n], m = this.inst(this.kit[n], n === 'stall' || n === 'dock' ? lit : body, L.length, n !== 'lamp'), gms = []; (this.sets ||= []).push({ L, m, gms, n }); L.forEach((p, i) => m.setMatrixAt(i, M.compose(V.set(p[0], p[1], p[2]), Q.setFromAxisAngle(Yx, p[3]), Sc.setScalar(p[4])))); if (this.kit[n + '_glow']) { const gm = this.inst(this.kit[n + '_glow'], glow, L.length); gm.instanceMatrix = m.instanceMatrix; gms.push(gm); } } for (const s of this.sets) s.src = s.m.instanceMatrix.array.slice();
    // traffic: x-streets and z-streets share one green wave, half a block apart, so flows never cross
    this.cars = []; const col = ['#d9a21b', '#d9a21b', '#d8d4ca', '#d8d4ca', '#3c4446', '#7d2a20', '#1f5557', '#9aa0a0']; for (let ax = 0; ax < 2; ax++) for (let i = 0; i <= N; i++) for (const dir of [-1, 1]) for (let k = 0; k < N; k++) for (let e = 0; e < 3; e++) if (R() < .42) this.cars.push({ ax, a: -HALF + i * P + dir * 3.2 * (ax ? -1 : 1), s: k * P + (ax ? P / 2 : 0) + (e - 1) * 8.5, dir, c: col[R() * 8 | 0] });
    const cn = this.cars.length; this.cb = this.inst(this.kit.car, body, cn); this.ch = this.inst(this.kit.car_head, glow, cn); this.ct = this.inst(this.kit.car_tail, glow, cn); this.ch.instanceMatrix = this.ct.instanceMatrix = this.cb.instanceMatrix; const k = new THREE.Color(); this.cars.forEach((o, i) => this.cb.setColorAt(i, k.set(o.c)));
    this.trains = [-1, 1].map(dir => { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const o = new THREE.Group(), a = new THREE.Mesh(this.kit.train, body), b = new THREE.Mesh(this.kit.train_glow, dress(new THREE.MeshStandardMaterial({ vertexColors: true }), { key: 'tglow', emissive: 'totalEmissiveRadiance+=diffuseColor.rgb*(.5+uNight*.7);' })); a.castShadow = true; o.add(a, b); o.position.x = (i - 1.5) * 18.6; o.rotation.y = Math.PI / 2; g.add(o); } g.position.set(0, 9.7, rz + dir * 2.05); s.add(g); const m = { g, dir, v: 21, x0: 0, x1: 0, y0: 9.7, y1: 13.55, z0: g.position.z - 1.45, z1: g.position.z + 1.45, vx: dir * 21, off: dir * 160 }; this.movers.push(m); return m; });
    // harbour: ferries, cranes, buoys
    this.ferries = [[-760, 150, .4], [90, 830, 1.7], [820, -260, -1.2]].map(([x, z, r]) => { const g = new THREE.Group(); g.add(new THREE.Mesh(this.kit.ferry, body), new THREE.Mesh(this.kit.ferry_glow, glow)); g.position.set(x, -2.6, z); g.rotation.y = r; g.scale.setScalar(1.5); s.add(g); return g; });
    for (const [x, z, r] of [[-HALF - 5, -250, 0], [-HALF - 5, -190, 0], [HALF + 5, 250, Math.PI], [HALF + 5, 320, Math.PI]]) { const m = new THREE.Mesh(this.kit.crane, body); m.position.set(x, 0, z); m.rotation.y = r; m.castShadow = true; s.add(m); }
  }
  cull(c, r) { // keep only nearby small props in the instance buffers
    if (this._cx !== undefined && Math.hypot(c.x - this._cx, c.z - this._cz) < 30 && this._cr === r) return; this._cx = c.x; this._cz = c.z; this._cr = r; for (const s of this.sets) { const a = s.m.instanceMatrix.array, R = s.n === 'mast' || s.n === 'dock' || s.n === 'stall' ? 2000 : r; let k = 0; for (let i = 0; i < s.L.length; i++) { const p = s.L[i], dx = p[0] - c.x, dz = p[2] - c.z; if (dx * dx + dz * dz > R * R) continue; for (let q = 0; q < 16; q++) a[k * 16 + q] = s.src[i * 16 + q]; k++; } s.m.count = k; s.gms.forEach(g => g.count = k); s.m.instanceMatrix.needsUpdate = true; }
  }
  update(t) {
    const M = this._m ||= new THREE.Matrix4(), L = P * N, a = this.cb.instanceMatrix.array; for (let i = 0; i < this.cars.length; i++) { const c = this.cars[i], p = (((c.s + c.dir * t * 10.5) % L) + L) % L - HALF, r = c.ax ? (c.dir > 0 ? Math.PI : 0) : (c.dir > 0 ? -Math.PI / 2 : Math.PI / 2), cs = Math.cos(r), sn = Math.sin(r), o = i * 16; a[o] = cs; a[o + 1] = 0; a[o + 2] = -sn; a[o + 3] = 0; a[o + 4] = 0; a[o + 5] = 1; a[o + 6] = 0; a[o + 7] = 0; a[o + 8] = sn; a[o + 9] = 0; a[o + 10] = cs; a[o + 11] = 0; a[o + 12] = c.ax ? c.a : p; a[o + 13] = 0; a[o + 14] = c.ax ? p : c.a; a[o + 15] = 1; } this.cb.instanceMatrix.needsUpdate = true;
    const T = HALF * 2 + 400; for (const m of this.movers) { const x = ((m.off + m.vx * t) % T + T) % T - T / 2; m.g.position.x = x; m.x0 = x - 37; m.x1 = x + 37; m.g.visible = Math.abs(x) < HALF + 60; }
    this.ferries.forEach((f, i) => { f.position.y = -2.6 + Math.sin(t * .6 + i) * .25; f.rotation.z = Math.sin(t * .5 + i * 2) * .015; });
  }
  near(x, z, r, fn) { const s = this._s = (this._s || 0) + 1; for (let i = Math.floor((x - r) / 28); i <= Math.floor((x + r) / 28); i++) for (let j = Math.floor((z - r) / 28); j <= Math.floor((z + r) / 28); j++) { const L = this.grid.get(i * 1000 + j); if (L) for (const b of L) if (b._s !== s) { b._s = s; fn(b); } } }
  floor(x, z, y, r = .3) { let h = Math.abs(x) < HALF + 24 && Math.abs(z) < HALF + 24 ? 0 : -50; this.near(x, z, r, b => { if (x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r && b.y1 <= y + .7 && b.y1 > h) h = b.y1; }); return h; }
  ray(o, d, max) { // walks the hash grid; returns {t,n,b}
    let best = null, bt = max; const s = this._s = (this._s || 0) + 1, st = 14, n = Math.ceil(max / st); for (let q = 0; q <= n; q++) { if ((q - 2) * st > bt) break; const cx = Math.floor((o.x + d.x * q * st) / 28), cz = Math.floor((o.z + d.z * q * st) / 28); for (let i = cx - (q ? 0 : 1); i <= cx + (q ? 0 : 1); i++) for (let j = cz - (q ? 0 : 1); j <= cz + (q ? 0 : 1); j++) { const L = this.grid.get(i * 1000 + j); if (L) for (const b of L) { if (b._s === s) continue; b._s = s; let t0 = 0, t1 = bt, ax = -1, sg = 0, ok = true; for (let k = 0; k < 3; k++) { const c = 'xyz'[k], dv = d[c], lo = b[c + '0'], hi = b[c + '1']; if (Math.abs(dv) < 1e-7) { if (o[c] < lo || o[c] > hi) { ok = false; break; } continue; } let a = (lo - o[c]) / dv, e = (hi - o[c]) / dv, g = -1; if (a > e) { const w = a; a = e; e = w; g = 1; } if (a > t0) { t0 = a; ax = k; sg = g; } if (e < t1) t1 = e; if (t0 > t1) { ok = false; break; } } if (ok && ax >= 0 && t0 < bt) { bt = t0; best = { t: t0, n: new THREE.Vector3(ax === 0 ? sg : 0, ax === 1 ? sg : 0, ax === 2 ? sg : 0), b }; } } } } return best;
  }
}
