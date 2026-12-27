import { aTiempos, diferencias, mediana, perfil, puntuar } from './detector.js';

const FRASE = 'cafe galeras';
const $ = (id) => document.getElementById(id);
const leer = async (n) => { const r = await fetch(n); if (!r.ok) throw new Error(n); return r.json(); };
const pct = (v, d = 0) => `${(v * 100).toLocaleString('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d })}\u00a0%`;
const num = (v) => v.toLocaleString('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const seg = (v) => `${v.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\u00a0s`;
const limpio = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nombre = (t) => (t === ' ' ? 'espacio' : t === '↵' ? 'Entrar' : t);

let modelo, resultados, caso;
try { [modelo, resultados, caso] = await Promise.all(['modelo.json', 'resultados.json', 'caso.json'].map(leer)); }
catch { $('mensaje').textContent = 'No fue posible cargar el modelo. Recarga la página.'; throw new Error('sin modelo'); }

let modo = 'caso', quien = 'otra', corte = modelo.corte;
let registro = [], intentos = [];
const visto = () => (modo === 'propio' ? { teclas: [...FRASE], registro, intentos } : { teclas: caso.teclas, registro: caso.registro, intentos: caso[quien] });

// ---------- Dibujo ----------
function dibujar() {
  const { registro: reg, intentos: ult, teclas } = visto(), filas = [...reg.map((x) => [x, 'r']), ...ult.map((x) => [x, 'n'])];
  const total = modo === 'propio' ? modelo.registro + modelo.seguidos : filas.length, W = 600, alto = 26;
  const inicios = (x) => x.pasos.reduce((a, p) => [...a, a.at(-1) + p], [0]);
  const fin = (x) => Math.max(...inicios(x).map((t, i) => t + x.pulsos[i]));
  const max = Math.max(1.5, ...filas.map(([x]) => fin(x)));
  let s = '';
  for (let f = 0; f < total; f++) {
    const y = f * alto + (f >= modelo.registro ? 16 : 0);
    s += `<line x1="0" x2="${W}" y1="${y + 21}" y2="${y + 21}" stroke="var(--linea)"/>`;
    if (!filas[f]) continue;
    const [x, c] = filas[f];
    inicios(x).forEach((t, i) => { s += `<rect x="${(t / max * W).toFixed(1)}" y="${y + 4}" width="${Math.max(3, x.pulsos[i] / max * W).toFixed(1)}" height="17" rx="2" fill="var(${c === 'r' ? '--registro' : '--nuevo'})" fill-opacity=".85" stroke="var(--panel)"><title>${limpio(nombre(teclas[i]))}: ${seg(x.pulsos[i])}</title></rect>`; });
  }
  const H = total * alto + 16;
  s += `<rect x="-6" y="${modelo.registro * alto + 11}" width="${W + 12}" height="${H - modelo.registro * alto - 8}" fill="none" stroke="var(--tinta)" stroke-dasharray="5 5" rx="4"/>`;
  $('ritmo').innerHTML = `<svg viewBox="-8 0 ${W + 16} ${H + 28}" role="img" aria-label="${reg.length} intentos de registro y ${ult.length} por comprobar. Los tiempos están en la tabla.">${s}<text x="0" y="${H + 24}">0 s</text><text x="${W}" y="${H + 24}" text-anchor="end">${seg(max)}</text></svg>`;
}

function mostrarResultado() {
  const { registro: reg, intentos: ult, teclas } = visto();
  const listo = reg.length === modelo.registro && ult.length === modelo.seguidos;
  $('resultado').hidden = $('detalle').hidden = !listo;
  if (!listo) return;
  const p = puntuar(modelo, reg, ult), igual = p >= corte;
  // El sistema nunca bloquea: o deja entrar o pide una prueba más.
  $('veredicto').textContent = igual ? 'Dejaría entrar' : 'Pediría una verificación';
  $('veredicto').className = igual ? 'entra' : 'verifica';
  $('subveredicto').textContent = igual ? 'Parece la misma persona.' : 'No parece la misma persona: pediría, por ejemplo, un código al celular.';
  const lugar = (v) => `${Math.max(3, Math.min(97, (v + 5) / 10 * 100))}%`;
  $('resultado').style.setProperty('--p', lugar(p)); $('resultado').style.setProperty('--l', lugar(corte));

  const q = perfil(reg.map((r) => r.pulsos)), dif = teclas.map((_, i) => mediana(ult.map((u) => diferencias(q, u.pulsos)[i])));
  const antes = teclas.map((_, i) => mediana(reg.map((r) => r.pulsos[i]))), ahora = teclas.map((_, i) => mediana(ult.map((r) => r.pulsos[i])));
  const k = dif.indexOf(Math.max(...dif));
  $('razon').textContent = (igual && dif[k] < 2 ? 'Los tiempos se mantienen cerca de los registrados.' : `La tecla que más cambió fue «${nombre(teclas[k])}»: ${seg(antes[k])} en el registro y ${seg(ahora[k])} ahora.`)
    + (modo === 'caso' && quien === 'dueño' && !igual ? ' Aquí se equivoca: era la misma persona y le pediría el código sin necesidad.' : modo === 'caso' && quien === 'otra' && igual ? ' Aquí se equivoca: era otra persona y la dejaría entrar.' : modo === 'caso' ? ' Acierta: así fue.' : '');
  $('tiempos').innerHTML = `<thead><tr><th scope="col">Tecla</th><th scope="col">Registro</th><th scope="col">Ahora</th><th scope="col">Cambio</th></tr></thead><tbody>${teclas.map((t, i) => `<tr><th scope="row">${limpio(nombre(t))}</th><td>${seg(antes[i])}</td><td>${seg(ahora[i])}</td><td>${ahora[i] >= antes[i] ? '+' : '−'}${pct(Math.abs(ahora[i] / antes[i] - 1))}</td></tr>`).join('')}</tbody>`;
}

// ---------- Teclado ----------
const campo = $('campo');
let teclas = [];
const decir = (t) => { $('mensaje').textContent = t; };
$('teclas').innerHTML = [...FRASE].map((t) => `<span${t === ' ' ? ' class="espacio"' : ''}>${t === ' ' ? '' : limpio(t)}</span>`).join('');
const tapas = [...$('teclas').children];
function pintarTeclas() { // se hunde la que está presionada; quedan marcadas las ya escritas
  tapas.forEach((el, i) => { const t = teclas[i]; el.classList.toggle('hecha', !!t); el.classList.toggle('abajo', !!t && t.sube === null); });
  $('teclas').classList.toggle('otra', registro.length === modelo.registro);
}
const reiniciar = (t) => { teclas = []; campo.value = ''; pintarTeclas(); if (t) decir(t); };
$('progreso').innerHTML = Array.from({ length: modelo.registro + modelo.seguidos }, (_, i) => `<li class="${i >= modelo.registro ? 'n' : ''}${i === modelo.registro ? ' corte' : ''}"></li>`).join('');
const pintarProgreso = () => [...$('progreso').children].forEach((el, i) => el.classList.toggle('listo', i < modelo.registro ? i < registro.length : i - modelo.registro < intentos.length));

function guiar() {
  const falta = modelo.registro - registro.length, lista = intentos.length === modelo.seguidos;
  $('paso').textContent = falta ? 'Paso 1 de 2. Registra tu ritmo' : lista ? 'El resultado' : 'Paso 2 de 2. ¿Quién escribe ahora?';
  $('progreso').setAttribute('aria-label', `${registro.length} de ${modelo.registro} registros y ${intentos.length} de ${modelo.seguidos} intentos`);
  pintarProgreso(); pintarTeclas();
  $('guia').textContent = falta ? `Escribe la frase ${modelo.registro} veces, como escribes siempre.`
    : lista ? 'Prueba de nuevo contigo o pásale el teclado a alguien más.'
      : `Escríbela ${modelo.seguidos} veces, o pásale el teclado a alguien. Si no hay nadie, prueba con una sola mano.`;
  campo.disabled = lista; $('otra').hidden = !lista; $('cero').hidden = !registro.length;
}
function completar() {
  const t = aTiempos(teclas); reiniciar();
  if (registro.length < modelo.registro) { registro.push(t); decir(registro.length < modelo.registro ? `${registro.length} de ${modelo.registro}` : 'Tu ritmo quedó registrado.'); }
  else { intentos.push(t); decir(intentos.length < modelo.seguidos ? `${intentos.length} de ${modelo.seguidos}` : ''); }
  guiar(); dibujar(); mostrarResultado();
  if (campo.disabled) $('otra').focus();
}
campo.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab') return;
  if (e.key === 'Unidentified' || e.keyCode === 229) return; // teclado en pantalla: lo atiende beforeinput
  if (e.repeat) { e.preventDefault(); return; }
  if (e.key === 'Backspace') { e.preventDefault(); return reiniciar(teclas.length ? 'Empieza de nuevo la frase.' : ''); }
  if (e.key.length !== 1) return;
  e.preventDefault();
  const i = teclas.length;
  if (i === FRASE.length) return; // falta soltar la última
  if (e.key.toLowerCase() !== FRASE[i]) return reiniciar(`Seguía «${nombre(FRASE[i])}». Empieza de nuevo la frase.`);
  teclas.push({ codigo: e.code, baja: e.timeStamp, sube: null });
  campo.value = FRASE.slice(0, i + 1);
  pintarTeclas();
});
campo.addEventListener('keyup', (e) => {
  const t = teclas.findLast((x) => x.codigo === e.code && x.sube === null);
  if (!t) return;
  t.sube = e.timeStamp;
  pintarTeclas();
  if (teclas.length === FRASE.length && teclas.every((x) => x.sube !== null)) completar();
});
campo.addEventListener('beforeinput', (e) => { if (e.cancelable) e.preventDefault(); reiniciar(e.inputType?.includes('Paste') || e.inputType?.includes('Drop') ? 'Hay que escribirla, no pegarla.' : 'Este teclado no informa cuánto se sostiene cada tecla. Usa uno físico o mira el caso del estudio.'); });
campo.addEventListener('input', () => { campo.value = FRASE.slice(0, teclas.length); });
campo.addEventListener('blur', () => { if (teclas.length) reiniciar('Empieza de nuevo la frase.'); });

// ---------- Controles ----------
function cambiarModo(m) {
  modo = m;
  for (const x of ['propio', 'caso']) { $(x).hidden = x !== m; $(`m-${x}`).setAttribute('aria-pressed', x === m); }
  for (const x of ['otra', 'dueño']) $(`c-${x}`).setAttribute('aria-pressed', x === quien);
  $('invita').hidden = m !== 'caso';
  dibujar(); mostrarResultado();
}
$('m-propio').addEventListener('click', () => { cambiarModo('propio'); if (!campo.disabled) campo.focus(); });
$('m-caso').addEventListener('click', () => cambiarModo('caso'));
$('ir-propio').addEventListener('click', () => { cambiarModo('propio'); $('m-propio').focus(); if (!campo.disabled) campo.focus(); });
for (const x of ['otra', 'dueño']) $(`c-${x}`).addEventListener('click', () => { quien = x; cambiarModo('caso'); });
$('otra').addEventListener('click', () => { intentos = []; decir(''); guiar(); dibujar(); mostrarResultado(); campo.focus(); });
$('cero').addEventListener('click', () => { registro = []; intentos = []; reiniciar(); decir(''); guiar(); dibujar(); mostrarResultado(); campo.focus(); });

const { tasas, curva, error } = resultados;
function exigir() {
  const t = tasas[$('corte').value]; corte = t.corte;
  const cien = (v) => Math.round(v * 100), puntos = (v, c) => `<div class="puntos ${c}" aria-hidden="true">${Array.from({ length: 100 }, (_, i) => `<i${i < cien(v) ? ' class="si"' : ''}></i>`).join('')}</div>`;
  $('tasas').innerHTML = [
    [`De cada 100 ingresos del dueño el mismo día, a <b>${cien(t.hoy)}</b> les pediría el código.`, t.hoy, 'verifica'],
    [`De cada 100 ingresos del dueño en otro día, a <b>${cien(t.otro)}</b> les pediría el código.`, t.otro, 'verifica'],
    [`De cada 100 impostores con la clave correcta, <b>${cien(t.impostor)}</b> entrarían sin código.`, t.impostor, 'nuevo'],
  ].map(([texto, v, c]) => `<div class="tasa"><p>${texto}</p>${puntos(v, c)}</div>`).join('');
  $('corte').setAttribute('aria-valuetext', `Pide el código al dueño ${pct(t.hoy)} el mismo día y ${pct(t.otro)} otro día. Deja entrar a ${pct(t.impostor)} de los impostores`);
  mostrarResultado();
}
$('corte').max = tasas.length - 1;
$('corte').value = tasas.findIndex((t) => t.corte === modelo.corte);
$('corte').addEventListener('input', exigir);

// ---------- Curva y hallazgos ----------
{
  const W = 600, H = 300, izq = 50, der = 150, max = 0.3, movil = innerWidth <= 480;
  const x = (i) => izq + i * (W - izq - der) / (curva.length - 1), y = (v) => 10 + (1 - v / max) * (H - 50);
  let s = '';
  for (const v of [0, 0.1, 0.2, 0.3]) s += `<line x1="${izq}" x2="${W - der}" y1="${y(v)}" y2="${y(v)}" stroke="var(--linea)"/><text x="${izq - 8}" y="${y(v) + 5}" text-anchor="end">${pct(v)}</text>`;
  curva.forEach((c, i) => { s += `<text x="${x(i)}" y="${H - 14}" text-anchor="middle">${c.muestras}</text>`; });
  for (const [k, n, color] of [['referencia', 'Método publicado', '--resto'], ['modelo', 'Modelo', '--registro-claro'], ['tres', movil ? '3 intentos' : 'Con 3 intentos', '--registro']]) {
    s += `<path d="${curva.map((c, i) => `${i ? 'L' : 'M'}${x(i)} ${y(c[k])}`).join('')}" fill="none" stroke="var(${color})" stroke-width="2.5"/>`;
    s += curva.map((c, i) => `<circle cx="${x(i)}" cy="${y(c[k])}" r="5" fill="var(${color})" stroke="var(--panel)" stroke-width="2"><title>${n}, ${c.muestras} registros: ${pct(c[k], 1)}</title></circle>`).join('');
    s += `<text x="${W - der + 14}" y="${y(curva.at(-1)[k]) + 5}">${movil && k === 'referencia' ? 'Publicado' : n}</text>`;
  }
  $('curva').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${curva.map((c) => `Con ${c.muestras} registros: método publicado ${pct(c.referencia, 1)}, modelo ${pct(c.modelo, 1)}, modelo con 3 intentos ${pct(c.tres, 1)}`).join('. ')}.">${s}</svg>`;
  const diez = curva.find((c) => c.muestras === modelo.registro);
  $('n-curva').textContent = `Abajo, el número de registros. Con ${modelo.registro}, el error baja de ${pct(diez.referencia, 0)} a ${pct(diez.tres, 0)}.`;
  $('hallazgos').innerHTML = [
    `<strong>El ritmo cambia con los días.</strong> El error es ${pct(error['02'], 0)} el mismo día y ${pct(error['12'], 0)} en días posteriores. Un sistema real tendría que actualizar el registro.`,
    '<strong>Cuánto sostienes cada tecla dice más que tu velocidad.</strong> Es la medida con más peso en el modelo.',
    `<strong>Saberse la clave no ayuda al impostor.</strong> Después de escribirla casi 400 veces, el error fue ${pct(error['13'], 0)}, no mayor.`,
    `<strong>La mejora es real, pero moderada.</strong> Con 10 registros y un intento, el error baja entre ${num(resultados.mejora[0] * 100)} y ${num(resultados.mejora[1] * 100)} puntos frente al método publicado.`,
  ].map((t) => `<li>${t}</li>`).join('');
}

$('frase').textContent = FRASE;
guiar(); exigir();
cambiarModo('caso');
