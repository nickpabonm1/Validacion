/**
 * Genera los documentos iniciales de la base a partir del Excel de asistentes.
 * Uso: node scripts/gen-seed.mjs <hoja.json> <directorio-salida>
 * Reutiliza el motor real de la app (src/20-lib.js) para que el score y el
 * reparto sean idénticos a los que produciría una importación desde la UI.
 */
import fs from 'node:fs';
import path from 'node:path';

const [, , SHEET, OUT] = process.argv;
const raizSrc = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'src');
const lib = fs.readFileSync(path.join(raizSrc, '20-lib.js'), 'utf8')
  .replace(/^<script>\n/, '').replace(/<\/script>\n?$/, '');
const L = new Function(lib + `
  return {normCompany,nameKey,scoreContacto,calidadFlags,asignarEquilibrado,seniorityOf};`)();

const EQUIPO = [
  { id: 'angela', nombre: 'Ángela', rol: 'COMERCIAL', activo: true },
  { id: 'alejandra', nombre: 'Alejandra', rol: 'COMERCIAL', activo: true },
  { id: 'nuri', nombre: 'Nuri', rol: 'COMERCIAL', activo: true },
  { id: 'claudia', nombre: 'Claudia', rol: 'COMERCIAL', activo: true },
  { id: 'nicolas', nombre: 'Nicolás', rol: 'ADMIN', activo: true },
  { id: 'ximena', nombre: 'Ximena', rol: 'COMERCIAL', activo: true },
];
const ARCHIVO = 'Asistentes_LATAM_Fintech_Market.xlsx';
const TS = Date.parse('2026-09-08T14:00:00Z');

const rows = JSON.parse(fs.readFileSync(SHEET, 'utf8')).slice(1);
const contactos = rows.map((r, i) => {
  const c = {
    id: 'c' + String(i + 1).padStart(3, '0'),
    nombre: (r[0] || '').trim(), empresa: (r[1] || '').trim(), cargo: (r[2] || '').trim(),
    categoria: (r[5] || '').trim(), encargadoExcel: '', jueves: '', viernes: '',
    responsable: null, estado: 'NUEVO', intentos: 0, ultimoContacto: null,
    respuesta: '', email: '', telefono: '', notas: '', proximoSeguimiento: null,
    meetingId: null, revisionCalidad: 'PENDIENTE', prioridadManual: null,
    timeline: [], origen: 'excel', creado: TS, updatedAt: TS,
  };
  c.nombreKey = L.nameKey(c.nombre);
  c.empresaKey = L.normCompany(c.empresa);
  return c;
});
const peers = new Map();
contactos.forEach(c => peers.set(c.empresaKey, (peers.get(c.empresaKey) || 0) + 1));
contactos.forEach(c => {
  const s = L.scoreContacto(c, peers.get(c.empresaKey));
  Object.assign(c, { score: s.score, prioridad: s.prioridad, seniority: s.seniority, casos: s.casos, breakdown: s.breakdown });
  c.flags = L.calidadFlags(c);
  c.timeline.push({ ts: TS, texto: 'Importado desde ' + ARCHIVO, autor: 'Nicolás', tipo: 'import', nota: '' });
});
const asign = L.asignarEquilibrado(contactos, contactos, EQUIPO);
contactos.forEach(c => {
  const rep = asign.get(c.id);
  if (!rep) return;
  c.responsable = rep; c.estado = 'PENDIENTE';
  const nombre = EQUIPO.find(u => u.id === rep).nombre;
  c.timeline.push({ ts: TS + 1000, texto: 'Asignado a ' + nombre, autor: 'Sistema', tipo: 'asignacion', nota: '' });
});

fs.mkdirSync(path.join(OUT, 'contacts'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'config'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'imports'), { recursive: true });
contactos.forEach(c => fs.writeFileSync(path.join(OUT, 'contacts', c.id + '.json'), JSON.stringify(c)));
fs.writeFileSync(path.join(OUT, 'config', 'equipo.json'), JSON.stringify({ items: EQUIPO }));
const reparto = EQUIPO.map(r => ({ rep: r.nombre, n: contactos.filter(c => c.responsable === r.id).length }));
fs.writeFileSync(path.join(OUT, 'imports', 'imp_inicial.json'), JSON.stringify({
  ts: TS, archivo: ARCHIVO, usuario: 'Nicolás', registros: contactos.length,
  nuevos: contactos.length, actualizados: 0, duplicados: 0,
  incompletos: contactos.filter(c => c.flags.length).length, sinCambios: 0, desaparecidos: 0, reparto,
}));
console.log('contactos:', contactos.length, '· con banderas:', contactos.filter(c => c.flags.length).length);
console.log('reparto:', reparto.map(r => `${r.rep} ${r.n}`).join(' · '));
