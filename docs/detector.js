// Las mismas cuentas que detector/rasgos.py. No toca la página; se prueba en tests/detector.test.mjs.
const RUIDO = 0.15, PESO = 5;

const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;
export const mediana = (v) => { const o = [...v].sort((a, b) => a - b), m = o.length >> 1; return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2; };
const enLog = (v) => v.map((t) => Math.log(Math.min(3, Math.max(0.01, t))));

export function perfil(muestras) {
  const m = muestras.map(enLog), columnas = m[0].map((_, j) => m.map((f) => f[j]));
  const centro = columnas.map(mediana);
  const escala = columnas.map((c, j) => (media(c.map((x) => Math.abs(x - centro[j]))) * m.length + RUIDO * PESO) / (m.length + PESO));
  return { centro, escala };
}
export const diferencias = ({ centro, escala }, intento) => enLog(intento).map((t, j) => Math.abs(t - centro[j]) / escala[j]);

function parecido({ centro }, intento) {
  const t = enLog(intento), mt = media(t), mc = media(centro);
  let tc = 0, tt = 0, cc = 0;
  t.forEach((x, j) => { tc += (x - mt) * (centro[j] - mc); tt += (x - mt) ** 2; cc += (centro[j] - mc) ** 2; });
  return tc / Math.sqrt(tt * cc + 1e-9);
}

export function rasgos(registro, intento) {
  const p = perfil(registro.map((r) => r.pulsos)), q = perfil(registro.map((r) => r.pasos));
  const a = diferencias(p, intento.pulsos), b = diferencias(q, intento.pasos), tope = (v) => media(v.map((x) => Math.min(6, x)));
  return [tope(a), parecido(p, intento.pulsos), tope(b), Math.min(12, media([...b].sort((x, y) => y - x).slice(0, 2)))];
}

// Mayor puntaje: más parecido a la persona registrada. Se promedian los intentos.
export const puntuar = (modelo, registro, intentos) => media(intentos.map((i) => rasgos(registro, i).reduce((s, x, k) => s + x * modelo.pesos[k], modelo.sesgo)));

// Convierte las teclas {baja, sube}, en milisegundos, en tiempos.
export const aTiempos = (teclas) => ({
  pulsos: teclas.map((t) => (t.sube - t.baja) / 1000),
  pasos: teclas.slice(1).map((t, i) => (t.baja - teclas[i].baja) / 1000),
});
