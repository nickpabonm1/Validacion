<script>
/* ============================================================================
   30-store.js · estado, persistencia (capability db), tiempo real (room),
                 importación inteligente de Excel y exportación.
   ========================================================================== */

/* --------------------------------------------------------------- estados */
const ESTADOS = {
  'NUEVO':                { cls: 'neutral', desc: 'Aún no se ha trabajado' },
  'PENDIENTE':            { cls: 'neutral', desc: 'Asignado pero no contactado' },
  'CONTACTADO':           { cls: 'info',    desc: 'Primer mensaje enviado' },
  'SIN RESPUESTA':        { cls: 'warn',    desc: 'No respondió' },
  'RESPONDIÓ':            { cls: 'accent',  desc: 'Hubo respuesta' },
  'INTERESADO':           { cls: 'ok',      desc: 'Tiene interés' },
  'SOLICITA INFORMACIÓN': { cls: 'ok',      desc: 'Pidió información' },
  'POR AGENDAR':          { cls: 'hot',     desc: 'Aceptó reunión, falta horario' },
  'AGENDADO':             { cls: 'ok',      desc: 'Reunión confirmada' },
  'SEGUIMIENTO':          { cls: 'warn',    desc: 'Requiere seguimiento' },
  'NO INTERESADO':        { cls: 'bad',     desc: 'Sin interés' },
  'REUNIÓN REALIZADA':    { cls: 'ok',      desc: 'Reunión ya ocurrió' },
};
const ORDEN_ESTADO = Object.keys(ESTADOS);
const SET_CONTACTADO = new Set(['CONTACTADO', 'SIN RESPUESTA', 'RESPONDIÓ', 'INTERESADO', 'SOLICITA INFORMACIÓN', 'POR AGENDAR', 'AGENDADO', 'NO INTERESADO', 'SEGUIMIENTO', 'REUNIÓN REALIZADA']);
const SET_RESPONDIO  = new Set(['RESPONDIÓ', 'INTERESADO', 'SOLICITA INFORMACIÓN', 'POR AGENDAR', 'AGENDADO', 'NO INTERESADO', 'SEGUIMIENTO', 'REUNIÓN REALIZADA']);
const SET_INTERESADO = new Set(['INTERESADO', 'SOLICITA INFORMACIÓN', 'POR AGENDAR', 'AGENDADO', 'REUNIÓN REALIZADA']);
const SET_PROPUESTA  = new Set(['POR AGENDAR', 'AGENDADO', 'REUNIÓN REALIZADA']);
const SET_AGENDADO   = new Set(['AGENDADO', 'REUNIÓN REALIZADA']);
const esContactado = c => SET_CONTACTADO.has(c.estado) || (c.intentos || 0) > 0;

const ROLES = { ADMIN: 'Administrador', COMERCIAL: 'Comercial', AGENDA: 'Agenda / Evento' };

/* ------------------------------------------------------------- defaults */
const DEF_SPEECH = `Holaaa! Te cuento súper rápido 👋 En AutenTIC ayudamos a las empresas a fortalecer sus procesos de validación de identidad y prevención de suplantación, incluyendo herramientas para onboarding y validación digital.

¿Hablamos 15 min durante LFM? Dame un horario y te agendo de una.

Y si no alcanzas a reunirte con nosotros durante el evento, pásame tu correo y te envío la información para que podamos hablar después.`;

const DEF_SPEECH_LEY = `Hola 👋 Te escribo desde AutenTIC. Con la Ley 2573 de 2026 el tema de identidad digital y validación de identidad vuelve a estar sobre la mesa para el sector financiero.

Nosotros trabajamos en validación de identidad, prevención de suplantación y firma electrónica, y estamos conversando con equipos que están revisando cómo adaptar sus procesos.

¿Tienes 15 min durante LFM para revisarlo juntos? Dime un horario y te agendo.`;

const DEF_RESPUESTAS = [
  { id: 'presentacion', label: 'Copiar presentación', texto: 'Hola, un gusto 👋 Somos AutenTIC. Acompañamos a empresas del sector financiero en validación de identidad, prueba de vida, validación documental y firma electrónica, para que sus procesos de vinculación y onboarding sean más rápidos y más seguros.' },
  { id: 'horario',     label: 'Pedir horario',        texto: '¡Genial! ¿Qué horario te queda mejor durante LFM? Tengo espacios de 15 minutos y te confirmo de una para que quede en tu agenda 🙌' },
  { id: 'correo',      label: 'Pedir correo',         texto: '¡Perfecto! Si durante LFM no tienes espacio para reunirnos, ¿me compartes tu correo? Te envío la información y coordinamos con calma después del evento 🙌' },
  { id: 'seguimiento', label: 'Hacer seguimiento',    texto: 'Hola de nuevo 👋 Te escribo para retomar. ¿Te sirve que nos veamos hoy durante el evento, aunque sean 15 minutos? Si prefieres, te dejo la información por correo y hablamos la próxima semana.' },
  { id: 'confirmar',   label: 'Confirmar reunión',    texto: '¡Listo! Quedamos entonces confirmados. Te espero en nuestro espacio durante LFM. Cualquier cambio me avisas por aquí y lo reacomodamos sin problema 🙌' },
];

const DEF_SETTINGS = {
  evento: { nombre: 'LATAM Fintech Market', abrev: 'LFM', sede: '' },
  dias: [
    { id: 'jue', label: 'Jueves', fecha: '' },
    { id: 'vie', label: 'Viernes', fecha: '' },
  ],
  speech: DEF_SPEECH,
  speechLey: DEF_SPEECH_LEY,
  usarSpeechLey: false,
  respuestas: DEF_RESPUESTAS,
  seguimientoDias: 1,
  updatedAt: 0,
};
const DEF_EQUIPO = [
  { id: 'angela',    nombre: 'Ángela',    rol: 'COMERCIAL', activo: true },
  { id: 'alejandra', nombre: 'Alejandra', rol: 'COMERCIAL', activo: true },
  { id: 'nuri',      nombre: 'Nuri',      rol: 'COMERCIAL', activo: true },
  { id: 'claudia',   nombre: 'Claudia',   rol: 'COMERCIAL', activo: true },
  { id: 'nicolas',   nombre: 'Nicolás',   rol: 'ADMIN',     activo: true },
  { id: 'ximena',    nombre: 'Ximena',    rol: 'COMERCIAL', activo: true },
];
const DEF_AGENDA_DIA = { activo: true, inicio: '09:00', fin: '18:00', almuerzoInicio: '12:30', almuerzoFin: '13:30' };
const DEF_AGENDAS = [
  { id: 'aut1', nombre: 'AutenTIC 1', bloque: 15, dias: { jue: { ...DEF_AGENDA_DIA }, vie: { ...DEF_AGENDA_DIA, fin: '16:00' } }, bloqueos: [] },
  { id: 'aut2', nombre: 'AutenTIC 2', bloque: 15, dias: { jue: { ...DEF_AGENDA_DIA }, vie: { ...DEF_AGENDA_DIA, fin: '16:00' } }, bloqueos: [] },
  { id: 'aut3', nombre: 'AutenTIC 3', bloque: 15, dias: { jue: { ...DEF_AGENDA_DIA }, vie: { ...DEF_AGENDA_DIA, fin: '16:00' } }, bloqueos: [] },
  { id: 'sovos', nombre: 'Sovos',     bloque: 15, dias: { jue: { ...DEF_AGENDA_DIA }, vie: { ...DEF_AGENDA_DIA, fin: '16:00' } }, bloqueos: [] },
];

/* ---------------------------------------------------------------- estado */
const S = {
  db: null, room: null, downloads: null,
  ready: false, dbOk: false, local: false,
  contacts: new Map(),
  meetings: new Map(),
  imports: [],
  settings: JSON.parse(JSON.stringify(DEF_SETTINGS)),
  equipo: JSON.parse(JSON.stringify(DEF_EQUIPO)),
  agendas: JSON.parse(JSON.stringify(DEF_AGENDAS)),
  me: null,
  peers: [],
  view: 'dashboard',
  pendingImport: null,
  ui: {
    q: '', filtro: 'todos', sort: 'score', dir: 'desc', sel: new Set(),
    fResp: '', fEstado: '', fSector: '', fPrio: '',
    agendaDia: 'jue', agendaVista: 'agenda', calFocus: null,
  },
};
const meUser = () => S.equipo.find(u => u.id === S.me) || null;
const isAdmin = () => { const u = meUser(); return !u || u.rol === 'ADMIN'; };
const repName = id => (S.equipo.find(u => u.id === id) || {}).nombre || (id ? 'Desconocido' : 'Sin asignar');
const listaContactos = () => Array.from(S.contacts.values()).filter(c => !c.eliminado);

/* --------------------------------------------------------------- toasts */
function toast(msg, kind, sub) {
  const el = document.createElement('div');
  el.className = 'toast ' + (kind || '');
  el.innerHTML = `<div>${esc(msg)}</div>${sub ? `<div class="t-sub">${esc(sub)}</div>` : ''}`;
  $('#toasts').appendChild(el);
  setTimeout(() => { el.style.transition = 'opacity .25s'; el.style.opacity = '0'; setTimeout(() => el.remove(), 260); }, kind === 'bad' ? 6000 : 3600);
}

/* ==========================================================================
   Persistencia
   ========================================================================== */
const DOC = {
  settings: 'config/settings', equipo: 'config/equipo', agendas: 'config/agendas',
};
async function saveDoc(path, data) {
  if (!S.db) { persistLocal(); return; }
  try { await S.db.doc(path).set(JSON.parse(JSON.stringify(data))); }
  catch (e) { toast('No se pudo guardar', 'bad', e && e.message); }
}
async function saveContact(c) {
  c.updatedAt = Date.now();
  S.contacts.set(c.id, c);
  if (!S.db) { persistLocal(); render(); return; }
  try { await S.db.doc('contacts/' + c.id).set(JSON.parse(JSON.stringify(c))); }
  catch (e) { toast('No se pudo guardar el contacto', 'bad', e && e.message); }
}
function persistLocal() {
  if (!S.local) return;
  try {
    localStorage.setItem('lfm_local', JSON.stringify({
      contacts: Array.from(S.contacts.values()), meetings: Array.from(S.meetings.values()),
      settings: S.settings, equipo: S.equipo, agendas: S.agendas, imports: S.imports,
    }));
  } catch (e) { /* almacenamiento no disponible */ }
}
function loadLocal() {
  try {
    const raw = localStorage.getItem('lfm_local');
    if (!raw) return false;
    const d = JSON.parse(raw);
    (d.contacts || []).forEach(c => S.contacts.set(c.id, c));
    (d.meetings || []).forEach(m => S.meetings.set(m.id, m));
    if (d.settings) S.settings = d.settings;
    if (d.equipo) S.equipo = d.equipo;
    if (d.agendas) S.agendas = d.agendas;
    S.imports = d.imports || [];
    return true;
  } catch (e) { return false; }
}

/** Registra un evento en la línea de tiempo del contacto (§15, §46). */
function logEvento(c, texto, opts) {
  c.timeline = c.timeline || [];
  c.timeline.push({ ts: Date.now(), texto, autor: (meUser() || {}).nombre || 'Sistema', tipo: (opts && opts.tipo) || 'accion', nota: (opts && opts.nota) || '' });
  if (c.timeline.length > 120) c.timeline = c.timeline.slice(-120);
}

async function patchContact(id, patch, logTxt, logOpts) {
  const c = S.contacts.get(id);
  if (!c) return;
  const next = { ...c, ...patch };
  if (logTxt) logEvento(next, logTxt, logOpts);
  await saveContact(next);
  render();
}

/** Obtiene una capability del visor; null si no existe (p. ej. copia local del HTML). */
async function useCap(name) {
  try {
    if (typeof claude === 'undefined' || !claude || typeof claude.use !== 'function') return null;
    return await claude.use(name);
  } catch (e) { return null; }
}

/* -------------------------------------------------------------- init db */
async function initData() {
  const db = await useCap('db');
  S.db = db;
  S.dbOk = !!db;
  if (!db) {
    S.local = true;
    loadLocal();
    S.ready = true;
    setSync('local');
    render();
    return;
  }
  setSync('sync');
  const onErr = e => { setSync('err'); if (e && e.code) console.warn('db', e.code, e.message); };

  db.collection('contacts').onSnapshot(snap => {
    for (const d of snap.docChanges()) {
      if (d.type === 'removed') S.contacts.delete(d.doc.id);
      else S.contacts.set(d.doc.id, { ...d.doc.data(), id: d.doc.id });
    }
    S.ready = true; setSync('ok'); render();
  }, onErr);

  db.collection('meetings').onSnapshot(snap => {
    for (const d of snap.docChanges()) {
      if (d.type === 'removed') S.meetings.delete(d.doc.id);
      else S.meetings.set(d.doc.id, { ...d.doc.data(), id: d.doc.id });
    }
    render();
  }, onErr);

  db.collection('imports').orderBy('ts', 'desc').limit(40).onSnapshot(snap => {
    S.imports = snap.docs.map(d => ({ ...d.data(), id: d.id }));
    render();
  }, onErr);

  db.doc(DOC.settings).onSnapshot(s => { if (s.exists) { S.settings = { ...DEF_SETTINGS, ...s.data() }; render(); } }, onErr);
  db.doc(DOC.equipo).onSnapshot(s => { if (s.exists && Array.isArray(s.data().items)) { S.equipo = s.data().items; render(); } }, onErr);
  db.doc(DOC.agendas).onSnapshot(s => { if (s.exists && Array.isArray(s.data().items)) { S.agendas = s.data().items; render(); } }, onErr);

  setTimeout(() => { if (!S.ready) { S.ready = true; render(); } }, 2500);
}
function setSync(mode) {
  const dot = $('#syncDot'), txt = $('#syncTxt');
  if (!dot) return;
  const map = { ok: ['ok', 'en línea'], sync: ['neutral', 'sincronizando'], local: ['warn', 'solo este equipo'], err: ['bad', 'sin conexión'] };
  const [cls, label] = map[mode] || map.sync;
  dot.className = 'chip ' + cls + ' sm';
  txt.textContent = label;
}

/* ------------------------------------------------------- tiempo real */
async function initRoom() {
  const room = await useCap('room');
  if (!room) return;
  S.room = room;
  room.onPeers(ch => { S.peers = ch.peers.slice(); renderPresence(); });
  room.on('actividad', msg => {
    if (msg.isMe) return;
    const d = msg.data || {};
    if (d.texto) toast(String(d.texto).slice(0, 120), d.kind || '', String(d.sub || '').slice(0, 120));
  });
  announce();
}
function announce() {
  if (!S.room) return;
  const u = meUser();
  S.room.presence({ nombre: u ? u.nombre : 'Invitado', repId: S.me || null, viendo: S.ui.openContact || null }).catch(() => { });
}
function broadcast(texto, kind, sub) { if (S.room) S.room.emit('actividad', { texto, kind: kind || '', sub: sub || '' }).catch(() => { }); }
/** Otros usuarios mirando el mismo contacto (§30). */
function peersEn(contactId) {
  return S.peers.filter(p => !p.isMe && p.presence && p.presence.viendo === contactId && p.kind === 'viewer')
    .map(p => String(p.presence.nombre || 'Alguien'));
}

/* ==========================================================================
   IMPORTACIÓN INTELIGENTE
   ========================================================================== */
const CAMPOS_FUENTE = ['nombre', 'empresa', 'cargo', 'categoria', 'encargadoExcel', 'jueves', 'viernes'];
const ALIAS = {
  nombre: ['NOMBRE', 'NOMBRE COMPLETO', 'ASISTENTE', 'FULL NAME', 'NAME'],
  empresa: ['EMPRESA', 'COMPANIA', 'COMPANY', 'ORGANIZACION'],
  cargo: ['CARGO', 'PUESTO', 'TITLE', 'JOB TITLE', 'ROL'],
  categoria: ['CATEGORIA', 'SECTOR', 'CATEGORY', 'VERTICAL'],
  encargadoExcel: ['ENCARGADO', 'RESPONSABLE', 'OWNER'],
  jueves: ['JUEVES', 'THURSDAY', 'DIA 1'],
  viernes: ['VIERNES', 'FRIDAY', 'DIA 2'],
};
/** Mapea encabezados reales → campos, tolerando columnas repetidas o vacías. */
function mapearColumnas(header) {
  const map = {};
  header.forEach((h, i) => {
    const H = norm(h);
    if (!H) return;
    for (const [campo, alias] of Object.entries(ALIAS)) {
      if (map[campo] != null) continue;              // la primera coincidencia gana
      if (alias.some(a => a === H)) { map[campo] = i; return; }
    }
  });
  header.forEach((h, i) => {
    const H = norm(h);
    if (!H) return;
    for (const [campo, alias] of Object.entries(ALIAS)) {
      if (map[campo] != null) continue;
      if (alias.some(a => H.includes(a) || a.includes(H))) { map[campo] = i; return; }
    }
  });
  return map;
}
function filaAContacto(row, map) {
  const g = k => (map[k] != null ? String(row[map[k]] || '').trim() : '');
  const o = {};
  CAMPOS_FUENTE.forEach(k => o[k] = g(k));
  o.nombre = o.nombre.replace(/\s+/g, ' ').trim();
  o.empresa = o.empresa.replace(/\s+/g, ' ').trim();
  o.cargo = o.cargo.replace(/\s+/g, ' ').trim();
  o.categoria = o.categoria.replace(/\s+/g, ' ').trim();
  return o;
}
const claveContacto = o => nameKey(o.nombre) + '||' + normCompany(o.empresa);

/**
 * Compara las filas entrantes contra la base y clasifica (§1, §3).
 * NUNCA toca los campos operativos (§2).
 */
function analizarImportacion(filas) {
  const existentes = listaContactos();
  const porClave = new Map(), porToken = new Map();
  existentes.forEach(c => {
    const k = claveContacto(c);
    if (!porClave.has(k)) porClave.set(k, c);
    nameKey(c.nombre).split(' ').filter(t => t.length > 2).forEach(t => {
      if (!porToken.has(t)) porToken.set(t, []);
      porToken.get(t).push(c);
    });
  });

  const res = { nuevos: [], actualizados: [], sinCambios: [], duplicados: [], incompletos: [], desaparecidos: [], total: filas.length };
  const vistos = new Set();
  const dentro = new Set();

  for (const f of filas) {
    if (!f.nombre && !f.empresa) continue;
    const k = claveContacto(f);
    // duplicado dentro del mismo archivo
    if (vistos.has(k)) { res.duplicados.push({ fila: f, motivo: 'Aparece dos veces en el archivo', match: null }); continue; }
    vistos.add(k);

    let match = porClave.get(k) || null;
    let motivoFuzzy = '';
    if (!match) {
      // candidatos: comparten al menos un apellido/nombre con la fila entrante
      const tokens = nameKey(f.nombre).split(' ').filter(t => t.length > 2);
      const cand = new Set();
      tokens.forEach(t => (porToken.get(t) || []).forEach(c => cand.add(c)));
      let best = null, bestScore = 0;
      for (const c of cand) {
        const sn = simName(f.nombre, c.nombre);
        if (sn < 0.86) continue;
        const se = simCompany(f.empresa, c.empresa);
        const sc = sn * 0.6 + se * 0.4;
        if (se >= 0.72 && sc > bestScore) { best = c; bestScore = sc; }
      }
      if (best) { match = best; motivoFuzzy = `Coincidencia aproximada (${Math.round(bestScore * 100)}%)`; }
    }

    const flags = calidadFlags(f);
    if (match) {
      dentro.add(match.id);
      const cambios = [];
      for (const campo of ['empresa', 'cargo', 'categoria', 'jueves', 'viernes', 'encargadoExcel']) {
        const antes = String(match[campo] || '').trim(), ahora = String(f[campo] || '').trim();
        if (!ahora) continue;                              // el Excel nunca borra
        if (norm(antes) !== norm(ahora)) cambios.push({ campo, antes, ahora });
      }
      if (motivoFuzzy) res.duplicados.push({ fila: f, motivo: motivoFuzzy, match });
      if (cambios.length) res.actualizados.push({ fila: f, match, cambios });
      else if (!motivoFuzzy) res.sinCambios.push({ fila: f, match });
    } else {
      res.nuevos.push({ fila: f });
    }
    if (flags.length) res.incompletos.push({ fila: f, flags, match });
  }
  for (const c of existentes) if (!dentro.has(c.id) && c.origen !== 'manual') res.desaparecidos.push({ match: c });
  return res;
}

/** Aplica la importación previsualizada. Solo el administrador. */
async function aplicarImportacion(analisis, meta) {
  const ahora = Date.now();
  const nuevosDocs = [];
  const peersPorEmpresa = new Map();
  const contar = k => peersPorEmpresa.set(k, (peersPorEmpresa.get(k) || 0) + 1);
  listaContactos().forEach(c => contar(c.empresaKey || ''));
  analisis.nuevos.forEach(n => contar(normCompany(n.fila.empresa)));

  for (const n of analisis.nuevos) {
    const f = n.fila;
    const empresaKey = normCompany(f.empresa);
    const base = {
      id: uid('c'), ...f,
      nombreKey: nameKey(f.nombre), empresaKey,
      responsable: null, estado: 'NUEVO', intentos: 0, ultimoContacto: null,
      respuesta: '', email: '', telefono: '', notas: '', proximoSeguimiento: null,
      meetingId: null, revisionCalidad: 'PENDIENTE', prioridadManual: null,
      timeline: [], origen: 'excel', creado: ahora, updatedAt: ahora,
    };
    const sc = scoreContacto(base, peersPorEmpresa.get(empresaKey) || 1);
    Object.assign(base, { score: sc.score, prioridad: sc.prioridad, seniority: sc.seniority, casos: sc.casos, breakdown: sc.breakdown, flags: calidadFlags(base) });
    logEvento(base, 'Importado desde ' + (meta.archivo || 'Excel'), { tipo: 'import' });
    nuevosDocs.push(base);
  }

  for (const u of analisis.actualizados) {
    const c = { ...S.contacts.get(u.match.id) };
    if (!c.id) continue;
    u.cambios.forEach(ch => { c[ch.campo] = ch.ahora; });
    c.empresaKey = normCompany(c.empresa);
    c.nombreKey = nameKey(c.nombre);
    const sc = scoreContacto(c, peersPorEmpresa.get(c.empresaKey) || 1);
    Object.assign(c, { score: sc.score, prioridad: c.prioridadManual || sc.prioridad, seniority: sc.seniority, casos: sc.casos, breakdown: sc.breakdown, flags: calidadFlags(c) });
    logEvento(c, 'Actualizado desde Excel: ' + u.cambios.map(x => x.campo).join(', '), { tipo: 'import', nota: u.cambios.map(x => `${x.campo}: "${x.antes}" → "${x.ahora}"`).join('\n') });
    await saveContact(c);
  }

  for (const d of analisis.desaparecidos) {
    const c = { ...S.contacts.get(d.match.id) };
    if (!c.id || c.ausenteEnExcel) continue;
    c.ausenteEnExcel = true;
    logEvento(c, 'Ya no aparece en el Excel más reciente', { tipo: 'import' });
    await saveContact(c);
  }

  // asignación equilibrada de los nuevos
  const asign = asignarEquilibrado(nuevosDocs, listaContactos().concat(nuevosDocs), S.equipo);
  for (const c of nuevosDocs) {
    const rep = asign.get(c.id);
    if (rep) { c.responsable = rep; c.estado = 'PENDIENTE'; logEvento(c, 'Asignado a ' + repName(rep), { tipo: 'asignacion' }); }
    await saveContact(c);
  }

  const registro = {
    id: uid('imp'), ts: ahora, archivo: meta.archivo || 'archivo.xlsx',
    usuario: (meUser() || {}).nombre || 'Administrador', registros: analisis.total,
    nuevos: analisis.nuevos.length, actualizados: analisis.actualizados.length,
    duplicados: analisis.duplicados.length, incompletos: analisis.incompletos.length,
    sinCambios: analisis.sinCambios.length, desaparecidos: analisis.desaparecidos.length,
    reparto: S.equipo.filter(r => r.activo !== false).map(r => ({ rep: r.nombre, n: nuevosDocs.filter(c => c.responsable === r.id).length })),
  };
  if (S.db) { try { await S.db.doc('imports/' + registro.id).set(registro); } catch (e) { } }
  else { S.imports.unshift(registro); persistLocal(); }

  broadcast(`Se aplicó una importación: +${registro.nuevos} nuevos`, 'ok', registro.usuario);
  return registro;
}

/** Recalcula score/prioridad de toda la base (tras cambiar reglas o datos). */
async function recalcularTodo() {
  const peers = new Map();
  listaContactos().forEach(c => peers.set(c.empresaKey || '', (peers.get(c.empresaKey || '') || 0) + 1));
  for (const c0 of listaContactos()) {
    const c = { ...c0 };
    const sc = scoreContacto(c, peers.get(c.empresaKey || '') || 1);
    Object.assign(c, { score: sc.score, prioridad: c.prioridadManual || sc.prioridad, seniority: sc.seniority, casos: sc.casos, breakdown: sc.breakdown, flags: calidadFlags(c) });
    await saveContact(c);
  }
}

/* ==========================================================================
   AGENDA
   ========================================================================== */
const hhmmToMin = t => { const [h, m] = String(t || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
const minToHHMM = n => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');

function slotsDe(agenda, diaId) {
  const cfg = (agenda.dias || {})[diaId];
  if (!cfg || cfg.activo === false) return [];
  const paso = agenda.bloque || 15;
  const out = [];
  for (let t = hhmmToMin(cfg.inicio); t + paso <= hhmmToMin(cfg.fin); t += paso) {
    const hhmm = minToHHMM(t);
    const enAlmuerzo = cfg.almuerzoInicio && cfg.almuerzoFin && t >= hhmmToMin(cfg.almuerzoInicio) && t < hhmmToMin(cfg.almuerzoFin);
    const bloqueado = (agenda.bloqueos || []).some(b => b.dia === diaId && b.hora === hhmm);
    out.push({ hora: hhmm, min: t, bloqueado: enAlmuerzo || bloqueado, motivo: enAlmuerzo ? 'Almuerzo' : (bloqueado ? 'Bloqueado' : '') });
  }
  return out;
}
const slotId = (agendaId, dia, hora) => `${agendaId}__${dia}__${hora.replace(':', '')}`;
const reunionEn = (agendaId, dia, hora) => S.meetings.get(slotId(agendaId, dia, hora)) || null;

/** Reserva con lease cooperativo para evitar doble agenda (§23). */
async function reservarSlot({ agendaId, dia, hora, contactId, duracion, notas }) {
  const id = slotId(agendaId, dia, hora);
  const c = S.contacts.get(contactId);
  if (!c) throw new Error('Contacto no encontrado');
  const data = {
    id, agendaId, dia, hora, contactId,
    contacto: c.nombre, empresa: c.empresa,
    contactadoPor: c.responsable || S.me || null,
    agendadoPor: S.me || null,
    duracion: duracion || 15, notas: notas || '', ts: Date.now(),
  };
  if (S.db) {
    const ref = S.db.doc('meetings/' + id);
    const lease = await ref.acquire({ holder: S.me || 'anon', ttlMs: 8000 }).catch(() => ({ acquired: true }));
    if (lease && lease.acquired === false) throw new Error('Este horario acaba de ser reservado por otro usuario.');
    const snap = await ref.get();
    if (snap.exists && snap.data() && snap.data().contactId) throw new Error('Este horario acaba de ser reservado por otro usuario.');
    await ref.set(data);
  } else {
    if (S.meetings.has(id)) throw new Error('Este horario acaba de ser reservado por otro usuario.');
  }
  S.meetings.set(id, data);
  persistLocal();

  const next = { ...c, estado: 'AGENDADO', meetingId: id };
  logEvento(next, `Reunión agendada · ${agendaNombre(agendaId)} · ${diaLabel(dia)} ${hora}`, { tipo: 'reunion' });
  await saveContact(next);
  broadcast(`${(meUser() || {}).nombre || 'Alguien'} agendó ${c.empresa || c.nombre}`, 'ok', `${agendaNombre(agendaId)} · ${diaLabel(dia)} ${hora}`);
  return data;
}
async function liberarSlot(id) {
  const m = S.meetings.get(id);
  if (!m) return;
  if (S.db) { try { await S.db.doc('meetings/' + id).delete(); } catch (e) { } }
  S.meetings.delete(id);
  const c = S.contacts.get(m.contactId);
  if (c) {
    const next = { ...c, meetingId: null, estado: c.estado === 'AGENDADO' ? 'POR AGENDAR' : c.estado };
    logEvento(next, 'Reunión cancelada', { tipo: 'reunion' });
    await saveContact(next);
  }
  persistLocal(); render();
}
const agendaNombre = id => (S.agendas.find(a => a.id === id) || {}).nombre || id;
const diaLabel = id => (S.settings.dias.find(d => d.id === id) || {}).label || id;

/* ==========================================================================
   MÉTRICAS
   ========================================================================== */
function metricas(lista) {
  const cs = lista || listaContactos();
  const m = {
    total: cs.length,
    asignados: cs.filter(c => c.responsable).length,
    contactados: cs.filter(esContactado).length,
    respondieron: cs.filter(c => SET_RESPONDIO.has(c.estado)).length,
    interesados: cs.filter(c => SET_INTERESADO.has(c.estado)).length,
    propuesta: cs.filter(c => SET_PROPUESTA.has(c.estado)).length,
    agendados: cs.filter(c => SET_AGENDADO.has(c.estado)).length,
    realizadas: cs.filter(c => c.estado === 'REUNIÓN REALIZADA').length,
    pendientes: cs.filter(c => !esContactado(c)).length,
  };
  m.tasaResp = pct(m.respondieron, m.contactados);
  m.tasaReunion = pct(m.agendados, m.contactados);
  return m;
}
/** Semáforo de seguimiento (§39). */
function semaforo(c) {
  if (!c.proximoSeguimiento) return null;
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const d = new Date(c.proximoSeguimiento); d.setHours(0, 0, 0, 0);
  const diff = Math.round((d - hoy) / 86400000);
  if (diff < 0) return { cls: 'bad', label: 'Atrasado', dias: diff };
  if (diff === 0) return { cls: 'warn', label: 'Hoy', dias: 0 };
  return { cls: 'ok', label: 'Al día', dias: diff };
}
/** Notificaciones internas (§38). */
function notificaciones() {
  const mine = listaContactos().filter(c => !S.me || c.responsable === S.me);
  const out = [];
  const prio = mine.filter(c => !esContactado(c) && (c.prioridad === 'MUY ALTA' || c.prioridad === 'ALTA')).length;
  if (prio) out.push({ txt: `Tienes ${prio} contacto${prio > 1 ? 's' : ''} prioritario${prio > 1 ? 's' : ''} pendiente${prio > 1 ? 's' : ''}`, kind: 'hot', go: () => { S.ui.filtro = 'prioritarios'; go('mislista'); } });
  const respSinReunion = mine.filter(c => SET_RESPONDIO.has(c.estado) && !SET_AGENDADO.has(c.estado) && c.estado !== 'NO INTERESADO').length;
  if (respSinReunion) out.push({ txt: `${respSinReunion} respondieron pero aún no tienen reunión`, kind: 'warn', go: () => { S.ui.filtro = 'respondieron'; go('contactos'); } });
  const atrasados = mine.filter(c => { const s = semaforo(c); return s && s.cls === 'bad'; }).length;
  if (atrasados) out.push({ txt: `${atrasados} seguimiento${atrasados > 1 ? 's' : ''} atrasado${atrasados > 1 ? 's' : ''}`, kind: 'bad', go: () => go('seguimientos') });
  const rev = listaContactos().filter(c => (c.flags || []).length && c.revisionCalidad === 'PENDIENTE').length;
  if (rev && isAdmin()) out.push({ txt: `${rev} registros por revisar en calidad de datos`, kind: 'info', go: () => go('calidad') });
  return out;
}

/* ==========================================================================
   EXPORTACIÓN (§36)
   ========================================================================== */
function filasExport() {
  const head = ['NOMBRE', 'EMPRESA', 'CARGO', 'CATEGORIA', 'ENCARGADO', 'JUEVES', 'VIERNES',
    'PRIORIDAD', 'SCORE', 'RESPONSABLE', 'ESTADO', 'CONTACTADO', 'INTENTOS', 'FECHA DE CONTACTO',
    'RESPONDIO', 'RESPUESTA', 'EMAIL', 'TELEFONO', 'REUNION', 'FECHA REUNION', 'HORA', 'AGENDA',
    'NOTAS', 'PROXIMO SEGUIMIENTO', 'CALIDAD DE DATOS'];
  const rows = [head];
  for (const c of listaContactos().sort(by(x => -(x.score || 0)))) {
    const m = c.meetingId ? S.meetings.get(c.meetingId) : null;
    rows.push([
      c.nombre || '', c.empresa || '', c.cargo || '', c.categoria || '', c.encargadoExcel || '',
      c.jueves || '', c.viernes || '',
      c.prioridad || '', c.score == null ? '' : c.score, repName(c.responsable), c.estado || '',
      esContactado(c) ? 'SI' : 'NO', c.intentos || 0, c.ultimoContacto ? new Date(c.ultimoContacto).toLocaleString('es-CO') : '',
      SET_RESPONDIO.has(c.estado) ? 'SI' : 'NO', c.respuesta || '', c.email || '', c.telefono || '',
      m ? 'SI' : 'NO', m ? diaLabel(m.dia) : '', m ? m.hora : '', m ? agendaNombre(m.agendaId) : '',
      (c.notas || '').replace(/\n/g, ' | '),
      c.proximoSeguimiento ? new Date(c.proximoSeguimiento).toLocaleDateString('es-CO') : '',
      (c.flags || []).join(' · ') || 'OK',
    ]);
  }
  return rows;
}
function filasReuniones() {
  const head = ['AGENDA', 'DIA', 'HORA', 'DURACION', 'EMPRESA', 'CONTACTO', 'CONTACTADO POR', 'AGENDADO POR', 'NOTAS'];
  const rows = [head];
  Array.from(S.meetings.values())
    .sort((a, b) => (a.dia || '').localeCompare(b.dia || '') || (a.hora || '').localeCompare(b.hora || ''))
    .forEach(m => rows.push([agendaNombre(m.agendaId), diaLabel(m.dia), m.hora, (m.duracion || 15) + ' min',
      m.empresa || '', m.contacto || '', repName(m.contactadoPor), repName(m.agendadoPor), m.notas || '']));
  return rows;
}
async function exportar(formato) {
  const stamp = todayKey();
  const nombre = (S.settings.evento.abrev || 'LFM') + '_ContactHub_' + stamp;
  try {
    if (formato === 'csv') {
      const blob = new Blob(['﻿' + toCSV(filasExport())], { type: 'text/csv' });
      await entregar(nombre + '.csv', blob);
    } else {
      const blob = writeXlsx([
        { name: 'Asistentes', rows: filasExport() },
        { name: 'Reuniones', rows: filasReuniones() },
      ]);
      await entregar(nombre + '.xlsx', blob);
    }
  } catch (e) {
    if (e && e.code === 'declined') return;
    toast('No se pudo exportar', 'bad', (e && e.message) || '');
  }
}
async function entregar(filename, blob) {
  if (!S.downloads) S.downloads = await useCap('downloads');
  if (S.downloads) {
    await S.downloads.save({ filename, data: blob });
    toast('Archivo entregado', 'ok', filename);
    return;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  toast('Descarga iniciada', 'ok', filename);
}
</script>
