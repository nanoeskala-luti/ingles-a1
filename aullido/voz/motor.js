/* Aullido · motor de voz. Vive en un hilo aparte para que la pantalla no se trabe.
   Recibe símbolos fonéticos y devuelve sonido: muestras (para los libros) o MP3 (para los repasos y las descargas).
   Todo ocurre dentro del teléfono: ni el texto ni el audio salen de él. */
import * as ort from './ort.js';
import { Mp3Encoder } from './lame.js';

const SR = 22050, KBPS = 64, ses = {}, no = new Set(); let cola = [], ocupado = false;
const post = (m, t) => self.postMessage(m, t || []);

/* Las piezas llegan comprimidas y partidas; aquí se juntan y se abren. */
async function abrir(partes) {
  const b = new Blob(partes), h = new Uint8Array(await b.slice(0, 2).arrayBuffer());
  if (h[0] !== 0x1f || h[1] !== 0x8b) return new Uint8Array(await b.arrayBuffer());
  return new Uint8Array(await new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}
async function motor(m) {
  ort.env.logLevel = 'error'; ort.env.wasm.numThreads = m.hilos || 1; ort.env.wasm.proxy = false;
  ort.env.wasm.wasmBinary = (await abrir(m.partes)).buffer;
}
async function voz(m) {
  if (ses[m.v]) return;
  const x = await abrir(m.partes);
  ses[m.v] = await ort.InferenceSession.create(x, { executionProviders: ['wasm'], graphOptimizationLevel: 'all', enableMemPattern: false });
  /* una frase corta de calentamiento: la primera siempre tarda más */
  await corre(ses[m.v], [1, 0, 14, 0, 2], 1, .3, .3);
}
async function corre(s, ids, ls, ns, nw) {
  const o = await s.run({ input: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]), input_lengths: new ort.Tensor('int64', BigInt64Array.from([ids.length], BigInt), [1]), scales: new ort.Tensor('float32', Float32Array.from([ns, ls, nw]), [3]) });
  const k = Object.keys(o)[0], d = o[k].data, r = new Float32Array(d.length); r.set(d); for (const j in o) if (o[j].dispose) o[j].dispose(); return r;
}
/* Recorta el silencio de los extremos y deja un borde suave, sin chasquidos. La voz empieza donde hay energía sostenida:
   así no se confunde con el soplo que a veces sale antes de la primera sílaba. */
function recorta(x) {
  const W = 220, n = Math.floor(x.length / W); if (n < 8) return x; const e = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let k = i * W; k < i * W + W; k++) s += x[k] * x[k]; e[i] = Math.sqrt(s / W); }
  const U = Math.max(.008, .075 * Float32Array.from(e).sort()[Math.floor(n * .9)]), hay = i => { let c = 0; for (let k = i; k < Math.min(n, i + 6); k++) if (e[k] >= U) c++; return c >= 4; };
  let a = 0; while (a < n - 6 && !(e[a] >= U && hay(a))) a++; let b = n - 1; while (b > a && !(e[b] >= U && b >= 5 && hay(b - 5))) b--;
  const y = x.slice(Math.max(0, a * W - Math.round(.055 * SR)), Math.min(x.length, (b + 1) * W + Math.round(.09 * SR))), f = Math.min(130, y.length >> 1);
  for (let i = 0; i < f; i++) { y[i] *= i / f; y[y.length - 1 - i] *= i / f; } return y;
}
/* Volumen parejo entre frases y entre voces: se mide solo donde hay voz y los picos se redondean. */
function nivela(x, meta) {
  const W = 441; let s = 0, n = 0; for (let i = 0; i + W <= x.length; i += W) { let e = 0; for (let j = 0; j < W; j++) e += x[i + j] * x[i + j]; e /= W; if (e > 1e-4) { s += e; n++; } }
  if (!n) return x; const g = Math.min(4, meta / Math.sqrt(s / n)); for (let i = 0; i < x.length; i++) { const v = x[i] * g, a = Math.abs(v); x[i] = a < .7 ? v : Math.sign(v) * (.7 + .28 * Math.tanh((a - .7) / .28)); } return x;
}
function mp3(x) {
  const e = new Mp3Encoder(1, SR, KBPS), p = new Int16Array(x.length), B = 576 * 8, out = []; for (let i = 0; i < x.length; i++) p[i] = Math.max(-1, Math.min(1, x[i])) * 32767;
  for (let i = 0; i < p.length; i += B) { const b = e.encodeBuffer(p.subarray(i, i + B)); if (b.length) out.push(new Uint8Array(b)); } const z = e.flush(); if (z.length) out.push(new Uint8Array(z));
  let n = 0; for (const b of out) n += b.length; const r = new Uint8Array(n); n = 0; for (const b of out) { r.set(b, n); n += b.length; } return r;
}
/* Pausa: silencio, un tictac muy suave por segundo, o las dos notas que avisan que empieza otra vuelta. */
function pausa(ms, tic, tono) {
  const x = new Float32Array(Math.round(ms / 1000 * SR));
  if (tono === 'vuelta') for (const [t, f] of [[.08, 659.3], [.3, 987.8]]) { const i0 = Math.round(t * SR); for (let i = 0; i0 + i < x.length; i++) { const e = Math.exp(-i / (SR * .22)) * Math.min(1, i / 90); if (e < .002 && i > 200) break; x[i0 + i] += .11 * e * (Math.sin(2 * Math.PI * f * i / SR) + .25 * Math.sin(4 * Math.PI * f * i / SR)); } } if (tic) for (let t = .5; t < ms / 1000 - .2; t += 1) { const i0 = Math.round(t * SR); for (let i = 0; i < 900 && i0 + i < x.length; i++) x[i0 + i] = .05 * Math.sin(2 * Math.PI * 1180 * i / SR) * Math.exp(-i / 130); } return x;
}
async function di(m) {
  const t0 = performance.now(), s = ses[m.v]; if (!s) throw new Error('voz sin cargar');
  const P = []; for (let i = 0; i < m.f.length; i++) { if (no.has(m.n)) return null; P.push(nivela(recorta(await corre(s, m.f[i], m.ls || 1, m.ns == null ? .667 : m.ns, m.nw == null ? .8 : m.nw)), m.nivel || .13)); if (i < m.f.length - 1) P.push(new Float32Array(Math.round((m.hueco && m.hueco[i] || 260) / 1000 * SR))); }
  let n = 0; for (const p of P) n += p.length; const x = new Float32Array(n); n = 0; for (const p of P) { x.set(p, n); n += p.length; }
  const r = { t: 'listo', n: m.n, dur: x.length / SR, ms: performance.now() - t0 }; if (m.out === 'mp3') r.mp3 = mp3(x); else r.pcm = x; return r;
}
async function sigue() {
  if (ocupado) return; ocupado = true;
  while (cola.length) {
    /* primero lo urgente; entre iguales, en orden de llegada */
    let k = 0; for (let i = 1; i < cola.length; i++) if ((cola[i].p || 0) > (cola[k].p || 0)) k = i; const m = cola.splice(k, 1)[0];
    try {
      if (m.t === 'motor') { await motor(m); post({ t: 'listo', n: m.n }); }
      else if (m.t === 'voz') { await voz(m); post({ t: 'listo', n: m.n }); }
      else if (m.t === 'pausa') { const x = pausa(m.ms, m.tic, m.tono); post({ t: 'listo', n: m.n, dur: m.ms / 1000, mp3: mp3(x) }); }
      else if (m.t === 'di') { const r = no.has(m.n) ? null : await di(m); if (r) post(r, [(r.pcm || r.mp3).buffer]); else post({ t: 'no', n: m.n }); no.delete(m.n); }
    } catch (e) { post({ t: 'error', n: m.n, m: String(e && e.message || e).slice(0, 300) }); }
  }
  ocupado = false;
}
self.onmessage = e => { const m = e.data; if (m.t === 'no') { for (const n of m.ns) { if (cola.some(x => x.n === n)) { cola = cola.filter(x => x.n !== n); post({ t: 'no', n }); } else no.add(n); } return; } cola.push(m); sigue(); };
post({ t: 'hola' });
