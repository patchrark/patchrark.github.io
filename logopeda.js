/**
 * Desstapa · Fichas para imprimir (logopeda).
 * Imagen de la situación + oración -> pictogramas de ARASAAC -> ficha 175 × 126 mm, 2 por A4.
 * Acceso: usuarios de Supabase Auth cuyo correo está en admin_emails.
 * Tabla y bucket: supabase/fichas-imprimibles.sql
 */

const BUCKET = 'fichas';
// Modo prueba (presentación): entra sin contraseña y las fichas se guardan solo en este navegador.
// Volver a false para pedir el correo y la contraseña y guardar en Supabase.
const DEMO_SIN_CONTRASENA = true;
const DEMO_KEY = 'desstapa_fichas_prueba';
const MAX_PICTOS = 5;
const LICENCIA = 'Pictogramas: Sergio Palao. Origen: ARASAAC (arasaac.org). Licencia: CC BY-NC-SA. Propiedad: Gobierno de Aragón (España).';
const ARASAAC_API = 'https://api.arasaac.org/api/pictograms/es/';
const pictoUrl = (id) => `https://static.arasaac.org/pictograms/${id}/${id}_500.png`;

// Medidas de la ficha en mm (dibujo de Ayelen)
const F = { w: 175, h: 126, img: { x: 37.5, y: 5, w: 100, h: 70 }, filaH: 45 };

const $ = (id) => document.getElementById(id);
const nueva = { imagen: null, imagenUrl: '', palabras: [] }; // palabras: [{ palabra, ids, i, on }]
let guardadas = [];
const elegidas = new Set();

function esc(v) {
  return String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function aviso(texto, error) { $('aviso').textContent = texto; $('aviso').className = 'aviso' + (error ? ' error' : ''); }

// ---------------------------------------------------------------------------
// Imagen: se recorta al centro a 100 × 70 (como "cover") y se guarda en JPG
// ---------------------------------------------------------------------------
async function recortar(file) {
  const bmp = await createImageBitmap(file);
  const W = 1500, H = 1050; // 100 × 70 mm a ~380 ppp
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const s = Math.max(W / bmp.width, H / bmp.height);
  const w = bmp.width * s, h = bmp.height * s;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(bmp, (W - w) / 2, (H - h) / 2, w, h);
  return new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.88));
}

// ---------------------------------------------------------------------------
// ARASAAC
// ---------------------------------------------------------------------------
function separar(oracion) {
  return oracion.replace(/[.,;:¿?¡!"'()«»]/g, ' ').split(/\s+/).filter(Boolean);
}

async function buscarPictos(palabra) {
  for (const kind of ['bestsearch', 'search']) {
    try {
      const res = await fetch(ARASAAC_API + kind + '/' + encodeURIComponent(palabra.toLowerCase()));
      if (!res.ok) continue;
      const lista = await res.json();
      if (Array.isArray(lista) && lista.length) return lista.slice(0, 12).map((p) => p._id);
    } catch (e) { /* sin internet */ }
  }
  return [];
}

async function buscar(e) {
  e.preventDefault();
  const texto = $('oracion').value.trim();
  if (!texto) return;
  const palabras = separar(texto);
  nueva.palabras = palabras.map((palabra, n) => ({ palabra, ids: null, i: 0, on: n < MAX_PICTOS }));
  pintar();
  await Promise.all(nueva.palabras.map(async (p) => { p.ids = await buscarPictos(p.palabra); }));
  pintar();
  const sin = nueva.palabras.filter((p) => p.on && !p.ids.length).map((p) => p.palabra);
  aviso(sin.length ? 'Sin pictograma para: ' + sin.join(', ') + '. Usa «Buscar…» con otra palabra (p. ej. el verbo en infinitivo) o quítala.' : '', sin.length > 0);
}

const activas = () => nueva.palabras.filter((p) => p.on).slice(0, MAX_PICTOS);
const pictosDe = (lista) => lista.map((p) => ({ palabra: p.palabra, id: (p.ids && p.ids[p.i]) || null }));

// ---------------------------------------------------------------------------
// Vista previa (mismas proporciones que el PDF)
// ---------------------------------------------------------------------------
function fichaHtml(imagenUrl, pictos) {
  const casillas = [];
  for (let n = 0; n < MAX_PICTOS; n++) {
    const p = pictos[n];
    casillas.push('<div class="casilla">' +
      (p && p.id ? `<img src="${pictoUrl(p.id)}" alt="${esc(p.palabra)}">` : '<div class="vacio"></div>') +
      `<span>${p ? esc(p.palabra) : '&nbsp;'}</span></div>`);
  }
  return `<div class="situacion" style="background-image:url('${imagenUrl}')"></div><div class="fila">${casillas.join('')}</div>`;
}

function pintar() {
  $('chips').innerHTML = nueva.palabras.map((p, n) =>
    `<button type="button" class="chip${p.on ? '' : ' off'}" data-n="${n}">${esc(p.palabra)}</button>`).join('');
  const lista = activas();
  $('vista').innerHTML = fichaHtml(nueva.imagenUrl, pictosDe(lista));
  $('editar').innerHTML = Array.from({ length: MAX_PICTOS }, (_, n) => {
    const p = lista[n];
    const puede = p && p.ids && p.ids.length > 1;
    const n2 = p ? nueva.palabras.indexOf(p) : '';
    return `<div><button type="button" class="btn-claro" data-otro="${n2}" ${puede ? '' : 'disabled'}>Otro ↻</button>` +
      `<button type="button" class="btn-claro" data-buscar="${n2}" ${p ? '' : 'disabled'}>Buscar…</button></div>`;
  }).join('');
  $('btn-guardar').disabled = !(nueva.imagen && lista.length && lista.every((p) => p.ids));
}

// ---------------------------------------------------------------------------
// Supabase: guardar, listar, borrar
// ---------------------------------------------------------------------------
function demoLeer() {
  try { return JSON.parse(localStorage.getItem(DEMO_KEY) || '[]'); } catch (e) { return []; }
}

async function guardar() {
  const client = getSupabaseClient();
  $('btn-guardar').disabled = true;
  aviso('Guardando...');
  if (DEMO_SIN_CONTRASENA) {
    const ficha = { id: String(Date.now()), oracion: $('oracion').value.trim(), pictos: pictosDe(activas()),
      url: await aDataUrl(nueva.imagenUrl), created_at: new Date().toISOString() };
    try { localStorage.setItem(DEMO_KEY, JSON.stringify([ficha, ...demoLeer()])); }
    catch (e) { pintar(); return aviso('Ya no caben más fichas en este navegador. Borra alguna.', true); }
    return fichaGuardada(ficha.id);
  }
  const ruta = (crypto.randomUUID ? crypto.randomUUID() : Date.now()) + '.jpg';
  const up = await client.storage.from(BUCKET).upload(ruta, nueva.imagen, { contentType: 'image/jpeg' });
  if (up.error) { console.warn(up.error); pintar(); return aviso('No se pudo subir la imagen. Revisa la conexión.', true); }
  const { data, error } = await client.from('fichas_imprimibles')
    .insert({ oracion: $('oracion').value.trim(), imagen_path: ruta, pictos: pictosDe(activas()) })
    .select().single();
  if (error) { console.warn(error); pintar(); return aviso('No se pudo guardar la ficha.', true); }
  fichaGuardada(data.id);
}

function fichaGuardada(id) {
  elegidas.add(id);
  nueva.imagen = null; nueva.imagenUrl = ''; nueva.palabras = [];
  $('oracion').value = ''; $('subir').style.backgroundImage = ''; $('subir').classList.remove('lleno');
  pintar();
  aviso('Ficha guardada. Ya está marcada para el PDF.');
  cargar();
}

async function cargar() {
  if (DEMO_SIN_CONTRASENA) { guardadas = demoLeer(); return pintarLista(); }
  const client = getSupabaseClient();
  const { data, error } = await client.from('fichas_imprimibles').select('*').order('created_at', { ascending: false });
  if (error) { console.warn(error); $('lista').innerHTML = '<p class="vacia">No se pudieron cargar las fichas.</p>'; return; }
  guardadas = data || [];
  if (guardadas.length) {
    const firmas = await client.storage.from(BUCKET).createSignedUrls(guardadas.map((f) => f.imagen_path), 3600);
    (firmas.data || []).forEach((s, n) => { guardadas[n].url = s.signedUrl; });
  }
  pintarLista();
}

function pintarLista() {
  [...elegidas].forEach((id) => { if (!guardadas.some((f) => f.id === id)) elegidas.delete(id); });
  $('lista').innerHTML = guardadas.length ? guardadas.map((f) => `
    <div class="item${elegidas.has(f.id) ? ' sel' : ''}" data-id="${f.id}">
      <div class="marca">✓</div>
      <div class="ficha">${fichaHtml(f.url || '', f.pictos || [])}</div>
      <p>${esc(f.oracion)}</p>
      <small>${new Date(f.created_at).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })}
        <button type="button" data-borrar="${f.id}">Borrar</button></small>
    </div>`).join('') : '<p class="vacia">Aún no hay fichas guardadas.</p>';
  const n = elegidas.size;
  $('btn-pdf').disabled = !n;
  $('btn-pdf').textContent = n ? `Crear PDF · ${n} ficha${n > 1 ? 's' : ''} (${Math.ceil(n / 2)} hoja${n > 2 ? 's' : ''} A4)` : 'Elige fichas para el PDF';
}

async function borrar(id) {
  const f = guardadas.find((x) => x.id === id);
  if (!f || !confirm(`¿Borrar la ficha "${f.oracion}"?`)) return;
  if (DEMO_SIN_CONTRASENA) {
    localStorage.setItem(DEMO_KEY, JSON.stringify(demoLeer().filter((x) => x.id !== id)));
    elegidas.delete(id);
    return cargar();
  }
  const client = getSupabaseClient();
  const { error } = await client.from('fichas_imprimibles').delete().eq('id', id);
  if (error) return alert('No se pudo borrar.');
  await client.storage.from(BUCKET).remove([f.imagen_path]);
  elegidas.delete(id);
  cargar();
}

// ---------------------------------------------------------------------------
// PDF: A4 vertical, 2 fichas por hoja, centradas (márgenes de 17,5 y 15 mm)
// ---------------------------------------------------------------------------
async function aDataUrl(url) {
  const blob = await (await fetch(url)).blob();
  return new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = mal; r.readAsDataURL(blob); });
}

// Los PNG de ARASAAC son de paleta con transparencia y jsPDF los dibuja mal: se repintan en un lienzo blanco
async function pictoParaPdf(id) {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = await aDataUrl(pictoUrl(id));
  await img.decode();
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0);
  return c.toDataURL('image/png');
}

function dibujarFicha(doc, x, y, imagen, pictos) {
  doc.setDrawColor(169, 180, 211); doc.setLineWidth(0.3);
  doc.rect(x, y, F.w, F.h); // línea de corte
  doc.addImage(imagen, 'JPEG', x + F.img.x, y + F.img.y, F.img.w, F.img.h);
  doc.setDrawColor(27, 31, 59); doc.setLineWidth(0.5);
  doc.rect(x + F.img.x, y + F.img.y, F.img.w, F.img.h);
  const cw = F.w / MAX_PICTOS, top = y + F.h - F.filaH;
  for (let n = 0; n < MAX_PICTOS; n++) {
    const cx = x + n * cw;
    doc.rect(cx, top, cw, F.filaH);
    const p = pictos[n];
    if (!p) continue;
    if (p.img) doc.addImage(p.img, 'PNG', cx + 3, top + 3, 29, 29);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.setTextColor(27, 31, 59);
    doc.text(p.palabra, cx + cw / 2, top + F.filaH - 5, { align: 'center', maxWidth: cw - 3 });
  }
  doc.setFont('helvetica', 'normal'); doc.setFontSize(6.5); doc.setTextColor(94, 102, 133);
  doc.text(LICENCIA, x, y + F.h + 4);
}

async function crearPdf() {
  const lista = guardadas.filter((f) => elegidas.has(f.id));
  if (!lista.length) return;
  const boton = $('btn-pdf'); boton.disabled = true; boton.textContent = 'Preparando PDF...';
  try {
    const doc = new jspdf.jsPDF({ unit: 'mm', format: 'a4' });
    const x = (210 - F.w) / 2, ys = [15, 15 + F.h + 15];
    for (let n = 0; n < lista.length; n++) {
      if (n && n % 2 === 0) doc.addPage();
      const f = lista[n];
      const imagen = await aDataUrl(f.url);
      const pictos = await Promise.all((f.pictos || []).map(async (p) => ({
        palabra: p.palabra, img: p.id ? await pictoParaPdf(p.id).catch(() => null) : null
      })));
      dibujarFicha(doc, x, ys[n % 2], imagen, pictos);
    }
    doc.save(`fichas-desstapa-${new Date().toISOString().slice(0, 10)}.pdf`);
  } catch (e) {
    console.warn(e);
    alert('No se pudo crear el PDF. Revisa la conexión e inténtalo de nuevo.');
  }
  pintarLista();
}

// ---------------------------------------------------------------------------
// Acceso e inicio
// ---------------------------------------------------------------------------
function mostrar(logueado, mensaje) {
  $('view-login').classList.toggle('hide', logueado);
  $('view-app').classList.toggle('hide', !logueado);
  $('login-err').textContent = mensaje || '';
  if (logueado) { pintar(); cargar(); }
}

async function entrar(e) {
  e.preventDefault();
  const client = getSupabaseClient();
  if (!client) return mostrar(false, 'No se pudo cargar Supabase. Revisa tu conexión.');
  $('login-btn').disabled = true;
  const { error } = await client.auth.signInWithPassword({ email: $('email').value.trim(), password: $('password').value });
  $('login-btn').disabled = false;
  mostrar(!error, error ? 'Correo o contraseña incorrectos.' : '');
}

async function init() {
  $('login-form').addEventListener('submit', entrar);
  $('btn-salir').addEventListener('click', async () => { await getSupabaseClient().auth.signOut(); mostrar(false); });
  $('form-oracion').addEventListener('submit', buscar);
  $('btn-guardar').addEventListener('click', guardar);
  $('btn-pdf').addEventListener('click', crearPdf);
  $('imagen').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    nueva.imagen = await recortar(file);
    if (nueva.imagenUrl.startsWith('blob:')) URL.revokeObjectURL(nueva.imagenUrl);
    nueva.imagenUrl = URL.createObjectURL(nueva.imagen);
    $('subir').style.backgroundImage = `url('${nueva.imagenUrl}')`;
    $('subir').classList.add('lleno');
    pintar();
  });
  $('chips').addEventListener('click', (e) => {
    const b = e.target.closest('[data-n]'); if (!b) return;
    const p = nueva.palabras[b.dataset.n];
    if (!p.on && activas().length >= MAX_PICTOS) return aviso('Ya hay 5 palabras. Quita una antes.', true);
    p.on = !p.on; aviso(''); pintar();
  });
  $('editar').addEventListener('click', (e) => {
    const b = e.target.closest('[data-otro]'); if (!b || b.dataset.otro === '') return;
    const p = nueva.palabras[b.dataset.otro]; p.i = (p.i + 1) % p.ids.length; pintar();
  });
  // Buscar el pictograma con otra palabra (p. ej. "jugar" para "juega"); en la ficha se sigue escribiendo la palabra de la oración
  $('editar').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-buscar]'); if (!b || b.dataset.buscar === '') return;
    const p = nueva.palabras[b.dataset.buscar];
    const otra = (prompt(`Buscar pictograma para "${p.palabra}" con otra palabra:`, p.palabra) || '').trim();
    if (!otra) return;
    const ids = await buscarPictos(otra);
    if (!ids.length) return aviso(`ARASAAC no tiene pictograma para "${otra}".`, true);
    p.ids = ids; p.i = 0; aviso(''); pintar();
  });
  $('lista').addEventListener('click', (e) => {
    const del = e.target.closest('[data-borrar]');
    if (del) return borrar(del.dataset.borrar);
    const item = e.target.closest('[data-id]'); if (!item) return;
    const id = item.dataset.id;
    elegidas.has(id) ? elegidas.delete(id) : elegidas.add(id);
    pintarLista();
  });

  if (DEMO_SIN_CONTRASENA) { $('btn-salir').hidden = true; return mostrar(true); }
  const client = getSupabaseClient();
  if (!client) return mostrar(false, 'No se pudo cargar Supabase. Revisa tu conexión.');
  const { data } = await client.auth.getSession();
  mostrar(Boolean(data && data.session));
}

init();
