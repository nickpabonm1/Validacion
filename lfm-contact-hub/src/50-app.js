<script>
/* ============================================================================
   50-app.js · importación, administración, ficha de contacto, modales y eventos
   ========================================================================== */

/* ============================================================== IMPORTAR */
function viewImportar() {
  const a = S.pendingImport;
  return `<div class="stack">
    ${!a ? `
    <div class="card"><div class="card-b">
      <div class="drop" id="drop">
        <div style="font-weight:700;font-size:15px">Arrastra aquí el Excel de asistentes</div>
        <p class="dim tiny" style="margin:6px auto 14px;max-width:52ch">Acepta <b>.xlsx</b> y <b>.csv</b>. Se compara contra la base actual y verás una previsualización antes de aplicar nada.</p>
        <button class="btn primary" id="pickFile">${ico('importar', 15)} Elegir archivo</button>
        <input type="file" id="fileInput" accept=".xlsx,.csv" style="display:none">
      </div>
      <div class="banner ok" style="margin-top:13px">${ico('check', 15)}
        <div><b>Tu trabajo comercial nunca se pierde.</b> Responsable, estado, intentos, notas, correos, teléfonos, reuniones e historial se conservan siempre: el Excel solo actualiza o complementa los datos del asistente.</div></div>
    </div></div>` : previewImport(a)}

    <div class="card"><div class="card-h"><h3>Historial de importaciones</h3><span class="card-sub">${S.imports.length} registradas</span></div>
      <div class="tbl-wrap"><table class="tbl" style="min-width:820px">
        <thead><tr><th>Fecha</th><th>Archivo</th><th>Usuario</th><th>Registros</th><th>Nuevos</th><th>Actualizados</th><th>Duplicados</th><th>Incompletos</th><th>Ausentes</th><th>Reparto</th></tr></thead>
        <tbody>${S.imports.length ? S.imports.map(i => `<tr>
          <td class="mono tiny">${fmtDT(i.ts)}</td><td class="trunc" style="max-width:180px">${esc(i.archivo)}</td><td>${esc(i.usuario)}</td>
          <td class="mono">${i.registros}</td><td class="mono" style="color:var(--ok)">+${i.nuevos}</td><td class="mono">${i.actualizados}</td>
          <td class="mono">${i.duplicados}</td><td class="mono">${i.incompletos}</td><td class="mono">${i.desaparecidos}</td>
          <td class="tiny muted trunc" style="max-width:220px">${esc((i.reparto || []).map(r => `${r.rep} ${r.n}`).join(' · '))}</td>
        </tr>`).join('') : '<tr><td colspan="10"><div class="empty" style="padding:22px"><p>Aún no se ha importado ningún archivo.</p></div></td></tr>'}
        </tbody></table></div></div>
  </div>`;
}
function previewImport(a) {
  const foco = S.ui.impFoco || 'nuevos';
  const cards = [
    ['nuevos', 'Nuevos', a.nuevos.length, 'new'], ['actualizados', 'Actualizados', a.actualizados.length, 'upd'],
    ['duplicados', 'Posibles duplicados', a.duplicados.length, 'dup'], ['incompletos', 'Datos incompletos', a.incompletos.length, 'inc'],
    ['sinCambios', 'Sin cambios', a.sinCambios.length, 'same'], ['desaparecidos', 'Ya no aparecen', a.desaparecidos.length, 'gone'],
  ];
  return `<div class="card">
    <div class="card-h"><div><h3>Previsualización · ${esc(a.meta.archivo)}</h3>
      <div class="card-sub">${a.total} registros leídos · nada se ha modificado todavía</div></div>
      <button class="btn ghost" id="cancelImport">Cancelar</button>
    </div>
    <div class="card-b" style="display:flex;flex-direction:column;gap:14px">
      <div class="diffgrid">
        ${cards.map(([k, l, n, cls]) => `<button class="diffcard ${cls}" data-imp-foco="${k}" aria-pressed="${foco === k}">
          <div class="d-n">${k === 'nuevos' ? '+' : ''}${n}</div><div class="d-l">${l}</div></button>`).join('')}
      </div>
      ${a.desaparecidos.length ? `<div class="banner warn">${ico('warn', 15)} <div>${a.desaparecidos.length} contactos de la base no vienen en este archivo. <b>No se eliminan</b>: se marcan como “ya no aparece en la lista” y conservan todo su historial.</div></div>` : ''}
      <div style="border:1px solid var(--line);border-radius:var(--r);overflow:hidden">${detalleImport(a, foco)}</div>
      <div class="row" style="gap:9px;flex-wrap:wrap">
        <button class="btn primary lg" id="applyImport">${ico('check', 16)} Aplicar actualización</button>
        <span class="tiny muted">Los ${a.nuevos.length} contactos nuevos se repartirán de forma equilibrada entre ${S.equipo.filter(u => u.activo !== false).length} comerciales.</span>
      </div>
    </div>
  </div>`;
}
function detalleImport(a, foco) {
  const wrap = inner => `<div style="max-height:330px;overflow:auto">${inner}</div>`;
  const fila = (c, extra) => `<tr><td class="cell-name">${esc(c.nombre)}</td><td>${dashIf(c.empresa)}</td>
    <td class="cell-sub">${dashIf(c.cargo)}</td><td><span class="chip outline sm">${esc(sectorInfo(c.categoria).label)}</span></td>${extra || ''}</tr>`;
  const head = extra => `<table class="tbl" style="min-width:640px"><thead><tr><th>Nombre</th><th>Empresa</th><th>Cargo</th><th>Sector</th>${extra || ''}</tr></thead><tbody>`;
  if (foco === 'nuevos') return wrap(a.nuevos.length ? head() + a.nuevos.map(n => fila(n.fila)).join('') + '</tbody></table>' : vacio('Sin contactos nuevos.'));
  if (foco === 'actualizados') return wrap(a.actualizados.length ? head('<th>Cambios</th>') + a.actualizados.map(u =>
    fila(u.fila, `<td class="tiny">${u.cambios.map(ch => `<div><b>${esc(ch.campo)}</b>: <span class="muted">${esc(ch.antes || '—')}</span> → ${esc(ch.ahora)}</div>`).join('')}</td>`)).join('') + '</tbody></table>' : vacio('Sin cambios en contactos existentes.'));
  if (foco === 'duplicados') return wrap(a.duplicados.length ? head('<th>Motivo</th>') + a.duplicados.map(d =>
    fila(d.fila, `<td class="tiny">${esc(d.motivo)}${d.match ? `<div class="muted">con: ${esc(d.match.nombre)} · ${esc(d.match.empresa)}</div>` : ''}</td>`)).join('') + '</tbody></table>' : vacio('Sin duplicados detectados.'));
  if (foco === 'incompletos') return wrap(a.incompletos.length ? head('<th>Problemas</th>') + a.incompletos.map(i =>
    fila(i.fila, `<td>${i.flags.map(f => `<span class="chip warn sm" style="margin:1px">${esc(f)}</span>`).join('')}</td>`)).join('') + '</tbody></table>' : vacio('Todos los registros vienen completos.'));
  if (foco === 'desaparecidos') return wrap(a.desaparecidos.length ? head('<th>Estado actual</th>') + a.desaparecidos.map(d =>
    fila(d.match, `<td>${chipEstado(d.match.estado)}</td>`)).join('') + '</tbody></table>' : vacio('Todos los contactos siguen en la lista.'));
  return wrap(a.sinCambios.length ? head() + a.sinCambios.slice(0, 200).map(s => fila(s.fila)).join('') + '</tbody></table>' : vacio('Nada sin cambios.'));
}
const vacio = t => `<div class="empty" style="padding:26px"><p>${esc(t)}</p></div>`;

async function procesarArchivo(file) {
  try {
    toast('Leyendo ' + file.name + '…');
    let filas = [];
    if (/\.csv$/i.test(file.name)) {
      const txt = await file.text();
      const sep = (txt.split('\n')[0].match(/;/g) || []).length >= (txt.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
      const rows = txt.split(/\r?\n/).filter(Boolean).map(l => l.split(sep).map(v => v.replace(/^"|"$/g, '').trim()));
      const map = mapearColumnas(rows[0] || []);
      filas = rows.slice(1).map(r => filaAContacto(r, map));
    } else {
      const buf = await file.arrayBuffer();
      const wb = await readXlsx(buf);
      const hoja = wb.sheets.find(s => /asistent|contact|lead|datos/i.test(s.name) && s.rows.length > 1) || wb.sheets.find(s => s.rows.length > 1);
      if (!hoja) throw new Error('El archivo no tiene filas de datos.');
      const map = mapearColumnas(hoja.rows[0]);
      if (map.nombre == null) throw new Error('No se encontró una columna NOMBRE en la primera fila.');
      filas = hoja.rows.slice(1).map(r => filaAContacto(r, map)).filter(f => f.nombre || f.empresa);
    }
    if (!filas.length) throw new Error('No se leyeron filas de datos.');
    const a = analizarImportacion(filas);
    a.meta = { archivo: file.name };
    S.pendingImport = a;
    S.ui.impFoco = 'nuevos';
    render();
    toast('Archivo analizado', 'ok', `${filas.length} registros · ${a.nuevos.length} nuevos`);
  } catch (e) {
    toast('No se pudo leer el archivo', 'bad', (e && e.message) || 'Formato no reconocido');
  }
}

/* =========================================================== ADMINISTRACIÓN */
function viewAdmin() {
  const s = S.settings;
  return `<div class="stack">
    <div class="card"><div class="card-h"><h3>Evento</h3><span class="card-sub">reutiliza la plataforma en otros eventos</span></div>
      <div class="card-b form-row two">
        <div><label class="lbl">Nombre del evento</label><input class="field" data-set="evento.nombre" value="${esc(s.evento.nombre)}"></div>
        <div><label class="lbl">Abreviatura</label><input class="field" data-set="evento.abrev" value="${esc(s.evento.abrev)}"></div>
        ${s.dias.map((d, i) => `<div><label class="lbl">Día ${i + 1} · etiqueta y fecha</label>
          <div class="row" style="gap:7px"><input class="field" data-set="dias.${i}.label" value="${esc(d.label)}" style="flex:1">
          <input class="field" type="date" data-set="dias.${i}.fecha" value="${esc(d.fecha)}" style="flex:1"></div></div>`).join('')}
      </div></div>

    <div class="card"><div class="card-h"><h3>Equipo de prospección</h3><button class="btn sm" id="addRep">${ico('plus', 14)} Agregar persona</button></div>
      <div class="tbl-wrap"><table class="tbl" style="min-width:640px">
        <thead><tr><th>Persona</th><th>Rol</th><th>Contactos</th><th>Activo</th><th></th></tr></thead>
        <tbody>${S.equipo.map((u, i) => {
          const n = listaContactos().filter(c => c.responsable === u.id).length;
          return `<tr style="cursor:default">
            <td><span class="row" style="gap:8px">${avatarHTML(u.nombre, 'sm')}<input class="field" data-rep="${i}.nombre" value="${esc(u.nombre)}" style="max-width:170px"></span></td>
            <td><select class="field" data-rep="${i}.rol" style="max-width:160px">${Object.entries(ROLES).map(([k, v]) => `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v}</option>`).join('')}</select></td>
            <td class="mono">${n}</td>
            <td><input type="checkbox" data-rep-activo="${i}" ${u.activo !== false ? 'checked' : ''}></td>
            <td><button class="btn sm danger" data-rep-del="${i}" ${n ? 'title="Tiene contactos asignados: se reasignarán"' : ''}>Quitar</button></td>
          </tr>`;
        }).join('')}</tbody></table></div>
      <div class="card-b" style="border-top:1px solid var(--line);display:flex;gap:9px;flex-wrap:wrap;align-items:center">
        <button class="btn" id="redistribuir">${ico('bolt', 15)} Redistribuir sin asignar</button>
        <button class="btn" id="rebalance">Reequilibrar toda la base</button>
        <button class="btn" id="recalc">Recalcular scores</button>
        <span class="tiny muted">El reequilibrio respeta empresas ya trabajadas y no toca el historial.</span>
      </div></div>

    <div class="card"><div class="card-h"><h3>Agendas de reunión</h3><button class="btn sm" id="addCal">${ico('plus', 14)} Agregar agenda</button></div>
      <div class="card-b stack">
        <div class="banner info">${ico('warn', 15)} <div>Las <b>agendas</b> (dónde ocurre la cita) son distintas de los <b>prospectores</b> (quién la consiguió). Cada reunión guarda las dos cosas.</div></div>
        ${S.agendas.map((a, i) => `<div style="border:1px solid var(--line);border-radius:var(--r);padding:12px">
          <div class="row" style="gap:8px;flex-wrap:wrap">
            <input class="field" data-cal="${i}.nombre" value="${esc(a.nombre)}" style="max-width:190px;font-weight:700">
            <label class="tiny muted">Bloque</label>
            <select class="field" data-cal="${i}.bloque" style="width:auto">${[10, 15, 20, 30].map(b => `<option value="${b}" ${a.bloque === b ? 'selected' : ''}>${b} min</option>`).join('')}</select>
            <button class="btn sm danger" data-cal-del="${i}" style="margin-left:auto">Quitar</button>
          </div>
          <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr));margin-top:10px">
            ${S.settings.dias.map(d => {
              const cfg = (a.dias || {})[d.id] || { ...DEF_AGENDA_DIA };
              return `<div style="background:var(--surface-2);border-radius:9px;padding:9px 10px">
                <div class="row" style="justify-content:space-between"><b class="tiny">${esc(d.label)}</b>
                  <label class="tiny row" style="gap:5px"><input type="checkbox" data-cald="${i}.${d.id}.activo" ${cfg.activo !== false ? 'checked' : ''}> activo</label></div>
                <div class="row" style="gap:6px;margin-top:7px">
                  <input class="field" type="time" data-cald="${i}.${d.id}.inicio" value="${esc(cfg.inicio)}">
                  <span class="tiny muted">a</span>
                  <input class="field" type="time" data-cald="${i}.${d.id}.fin" value="${esc(cfg.fin)}"></div>
                <div class="row" style="gap:6px;margin-top:6px">
                  <span class="tiny muted" style="min-width:56px">Almuerzo</span>
                  <input class="field" type="time" data-cald="${i}.${d.id}.almuerzoInicio" value="${esc(cfg.almuerzoInicio || '')}">
                  <input class="field" type="time" data-cald="${i}.${d.id}.almuerzoFin" value="${esc(cfg.almuerzoFin || '')}"></div>
              </div>`;
            }).join('')}
          </div></div>`).join('')}
      </div></div>

    <div class="card"><div class="card-h"><h3>Speech y respuestas rápidas</h3></div>
      <div class="card-b stack">
        <div class="banner warn">${ico('warn', 15)} <div>No afirmes cumplimiento normativo que no haya sido validado internamente. El texto de la Ley 2573 de 2026 está redactado como <b>tema de conversación</b>, no como declaración de cumplimiento.</div></div>
        <div><label class="lbl">Speech principal</label><textarea class="field" data-set="speech" style="min-height:132px">${esc(s.speech)}</textarea></div>
        <div><label class="lbl">Variante · Ley 2573 de 2026</label><textarea class="field" data-set="speechLey" style="min-height:112px">${esc(s.speechLey)}</textarea></div>
        <label class="row tiny" style="gap:7px"><input type="checkbox" data-set-check="usarSpeechLey" ${s.usarSpeechLey ? 'checked' : ''}> Mostrar la variante de la Ley 2573 como speech por defecto en las fichas</label>
        <div><label class="lbl">Respuestas rápidas</label>
          <div class="stack" style="gap:8px">${s.respuestas.map((r, i) => `
            <div style="border:1px solid var(--line);border-radius:9px;padding:9px">
              <input class="field" data-resp="${i}.label" value="${esc(r.label)}" style="font-weight:650;margin-bottom:6px">
              <textarea class="field" data-resp="${i}.texto" style="min-height:64px">${esc(r.texto)}</textarea>
            </div>`).join('')}</div></div>
      </div></div>

    <div class="card"><div class="card-h"><h3>Datos y respaldo</h3></div>
      <div class="card-b btn-row">
        <button class="btn" data-export="xlsx">${ico('importar', 15)} Exportar Excel completo</button>
        <button class="btn" data-export="csv">Exportar CSV</button>
        <button class="btn" data-export="reuniones">Exportar solo reuniones</button>
      </div></div>
  </div>`;
}

/* ========================================================= FICHA CONTACTO */
function abrirContacto(id) {
  S.ui.openContact = id;
  announce();
  pintarDrawer();
}
function cerrarCapas() {
  S.ui.openContact = null;
  $('#layer').innerHTML = '';
  announce();
}
function pintarDrawer() {
  const c = S.contacts.get(S.ui.openContact);
  if (!c) { cerrarCapas(); return; }
  const play = sectorPlay(c.categoria);
  const mt = c.meetingId ? S.meetings.get(c.meetingId) : null;
  const empresaGrupo = listaContactos().filter(x => x.empresaKey && x.empresaKey === c.empresaKey);
  const otraReunion = empresaGrupo.find(x => x.id !== c.id && x.meetingId);
  const speech = (S.settings.usarSpeechLey ? S.settings.speechLey : S.settings.speech) || '';
  const sem = semaforo(c);

  $('#layer').innerHTML = `
  <div class="scrim" data-close></div>
  <aside class="drawer" role="dialog" aria-label="Ficha de contacto">
    <div class="drawer-h">
      <div style="min-width:0;flex:1">
        <div class="row" style="gap:7px;margin-bottom:3px">${chipPrio(c.prioridad)}<span class="score">Score ${c.score}</span>
          ${c.ausenteEnExcel ? '<span class="chip warn sm">No está en el último Excel</span>' : ''}
          ${c.editadoManualmente ? '<span class="chip info sm">Editado a mano</span>' : ''}</div>
        <h3 style="font-size:17px">${esc(c.nombre)}</h3>
        <div class="tiny muted">${dashIf(c.cargo)} · ${dashIf(c.empresa)}</div>
      </div>
      <button class="x-btn" data-close>${ico('x', 16)}</button>
    </div>
    <div class="drawer-b">
      <div id="presenceBox"></div>
      ${otraReunion ? `<div class="banner warn">${ico('warn', 15)} <div><b>Ya existe reunión programada con esta empresa</b> (${esc(otraReunion.nombre)}). Evita mensajes duplicados.</div></div>` : ''}
      ${(c.flags || []).length ? `<div class="banner warn">${ico('warn', 15)} <div>${c.flags.map(esc).join(' · ')}. La app no completa estos datos automáticamente.</div></div>` : ''}

      <div class="btn-row">
        <button class="btn primary" data-act="contactado">${ico('check', 15)} Marcar contactado</button>
        <button class="btn" data-act="respondio">Registrar respuesta</button>
        ${mt ? `<button class="btn danger" data-act="cancelar">Cancelar reunión</button>` : `<button class="btn" data-act="agendar">${ico('agenda', 15)} Agendar reunión</button>`}
      </div>

      <div class="card"><div class="card-h" style="padding:11px 13px"><h3 style="font-size:13px">Speech ${esc(S.settings.evento.abrev || 'LFM')}</h3>
        <button class="btn sm" data-copy="speech">${ico('copy', 13)} Copiar mensaje</button></div>
        <div style="padding:11px 13px"><div class="speech" id="speechTxt">${esc(speech)}</div>
          <div class="btn-row" style="margin-top:9px">
            ${S.settings.respuestas.map((r, i) => `<button class="btn sm" data-copy="r${i}">${esc(r.label)}</button>`).join('')}
          </div></div></div>

      <div class="card"><div class="card-h" style="padding:11px 13px"><h3 style="font-size:13px">¿Por qué contactar esta empresa?</h3><span class="hyp" style="margin-left:auto">Hipótesis comercial</span></div>
        <div style="padding:11px 13px;display:flex;flex-direction:column;gap:10px">
          <div><div class="eyebrow" style="margin-bottom:5px">Posibles oportunidades</div>
            <ul class="reasons">${play.casos.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
          ${(c.casos || []).length ? `<div><div class="eyebrow" style="margin-bottom:5px">Señales en el cargo</div>
            <div>${c.casos.map(x => `<span class="chip accent sm" style="margin:2px 3px 2px 0">${esc(x)}</span>`).join('')}</div></div>` : ''}
          <div><div class="eyebrow" style="margin-bottom:4px">Ángulo recomendado</div>
            <div class="tiny dim" style="line-height:1.55">${esc(play.angulo)}</div></div>
          <div class="tiny muted" style="border-top:1px solid var(--line);padding-top:8px">Estas oportunidades se infieren del sector y del cargo. No provienen de información verificada de la empresa.</div>
        </div></div>

      <div class="card"><div class="card-h" style="padding:11px 13px"><h3 style="font-size:13px">Datos del asistente</h3>
        <span class="card-sub" style="margin-left:auto">origen: ${c.origen === 'manual' ? 'creado a mano' : 'Excel'}</span></div>
        <div style="padding:11px 13px;display:flex;flex-direction:column;gap:11px">
          <div class="banner info" style="padding:7px 10px">${ico('warn', 14)}
            <div>Corrige aquí lo que vino mal del archivo. <b>Se guarda solo</b> al salir del campo, y una importación posterior no lo pisa.</div></div>
          <div class="form-row two">
            <div><label class="lbl">Nombre</label><input class="field" data-c="nombre" value="${esc(c.nombre || '')}" placeholder="Nombre completo"></div>
            <div><label class="lbl">Empresa</label><input class="field" data-c="empresa" value="${esc(c.empresa || '')}" placeholder="Pendiente de validar"></div>
            <div><label class="lbl">Cargo</label><input class="field" data-c="cargo" value="${esc(c.cargo || '')}" placeholder="Pendiente de validar"></div>
            <div><label class="lbl">Categoría / sector</label><select class="field" data-c="categoria">
              ${uniq(Object.keys(SECTORES).concat(norm(c.categoria) ? [norm(c.categoria)] : [])).map(k =>
                `<option value="${esc(k)}" ${norm(c.categoria) === k ? 'selected' : ''}>${esc(sectorInfo(k).label)}</option>`).join('')}
            </select></div>
            <div><label class="lbl">Prioridad</label><select class="field" data-c="prioridadManual">
              <option value="">Automática (${esc(c.prioridad || 'BAJA')})</option>
              ${Object.keys(PRIORIDADES).map(pr => `<option value="${pr}" ${c.prioridadManual === pr ? 'selected' : ''}>Fijar en ${pr}</option>`).join('')}
            </select></div>
            <div><label class="lbl">Revisión de calidad</label><select class="field" data-c="revisionCalidad">
              ${['PENDIENTE', 'CORREGIDO', 'VALIDADO'].map(k => `<option value="${k}" ${(c.revisionCalidad || 'PENDIENTE') === k ? 'selected' : ''}>${k.charAt(0) + k.slice(1).toLowerCase()}</option>`).join('')}
            </select></div>
          </div>
        </div></div>

      <div class="card"><div class="card-h" style="padding:11px 13px"><h3 style="font-size:13px">Datos operativos</h3></div>
        <div style="padding:11px 13px;display:flex;flex-direction:column;gap:11px">
          <div class="form-row two">
            <div><label class="lbl">Responsable</label><select class="field" data-c="responsable">
              <option value="">Sin asignar</option>
              ${S.equipo.filter(u => u.activo !== false).map(u => `<option value="${u.id}" ${c.responsable === u.id ? 'selected' : ''}>${esc(u.nombre)}</option>`).join('')}</select></div>
            <div><label class="lbl">Estado</label><select class="field" data-c="estado">
              ${ORDEN_ESTADO.map(e => `<option value="${esc(e)}" ${c.estado === e ? 'selected' : ''}>${e}</option>`).join('')}</select></div>
            <div><label class="lbl">Correo</label><input class="field" data-c="email" type="email" value="${esc(c.email || '')}" placeholder="Pendiente de validar"></div>
            <div><label class="lbl">Teléfono</label><input class="field" data-c="telefono" value="${esc(c.telefono || '')}" placeholder="Pendiente de validar"></div>
            <div><label class="lbl">Próximo seguimiento</label><input class="field" type="date" data-c="proximoSeguimiento" value="${c.proximoSeguimiento ? new Date(c.proximoSeguimiento).toISOString().slice(0, 10) : ''}">
              ${sem ? `<div class="tiny" style="margin-top:4px;color:var(--${sem.cls})">${sem.label}</div>` : ''}</div>
            <div><label class="lbl">Intentos</label><input class="field mono" data-c="intentos" type="number" min="0" value="${c.intentos || 0}"></div>
          </div>
          <div><label class="lbl">Notas</label><textarea class="field" data-c="notas" placeholder="Lo que dijo, acuerdos, contexto…">${esc(c.notas || '')}</textarea></div>
          <dl class="kv">
            <dt>Sector</dt><dd>${esc(sectorInfo(c.categoria).label)}</dd>
            <dt>Nivel</dt><dd>${esc(seniorityOf(c.cargo).label)}</dd>
            <dt>Últ. contacto</dt><dd>${c.ultimoContacto ? fmtDT(c.ultimoContacto) : 'Sin contactar'}</dd>
            ${mt ? `<dt>Reunión</dt><dd>${esc(agendaNombre(mt.agendaId))} · ${esc(diaLabel(mt.dia))} ${esc(mt.hora)} <span class="muted">(${mt.duracion} min)</span></dd>
                    <dt>Conseguida por</dt><dd>${esc(repName(mt.contactadoPor))}</dd>` : ''}
            <dt>Asistentes</dt><dd>${empresaGrupo.length} de ${dashIf(c.empresa)}</dd>
          </dl>
          <details><summary class="tiny muted" style="cursor:pointer">Ver desglose del score</summary>
            <div style="margin-top:8px;display:flex;flex-direction:column;gap:6px">
              ${(c.breakdown || []).map(b => `<div class="fn-row" style="grid-template-columns:132px 1fr 44px">
                <span class="tiny dim">${esc(b.k)}</span>
                <span class="fn-track" style="height:15px"><span class="fn-fill" style="width:${(b.v / b.max) * 100}%;display:block;height:100%"></span></span>
                <span class="fn-val tiny">${b.v}/${b.max}</span></div>`).join('')}
            </div></details>
        </div></div>

      ${empresaGrupo.length > 1 ? `<div class="card"><div class="card-h" style="padding:11px 13px"><h3 style="font-size:13px">Otros asistentes de ${esc(c.empresa)}</h3></div>
        <div style="padding:7px">${empresaGrupo.filter(x => x.id !== c.id).map(x => `
          <button class="row" data-open="${x.id}" style="width:100%;padding:7px 8px;border-radius:8px;text-align:left;gap:9px">
            <span class="score" style="min-width:22px">${x.score}</span>
            <span style="flex:1;min-width:0"><span class="trunc" style="display:block;font-weight:650;font-size:12.5px">${esc(x.nombre)}</span>
            <span class="tiny muted trunc" style="display:block">${dashIf(x.cargo)}</span></span>
            ${chipEstado(x.estado).replace('chip ', 'chip sm ')}</button>`).join('')}</div></div>` : ''}

      <div class="card"><div class="card-h" style="padding:11px 13px"><h3 style="font-size:13px">Historial</h3><span class="card-sub">${(c.timeline || []).length} eventos</span></div>
        <div style="padding:13px 15px 15px">
          ${(c.timeline || []).length ? `<div class="tl">${c.timeline.slice().reverse().map((t, i) => `
            <div class="tl-item ${i === 0 ? 'hi' : ''}"><span class="tl-dot"></span>
              <div class="tl-when">${fmtDT(t.ts)}</div>
              <div class="tl-what">${esc(t.texto)}</div>
              <div class="tl-who">${esc(t.autor)}</div>
              ${t.nota ? `<div class="tl-note">${esc(t.nota)}</div>` : ''}
            </div>`).join('')}</div>` : '<div class="tiny muted">Sin actividad registrada todavía.</div>'}
        </div></div>
    </div>
    <div class="drawer-f">
      <button class="btn" data-close>Cerrar</button>
      <span id="savedTag" class="tiny muted" style="align-self:center">Los cambios se guardan solos</span>
      <button class="btn primary" style="margin-left:auto" data-act="guardar">${ico('check', 15)} Guardar ahora</button>
    </div>
  </aside>`;
  renderPresence();
}

/* --------------------------------------------------------- guardar ficha */
/**
 * Guarda la ficha. `silencioso` evita el aviso; `sinRepintar` conserva el foco
 * mientras se escribe (se refrescan solo las partes que dependen del cambio).
 */
async function guardarFicha(silencioso, sinRepintar) {
  const c = S.contacts.get(S.ui.openContact);
  if (!c) return;
  const g = k => { const el = $(`[data-c="${k}"]`); return el ? el.value : null; };
  const next = { ...c };
  const antes = { estado: c.estado, responsable: c.responsable, nombre: c.nombre, empresa: c.empresa, cargo: c.cargo, categoria: c.categoria };

  // datos de origen (corregibles a mano)
  ['nombre', 'empresa', 'cargo'].forEach(k => { const v = g(k); if (v != null) next[k] = v.replace(/\s+/g, ' ').trim(); });
  const cat = g('categoria'); if (cat != null) next.categoria = cat;
  next.revisionCalidad = g('revisionCalidad') || next.revisionCalidad || 'PENDIENTE';
  next.prioridadManual = g('prioridadManual') || null;

  // datos operativos
  next.responsable = g('responsable') || null;
  next.estado = g('estado') || c.estado;
  next.email = (g('email') || '').trim();
  next.telefono = (g('telefono') || '').trim();
  next.notas = g('notas') || '';
  next.intentos = Math.max(0, parseInt(g('intentos') || '0', 10) || 0);
  const fecha = g('proximoSeguimiento');
  next.proximoSeguimiento = fecha ? new Date(fecha + 'T09:00:00').getTime() : null;

  // si cambió algo de origen, se recalcula todo lo derivado
  const cambiosOrigen = ['nombre', 'empresa', 'cargo', 'categoria'].filter(k => String(antes[k] || '') !== String(next[k] || ''));
  if (cambiosOrigen.length) {
    next.nombreKey = nameKey(next.nombre);
    next.empresaKey = normCompany(next.empresa);
    const peers = listaContactos().filter(x => x.id !== next.id && x.empresaKey === next.empresaKey).length + 1;
    const sc = scoreContacto(next, peers);
    Object.assign(next, { score: sc.score, seniority: sc.seniority, casos: sc.casos, breakdown: sc.breakdown, flags: calidadFlags(next) });
    next.prioridad = next.prioridadManual || sc.prioridad;
    next.editadoManualmente = true;
    logEvento(next, 'Datos corregidos: ' + cambiosOrigen.join(', '), { tipo: 'edicion',
      nota: cambiosOrigen.map(k => `${k}: "${antes[k] || '—'}" → "${next[k] || '—'}"`).join('\n') });
  } else if (next.prioridadManual !== c.prioridadManual) {
    next.prioridad = next.prioridadManual || prioridadDe(next.score || 0);
    logEvento(next, next.prioridadManual ? 'Prioridad fijada en ' + next.prioridadManual : 'Prioridad vuelve a automática', { tipo: 'edicion' });
  }
  if (next.estado !== antes.estado) logEvento(next, `${antes.estado || 'NUEVO'} → ${next.estado}`, { tipo: 'estado' });
  if (next.responsable !== antes.responsable) logEvento(next, `Reasignado a ${repName(next.responsable)}`, { tipo: 'asignacion' });

  await saveContact(next);
  if (!silencioso) toast('Cambios guardados', 'ok');
  if (sinRepintar) refrescarCabeceraFicha(next); else pintarDrawer();
  marcarGuardado();
  render();
}
function marcarGuardado() {
  const t = $('#savedTag');
  if (!t) return;
  t.textContent = 'Guardado ' + new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
  t.style.color = 'var(--ok)';
  clearTimeout(marcarGuardado._t);
  marcarGuardado._t = setTimeout(() => { t.textContent = 'Los cambios se guardan solos'; t.style.color = ''; }, 4000);
}
/** Actualiza score/prioridad/título sin destruir el campo que se está editando. */
function refrescarCabeceraFicha(c) {
  const h = $('.drawer-h h3'); if (h) h.textContent = c.nombre || '';
  const sub = $('.drawer-h .tiny'); if (sub) sub.innerHTML = `${dashIf(c.cargo)} · ${dashIf(c.empresa)}`;
  const chips = $('.drawer-h .row');
  if (chips) chips.innerHTML = `${chipPrio(c.prioridad)}<span class="score">Score ${c.score}</span>` +
    (c.ausenteEnExcel ? '<span class="chip warn sm">No está en el último Excel</span>' : '') +
    (c.editadoManualmente ? '<span class="chip info sm">Editado a mano</span>' : '');
}

/* ------------------------------------------------------ modal respuesta */
const OPCIONES_RESPUESTA = ['Está interesado', 'Quiere reunión', 'Pidió información', 'No tiene tiempo durante el evento', 'No está interesado', 'Contactar después', 'Otro'];
const ESTADO_POR_RESPUESTA = {
  'Está interesado': 'INTERESADO', 'Quiere reunión': 'POR AGENDAR', 'Pidió información': 'SOLICITA INFORMACIÓN',
  'No tiene tiempo durante el evento': 'SEGUIMIENTO', 'No está interesado': 'NO INTERESADO',
  'Contactar después': 'SEGUIMIENTO', 'Otro': 'RESPONDIÓ',
};
function modalRespuesta(id) {
  const c = S.contacts.get(id);
  if (!c) return;
  const manana = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  $('#layer').insertAdjacentHTML('beforeend', `
  <div class="scrim" data-close-modal></div>
  <div class="modal" role="dialog" aria-label="Registrar respuesta">
    <div class="modal-h"><h3>Registrar respuesta</h3><button class="x-btn" data-close-modal>${ico('x', 16)}</button></div>
    <div class="modal-b">
      <div class="tiny muted">${esc(c.nombre)} · ${dashIf(c.empresa)}</div>
      <div><label class="lbl">Respuesta</label>
        <div style="display:flex;flex-direction:column;gap:5px">
          ${OPCIONES_RESPUESTA.map((o, i) => `<label class="row tiny" style="gap:8px;padding:6px 9px;border:1px solid var(--line);border-radius:9px;cursor:pointer">
            <input type="radio" name="resp" value="${esc(o)}" ${i === 0 ? 'checked' : ''} style="accent-color:var(--accent)"> ${esc(o)}</label>`).join('')}
        </div></div>
      <div class="form-row two">
        <div><label class="lbl">Correo</label><input class="field" id="rEmail" type="email" value="${esc(c.email || '')}" placeholder="correo@empresa.com"></div>
        <div><label class="lbl">Teléfono</label><input class="field" id="rTel" value="${esc(c.telefono || '')}" placeholder="+57…"></div>
      </div>
      <div><label class="lbl">Notas</label><textarea class="field" id="rNotas" placeholder="Qué dijo exactamente…"></textarea></div>
      <div><label class="lbl">Próximo seguimiento</label><input class="field" id="rSeg" type="date" value="${manana}"></div>
    </div>
    <div class="modal-f"><button class="btn" data-close-modal>Cancelar</button>
      <button class="btn primary" id="saveResp">Guardar respuesta</button></div>
  </div>`);
}
/* -------------------------------------------------------- modal reunión */
function modalReunion(id) {
  const c = S.contacts.get(id);
  if (!c) return;
  const dia = S.ui.agendaDia || (S.settings.dias[0] || {}).id;
  $('#layer').insertAdjacentHTML('beforeend', `
  <div class="scrim" data-close-modal></div>
  <div class="modal wide" role="dialog" aria-label="Agendar reunión">
    <div class="modal-h"><h3>Agendar reunión</h3><button class="x-btn" data-close-modal>${ico('x', 16)}</button></div>
    <div class="modal-b">
      <dl class="kv"><dt>Cliente</dt><dd>${esc(c.nombre)}</dd><dt>Empresa</dt><dd>${dashIf(c.empresa)}</dd>
        <dt>Contactado por</dt><dd>${esc(repName(c.responsable || S.me))}</dd></dl>
      <div class="form-row two">
        <div><label class="lbl">Agenda</label><select class="field" id="mCal">${S.agendas.map(a => `<option value="${a.id}">${esc(a.nombre)}</option>`).join('')}</select></div>
        <div><label class="lbl">Día</label><select class="field" id="mDia">${S.settings.dias.map(d => `<option value="${d.id}" ${d.id === dia ? 'selected' : ''}>${esc(d.label)}${d.fecha ? ' · ' + esc(d.fecha) : ''}</option>`).join('')}</select></div>
        <div><label class="lbl">Duración</label><select class="field" id="mDur"><option value="15">15 min</option><option value="30">30 min</option></select></div>
        <div><label class="lbl">Notas</label><input class="field" id="mNotas" placeholder="Opcional"></div>
      </div>
      <div><label class="lbl">Horarios disponibles</label><div id="mSlots" class="pillbar" style="max-height:190px;overflow:auto"></div></div>
    </div>
    <div class="modal-f"><button class="btn" data-close-modal>Cancelar</button>
      <button class="btn primary" id="confirmMeet" disabled>Confirmar reunión</button></div>
  </div>`);
  const pintar = () => {
    const cal = S.agendas.find(a => a.id === $('#mCal').value);
    const d = $('#mDia').value;
    const libres = slotsDe(cal, d).filter(s => !s.bloqueado && !reunionEn(cal.id, d, s.hora));
    $('#mSlots').innerHTML = libres.length
      ? libres.map(s => `<button class="pill" data-pick="${s.hora}">${s.hora}</button>`).join('')
      : '<div class="tiny muted" style="padding:8px">No hay horarios disponibles en esta agenda para ese día.</div>';
    S.ui.pickSlot = null;
    $('#confirmMeet').disabled = true;
  };
  $('#mCal').onchange = pintar; $('#mDia').onchange = pintar;
  pintar();
}
/* -------------------------------------------------- modal nuevo contacto */
function modalNuevo() {
  $('#layer').insertAdjacentHTML('beforeend', `
  <div class="scrim" data-close-modal></div>
  <div class="modal" role="dialog" aria-label="Nuevo contacto">
    <div class="modal-h"><h3>Nuevo contacto</h3><button class="x-btn" data-close-modal>${ico('x', 16)}</button></div>
    <div class="modal-b">
      <div class="banner info" style="padding:7px 10px">${ico('warn', 14)}
        <div>Los contactos creados aquí <b>no se borran</b> al importar un Excel nuevo: quedan marcados como creados a mano.</div></div>
      <div class="form-row two">
        <div><label class="lbl">Nombre *</label><input class="field" id="nNombre" placeholder="Nombre y apellido"></div>
        <div><label class="lbl">Empresa</label><input class="field" id="nEmpresa" placeholder="Empresa"></div>
        <div><label class="lbl">Cargo</label><input class="field" id="nCargo" placeholder="Cargo"></div>
        <div><label class="lbl">Categoría / sector</label><select class="field" id="nCat">
          ${Object.keys(SECTORES).map(k => `<option value="${esc(k)}" ${k === 'OTRO' ? 'selected' : ''}>${esc(SECTORES[k].label)}</option>`).join('')}
        </select></div>
        <div><label class="lbl">Responsable</label><select class="field" id="nResp">
          <option value="">Sin asignar</option>
          ${S.equipo.filter(u => u.activo !== false).map(u => `<option value="${u.id}" ${u.id === S.me ? 'selected' : ''}>${esc(u.nombre)}</option>`).join('')}
        </select></div>
        <div><label class="lbl">Correo</label><input class="field" id="nEmail" type="email" placeholder="Opcional"></div>
        <div><label class="lbl">Teléfono</label><input class="field" id="nTel" placeholder="Opcional"></div>
      </div>
      <div><label class="lbl">Notas</label><textarea class="field" id="nNotas" placeholder="Dónde lo conociste, contexto…"></textarea></div>
    </div>
    <div class="modal-f"><button class="btn" data-close-modal>Cancelar</button>
      <button class="btn primary" id="saveNuevo">Crear contacto</button></div>
  </div>`);
  setTimeout(() => { const el = $('#nNombre'); if (el) el.focus(); }, 30);
}
async function crearContacto() {
  const nombre = $('#nNombre').value.trim();
  if (!nombre) { toast('El nombre es obligatorio', 'warn'); $('#nNombre').focus(); return; }
  const ahora = Date.now();
  const c = {
    id: uid('c'), nombre, empresa: $('#nEmpresa').value.trim(), cargo: $('#nCargo').value.trim(),
    categoria: $('#nCat').value, encargadoExcel: '', jueves: '', viernes: '',
    responsable: $('#nResp').value || null, estado: $('#nResp').value ? 'PENDIENTE' : 'NUEVO',
    intentos: 0, ultimoContacto: null, respuesta: '',
    email: $('#nEmail').value.trim(), telefono: $('#nTel').value.trim(), notas: $('#nNotas').value.trim(),
    proximoSeguimiento: null, meetingId: null, revisionCalidad: 'VALIDADO', prioridadManual: null,
    timeline: [], origen: 'manual', creado: ahora, updatedAt: ahora,
  };
  c.nombreKey = nameKey(c.nombre);
  c.empresaKey = normCompany(c.empresa);
  const peers = listaContactos().filter(x => x.empresaKey && x.empresaKey === c.empresaKey).length + 1;
  const sc = scoreContacto(c, peers);
  Object.assign(c, { score: sc.score, prioridad: sc.prioridad, seniority: sc.seniority, casos: sc.casos, breakdown: sc.breakdown, flags: calidadFlags(c) });
  logEvento(c, 'Contacto creado a mano', { tipo: 'edicion' });
  if (c.responsable) logEvento(c, 'Asignado a ' + repName(c.responsable), { tipo: 'asignacion' });
  await saveContact(c);
  cerrarModal();
  toast('Contacto creado', 'ok', `${c.nombre} · score ${c.score}`);
  broadcast(`${(meUser() || {}).nombre || 'Alguien'} agregó a ${c.nombre}`, 'ok', c.empresa || '');
  render();
  abrirContacto(c.id);
}

/* ------------------------------------------------------ modal siguiente */
function modalSiguiente() {
  const pend = listaContactos().filter(c => c.responsable === S.me && !esContactado(c) && !(S.ui.saltados || new Set()).has(c.id))
    .sort(by(c => c.score || 0, 'desc'));
  const c = pend[0];
  if (!c) { toast('No quedan contactos pendientes', 'ok'); return; }
  const play = sectorPlay(c.categoria);
  const speech = (S.settings.usarSpeechLey ? S.settings.speechLey : S.settings.speech) || '';
  $('#layer').innerHTML = `
  <div class="scrim" data-close-modal></div>
  <div class="modal" role="dialog" aria-label="Siguiente contacto">
    <div class="modal-h"><div><div class="eyebrow">Siguiente contacto · quedan ${pend.length}</div>
      <h3 style="margin-top:3px">${esc(c.nombre)}</h3></div>
      <button class="x-btn" data-close-modal>${ico('x', 16)}</button></div>
    <div class="modal-b">
      <div class="row" style="gap:7px;flex-wrap:wrap">${chipPrio(c.prioridad)}<span class="score">Score ${c.score}</span>
        <span class="chip outline sm">${esc(sectorInfo(c.categoria).label)}</span></div>
      <dl class="kv"><dt>Empresa</dt><dd>${dashIf(c.empresa)}</dd><dt>Cargo</dt><dd>${dashIf(c.cargo)}</dd></dl>
      <div><div class="eyebrow" style="margin-bottom:5px">Ángulo recomendado <span class="hyp">Hipótesis</span></div>
        <div class="tiny dim">${esc(play.angulo)}</div></div>
      <div class="speech" id="speechTxt" style="max-height:150px">${esc(speech)}</div>
      <button class="btn block" data-copy="speech">${ico('copy', 14)} Copiar mensaje</button>
    </div>
    <div class="modal-f" style="justify-content:space-between;flex-wrap:wrap">
      <button class="btn ghost" data-next="saltar">Saltar</button>
      <span class="btn-row"><button class="btn" data-next="nopude" data-id="${c.id}">No pude contactar</button>
      <button class="btn primary" data-next="contactado" data-id="${c.id}">Contactado</button></span>
    </div>
  </div>`;
  S.ui.nextId = c.id;
}
function modalMenu() {
  const items = NAV.flatMap(g => g.items.filter(i => !i.admin || isAdmin()));
  $('#layer').innerHTML = `
  <div class="scrim" data-close-modal></div>
  <div class="modal" role="dialog" aria-label="Menú">
    <div class="modal-h"><h3>Ir a…</h3><button class="x-btn" data-close-modal>${ico('x', 16)}</button></div>
    <div class="modal-b" style="gap:2px">
      ${items.map(i => `<button class="nav-item" data-go="${i.id}" ${S.view === i.id ? 'aria-current="page"' : ''}>${ico(i.id)}<span>${i.label}</span></button>`).join('')}
      <button class="nav-item" id="whoBtn2" style="margin-top:6px;color:var(--text-3)">${ico('contactos')}<span>Cambiar de usuario</span></button>
    </div>
  </div>`;
}

/* ------------------------------------------------------------ spotlight */
function abrirSpotlight() {
  $('#layer').insertAdjacentHTML('beforeend', `
    <div class="scrim" data-close-modal></div>
    <div class="spot" role="dialog" aria-label="Buscador">
      <input id="spotInput" placeholder="Buscar contacto, empresa, cargo, responsable…" autocomplete="off">
      <div class="spot-list" id="spotList"></div>
      <div class="spot-foot"><span><span class="kbd">↑↓</span> navegar</span><span><span class="kbd">Enter</span> abrir</span><span><span class="kbd">Esc</span> cerrar</span></div>
    </div>`);
  const input = $('#spotInput');
  input.focus();
  const pintar = () => {
    const q = norm(input.value);
    let res = listaContactos();
    if (q) res = res.filter(c => norm(`${c.nombre} ${c.empresa} ${c.cargo} ${c.categoria} ${repName(c.responsable)} ${c.estado}`).includes(q));
    res = res.sort(by(c => c.score || 0, 'desc')).slice(0, 24);
    S.ui.spotRes = res;
    S.ui.spotIdx = 0;
    $('#spotList').innerHTML = res.length ? res.map((c, i) => `
      <button class="spot-item ${i === 0 ? 'active' : ''}" data-open="${c.id}">
        <span class="score" style="min-width:24px;color:var(--${(PRIORIDADES[c.prioridad] || PRIORIDADES.BAJA).cls})">${c.score}</span>
        <span style="flex:1;min-width:0"><span class="trunc" style="display:block;font-weight:650;font-size:13px">${esc(c.nombre)}</span>
        <span class="tiny muted trunc" style="display:block">${esc(c.empresa)} · ${dashIf(c.cargo)}</span></span>
        ${chipEstado(c.estado).replace('chip ', 'chip sm ')}</button>`).join('')
      : '<div class="empty" style="padding:26px"><p>Sin resultados.</p></div>';
  };
  input.addEventListener('input', pintar);
  input.addEventListener('keydown', e => {
    const res = S.ui.spotRes || [];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      S.ui.spotIdx = clamp(S.ui.spotIdx + (e.key === 'ArrowDown' ? 1 : -1), 0, res.length - 1);
      $$('.spot-item').forEach((el, i) => el.classList.toggle('active', i === S.ui.spotIdx));
      const el = $$('.spot-item')[S.ui.spotIdx]; if (el) el.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && res[S.ui.spotIdx]) {
      cerrarModal(); abrirContacto(res[S.ui.spotIdx].id);
    }
  });
  pintar();
}
function cerrarModal() {
  const l = $('#layer');
  const drawerAbierto = !!$('.drawer', l);
  $$('.modal, .spot', l).forEach(e => e.remove());
  const scrims = $$('.scrim', l);
  if (drawerAbierto) { scrims.slice(1).forEach(s => s.remove()); }
  else { l.innerHTML = ''; S.ui.openContact = null; announce(); }
}

/* ==========================================================================
   EVENTOS
   ========================================================================== */
async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); toast('Mensaje copiado', 'ok'); }
  catch (e) {
    const ta = document.createElement('textarea');
    ta.value = texto; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('Mensaje copiado', 'ok'); } catch (_) { toast('Copia manualmente el texto', 'warn'); }
    ta.remove();
  }
}
async function marcarContactado(id) {
  const c = S.contacts.get(id);
  if (!c) return;
  const n = (c.intentos || 0) + 1;
  await patchContact(id, { estado: n > 1 && c.estado === 'CONTACTADO' ? 'SIN RESPUESTA' : 'CONTACTADO', intentos: n, ultimoContacto: Date.now() },
    n === 1 ? 'Primer contacto enviado' : `Contacto #${n} enviado`, { tipo: 'contacto' });
  toast('Marcado como contactado', 'ok', c.nombre);
}

document.addEventListener('click', async ev => {
  const t = ev.target;
  const el = sel => t.closest(sel);

  if (el('[data-close]')) { cerrarCapas(); return; }
  if (el('[data-close-modal]')) { cerrarModal(); return; }

  const nav = el('[data-go]');
  if (nav) { if ($('#layer').innerHTML) cerrarCapas(); go(nav.dataset.go); return; }

  const setme = el('[data-setme]');
  if (setme) {
    S.me = setme.dataset.setme;
    try { localStorage.setItem('lfm_me', S.me); } catch (e) { }
    announce(); render(); return;
  }
  if (el('#whoBtn') || el('#whoBtn2')) { cerrarModal(); S.me = null; try { localStorage.removeItem('lfm_me'); } catch (e) { } render(); return; }

  const selBox = el('[data-sel]');
  if (selBox) { ev.stopPropagation(); const id = selBox.dataset.sel; S.ui.sel.has(id) ? S.ui.sel.delete(id) : S.ui.sel.add(id); render(); return; }
  if (el('#selAll')) { ev.stopPropagation(); const l = contactosFiltrados().slice(0, 400); if (S.ui.sel.size === l.length) S.ui.sel.clear(); else l.forEach(c => S.ui.sel.add(c.id)); render(); return; }
  if (el('#bulkClear')) { S.ui.sel.clear(); render(); return; }

  const qual = el('[data-qual]');
  if (qual) {
    ev.stopPropagation();
    const [id, estado] = qual.dataset.qual.split('|');
    await patchContact(id, { revisionCalidad: estado }, 'Calidad de datos: ' + estado.toLowerCase(), { tipo: 'calidad' });
    return;
  }

  const open = el('[data-open]');
  if (open) { if ($('.spot')) cerrarModal(); abrirContacto(open.dataset.open); return; }

  if (el('#openSpot') || el('#spotBtn')) { abrirSpotlight(); return; }
  if (el('#mobMenu')) { modalMenu(); return; }
  if (el('#bellBtn')) {
    const n = notificaciones();
    if (!n.length) toast('Nada pendiente por ahora', 'ok');
    else n.slice(0, 3).forEach(x => toast(x.txt, x.kind === 'hot' ? 'warn' : x.kind));
    return;
  }
  const noti = el('[data-noti]');
  if (noti) { const n = notificaciones()[+noti.dataset.noti]; if (n) n.go(); return; }

  const filtro = el('[data-filtro]');
  if (filtro) { S.ui.filtro = filtro.dataset.filtro; render(); return; }
  const sortEl = el('[data-sort]');
  if (sortEl) {
    const k = sortEl.dataset.sort;
    if (S.ui.sort === k) S.ui.dir = S.ui.dir === 'desc' ? 'asc' : 'desc'; else { S.ui.sort = k; S.ui.dir = k === 'score' ? 'desc' : 'asc'; }
    render(); return;
  }
  const ps = el('[data-prio-sector]');
  if (ps) { S.ui.fSector = ps.dataset.prioSector; S.ui.filtro = 'sincontactar'; go('contactos'); return; }

  const exp = el('[data-export]');
  if (exp) {
    const f = exp.dataset.export;
    if (f === 'reuniones') {
      try { await entregar((S.settings.evento.abrev || 'LFM') + '_Reuniones_' + todayKey() + '.xlsx', writeXlsx([{ name: 'Reuniones', rows: filasReuniones() }])); }
      catch (e) { if (!(e && e.code === 'declined')) toast('No se pudo exportar', 'bad', e && e.message); }
    } else await exportar(f);
    return;
  }

  /* ---- importación ---- */
  if (el('#pickFile') || el('#drop')) { const fi = $('#fileInput'); if (fi) fi.click(); return; }
  if (el('#cancelImport')) { S.pendingImport = null; render(); return; }
  const foco = el('[data-imp-foco]');
  if (foco) { S.ui.impFoco = foco.dataset.impFoco; render(); return; }
  if (el('#applyImport')) {
    const btn = el('#applyImport');
    btn.disabled = true; btn.textContent = 'Aplicando…';
    try {
      const r = await aplicarImportacion(S.pendingImport, S.pendingImport.meta);
      S.pendingImport = null;
      toast('Actualización aplicada', 'ok', `+${r.nuevos} nuevos · ${r.actualizados} actualizados`);
      go('contactos');
    } catch (e) { toast('Falló la importación', 'bad', e && e.message); btn.disabled = false; }
    return;
  }

  /* ---- ficha ---- */
  const copyBtn = el('[data-copy]');
  if (copyBtn) {
    const k = copyBtn.dataset.copy;
    if (k === 'speech') copiar($('#speechTxt') ? $('#speechTxt').textContent : '');
    else { const r = S.settings.respuestas[+k.slice(1)]; if (r) copiar(r.texto); }
    return;
  }
  const act = el('[data-act]');
  if (act) {
    const id = S.ui.openContact;
    if (act.dataset.act === 'guardar') return guardarFicha();
    if (act.dataset.act === 'contactado') { await guardarFicha(true); return marcarContactado(id); }
    if (act.dataset.act === 'respondio') return modalRespuesta(id);
    if (act.dataset.act === 'agendar') return modalReunion(id);
    if (act.dataset.act === 'cancelar') {
      const c = S.contacts.get(id);
      if (c && c.meetingId) { await liberarSlot(c.meetingId); toast('Reunión cancelada', 'warn'); pintarDrawer(); }
      return;
    }
  }

  /* ---- respuesta ---- */
  if (el('#saveResp')) {
    const id = S.ui.openContact;
    const val = ($('input[name="resp"]:checked') || {}).value || 'Otro';
    const seg = $('#rSeg').value;
    const c = S.contacts.get(id);
    const notas = $('#rNotas').value.trim();
    await patchContact(id, {
      estado: ESTADO_POR_RESPUESTA[val] || 'RESPONDIÓ', respuesta: val,
      email: $('#rEmail').value.trim(), telefono: $('#rTel').value.trim(),
      notas: notas ? ((c.notas ? c.notas + '\n' : '') + notas) : c.notas,
      proximoSeguimiento: seg ? new Date(seg + 'T09:00:00').getTime() : null,
      ultimoContacto: Date.now(),
    }, 'Respondió: ' + val, { tipo: 'respuesta', nota: notas });
    cerrarModal(); pintarDrawer();
    toast('Respuesta registrada', 'ok', val);
    if (val === 'Quiere reunión') modalReunion(id);
    return;
  }

  /* ---- reunión ---- */
  const pick = el('[data-pick]');
  if (pick) {
    S.ui.pickSlot = pick.dataset.pick;
    $$('#mSlots .pill').forEach(p => p.setAttribute('aria-pressed', p === pick));
    $('#confirmMeet').disabled = false;
    return;
  }
  if (el('#confirmMeet')) {
    const btn = el('#confirmMeet'); btn.disabled = true;
    try {
      await reservarSlot({
        agendaId: $('#mCal').value, dia: $('#mDia').value, hora: S.ui.pickSlot,
        contactId: S.ui.openContact, duracion: +$('#mDur').value, notas: $('#mNotas').value.trim(),
      });
      cerrarModal(); pintarDrawer(); render();
      toast('Reunión confirmada', 'ok');
    } catch (e) { toast(e.message || 'No se pudo agendar', 'bad'); btn.disabled = false; }
    return;
  }
  const slot = el('[data-slot]');
  if (slot) {
    const [a, d, h] = slot.dataset.slot.split('|');
    S.ui.slotPreseleccion = { a, d, h };
    abrirAgendarDesdeSlot(a, d, h);
    return;
  }
  const meet = el('[data-meeting]');
  if (meet) { const m = S.meetings.get(meet.dataset.meeting); if (m) abrirContacto(m.contactId); return; }

  /* ---- siguiente contacto ---- */
  if (el('#nuevoContacto')) { modalNuevo(); return; }
  if (el('#saveNuevo')) { const b = el('#saveNuevo'); b.disabled = true; await crearContacto().catch(e => toast('No se pudo crear', 'bad', e && e.message)); if (b) b.disabled = false; return; }
  if (el('#siguiente')) { S.ui.saltados = S.ui.saltados || new Set(); modalSiguiente(); return; }
  const next = el('[data-next]');
  if (next) {
    const k = next.dataset.next, id = next.dataset.id || S.ui.nextId;
    S.ui.saltados = S.ui.saltados || new Set();
    if (k === 'saltar') S.ui.saltados.add(S.ui.nextId);
    else if (k === 'contactado') await marcarContactado(id);
    else if (k === 'nopude') { await patchContact(id, { estado: 'SIN RESPUESTA', intentos: (S.contacts.get(id).intentos || 0) + 1, ultimoContacto: Date.now() }, 'No se pudo contactar', { tipo: 'contacto' }); }
    cerrarModal(); modalSiguiente();
    return;
  }

  /* ---- administración ---- */
  if (el('#addRep')) { S.equipo.push({ id: uid('u'), nombre: 'Nueva persona', rol: 'COMERCIAL', activo: true }); await saveDoc(DOC.equipo, { items: S.equipo }); render(); return; }
  const repDel = el('[data-rep-del]');
  if (repDel) {
    const i = +repDel.dataset.repDel, u = S.equipo[i];
    for (const c of listaContactos().filter(c => c.responsable === u.id)) await saveContact({ ...c, responsable: null, estado: c.estado === 'PENDIENTE' ? 'NUEVO' : c.estado });
    S.equipo.splice(i, 1);
    await saveDoc(DOC.equipo, { items: S.equipo });
    if (S.me === u.id) S.me = null;
    toast('Persona eliminada', 'warn', 'Sus contactos quedaron sin asignar'); render(); return;
  }
  if (el('#addCal')) { S.agendas.push({ id: uid('a'), nombre: 'Nueva agenda', bloque: 15, dias: Object.fromEntries(S.settings.dias.map(d => [d.id, { ...DEF_AGENDA_DIA }])), bloqueos: [] }); await saveDoc(DOC.agendas, { items: S.agendas }); render(); return; }
  const calDel = el('[data-cal-del]');
  if (calDel) { S.agendas.splice(+calDel.dataset.calDel, 1); await saveDoc(DOC.agendas, { items: S.agendas }); render(); return; }
  if (el('#redistribuir') || el('#rebalance')) {
    const todos = listaContactos();
    const objetivo = el('#rebalance') ? todos.filter(c => !SET_CONTACTADO.has(c.estado)) : todos.filter(c => !c.responsable);
    if (!objetivo.length) { toast('No hay contactos para repartir', 'warn'); return; }
    const base = el('#rebalance') ? todos.filter(c => SET_CONTACTADO.has(c.estado)) : todos;
    const asign = asignarEquilibrado(objetivo, base, S.equipo);
    let n = 0;
    for (const c of objetivo) {
      const rep = asign.get(c.id);
      if (!rep || rep === c.responsable) continue;
      const next = { ...c, responsable: rep, estado: c.estado === 'NUEVO' ? 'PENDIENTE' : c.estado };
      logEvento(next, 'Asignado a ' + repName(rep), { tipo: 'asignacion' });
      await saveContact(next); n++;
    }
    toast('Reparto actualizado', 'ok', n + ' contactos asignados'); render(); return;
  }
  if (el('#recalc')) { toast('Recalculando…'); await recalcularTodo(); toast('Scores actualizados', 'ok'); render(); return; }
});

function abrirAgendarDesdeSlot(a, d, h) {
  const pend = listaContactos().filter(c => c.estado === 'POR AGENDAR' || SET_RESPONDIO.has(c.estado)).sort(by(c => c.score || 0, 'desc'));
  $('#layer').innerHTML = `
  <div class="scrim" data-close-modal></div>
  <div class="modal" role="dialog" aria-label="Reservar horario">
    <div class="modal-h"><div><h3>${esc(agendaNombre(a))} · ${esc(diaLabel(d))} ${esc(h)}</h3>
      <div class="tiny muted">Elige a quién asignar este horario</div></div>
      <button class="x-btn" data-close-modal>${ico('x', 16)}</button></div>
    <div class="modal-b">
      <div class="search-wrap"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input class="field" id="slotQ" placeholder="Buscar contacto…"></div>
      <div id="slotList" style="max-height:300px;overflow:auto;display:flex;flex-direction:column;gap:2px"></div>
    </div>
  </div>`;
  const pintar = () => {
    const q = norm($('#slotQ').value);
    const base = q ? listaContactos().filter(c => norm(`${c.nombre} ${c.empresa}`).includes(q)) : pend;
    $('#slotList').innerHTML = (base.slice(0, 40).map(c => `
      <button class="row" data-slotpick="${c.id}" style="width:100%;padding:8px 9px;border-radius:9px;text-align:left;gap:9px">
        <span class="score" style="min-width:22px">${c.score}</span>
        <span style="flex:1;min-width:0"><span class="trunc" style="display:block;font-weight:650;font-size:13px">${esc(c.nombre)}</span>
        <span class="tiny muted trunc" style="display:block">${esc(c.empresa)} · ${esc(repName(c.responsable))}</span></span>
        ${chipEstado(c.estado).replace('chip ', 'chip sm ')}</button>`).join('')
      || '<div class="empty" style="padding:20px"><p>Sin resultados. Busca por nombre o empresa.</p></div>');
  };
  $('#slotQ').addEventListener('input', pintar);
  pintar();
  $('#slotList').addEventListener('click', async ev => {
    const b = ev.target.closest('[data-slotpick]');
    if (!b) return;
    try {
      await reservarSlot({ agendaId: a, dia: d, hora: h, contactId: b.dataset.slotpick, duracion: 15, notas: '' });
      cerrarModal(); render(); toast('Reunión confirmada', 'ok');
    } catch (e) { toast(e.message || 'No se pudo agendar', 'bad'); render(); cerrarModal(); }
  });
}

/* ------------------------------------------------------------- inputs */
const guardarSettings = debounce(async () => { S.settings.updatedAt = Date.now(); await saveDoc(DOC.settings, S.settings); toast('Configuración guardada', 'ok'); }, 900);
const guardarEquipo = debounce(async () => { await saveDoc(DOC.equipo, { items: S.equipo }); }, 700);
const guardarAgendas = debounce(async () => { await saveDoc(DOC.agendas, { items: S.agendas }); }, 700);
const buscarDebounced = debounce(() => render(), 220);

document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.id === 'qInput') { S.ui.q = t.value; buscarDebounced(); return; }
  const set = t.dataset.set;
  if (set) {
    const path = set.split('.');
    let o = S.settings;
    for (let i = 0; i < path.length - 1; i++) o = o[path[i]];
    o[path[path.length - 1]] = t.value;
    guardarSettings(); return;
  }
  const rep = t.dataset.rep;
  if (rep) { const [i, k] = rep.split('.'); S.equipo[+i][k] = t.value; guardarEquipo(); return; }
  const resp = t.dataset.resp;
  if (resp) { const [i, k] = resp.split('.'); S.settings.respuestas[+i][k] = t.value; guardarSettings(); return; }
  const c = t.dataset.cal;
  if (c) { const [i, k] = c.split('.'); S.agendas[+i][k] = k === 'bloque' ? +t.value : t.value; guardarAgendas(); return; }
  const cd = t.dataset.cald;
  if (cd) {
    const [i, dia, k] = cd.split('.');
    S.agendas[+i].dias = S.agendas[+i].dias || {};
    S.agendas[+i].dias[dia] = S.agendas[+i].dias[dia] || { ...DEF_AGENDA_DIA };
    S.agendas[+i].dias[dia][k] = t.type === 'checkbox' ? t.checked : t.value;
    guardarAgendas(); return;
  }
});
document.addEventListener('change', async ev => {
  const t = ev.target;
  if (t.dataset && t.dataset.c != null && S.ui.openContact) {
    const derivado = ['nombre', 'empresa', 'cargo', 'categoria', 'prioridadManual'].includes(t.dataset.c);
    await guardarFicha(true, !derivado ? true : false);
    return;
  }
  if (t.dataset.setCheck) { S.settings[t.dataset.setCheck] = t.checked; guardarSettings(); return; }
  if (t.dataset.repActivo != null) { S.equipo[+t.dataset.repActivo].activo = t.checked; guardarEquipo(); render(); return; }
  if (t.id === 'fResp') { S.ui.fResp = t.value; render(); return; }
  if (t.id === 'fEstado') { S.ui.fEstado = t.value; render(); return; }
  if (t.id === 'fSector') { S.ui.fSector = t.value; render(); return; }
  if (t.id === 'fPrio') { S.ui.fPrio = t.value; render(); return; }
  if (t.id === 'bulkResp' && t.value) {
    for (const id of S.ui.sel) { const c = S.contacts.get(id); if (!c) continue; const n = { ...c, responsable: t.value, estado: c.estado === 'NUEVO' ? 'PENDIENTE' : c.estado }; logEvento(n, 'Reasignado a ' + repName(t.value), { tipo: 'asignacion' }); await saveContact(n); }
    toast('Contactos reasignados', 'ok', S.ui.sel.size + ' actualizados'); S.ui.sel.clear(); render(); return;
  }
  if (t.id === 'bulkEstado' && t.value) {
    for (const id of S.ui.sel) { const c = S.contacts.get(id); if (!c) continue; const n = { ...c, estado: t.value }; logEvento(n, `${c.estado} → ${t.value}`, { tipo: 'estado' }); await saveContact(n); }
    toast('Estados actualizados', 'ok'); S.ui.sel.clear(); render(); return;
  }
  if (t.type === 'file' && t.id === 'fileInput' && t.files[0]) { procesarArchivo(t.files[0]); t.value = ''; return; }
});
document.addEventListener('click', ev => {
  const d = ev.target.closest('[data-dia]');
  if (d) { S.ui.agendaDia = d.dataset.dia; render(); }
});
document.addEventListener('keydown', ev => {
  if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') { ev.preventDefault(); if (!$('.spot')) abrirSpotlight(); return; }
  if (ev.key === 'Escape') { if ($('.modal') || $('.spot')) cerrarModal(); else if ($('.drawer')) cerrarCapas(); }
});
/* arrastrar y soltar el Excel */
document.addEventListener('dragover', ev => { const d = ev.target.closest && ev.target.closest('#drop'); if (d) { ev.preventDefault(); d.classList.add('over'); } });
document.addEventListener('dragleave', ev => { const d = ev.target.closest && ev.target.closest('#drop'); if (d) d.classList.remove('over'); });
document.addEventListener('drop', ev => {
  const d = ev.target.closest && ev.target.closest('#drop');
  if (!d) return;
  ev.preventDefault(); d.classList.remove('over');
  const f = ev.dataTransfer.files[0];
  if (f) procesarArchivo(f);
});

/* ==============================================================  ARRANQUE */
(function init() {
  try { S.me = localStorage.getItem('lfm_me') || null; } catch (e) { }
  if (!/Mac|iPhone|iPad/.test(navigator.platform || '')) { const k = $('#kbdHint'); if (k) k.textContent = 'Ctrl K'; }
  renderNav();
  initData();
  initRoom();
  setInterval(() => { if (S.ready && !$('.modal') && !$('.spot')) renderNav(); }, 60000);
})();
</script>
