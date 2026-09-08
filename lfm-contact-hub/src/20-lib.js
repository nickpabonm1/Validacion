<script>
/* ============================================================================
   LFM Contact Hub — AutenTIC
   20-lib.js · utilidades, lectura/escritura XLSX nativa, normalización,
              similitud difusa, motor de scoring y asignación equilibrada.
   Sin dependencias externas: el parser XLSX usa DecompressionStream.
   ========================================================================== */
'use strict';

/* ---------------------------------------------------------------- utils */
const $  = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = (p) => (p || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const pct = (a, b) => (!b ? 0 : Math.round((a / b) * 1000) / 10);
const by = (f, dir) => (a, b) => { const x = f(a), y = f(b); return (x < y ? -1 : x > y ? 1 : 0) * (dir === 'desc' ? -1 : 1); };
const uniq = a => Array.from(new Set(a));
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
function fmtDT(ts) {
  if (!ts) return '—';
  const d = new Date(ts);
  const hh = d.getHours(), mm = String(d.getMinutes()).padStart(2, '0');
  const ap = hh >= 12 ? 'PM' : 'AM', h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${String(d.getDate()).padStart(2, '0')} ${MESES[d.getMonth()]} · ${h12}:${mm} ${ap}`;
}
function fmtD(ts) { if (!ts) return '—'; const d = new Date(ts); return `${String(d.getDate()).padStart(2, '0')} ${MESES[d.getMonth()]}`; }
function fmtAgo(ts) {
  if (!ts) return 'nunca';
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return 'hace un momento';
  if (s < 3600) return `hace ${Math.floor(s / 60)} min`;
  if (s < 86400) return `hace ${Math.floor(s / 3600)} h`;
  const d = Math.floor(s / 86400);
  return d === 1 ? 'ayer' : `hace ${d} días`;
}
const todayKey = (ts) => { const d = new Date(ts == null ? Date.now() : ts); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

const PALETTE = ['#0E6F73', '#B4530E', '#2A57A5', '#8A3B86', '#0F6E58', '#A8433C', '#4A5AA8', '#7A6218'];
function colorFor(str) { let h = 0; for (const c of String(str || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return PALETTE[h % PALETTE.length]; }
function initials(name) {
  const p = String(name || '?').trim().split(/\s+/).filter(Boolean);
  return ((p[0] || '?')[0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
}
function avatarHTML(name, cls) {
  return `<span class="avatar ${cls || ''}" style="background:${colorFor(name)}">${esc(initials(name))}</span>`;
}
function titleCase(s) {
  return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim()
    .replace(/(^|[\s\-/(])([a-záéíóúñü])/g, (m, a, b) => a + b.toUpperCase())
    .replace(/\b(De|Del|La|Las|Los|El|Y|E|En|Para|Con|A)\b/g, m => m.toLowerCase())
    .replace(/^([a-z])/, m => m.toUpperCase());
}

/* --------------------------------------------------- normalización texto */
const stripAcc = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function norm(s) {
  return stripAcc(s).toUpperCase().replace(/[^A-Z0-9ÑÜ&\s]/g, ' ').replace(/\s+/g, ' ').trim();
}
const LEGAL = /\b(S\s?A\s?S|SAS|S\s?A|SA|LTDA|LTD|LLC|INC|CORP|CIA|COMPANIA|COMPANY|SOCIEDAD|GROUP|GRUPO|HOLDING|COLOMBIA|MEXICO|PERU|CHILE|ARGENTINA|BRASIL|LATAM|SUCURSAL|BIC|SCA|SPA|SL|SRL)\b/g;
const STOP = /\b(DE|DEL|LA|LAS|LOS|EL|Y|E|EN|THE|OF)\b/g;
function normCompany(s) {
  let t = norm(s);
  t = t.replace(/\s*[-–—|]\s*/g, ' ').replace(LEGAL, ' ').replace(STOP, ' ').replace(/\s+/g, ' ').trim();
  return t;
}
function normName(s) {
  return norm(s).replace(/\((.*?)\)/g, ' ').replace(/\b(SR|SRA|DR|DRA|ING|LIC|MG|PHD)\b/g, ' ').replace(/\s+/g, ' ').trim();
}
/** Clave de nombre insensible al orden de apellidos (los listados invierten a menudo). */
function nameKey(s) { return normName(s).split(' ').filter(w => w.length > 1).sort().join(' '); }

/* --------------------------------------------------------- similitud */
function bigrams(s) { const o = []; for (let i = 0; i < s.length - 1; i++) o.push(s.slice(i, i + 2)); return o; }
function dice(a, b) {
  a = String(a || ''); b = String(b || '');
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return a === b ? 1 : 0;
  const A = bigrams(a), B = bigrams(b);
  const m = new Map();
  for (const g of A) m.set(g, (m.get(g) || 0) + 1);
  let hit = 0;
  for (const g of B) { const c = m.get(g) || 0; if (c > 0) { m.set(g, c - 1); hit++; } }
  return (2 * hit) / (A.length + B.length);
}
/** Similitud de empresas: bigramas + contención de tokens (Banco Occidente ⊂ Banco de Occidente). */
function simCompany(a, b) {
  const A = normCompany(a), B = normCompany(b);
  if (!A || !B) return 0;
  if (A === B) return 1;
  const ta = A.split(' ').filter(Boolean), tb = B.split(' ').filter(Boolean);
  const inter = ta.filter(t => tb.includes(t)).length;
  const contain = inter / Math.min(ta.length, tb.length);
  return Math.max(dice(A, B), contain >= 1 ? 0.94 : contain * 0.9);
}
function simName(a, b) {
  const A = nameKey(a), B = nameKey(b);
  if (!A || !B) return 0;
  if (A === B) return 1;
  const ta = A.split(' '), tb = B.split(' ');
  const inter = ta.filter(t => tb.includes(t)).length;
  const contain = inter / Math.min(ta.length, tb.length);
  return Math.max(dice(A, B), contain >= 1 ? 0.93 : contain * 0.88);
}

/* ==========================================================================
   XLSX — lectura y escritura sin librerías externas
   ========================================================================== */
const te = new TextEncoder(), td = new TextDecoder('utf-8');

async function inflateRaw(bytes) {
  if (typeof DecompressionStream === 'undefined') throw new Error('Este navegador no permite descomprimir el archivo.');
  const ds = new DecompressionStream('deflate-raw');
  const stream = new Blob([bytes]).stream().pipeThrough(ds);
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
async function unzip(buf) {
  const u = new Uint8Array(buf), dv = new DataView(u.buffer, u.byteOffset, u.byteLength);
  let eocd = -1;
  for (let i = u.length - 22; i >= Math.max(0, u.length - 66000); i--) { if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; } }
  if (eocd < 0) throw new Error('El archivo no parece un .xlsx válido (falta el índice ZIP).');
  const count = dv.getUint16(eocd + 10, true);
  let off = dv.getUint32(eocd + 16, true);
  const files = {};
  for (let i = 0; i < count; i++) {
    if (dv.getUint32(off, true) !== 0x02014b50) break;
    const method = dv.getUint16(off + 10, true);
    const csize = dv.getUint32(off + 20, true);
    const nlen = dv.getUint16(off + 28, true), elen = dv.getUint16(off + 30, true), clen = dv.getUint16(off + 32, true);
    const lho = dv.getUint32(off + 42, true);
    const name = td.decode(u.subarray(off + 46, off + 46 + nlen));
    const lnlen = dv.getUint16(lho + 26, true), lelen = dv.getUint16(lho + 28, true);
    const start = lho + 30 + lnlen + lelen;
    files[name] = { method, data: u.subarray(start, start + csize) };
    off += 46 + nlen + elen + clen;
  }
  const out = {};
  for (const [name, f] of Object.entries(files)) {
    if (!/\.(xml|rels)$/i.test(name)) continue;
    out[name] = td.decode(f.method === 8 ? await inflateRaw(f.data) : f.data);
  }
  return out;
}
function xmlDoc(s) { return new DOMParser().parseFromString(s, 'application/xml'); }
function colIndex(ref) {
  const m = /^([A-Z]+)/.exec(ref || 'A'); let n = 0;
  for (const c of (m ? m[1] : 'A')) n = n * 26 + (c.charCodeAt(0) - 64);
  return n - 1;
}
/** Devuelve { sheets:[{name, rows:[[cell,…],…]}] } */
async function readXlsx(buf) {
  const z = await unzip(buf);
  const shared = [];
  if (z['xl/sharedStrings.xml']) {
    const d = xmlDoc(z['xl/sharedStrings.xml']);
    for (const si of d.getElementsByTagName('si')) {
      let s = ''; for (const t of si.getElementsByTagName('t')) s += t.textContent || '';
      shared.push(s);
    }
  }
  const rels = {};
  if (z['xl/_rels/workbook.xml.rels']) {
    for (const r of xmlDoc(z['xl/_rels/workbook.xml.rels']).getElementsByTagName('Relationship'))
      rels[r.getAttribute('Id')] = r.getAttribute('Target').replace(/^\/?xl\//, '');
  }
  const wb = xmlDoc(z['xl/workbook.xml']);
  const sheets = [];
  let idx = 0;
  for (const sh of wb.getElementsByTagName('sheet')) {
    idx++;
    const name = sh.getAttribute('name') || ('Hoja' + idx);
    const rid = sh.getAttribute('r:id') || sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
    const target = (rels[rid] ? 'xl/' + rels[rid] : `xl/worksheets/sheet${idx}.xml`);
    const xml = z[target] || z[`xl/worksheets/sheet${idx}.xml`];
    if (!xml) { sheets.push({ name, rows: [] }); continue; }
    const doc = xmlDoc(xml), rows = [];
    for (const row of doc.getElementsByTagName('row')) {
      const cells = []; let max = -1; let auto = 0;
      for (const c of row.getElementsByTagName('c')) {
        const ref = c.getAttribute('r'), t = c.getAttribute('t');
        const i = ref ? colIndex(ref) : auto++;
        let val = '';
        if (t === 's') { const v = c.getElementsByTagName('v')[0]; val = v ? (shared[+v.textContent] || '') : ''; }
        else if (t === 'inlineStr') { for (const x of c.getElementsByTagName('t')) val += x.textContent || ''; }
        else { const v = c.getElementsByTagName('v')[0]; val = v ? v.textContent : ''; }
        cells[i] = String(val || '').trim(); max = Math.max(max, i);
      }
      const out = []; for (let i = 0; i <= max; i++) out.push(cells[i] == null ? '' : cells[i]);
      if (out.some(v => v !== '')) rows.push(out);
    }
    sheets.push({ name, rows });
  }
  return { sheets };
}

/* ------------------------------------------------------------- escritura */
const CRC_TAB = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u) { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC_TAB[(c ^ u[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function zipStore(entries) {
  const chunks = [], central = []; let off = 0;
  const put = a => { chunks.push(a); off += a.length; };
  for (const [name, text] of entries) {
    const nb = te.encode(name), data = te.encode(text), crc = crc32(data);
    const lh = new Uint8Array(30 + nb.length), dv = new DataView(lh.buffer);
    dv.setUint32(0, 0x04034b50, true); dv.setUint16(4, 20, true); dv.setUint16(6, 0x0800, true);
    dv.setUint16(8, 0, true); dv.setUint16(10, 0, true); dv.setUint16(12, 0x2100, true);
    dv.setUint32(14, crc, true); dv.setUint32(18, data.length, true); dv.setUint32(22, data.length, true);
    dv.setUint16(26, nb.length, true); dv.setUint16(28, 0, true);
    lh.set(nb, 30);
    const localOff = off; put(lh); put(data);
    const ch = new Uint8Array(46 + nb.length), cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true); cv.setUint16(10, 0, true); cv.setUint16(12, 0, true); cv.setUint16(14, 0x2100, true);
    cv.setUint32(16, crc, true); cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true);
    cv.setUint16(28, nb.length, true); cv.setUint32(42, localOff, true);
    ch.set(nb, 46); central.push(ch);
  }
  const cdStart = off;
  for (const c of central) put(c);
  const cdSize = off - cdStart;
  const eo = new Uint8Array(22), ev = new DataView(eo.buffer);
  ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, central.length, true); ev.setUint16(10, central.length, true);
  ev.setUint32(12, cdSize, true); ev.setUint32(16, cdStart, true);
  put(eo);
  return new Blob(chunks, { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
const xesc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
function colName(n) { let s = ''; n++; while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = (n - r - 1) / 26; } return s; }
/** sheets: [{name, rows:[[v,…]]}] → Blob .xlsx (inlineStr, sin estilos) */
function writeXlsx(sheets) {
  const sheetXml = sh => {
    let x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>';
    sh.rows.forEach((row, r) => {
      x += `<row r="${r + 1}">`;
      row.forEach((v, c) => {
        if (v === '' || v == null) return;
        const ref = colName(c) + (r + 1);
        if (typeof v === 'number' && isFinite(v)) x += `<c r="${ref}"><v>${v}</v></c>`;
        else x += `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xesc(v)}</t></is></c>`;
      });
      x += '</row>';
    });
    return x + '</sheetData></worksheet>';
  };
  const files = [
    ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('') + '</Types>'],
    ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' +
      sheets.map((s, i) => `<sheet name="${xesc(s.name).slice(0, 31)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('') + '</sheets></workbook>'],
    ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('') + '</Relationships>'],
  ];
  sheets.forEach((s, i) => files.push([`xl/worksheets/sheet${i + 1}.xml`, sheetXml(s)]));
  return zipStore(files);
}
function toCSV(rows) {
  return rows.map(r => r.map(v => {
    const s = String(v == null ? '' : v);
    return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }).join(';')).join('\r\n');
}

/* ==========================================================================
   MOTOR COMERCIAL — sectores, cargos, score, prioridad
   ========================================================================== */
const SECTORES = {
  'BANCA':                          { w: 34, label: 'Banca' },
  'NEOBANCOS':                      { w: 35, label: 'Neobancos' },
  'CREDITO DIGITAL':                { w: 35, label: 'Crédito Digital' },
  'PAGOS DIGITALES':                { w: 30, label: 'Pagos Digitales' },
  'REGTECH':                        { w: 31, label: 'RegTech' },
  'CRYPTO & BLOCKCHAIN':            { w: 27, label: 'Crypto & Blockchain' },
  'FINANZAS EMPRESARIALES':         { w: 26, label: 'Finanzas Empresariales' },
  'CROWDFUNDING':                   { w: 24, label: 'Crowdfunding' },
  'IDENTIDAD DIGITAL':              { w: 21, label: 'Identidad Digital' },
  'PROVEEDOR DE TECNOLOGIA':        { w: 21, label: 'Proveedor de Tecnología' },
  'FIRMA DE ABOGADOS O CONSULTORIA':{ w: 17, label: 'Firma de Abogados / Consultoría' },
  'OTRO':                           { w: 11, label: 'Otro' },
};
const sectorInfo = c => SECTORES[norm(c)] || { w: 11, label: titleCase(c || 'Sin categoría') };

/** Oportunidades por sector — hipótesis comerciales, nunca datos de la empresa. */
const SECTOR_PLAY = {
  'BANCA': { casos: ['Validación de identidad en onboarding digital', 'Prevención de suplantación en apertura de productos', 'Validación facial y prueba de vida', 'Firma electrónica de contratos y pagarés', 'Automatización de vinculación digital'], angulo: 'Hablar de reducción de fraude y cumplimiento en procesos de onboarding y apertura de productos.' },
  'NEOBANCOS': { casos: ['Onboarding 100% remoto con validación documental', 'Prueba de vida para evitar cuentas fraudulentas', 'KYC automatizado', 'Firma electrónica de términos y condiciones'], angulo: 'Enfocar en velocidad de onboarding sin sacrificar control de fraude.' },
  'CREDITO DIGITAL': { casos: ['Validación de identidad antes del desembolso', 'Prevención de suplantación en solicitudes de crédito', 'Firma electrónica de pagarés y contratos', 'Validación documental automatizada'], angulo: 'Hablar de suplantación en originación de crédito y de firma electrónica del pagaré.' },
  'PAGOS DIGITALES': { casos: ['Vinculación de comercios y usuarios', 'Validación de identidad de titulares', 'Prevención de fraude en altas de cuenta', 'Firma electrónica de contratos de afiliación'], angulo: 'Enfocar en el alta de comercios y la reducción de fraude transaccional.' },
  'REGTECH': { casos: ['Componentes de KYC y validación documental', 'Prueba de vida como servicio', 'Integración vía API para flujos de cumplimiento'], angulo: 'Explorar alianza o integración de capacidades de validación en su plataforma.' },
  'CRYPTO & BLOCKCHAIN': { casos: ['KYC/AML obligatorio para exchanges', 'Prueba de vida en registro de usuarios', 'Validación documental multinacional'], angulo: 'Hablar de cumplimiento KYC/AML y de onboarding en varios países.' },
  'FINANZAS EMPRESARIALES': { casos: ['Vinculación de clientes empresariales', 'Validación de representantes legales', 'Firma electrónica de documentos corporativos'], angulo: 'Enfocar en vinculación de empresas y firma de documentos corporativos.' },
  'CROWDFUNDING': { casos: ['Validación de inversionistas', 'Cumplimiento normativo de la plataforma', 'Firma electrónica de acuerdos de inversión'], angulo: 'Hablar de validación de inversionistas y trazabilidad documental.' },
  'IDENTIDAD DIGITAL': { casos: ['Posible aliado tecnológico o competidor', 'Complementariedad en validación documental o biometría'], angulo: 'Explorar complementariedad antes de posicionar producto: puede ser aliado o competidor.' },
  'PROVEEDOR DE TECNOLOGIA': { casos: ['Canal / integrador hacia clientes financieros', 'Incorporar validación de identidad en sus desarrollos'], angulo: 'Conversación de canal: llevar la capacidad de validación a sus propios clientes.' },
  'FIRMA DE ABOGADOS O CONSULTORIA': { casos: ['Prescriptor ante clientes del sector financiero', 'Firma electrónica en procesos legales'], angulo: 'Conversación de prescripción y de firma electrónica en procesos legales.' },
  'OTRO': { casos: ['Explorar procesos con validación de identidad o firma de documentos'], angulo: 'Conversación exploratoria: identificar si tienen procesos de vinculación o firma.' },
};
const sectorPlay = c => SECTOR_PLAY[norm(c)] || SECTOR_PLAY['OTRO'];

const SENIORITY = [
  { n: 1, pts: 25, label: 'Nivel 1 · Decisión máxima', re: /\b(PRESIDENTE|PRESIDENTA|PRESIDENT|OWNER|PROPIETARIO|DUENO|CEO|C\s?E\s?O|FOUNDER|COFOUNDER|CO FOUNDER|FUNDADOR|FUNDADORA|SOCIO|SOCIA|PARTNER|VICEPRESIDENTE|VICEPRESIDENTA|VP|COUNTRY MANAGER|GERENTE GENERAL|GENERAL MANAGER|DIRECTOR GENERAL|DIRECTORA GENERAL|DIRECTOR EJECUTIVO|DIRECTORA EJECUTIVA|MANAGING DIRECTOR|CTO|COO|CFO|CCO|CRO|CIO|CMO|CISO|CHIEF|DIRECTOR|DIRECTORA)\b/ },
  { n: 2, pts: 18, label: 'Nivel 2 · Influencia alta',  re: /\b(GERENTE|MANAGER|HEAD|LIDER|LEADER|JEFE|JEFA|SUBGERENTE|PRODUCT MANAGER|PRODUCT OWNER|SUPERINTENDENTE)\b/ },
  { n: 3, pts: 11, label: 'Nivel 3 · Influencia media', re: /\b(COORDINADOR|COORDINADORA|ESPECIALISTA|CONSULTOR|CONSULTORA|ASESOR|ASESORA|ADVISOR|SUPERVISOR|SENIOR|ARQUITECTO|EJECUTIVO|EJECUTIVA|BUSINESS DEVELOPMENT|SALES|COMERCIAL|ASOCIADO|ASOCIADA|ABOGADO|ABOGADA)\b/ },
];
function seniorityOf(cargo) {
  const c = norm(cargo);
  if (!c || /NO VISIBLE|PENDIENTE/.test(c)) return { n: 0, pts: 6, label: 'Sin dato de cargo' };
  for (const s of SENIORITY) if (s.re.test(c)) return { n: s.n, pts: s.pts, label: s.label };
  return { n: 4, pts: 5, label: 'Nivel 4 · Operativo' };
}

/** Palabras del cargo que sugieren un caso de uso concreto de AutenTIC. */
const USE_CASES = [
  { re: /\b(FRAUDE|FRAUD|SUPLANTACION|SEGURIDAD|SECURITY|CISO)\b/,                    uc: 'Prevención de fraude y suplantación', pts: 8 },
  { re: /\b(RIESGO|RISK|CUMPLIMIENTO|COMPLIANCE|SARLAFT|AML|KYC|LEGAL|REGULATORIO)\b/, uc: 'Cumplimiento, KYC y validación documental', pts: 7 },
  { re: /\b(ONBOARDING|VINCULACION|ORIGINACION|ADQUISICION|CANALES|CLIENTES)\b/,       uc: 'Onboarding y vinculación digital', pts: 7 },
  { re: /\b(DIGITAL|TRANSFORMACION|INNOVACION|PRODUCTO|PRODUCT|TECNOLOGIA|TECH|CTO|IT|SISTEMAS|INGENIERIA|EVOLUCION)\b/, uc: 'Producto y transformación digital', pts: 5 },
  { re: /\b(OPERACIONES|OPERATIONS|PROCESOS|SERVICIO|EXPERIENCIA)\b/,                  uc: 'Automatización de procesos y experiencia', pts: 4 },
  { re: /\b(CREDITO|CARTERA|COBRANZA|PRESTAMO)\b/,                                     uc: 'Firma electrónica y originación de crédito', pts: 6 },
  { re: /\b(COMERCIAL|VENTAS|SALES|BUSINESS DEVELOPMENT|ALIANZAS|PARTNER)\b/,          uc: 'Alianzas y canal comercial', pts: 3 },
];

const PRIORIDADES = {
  'MUY ALTA': { cls: 'hot',     min: 80, order: 0 },
  'ALTA':     { cls: 'warn',    min: 65, order: 1 },
  'MEDIA':    { cls: 'info',    min: 45, order: 2 },
  'BAJA':     { cls: 'neutral', min: 0,  order: 3 },
};
const prioridadDe = s => s >= 80 ? 'MUY ALTA' : s >= 65 ? 'ALTA' : s >= 45 ? 'MEDIA' : 'BAJA';

/**
 * Lead score 0-100 (§7): sector 35 · cargo 25 · empresa 15 · casos de uso 20 · calidad 5.
 * `peers` = nº de asistentes de la misma empresa.
 */
function scoreContacto(c, peers) {
  const sec = sectorInfo(c.categoria);
  const sen = seniorityOf(c.cargo);
  const cargoN = norm(c.cargo), catN = norm(c.categoria);

  const pSector = sec.w;                                    // 0-35
  const pCargo = sen.pts;                                    // 0-25

  const n = Math.max(1, peers || 1);
  let pEmpresa = n >= 4 ? 15 : n === 3 ? 12 : n === 2 ? 9 : 6;
  if (/NO VISIBLE|PRESENTE/.test(norm(c.empresa))) pEmpresa = 3;

  const casos = [];
  let pCasos = 0;
  for (const u of USE_CASES) if (u.re.test(cargoN)) { casos.push(u.uc); pCasos += u.pts; }
  if (/BANCA|NEOBANCOS|CREDITO|PAGOS|REGTECH|CROWDFUNDING|CRYPTO/.test(catN)) pCasos += 6;
  pCasos = clamp(pCasos, 0, 20);

  let pCalidad = 0;
  if (String(c.nombre || '').trim().split(/\s+/).length >= 2) pCalidad += 1;
  if (c.empresa && !/NO VISIBLE|PRESENTE/.test(norm(c.empresa))) pCalidad += 2;
  if (c.cargo && !/NO VISIBLE/.test(cargoN)) pCalidad += 2;

  const total = clamp(Math.round(pSector + pCargo + pEmpresa + pCasos + pCalidad), 0, 100);
  return {
    score: total,
    prioridad: prioridadDe(total),
    seniority: sen.n, seniorityLabel: sen.label,
    casos: uniq(casos),
    breakdown: [
      { k: 'Afinidad del sector', v: pSector, max: 35, note: sec.label },
      { k: 'Poder de decisión', v: pCargo, max: 25, note: sen.label },
      { k: 'Potencial de la empresa', v: pEmpresa, max: 15, note: n > 1 ? `${n} asistentes de la empresa` : 'Un asistente' },
      { k: 'Casos de uso', v: pCasos, max: 20, note: casos.length ? casos.length + ' identificados' : 'Sin señales en el cargo' },
      { k: 'Calidad del dato', v: pCalidad, max: 5, note: pCalidad === 5 ? 'Completo' : 'Incompleto' },
    ],
  };
}

/* --------------------------------------------------------- calidad de dato */
function calidadFlags(c) {
  const f = [];
  const e = String(c.empresa || ''), n = String(c.nombre || ''), g = String(c.cargo || '');
  if (/NO VISIBLE/i.test(g) || !g.trim()) f.push('Cargo no visible');
  if (/NO VISIBLE/i.test(e)) f.push('Empresa no visible');
  if (/\d{7,}/.test(e)) f.push('Teléfono en el campo empresa');
  if (/^\s*(PRESENTE|N\/?A|-|\.)\s*$/i.test(e)) f.push('Empresa con valor de relleno');
  if (/\bPRESENTE\b/i.test(e) && e.length < 30) f.push('Empresa con valor de relleno');
  if (/prueba|test|demo/i.test(n) || (e.trim().length <= 2 && e.trim())) f.push('Posible registro de prueba');
  if (n.trim().split(/\s+/).length < 2) f.push('Nombre incompleto');
  if (/cortad|superpuest|duplicad/i.test(n)) f.push('Nombre posiblemente cortado');
  return uniq(f);
}

/* ==========================================================================
   ASIGNACIÓN EQUILIBRADA (§5) — respeta empresa, carga y prioridad
   ========================================================================== */
/**
 * @param nuevos   contactos sin responsable
 * @param todos    todos los contactos (para leer la carga actual)
 * @param equipo   [{id,nombre,activo}]
 * @returns Map contactId -> repId
 */
function asignarEquilibrado(nuevos, todos, equipo) {
  const reps = equipo.filter(r => r.activo !== false);
  const out = new Map();
  if (!reps.length || !nuevos.length) return out;

  const carga = new Map(reps.map(r => [r.id, 0]));
  const pend = new Map(reps.map(r => [r.id, 0]));
  const empresasDe = new Map(reps.map(r => [r.id, new Map()]));
  for (const c of todos) {
    if (!c.responsable || !carga.has(c.responsable)) continue;
    carga.set(c.responsable, carga.get(c.responsable) + 1);
    if (!c.estado || c.estado === 'NUEVO' || c.estado === 'PENDIENTE') pend.set(c.responsable, pend.get(c.responsable) + 1);
    const m = empresasDe.get(c.responsable);
    if (c.empresaKey) m.set(c.empresaKey, (m.get(c.empresaKey) || 0) + 1);
  }
  // agrupar por empresa y ordenar por valor comercial
  const grupos = new Map();
  for (const c of nuevos) {
    const k = c.empresaKey || ('__solo__' + c.id);
    if (!grupos.has(k)) grupos.set(k, []);
    grupos.get(k).push(c);
  }
  const orden = Array.from(grupos.entries()).sort((a, b) => {
    const sa = Math.max(...a[1].map(c => c.score || 0)), sb = Math.max(...b[1].map(c => c.score || 0));
    return (b[1].length - a[1].length) || (sb - sa);
  });
  const total = nuevos.length + Array.from(carga.values()).reduce((a, b) => a + b, 0);
  const objetivo = total / reps.length;

  for (const [key, items] of orden) {
    const peso = id => carga.get(id) + pend.get(id) * 0.35;
    let elegido = null;
    // 1) continuidad de empresa, si quien la trabaja no está sobrecargado
    if (!key.startsWith('__solo__')) {
      const conEmpresa = reps.filter(r => (empresasDe.get(r.id).get(key) || 0) > 0)
        .sort((a, b) => (empresasDe.get(b.id).get(key) || 0) - (empresasDe.get(a.id).get(key) || 0));
      if (conEmpresa.length && carga.get(conEmpresa[0].id) + items.length <= objetivo * 1.28) elegido = conEmpresa[0];
    }
    // 2) menor carga ponderada
    if (!elegido) elegido = reps.slice().sort((a, b) => peso(a.id) - peso(b.id) || a.nombre.localeCompare(b.nombre))[0];
    for (const c of items) {
      out.set(c.id, elegido.id);
      carga.set(elegido.id, carga.get(elegido.id) + 1);
      pend.set(elegido.id, pend.get(elegido.id) + 1);
      if (c.empresaKey) { const m = empresasDe.get(elegido.id); m.set(c.empresaKey, (m.get(c.empresaKey) || 0) + 1); }
    }
  }
  return out;
}
</script>
