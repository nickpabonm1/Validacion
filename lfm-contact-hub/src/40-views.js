<script>
/* ============================================================================
   40-views.js · navegación y vistas
   ========================================================================== */

const ICO = {
  dashboard: '<path d="M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-4H4zM14 8h6V4h-6z"/>',
  mislista: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.4"/><circle cx="4.5" cy="12" r="1.4"/><circle cx="4.5" cy="18" r="1.4"/>',
  contactos: '<path d="M16 20v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V20"/><circle cx="9" cy="7" r="3.4"/><path d="M17 4.2a3.4 3.4 0 0 1 0 6.6M22 20v-1.5a4 4 0 0 0-3-3.8"/>',
  empresas: '<path d="M3 21h18M5 21V6l7-3 7 3v15M9 10h2M9 14h2M15 10h2M15 14h2M11 21v-4h2v4"/>',
  agenda: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  seguimientos: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  importar: '<path d="M12 3v11M8 10.5l4 3.5 4-3.5"/><path d="M4 16v2.5A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5V16"/>',
  analytics: '<path d="M4 20V9M10 20V4M16 20v-7M22 20H2"/>',
  calidad: '<path d="M12 3 4 6.5v5c0 4.8 3.4 8.5 8 9.5 4.6-1 8-4.7 8-9.5v-5z"/><path d="m9.2 12 2 2 3.6-4"/>',
  admin: '<circle cx="12" cy="12" r="3"/><path d="M19.4 14.5a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.2a1.6 1.6 0 0 0-2.8-1.1l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0-1-2.7H3a2 2 0 1 1 0-4h.2A1.6 1.6 0 0 0 4.3 7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 2.7-1V3a2 2 0 1 1 4 0v.2a1.6 1.6 0 0 0 2.7 1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.2a1.6 1.6 0 0 0-1.4 1z"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  bolt: '<path d="M13 2 4.5 13.5H11l-1 8.5 8.5-11.5H12z"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  warn: '<path d="M12 4 2.5 20h19z"/><path d="M12 10v4M12 17.2v.1"/>',
  mail: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="m3 7 9 6 9-6"/>',
  phone: '<path d="M6 3h3l2 5-2.5 1.5a12 12 0 0 0 6 6L16 13l5 2v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4 5.2 2 2 0 0 1 6 3"/>',
};
const ico = (n, size) => `<svg width="${size || 16}" height="${size || 16}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ICO[n] || ''}</svg>`;

const NAV = [
  { g: 'Operación', items: [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'mislista', label: 'Mis contactos' },
    { id: 'contactos', label: 'Todos los contactos' },
    { id: 'empresas', label: 'Empresas' },
    { id: 'agenda', label: 'Agenda' },
    { id: 'seguimientos', label: 'Seguimientos' },
  ]},
  { g: 'Gestión', items: [
    { id: 'importar', label: 'Importar Excel', admin: true },
    { id: 'analytics', label: 'Analytics' },
    { id: 'calidad', label: 'Datos por revisar', admin: true },
    { id: 'admin', label: 'Administración', admin: true },
  ]},
];
const TITULOS = {
  dashboard: 'Dashboard', mislista: 'Mis contactos', contactos: 'Todos los contactos',
  empresas: 'Empresas', agenda: 'Agenda', seguimientos: 'Seguimientos',
  importar: 'Importar Excel', analytics: 'Analytics', calidad: 'Datos por revisar', admin: 'Administración',
};

function go(view) {
  S.view = view;
  S.ui.sel.clear();
  window.scrollTo({ top: 0 });
  render();
}

/* ------------------------------------------------------------- chrome */
function renderNav() {
  const cs = listaContactos();
  const counts = {
    mislista: cs.filter(c => c.responsable === S.me && !esContactado(c)).length,
    contactos: cs.length,
    empresas: uniq(cs.map(c => c.empresaKey).filter(Boolean)).length,
    agenda: S.meetings.size,
    seguimientos: cs.filter(c => { const s = semaforo(c); return s && s.cls !== 'ok' && (!S.me || c.responsable === S.me); }).length,
    calidad: cs.filter(c => (c.flags || []).length && c.revisionCalidad === 'PENDIENTE').length,
  };
  $('#nav').innerHTML = NAV.map(gr => {
    const items = gr.items.filter(i => !i.admin || isAdmin());
    if (!items.length) return '';
    return `<div class="nav-group">${gr.g}</div>` + items.map(i => `
      <button class="nav-item" data-go="${i.id}" ${S.view === i.id ? 'aria-current="page"' : ''}>
        ${ico(i.id)}<span>${i.label}</span>
        ${counts[i.id] ? `<span class="nav-count">${counts[i.id]}</span>` : ''}
      </button>`).join('');
  }).join('');

  const bn = [['mislista', 'Míos'], ['contactos', 'Todos'], ['agenda', 'Agenda'], ['dashboard', 'Panel'], ['empresas', 'Empresas']];
  $('#bottomnav').innerHTML = bn.map(([id, lb]) =>
    `<button class="bn-item" data-go="${id}" ${S.view === id ? 'aria-current="page"' : ''}>${ico(id, 19)}<span>${lb}</span></button>`).join('');

  const u = meUser();
  $('#whoName').textContent = u ? u.nombre : 'Elegir usuario';
  $('#whoRole').textContent = u ? ROLES[u.rol] : 'sin sesión';
  $('#whoAv').outerHTML = `<span class="avatar" id="whoAv" style="background:${u ? colorFor(u.nombre) : 'var(--line-2)'}">${u ? esc(initials(u.nombre)) : '?'}</span>`;
  $('#brandSub').textContent = S.settings.evento.nombre || 'AutenTIC';
  $('#pageTitle').textContent = TITULOS[S.view] || '';
  const n = notificaciones();
  $('#bellDot').style.display = n.length ? 'block' : 'none';
}
function renderPresence() {
  const box = $('#presenceBox');
  if (box && S.ui.openContact) {
    const p = peersEn(S.ui.openContact);
    box.innerHTML = p.length ? `<div class="presence-note">${ico('warn', 15)} ${esc(p.join(', '))} ${p.length > 1 ? 'están' : 'está'} trabajando este contacto ahora mismo.</div>` : '';
  }
}

/* ------------------------------------------------------------ helpers UI */
const chipEstado = e => `<span class="chip ${(ESTADOS[e] || { cls: 'neutral' }).cls}"><span class="dot"></span>${esc(e || 'NUEVO')}</span>`;
const chipPrio = p => `<span class="chip ${(PRIORIDADES[p] || PRIORIDADES.BAJA).cls} sm">${esc(p || 'BAJA')}</span>`;
function scoreCell(c) {
  const p = PRIORIDADES[c.prioridad] || PRIORIDADES.BAJA;
  return `<span class="row" style="gap:7px"><span class="prio-bar prio-${(c.prioridad || 'baja').toLowerCase().replace(' ', '-')}"></span>
    <span class="score" style="color:var(--${p.cls === 'neutral' ? 'text-3' : p.cls})">${c.score == null ? '—' : c.score}</span></span>`;
}
const dashIf = v => (v && String(v).trim()) ? esc(v) : '<span class="muted">Pendiente de validar</span>';

/* ==========================================================================
   FILTROS
   ========================================================================== */
const FILTROS = [
  { id: 'prioritarios', label: 'Prioritarios', f: c => (c.prioridad === 'MUY ALTA' || c.prioridad === 'ALTA') && !esContactado(c) },
  { id: 'sincontactar', label: 'Sin contactar', f: c => !esContactado(c) },
  { id: 'hoy', label: 'Contactados hoy', f: c => c.ultimoContacto && todayKey(c.ultimoContacto) === todayKey() },
  { id: 'sinrespuesta', label: 'Sin respuesta', f: c => c.estado === 'SIN RESPUESTA' },
  { id: 'respondieron', label: 'Respondieron', f: c => SET_RESPONDIO.has(c.estado) },
  { id: 'interesados', label: 'Interesados', f: c => SET_INTERESADO.has(c.estado) },
  { id: 'poragendar', label: 'Por agendar', f: c => c.estado === 'POR AGENDAR' },
  { id: 'agendados', label: 'Agendados', f: c => SET_AGENDADO.has(c.estado) },
  { id: 'mios', label: 'Mis contactos', f: c => c.responsable === S.me },
  { id: 'todos', label: 'Todos', f: () => true },
];
function contactosFiltrados(base) {
  let cs = base || listaContactos();
  const f = FILTROS.find(x => x.id === S.ui.filtro);
  if (f) cs = cs.filter(f.f);
  if (S.ui.fResp) cs = cs.filter(c => (c.responsable || '') === (S.ui.fResp === '__none__' ? '' : S.ui.fResp));
  if (S.ui.fEstado) cs = cs.filter(c => c.estado === S.ui.fEstado);
  if (S.ui.fSector) cs = cs.filter(c => norm(c.categoria) === S.ui.fSector);
  if (S.ui.fPrio) cs = cs.filter(c => c.prioridad === S.ui.fPrio);
  const q = norm(S.ui.q);
  if (q) cs = cs.filter(c => norm(`${c.nombre} ${c.empresa} ${c.cargo} ${c.categoria} ${repName(c.responsable)} ${c.estado}`).includes(q));
  const key = {
    score: c => c.score || 0, nombre: c => norm(c.nombre), empresa: c => norm(c.empresa),
    estado: c => ORDEN_ESTADO.indexOf(c.estado), responsable: c => norm(repName(c.responsable)),
    ultimo: c => c.ultimoContacto || 0, sector: c => norm(c.categoria),
  }[S.ui.sort] || (c => c.score || 0);
  return cs.sort(by(key, S.ui.dir));
}

/* ==========================================================================
   RENDER
   ========================================================================== */
function render() {
  renderNav();
  const v = $('#view');
  if (!S.ready) return;
  if (!S.me && listaContactos().length) { v.innerHTML = viewElegirUsuario(); return; }
  const fn = {
    dashboard: viewDashboard, mislista: viewMiLista, contactos: viewContactos,
    empresas: viewEmpresas, agenda: viewAgenda, seguimientos: viewSeguimientos,
    importar: viewImportar, analytics: viewAnalytics, calidad: viewCalidad, admin: viewAdmin,
  }[S.view] || viewDashboard;
  v.innerHTML = fn();
  $('#pageSub').textContent = subtituloDe(S.view);
  renderPresence();
}
function subtituloDe(view) {
  const m = metricas();
  if (view === 'dashboard') return `${m.total} asistentes · ${m.agendados} reuniones agendadas`;
  if (view === 'mislista') { const mine = listaContactos().filter(c => c.responsable === S.me); const mm = metricas(mine); return `${mm.total} asignados · ${mm.pendientes} pendientes`; }
  if (view === 'agenda') return `${S.meetings.size} reuniones · ${S.agendas.length} agendas`;
  return '';
}

/* ------------------------------------------------------- elegir usuario */
function viewElegirUsuario() {
  return `<div class="card" style="max-width:520px;margin:6vh auto">
    <div class="card-b" style="display:flex;flex-direction:column;gap:16px">
      <div>
        <div class="eyebrow">${esc(S.settings.evento.abrev || 'LFM')} Contact Hub</div>
        <h2 style="font-size:21px;margin-top:5px">¿Quién eres?</h2>
        <p class="dim tiny" style="margin-top:5px">Elige tu nombre para ver tus contactos y registrar tu actividad. Se guarda en este dispositivo.</p>
      </div>
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">
        ${S.equipo.filter(u => u.activo !== false).map(u => `
          <button class="btn" data-setme="${u.id}" style="justify-content:flex-start;padding:11px 12px;gap:10px">
            ${avatarHTML(u.nombre)}
            <span style="text-align:left"><span style="display:block;font-weight:700">${esc(u.nombre)}</span>
            <span class="tiny muted">${ROLES[u.rol] || u.rol}</span></span>
          </button>`).join('')}
      </div>
    </div>
  </div>`;
}

/* ============================================================== DASHBOARD */
function kpiRow(m) {
  return `<div class="kpis">
    ${[['Contactos', m.total, `${m.asignados} asignados`],
       ['Pendientes', m.pendientes, 'sin contactar'],
       ['Contactados', m.contactados, 'al menos un intento'],
       ['Respondieron', m.respondieron, `${m.tasaResp}% de respuesta`],
       ['Reuniones', m.agendados, `${m.realizadas} realizadas`],
       ['Conversión', m.tasaReunion + '%', 'contactado → reunión']]
      .map(([l, v, f], i) => `<div class="kpi${i === 5 ? ' accent' : ''}"><div class="k-label">${l}</div><div class="k-val">${v}</div><div class="k-foot">${f}</div></div>`).join('')}
  </div>`;
}
function funnelHTML(m) {
  const pasos = [
    ['Total asistentes', m.total], ['Asignados', m.asignados], ['Contactados', m.contactados],
    ['Respondieron', m.respondieron], ['Interesados', m.interesados], ['Reunión propuesta', m.propuesta],
    ['Reunión agendada', m.agendados], ['Reunión realizada', m.realizadas],
  ];
  const max = Math.max(1, m.total);
  return `<div class="funnel">${pasos.map(([l, v]) => `
    <div class="fn-row">
      <div class="fn-label">${l}</div>
      <div class="fn-track"><div class="fn-fill" style="width:${Math.max(0.6, (v / max) * 100)}%"></div><span class="fn-pct">${pct(v, max)}%</span></div>
      <div class="fn-val">${v}</div>
    </div>`).join('')}</div>`;
}
function tablaPorComercial() {
  const rows = S.equipo.filter(u => u.activo !== false).map(u => {
    const cs = listaContactos().filter(c => c.responsable === u.id);
    const m = metricas(cs);
    return { u, m };
  }).sort((a, b) => b.m.agendados - a.m.agendados || b.m.respondieron - a.m.respondieron);
  const maxA = Math.max(1, ...rows.map(r => r.m.total));
  return `<div class="tbl-wrap"><table class="tbl" style="min-width:640px">
    <thead><tr><th>Comercial</th><th>Asignados</th><th>Contactados</th><th>Respondieron</th><th>Agendados</th><th>% respuesta</th><th>Pendientes</th></tr></thead>
    <tbody>${rows.map(({ u, m }) => `
      <tr data-rep="${u.id}">
        <td><span class="row">${avatarHTML(u.nombre, 'sm')}<b>${esc(u.nombre)}</b></span></td>
        <td><span class="row" style="gap:8px"><span class="mono">${m.total}</span><span class="minibar" style="width:56px"><i style="width:${(m.total / maxA) * 100}%"></i></span></span></td>
        <td class="mono">${m.contactados}</td><td class="mono">${m.respondieron}</td>
        <td class="mono"><b>${m.agendados}</b></td>
        <td class="mono">${m.tasaResp}%</td>
        <td class="mono">${m.pendientes}</td>
      </tr>`).join('')}
    </tbody></table></div>`;
}
function tablaPorSector() {
  const map = new Map();
  for (const c of listaContactos()) {
    const k = norm(c.categoria) || 'SIN CATEGORÍA';
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(c);
  }
  const rows = Array.from(map.entries()).map(([k, cs]) => ({ k, label: sectorInfo(k).label, m: metricas(cs) }))
    .sort((a, b) => b.m.agendados - a.m.agendados || b.m.total - a.m.total);
  const maxT = Math.max(1, ...rows.map(r => r.m.total));
  return `<div class="tbl-wrap"><table class="tbl" style="min-width:640px">
    <thead><tr><th>Sector</th><th>Contactos</th><th>Contactados</th><th>Respuestas</th><th>Reuniones</th><th>% respuesta</th><th>Conversión</th></tr></thead>
    <tbody>${rows.map(r => `
      <tr data-sector="${esc(r.k)}">
        <td><b>${esc(r.label)}</b></td>
        <td><span class="row" style="gap:8px"><span class="mono">${r.m.total}</span><span class="minibar" style="width:52px"><i style="width:${(r.m.total / maxT) * 100}%"></i></span></span></td>
        <td class="mono">${r.m.contactados}</td><td class="mono">${r.m.respondieron}</td>
        <td class="mono"><b>${r.m.agendados}</b></td><td class="mono">${r.m.tasaResp}%</td><td class="mono">${r.m.tasaReunion}%</td>
      </tr>`).join('')}
    </tbody></table></div>`;
}
/** Recomendación dinámica (§27): sectores que convierten por encima del promedio. */
function recomendacionDinamica() {
  const global = metricas();
  if (global.contactados < 12) return '';
  const map = new Map();
  for (const c of listaContactos()) { const k = norm(c.categoria); if (!map.has(k)) map.set(k, []); map.get(k).push(c); }
  let best = null;
  for (const [k, cs] of map) {
    const m = metricas(cs);
    if (m.contactados < 5) continue;
    const ratio = global.tasaReunion ? m.tasaReunion / global.tasaReunion : 0;
    const pend = cs.filter(c => !esContactado(c)).length;
    if (ratio > 1.35 && pend > 0 && (!best || ratio > best.ratio)) best = { k, ratio, pend, label: sectorInfo(k).label };
  }
  if (!best) return '';
  return `<div class="banner warn" style="align-items:center">
    ${ico('bolt', 16)}
    <div><b>${esc(best.label)}</b> está convirtiendo ${best.ratio.toFixed(1)}× por encima del promedio.
    Recomendamos priorizar los ${best.pend} contactos pendientes de este segmento.
    <button class="btn sm" style="margin-left:8px" data-prio-sector="${esc(best.k)}">Ver pendientes</button></div>
  </div>`;
}

function viewDashboard() {
  const m = metricas();
  const notis = notificaciones();
  const prox = Array.from(S.meetings.values()).sort((a, b) => (a.dia || '').localeCompare(b.dia || '') || (a.hora || '').localeCompare(b.hora || '')).slice(0, 6);
  return `<div class="stack">
    ${listaContactos().length === 0 ? bannerVacio() : ''}
    ${kpiRow(m)}
    ${recomendacionDinamica()}
    ${notis.length ? `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr))">
      ${notis.map((n, i) => `<button class="card" data-noti="${i}" style="text-align:left;padding:11px 13px;display:flex;gap:9px;align-items:flex-start">
        <span class="chip ${n.kind} sm" style="margin-top:1px"><span class="dot"></span></span>
        <span style="font-size:12.5px;font-weight:600;line-height:1.4">${esc(n.txt)}</span></button>`).join('')}
    </div>` : ''}
    <div class="split">
      <div class="stack">
        <div class="card"><div class="card-h"><h3>Embudo comercial</h3><span class="card-sub">de asistente a reunión</span></div>
          <div class="card-b">${funnelHTML(m)}</div></div>
        <div class="card"><div class="card-h"><h3>Desempeño por comercial</h3><span class="card-sub">seguimiento operativo</span></div>
          ${tablaPorComercial()}</div>
        <div class="card"><div class="card-h"><h3>Resultados por sector</h3><span class="card-sub">dónde está respondiendo el mercado</span></div>
          ${tablaPorSector()}</div>
      </div>
      <div class="stack">
        <div class="card"><div class="card-h"><h3>Próximas reuniones</h3><button class="btn sm ghost" data-go="agenda">Ver agenda</button></div>
          <div class="card-b" style="padding:8px">
            ${prox.length ? prox.map(mt => `
              <button class="row" data-open="${esc(mt.contactId)}" style="width:100%;padding:8px 9px;border-radius:9px;text-align:left">
                <span class="mono tiny" style="min-width:74px;color:var(--text-3)">${esc(diaLabel(mt.dia))} ${esc(mt.hora)}</span>
                <span style="min-width:0;flex:1">
                  <span class="trunc" style="display:block;font-weight:650;font-size:13px">${esc(mt.empresa || mt.contacto)}</span>
                  <span class="tiny muted trunc" style="display:block">${esc(agendaNombre(mt.agendaId))} · ${esc(repName(mt.contactadoPor))}</span>
                </span></button>`).join('')
              : '<div class="empty" style="padding:26px"><p>Aún no hay reuniones agendadas.</p></div>'}
          </div></div>
        <div class="card"><div class="card-h"><h3>Reparto de la base</h3></div>
          <div class="card-b" style="display:flex;flex-direction:column;gap:9px">
            ${S.equipo.filter(u => u.activo !== false).map(u => {
              const n = listaContactos().filter(c => c.responsable === u.id).length;
              const mx = Math.max(1, ...S.equipo.map(x => listaContactos().filter(c => c.responsable === x.id).length));
              return `<div class="row" style="gap:9px">${avatarHTML(u.nombre, 'sm')}
                <span style="flex:1;min-width:0"><span class="trunc" style="display:block;font-size:12.5px;font-weight:600">${esc(u.nombre)}</span>
                <span class="minibar" style="margin-top:3px"><i style="width:${(n / mx) * 100}%"></i></span></span>
                <span class="mono tiny">${n}</span></div>`;
            }).join('')}
            ${listaContactos().filter(c => !c.responsable).length ? `<div class="tiny muted">${listaContactos().filter(c => !c.responsable).length} sin asignar</div>` : ''}
          </div></div>
      </div>
    </div>
  </div>`;
}
function bannerVacio() {
  return `<div class="card"><div class="card-b" style="text-align:center;padding:32px">
    <h3 style="font-size:17px">Todavía no hay asistentes cargados</h3>
    <p class="dim" style="margin:7px auto 15px;max-width:46ch">Sube el Excel de asistentes para empezar. La app compara cada carga contra la base y nunca borra el trabajo comercial.</p>
    <button class="btn primary" data-go="importar">${ico('importar')} Importar Excel</button>
  </div></div>`;
}

/* ================================================================ MI LISTA */
function viewMiLista() {
  const u = meUser();
  if (!u) return viewElegirUsuario();
  const mine = listaContactos().filter(c => c.responsable === S.me);
  const m = metricas(mine);
  const pendientes = mine.filter(c => !esContactado(c)).sort(by(c => c.score || 0, 'desc'));
  return `<div class="stack">
    <div class="card"><div class="card-b" style="display:flex;flex-direction:column;gap:14px">
      <div><div class="eyebrow">Tu progreso</div><h2 style="font-size:22px;margin-top:3px">Hola ${esc(u.nombre)}</h2></div>
      <div class="kpis" style="border-radius:var(--r)">
        ${[['Asignados', m.total], ['Contactados', m.contactados], ['Respondieron', m.respondieron], ['Reuniones', m.agendados], ['Pendientes', m.pendientes]]
          .map(([l, v]) => `<div class="kpi"><div class="k-label">${l}</div><div class="k-val">${v}</div></div>`).join('')}
      </div>
      ${pendientes.length ? `<button class="bignext" id="siguiente">${ico('bolt', 18)} Siguiente contacto</button>` : `<div class="banner ok">${ico('check', 15)} No te quedan contactos pendientes. Buen trabajo.</div>`}
    </div></div>

    <div class="card">
      <div class="card-h"><h3>Contacta estos primero</h3><span class="card-sub">mayor score, aún sin contactar</span></div>
      <div class="card-b" style="padding:8px;display:flex;flex-direction:column;gap:2px">
        ${pendientes.slice(0, 14).map(c => `
          <button class="row" data-open="${c.id}" style="width:100%;padding:9px 10px;border-radius:10px;text-align:left;gap:11px">
            <span class="prio-bar prio-${(c.prioridad || 'baja').toLowerCase().replace(' ', '-')}" style="min-height:30px"></span>
            <span class="score" style="min-width:26px;color:var(--${(PRIORIDADES[c.prioridad] || PRIORIDADES.BAJA).cls})">${c.score}</span>
            <span style="flex:1;min-width:0">
              <span class="trunc" style="display:block;font-weight:680;font-size:13.5px">${esc(c.nombre)}</span>
              <span class="tiny muted trunc" style="display:block">${esc(c.empresa)} · ${esc(c.cargo || 'Cargo pendiente de validar')}</span>
            </span>
            ${chipPrio(c.prioridad)}
          </button>`).join('') || '<div class="empty"><p>Nada pendiente por ahora.</p></div>'}
      </div>
    </div>
    ${mine.length ? `<div class="card"><div class="card-h"><h3>Toda mi lista</h3><span class="card-sub">${mine.length} contactos</span></div>
      ${tablaContactos(mine.sort(by(c => c.score || 0, 'desc')))}</div>` : ''}
  </div>`;
}

/* =============================================================== CONTACTOS */
function barraFiltros() {
  const cs = listaContactos();
  const sectores = uniq(cs.map(c => norm(c.categoria)).filter(Boolean)).sort();
  return `<div class="stack" style="gap:10px">
    <div class="row" style="gap:8px;flex-wrap:wrap">
      <div class="search-wrap" style="flex:1;min-width:210px">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input class="field" id="qInput" placeholder="Buscar por nombre, empresa, cargo…" value="${esc(S.ui.q)}">
      </div>
      <select class="field" id="fResp" style="width:auto;min-width:132px">
        <option value="">Responsable: todos</option>
        <option value="__none__" ${S.ui.fResp === '__none__' ? 'selected' : ''}>Sin asignar</option>
        ${S.equipo.map(u => `<option value="${u.id}" ${S.ui.fResp === u.id ? 'selected' : ''}>${esc(u.nombre)}</option>`).join('')}
      </select>
      <select class="field" id="fEstado" style="width:auto;min-width:126px">
        <option value="">Estado: todos</option>
        ${ORDEN_ESTADO.map(e => `<option value="${esc(e)}" ${S.ui.fEstado === e ? 'selected' : ''}>${esc(e)}</option>`).join('')}
      </select>
      <select class="field" id="fSector" style="width:auto;min-width:126px">
        <option value="">Sector: todos</option>
        ${sectores.map(s => `<option value="${esc(s)}" ${S.ui.fSector === s ? 'selected' : ''}>${esc(sectorInfo(s).label)}</option>`).join('')}
      </select>
      <select class="field" id="fPrio" style="width:auto;min-width:118px">
        <option value="">Prioridad</option>
        ${Object.keys(PRIORIDADES).map(p => `<option value="${p}" ${S.ui.fPrio === p ? 'selected' : ''}>${p}</option>`).join('')}
      </select>
      <button class="btn" id="nuevoContacto">${ico('plus', 15)} Nuevo contacto</button>
      <button class="btn" data-export="xlsx">${ico('importar', 15)} Exportar</button>
    </div>
    <div class="pillbar">
      ${FILTROS.map(f => {
        const n = listaContactos().filter(f.f).length;
        return `<button class="pill" data-filtro="${f.id}" aria-pressed="${S.ui.filtro === f.id}">${f.label}<span class="n">${n}</span></button>`;
      }).join('')}
    </div>
  </div>`;
}
function tablaContactos(lista) {
  const cols = [['prio', 'Prioridad', 'score'], ['nombre', 'Nombre', 'nombre'], ['empresa', 'Empresa', 'empresa'],
    ['cargo', 'Cargo', null], ['sector', 'Sector', 'sector'], ['resp', 'Responsable', 'responsable'],
    ['estado', 'Estado', 'estado'], ['ultimo', 'Últ. contacto', 'ultimo'], ['reunion', 'Reunión', null]];
  if (!lista.length) return `<div class="empty"><h4>Sin resultados</h4><p>Ajusta los filtros o la búsqueda para ver contactos.</p></div>`;
  const vis = lista.slice(0, 400);
  return `<div class="tbl-wrap"><table class="tbl">
    <thead><tr>
      <th class="col-check"><input type="checkbox" id="selAll" ${S.ui.sel.size && S.ui.sel.size === vis.length ? 'checked' : ''}></th>
      ${cols.map(([k, l, s]) => `<th ${s ? `class="sortable" data-sort="${s}"` : ''}>${l}${S.ui.sort === s ? (S.ui.dir === 'desc' ? ' ↓' : ' ↑') : ''}</th>`).join('')}
    </tr></thead>
    <tbody>${vis.map(c => {
      const mt = c.meetingId ? S.meetings.get(c.meetingId) : null;
      const sem = semaforo(c);
      return `<tr data-open="${c.id}" class="${S.ui.sel.has(c.id) ? 'sel' : ''}">
        <td class="col-check"><input type="checkbox" data-sel="${c.id}" ${S.ui.sel.has(c.id) ? 'checked' : ''}></td>
        <td>${scoreCell(c)}</td>
        <td><div class="cell-name trunc" style="max-width:190px">${esc(c.nombre)}</div>
            ${(c.flags || []).length ? `<div class="cell-sub">${ico('warn', 10)} ${esc((c.flags || [])[0])}</div>` : ''}</td>
        <td><div class="trunc" style="max-width:180px">${dashIf(c.empresa)}</div></td>
        <td><div class="trunc cell-sub" style="max-width:180px">${dashIf(c.cargo)}</div></td>
        <td><span class="chip outline sm">${esc(sectorInfo(c.categoria).label)}</span></td>
        <td>${c.responsable ? `<span class="row" style="gap:6px">${avatarHTML(repName(c.responsable), 'sm')}<span class="tiny">${esc(repName(c.responsable))}</span></span>` : '<span class="tiny muted">Sin asignar</span>'}</td>
        <td>${chipEstado(c.estado)}</td>
        <td><span class="tiny ${sem && sem.cls === 'bad' ? '' : 'muted'}" ${sem && sem.cls === 'bad' ? 'style="color:var(--bad);font-weight:650"' : ''}>${c.ultimoContacto ? fmtAgo(c.ultimoContacto) : '—'}</span></td>
        <td>${mt ? `<span class="chip ok sm">${esc(diaLabel(mt.dia))} ${esc(mt.hora)}</span>` : '<span class="tiny muted">—</span>'}</td>
      </tr>`;
    }).join('')}</tbody></table>
    ${lista.length > vis.length ? `<div class="tiny muted" style="padding:10px 12px">Mostrando ${vis.length} de ${lista.length}. Refina la búsqueda para ver el resto.</div>` : ''}
  </div>`;
}
function viewContactos() {
  const lista = contactosFiltrados();
  return `<div class="stack">
    ${barraFiltros()}
    ${S.ui.sel.size ? `<div class="card"><div class="card-b" style="padding:10px 13px;display:flex;gap:9px;align-items:center;flex-wrap:wrap">
      <b class="tiny">${S.ui.sel.size} seleccionados</b>
      <select class="field" id="bulkResp" style="width:auto"><option value="">Reasignar a…</option>
        ${S.equipo.filter(u => u.activo !== false).map(u => `<option value="${u.id}">${esc(u.nombre)}</option>`).join('')}</select>
      <select class="field" id="bulkEstado" style="width:auto"><option value="">Cambiar estado…</option>
        ${ORDEN_ESTADO.map(e => `<option value="${esc(e)}">${esc(e)}</option>`).join('')}</select>
      <button class="btn ghost sm" id="bulkClear">Quitar selección</button>
    </div></div>` : ''}
    <div class="card">${tablaContactos(lista)}</div>
  </div>`;
}

/* ================================================================ EMPRESAS */
function agruparEmpresas() {
  const map = new Map();
  for (const c of listaContactos()) {
    const k = c.empresaKey || normCompany(c.empresa) || '(sin empresa)';
    if (!map.has(k)) map.set(k, { key: k, nombre: c.empresa, items: [] });
    map.get(k).items.push(c);
  }
  return Array.from(map.values()).map(g => {
    g.items.sort(by(c => c.score || 0, 'desc'));
    g.principal = g.items[0];
    g.m = metricas(g.items);
    g.tieneReunion = g.items.some(c => c.meetingId);
    g.score = Math.max(...g.items.map(c => c.score || 0));
    return g;
  }).sort((a, b) => b.items.length - a.items.length || b.score - a.score);
}
function viewEmpresas() {
  const q = norm(S.ui.q);
  let gs = agruparEmpresas();
  if (q) gs = gs.filter(g => norm(g.nombre).includes(q) || g.items.some(c => norm(c.nombre).includes(q)));
  return `<div class="stack">
    <div class="search-wrap" style="max-width:380px">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input class="field" id="qInput" placeholder="Buscar empresa…" value="${esc(S.ui.q)}">
    </div>
    <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(310px,1fr))">
      ${gs.slice(0, 120).map(g => `
        <div class="card">
          <div class="card-h" style="align-items:flex-start">
            <div style="min-width:0">
              <h3 class="trunc">${dashIf(g.nombre)}</h3>
              <div class="card-sub">${g.items.length} asistente${g.items.length > 1 ? 's' : ''} · ${esc(sectorInfo(g.principal.categoria).label)}</div>
            </div>
            ${g.tieneReunion ? '<span class="chip ok sm">Con reunión</span>' : chipPrio(g.principal.prioridad)}
          </div>
          <div class="card-b" style="padding:9px;display:flex;flex-direction:column;gap:1px">
            ${g.items.slice(0, 5).map((c, i) => `
              <button class="row" data-open="${c.id}" style="width:100%;padding:7px 8px;border-radius:8px;text-align:left;gap:9px">
                <span class="score" style="min-width:22px;color:var(--${(PRIORIDADES[c.prioridad] || PRIORIDADES.BAJA).cls})">${c.score}</span>
                <span style="flex:1;min-width:0">
                  <span class="trunc" style="display:block;font-weight:650;font-size:12.5px">${esc(c.nombre)}${i === 0 ? ' <span class="chip accent sm" style="margin-left:4px">Contactar primero</span>' : ''}</span>
                  <span class="tiny muted trunc" style="display:block">${dashIf(c.cargo)}</span>
                </span>
                ${chipEstado(c.estado).replace('chip ', 'chip sm ')}
              </button>`).join('')}
            ${g.items.length > 5 ? `<div class="tiny muted" style="padding:5px 8px">+${g.items.length - 5} más</div>` : ''}
          </div>
          ${g.tieneReunion ? `<div style="padding:0 13px 12px"><div class="banner warn" style="padding:7px 10px">${ico('warn', 14)} Ya existe reunión programada con esta empresa. Evita mensajes duplicados.</div></div>` : ''}
        </div>`).join('')}
    </div>
  </div>`;
}

/* ================================================================== AGENDA */
function viewAgenda() {
  const dia = S.ui.agendaDia;
  const cols = S.agendas;
  const horas = uniq(cols.flatMap(a => slotsDe(a, dia).map(s => s.hora))).sort();
  const misReuniones = Array.from(S.meetings.values()).filter(m => m.dia === dia);
  return `<div class="stack">
    <div class="row" style="gap:9px;flex-wrap:wrap">
      <div class="seg">${S.settings.dias.map(d => `<button data-dia="${d.id}" aria-pressed="${dia === d.id}">${esc(d.label)}${d.fecha ? ' · ' + esc(d.fecha) : ''}</button>`).join('')}</div>
      <span class="chip neutral">${misReuniones.length} reuniones este día</span>
      <div style="margin-left:auto" class="btn-row">
        <button class="btn" data-export="reuniones">${ico('importar', 15)} Exportar agenda</button>
        ${isAdmin() ? `<button class="btn" data-go="admin">${ico('admin', 15)} Configurar agendas</button>` : ''}
      </div>
    </div>
    <div class="card agenda-grid">
      ${horas.length ? `<table class="cal">
        <thead><tr><th class="t-col">Hora</th>${cols.map(a => `<th>${esc(a.nombre)}</th>`).join('')}</tr></thead>
        <tbody>${horas.map(h => `<tr>
          <td class="t-col">${h}</td>
          ${cols.map(a => {
            const s = slotsDe(a, dia).find(x => x.hora === h);
            if (!s) return '<td></td>';
            if (s.bloqueado) return `<td><span class="slot blocked">${esc(s.motivo)}</span></td>`;
            const mt = reunionEn(a.id, dia, h);
            if (mt) return `<td><button class="slot busy" data-meeting="${esc(mt.id)}">
              <span class="s-emp trunc">${esc(mt.empresa || mt.contacto || '')}</span>
              <span class="s-sub trunc">${esc(mt.contacto || '')} · ${esc(repName(mt.contactadoPor))}</span></button></td>`;
            return `<td><button class="slot free" data-slot="${a.id}|${dia}|${h}">Disponible</button></td>`;
          }).join('')}
        </tr>`).join('')}</tbody></table>`
      : `<div class="empty"><h4>Este día no tiene horarios configurados</h4><p>Actívalo desde Administración → Agendas.</p></div>`}
    </div>
    <div class="card"><div class="card-h"><h3>Reuniones por comercial</h3><span class="card-sub">quién consiguió cada reunión</span></div>
      <div class="card-b" style="display:flex;gap:8px;flex-wrap:wrap">
        ${S.equipo.filter(u => u.activo !== false).map(u => {
          const n = Array.from(S.meetings.values()).filter(m => m.contactadoPor === u.id).length;
          return `<span class="chip ${n ? 'accent' : 'outline'}">${esc(u.nombre)} · ${n}</span>`;
        }).join('')}
      </div></div>
  </div>`;
}

/* =========================================================== SEGUIMIENTOS */
function viewSeguimientos() {
  const cs = listaContactos().filter(c => c.proximoSeguimiento && (!S.me || isAdmin() || c.responsable === S.me))
    .sort(by(c => c.proximoSeguimiento, 'asc'));
  const g = { bad: [], warn: [], ok: [] };
  cs.forEach(c => { const s = semaforo(c); if (s) g[s.cls].push(c); });
  const bloque = (titulo, arr, cls, sub) => `
    <div class="card"><div class="card-h"><h3>${titulo}</h3><span class="chip ${cls} sm">${arr.length}</span><span class="card-sub" style="margin-left:auto">${sub}</span></div>
    <div class="card-b" style="padding:8px;display:flex;flex-direction:column;gap:1px">
      ${arr.length ? arr.map(c => `<button class="row" data-open="${c.id}" style="width:100%;padding:8px 9px;border-radius:9px;text-align:left;gap:10px">
        <span style="flex:1;min-width:0"><span class="trunc" style="display:block;font-weight:650;font-size:13px">${esc(c.nombre)}</span>
        <span class="tiny muted trunc" style="display:block">${esc(c.empresa)} · ${esc(repName(c.responsable))}</span></span>
        <span class="tiny mono">${fmtD(c.proximoSeguimiento)}</span>${chipEstado(c.estado).replace('chip ', 'chip sm ')}</button>`).join('')
      : '<div class="empty" style="padding:20px"><p>Nada aquí.</p></div>'}
    </div></div>`;
  return `<div class="stack">
    <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">
      ${bloque('Atrasados', g.bad, 'bad', 'la fecha ya pasó')}
      ${bloque('Para hoy', g.warn, 'warn', 'toca hoy')}
      ${bloque('Al día', g.ok, 'ok', 'programados')}
    </div>
  </div>`;
}

/* ================================================================ CALIDAD */
function viewCalidad() {
  const cs = listaContactos().filter(c => (c.flags || []).length).sort(by(c => c.revisionCalidad === 'PENDIENTE' ? 0 : 1));
  const dups = detectarDuplicados();
  return `<div class="stack">
    <div class="banner info">${ico('warn', 15)} <div>Estos registros vienen incompletos o sospechosos desde el archivo original. <b>La app nunca inventa información</b>: los campos faltantes se muestran como “Pendiente de validar”.</div></div>
    <div class="card">
      <div class="card-h"><h3>Registros por revisar</h3><span class="chip warn sm">${cs.filter(c => c.revisionCalidad === 'PENDIENTE').length} pendientes</span></div>
      <div class="tbl-wrap"><table class="tbl" style="min-width:760px">
        <thead><tr><th>Nombre</th><th>Empresa</th><th>Cargo</th><th>Problemas detectados</th><th>Estado</th><th></th></tr></thead>
        <tbody>${cs.map(c => `<tr data-open="${c.id}">
          <td class="cell-name">${esc(c.nombre)}</td><td>${dashIf(c.empresa)}</td><td class="cell-sub">${dashIf(c.cargo)}</td>
          <td>${(c.flags || []).map(f => `<span class="chip warn sm" style="margin:1px 2px 1px 0">${esc(f)}</span>`).join('')}</td>
          <td>${c.revisionCalidad === 'VALIDADO' ? '<span class="chip ok sm">Validado</span>' : c.revisionCalidad === 'CORREGIDO' ? '<span class="chip info sm">Corregido</span>' : '<span class="chip neutral sm">Pendiente</span>'}</td>
          <td><span class="btn-row" style="flex-wrap:nowrap">
            <button class="btn sm" data-qual="${c.id}|CORREGIDO">Corregido</button>
            <button class="btn sm" data-qual="${c.id}|VALIDADO">Validar</button></span></td>
        </tr>`).join('') || '<tr><td colspan="6"><div class="empty"><p>No hay registros con problemas detectados.</p></div></td></tr>'}
        </tbody></table></div>
    </div>
    <div class="card">
      <div class="card-h"><h3>Posibles duplicados</h3><span class="chip warn sm">${dups.length}</span><span class="card-sub" style="margin-left:auto">nombre y empresa muy parecidos</span></div>
      <div class="card-b" style="padding:9px;display:flex;flex-direction:column;gap:7px">
        ${dups.length ? dups.slice(0, 40).map(([a, b, s]) => `
          <div class="row" style="gap:10px;border:1px solid var(--line);border-radius:10px;padding:8px 10px;flex-wrap:wrap">
            <button class="row" data-open="${a.id}" style="gap:7px;flex:1;min-width:190px;text-align:left">
              <span style="min-width:0"><span class="trunc" style="display:block;font-weight:650;font-size:12.5px">${esc(a.nombre)}</span>
              <span class="tiny muted trunc" style="display:block">${esc(a.empresa)}</span></span></button>
            <span class="chip outline sm">${Math.round(s * 100)}% similar</span>
            <button class="row" data-open="${b.id}" style="gap:7px;flex:1;min-width:190px;text-align:left">
              <span style="min-width:0"><span class="trunc" style="display:block;font-weight:650;font-size:12.5px">${esc(b.nombre)}</span>
              <span class="tiny muted trunc" style="display:block">${esc(b.empresa)}</span></span></button>
          </div>`).join('') : '<div class="empty" style="padding:20px"><p>Sin duplicados detectados.</p></div>'}
      </div>
    </div>
  </div>`;
}
function detectarDuplicados() {
  const cs = listaContactos(), out = [];
  const porInicial = new Map();
  cs.forEach(c => { const k = nameKey(c.nombre).slice(0, 3); if (!porInicial.has(k)) porInicial.set(k, []); porInicial.get(k).push(c); });
  for (const grupo of porInicial.values()) {
    for (let i = 0; i < grupo.length; i++) for (let j = i + 1; j < grupo.length; j++) {
      const sn = simName(grupo[i].nombre, grupo[j].nombre);
      if (sn < 0.85) continue;
      const se = simCompany(grupo[i].empresa, grupo[j].empresa);
      if (sn * 0.6 + se * 0.4 >= 0.85) out.push([grupo[i], grupo[j], sn * 0.6 + se * 0.4]);
    }
  }
  return out.sort((a, b) => b[2] - a[2]);
}

/* ============================================================== ANALYTICS */
function viewAnalytics() {
  const m = metricas();
  return `<div class="stack">
    ${kpiRow(m)}
    <div class="card"><div class="card-h"><h3>Embudo</h3></div><div class="card-b">${funnelHTML(m)}</div></div>
    <div class="card"><div class="card-h"><h3>Por sector</h3><span class="card-sub">respuesta y conversión</span></div>${tablaPorSector()}</div>
    <div class="card"><div class="card-h"><h3>Por comercial</h3></div>${tablaPorComercial()}</div>
    <div class="card"><div class="card-h"><h3>Distribución de prioridad</h3></div>
      <div class="card-b" style="display:flex;flex-direction:column;gap:9px">
        ${Object.keys(PRIORIDADES).map(p => {
          const cs = listaContactos().filter(c => c.prioridad === p);
          const mm = metricas(cs);
          return `<div class="fn-row"><div class="fn-label">${chipPrio(p)}</div>
            <div class="fn-track"><div class="fn-fill" style="width:${Math.max(0.6, pct(cs.length, m.total))}%;background:var(--${PRIORIDADES[p].cls === 'neutral' ? 'neutral' : PRIORIDADES[p].cls})"></div>
            <span class="fn-pct">${mm.agendados} reuniones</span></div><div class="fn-val">${cs.length}</div></div>`;
        }).join('')}
      </div></div>
    <div class="card"><div class="card-h"><h3>Historial de importaciones</h3></div>
      <div class="tbl-wrap"><table class="tbl" style="min-width:760px">
        <thead><tr><th>Fecha</th><th>Archivo</th><th>Usuario</th><th>Registros</th><th>Nuevos</th><th>Actualizados</th><th>Duplicados</th><th>Ausentes</th></tr></thead>
        <tbody>${S.imports.length ? S.imports.map(i => `<tr>
          <td class="mono tiny">${fmtDT(i.ts)}</td><td class="trunc" style="max-width:190px">${esc(i.archivo)}</td><td>${esc(i.usuario)}</td>
          <td class="mono">${i.registros}</td><td class="mono" style="color:var(--ok)">+${i.nuevos}</td>
          <td class="mono">${i.actualizados}</td><td class="mono">${i.duplicados}</td><td class="mono">${i.desaparecidos}</td>
        </tr>`).join('') : '<tr><td colspan="8"><div class="empty" style="padding:22px"><p>Sin importaciones registradas.</p></div></td></tr>'}
        </tbody></table></div></div>
  </div>`;
}
</script>
