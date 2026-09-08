# LFM Contact Hub — AutenTIC

CRM de eventos para convertir una lista de asistentes en reuniones comerciales.
Construido inicialmente para **LATAM Fintech Market (LFM)**, pero el evento, los días,
las agendas, el equipo y los mensajes son configurables para reutilizarlo en otros eventos.

**Aplicación publicada:** https://claude.ai/code/artifact/2b8800ee-2852-49b5-82e8-17e3568ebabf

La base viene cargada con los **370 asistentes reales** del archivo
`Asistentes_LATAM_Fintech_Market.xlsx`, ya priorizados y repartidos entre el equipo.
No se inventó ningún contacto: cuando un dato falta, la interfaz muestra
`Pendiente de validar`.

---

## Qué resuelve

Cinco preguntas, en un clic cada una:

1. ¿A quién contactamos primero? → *Mi lista* + botón **Siguiente contacto**
2. ¿Quién es responsable? → asignación equilibrada automática, reasignable
3. ¿Ya lo contactamos? → estados y línea de tiempo por contacto
4. ¿Qué respondió? → formulario de respuesta con correo, teléfono y seguimiento
5. ¿Tiene reunión, cuándo y en qué agenda? → agenda compartida sin doble reserva

---

## Funcionalidad

### Importación inteligente de Excel
- Lector `.xlsx` **propio**, sin librerías externas (ZIP + `DecompressionStream` + XML).
- Mapeo flexible de encabezados (`NOMBRE`, `EMPRESA`, `CARGO`, `CATEGORIA`,
  `ENCARGADO`, `JUEVES`, `VIERNES`), tolerante a columnas repetidas o vacías.
- Clave primaria `nombre normalizado + empresa normalizada`, más comparación difusa
  (coeficiente de Dice sobre bigramas + contención de tokens) para tildes, mayúsculas,
  sufijos societarios y orden invertido de apellidos.
  `Banco de Occidente` = `BANCO DE OCCIDENTE` = `Banco Occidente`.
- Previsualización obligatoria antes de aplicar: nuevos, actualizados, posibles
  duplicados, datos incompletos, sin cambios, y los que ya no aparecen.
- **El Excel nunca borra trabajo comercial.** Solo escribe los campos de origen; el
  responsable, estado, intentos, notas, correos, teléfonos, reuniones e historial se
  conservan siempre. Un contacto ausente del archivo nuevo se marca, no se elimina.
- Historial de importaciones con fecha, archivo, usuario, registros y cambios.

### Priorización (lead score 0–100)
| Componente | Puntos |
|---|---|
| Afinidad del sector | 35 |
| Poder de decisión por cargo | 25 |
| Potencial de la empresa | 15 |
| Casos de uso identificados | 20 |
| Calidad / completitud del dato | 5 |

Bandas: **Muy Alta** ≥ 80 · **Alta** ≥ 65 · **Media** ≥ 45 · **Baja** < 45.
El cargo se clasifica en cuatro niveles de seniority, pero el sector pesa más, de modo
que un *Head of Compliance* de una fintech de pagos puede superar a un presidente de
una empresa sin procesos de validación de identidad.

### Asignación equilibrada
No es round-robin. Agrupa por empresa, ordena por valor comercial y reparte según carga
total, pendientes y empresas ya trabajadas por cada comercial. Sobre la base real:
**Ángela 62 · Alejandra 62 · Nuri 61 · Claudia 62 · Nicolás 62 · Ximena 61**,
con **0 empresas divididas** entre comerciales.

### Operación diaria
- Dashboard con KPIs, embudo de 8 etapas, desempeño por comercial y por sector.
- Recomendación dinámica: avisa cuando un sector convierte por encima del promedio.
- Tabla de prospección con búsqueda, orden, filtros rápidos, selección múltiple y
  reasignación masiva.
- Ficha de contacto con speech copiable, respuestas rápidas, oportunidades por sector
  marcadas como **hipótesis comercial**, ángulo recomendado, datos operativos,
  desglose del score, otros asistentes de la empresa e historial completo.
- Agenda por día y por sala, con horarios, almuerzo y bloqueos configurables. La reserva
  usa un *lease* cooperativo: si dos personas toman el mismo horario, la segunda recibe
  *«Este horario acaba de ser reservado por otro usuario»*.
- Cada reunión guarda **contactado por** y **agenda** por separado, para medir quién
  consiguió la reunión aunque ocurra en otra sala.
- Presencia en vivo: avisa si otra persona está trabajando el mismo contacto.
- Sección de calidad de datos con detección de cargos/empresas no visibles, teléfonos en
  el campo empresa, registros de prueba, nombres cortados y posibles duplicados.
- Exportación a `.xlsx` (escritor de ZIP propio) y `.csv`, conservando las columnas
  originales y añadiendo prioridad, score, estado, reunión y notas.
- Buscador global con `Ctrl/Cmd + K`.
- Responsive real: barra inferior y ficha a pantalla completa en móvil.

---

## Arquitectura

Página única publicada como **Artifact de Claude**, con capacidades de runtime:

| Capacidad | Uso |
|---|---|
| `db` | Base de datos persistente y compartida entre todos los usuarios. No es localStorage. |
| `room` | Presencia en vivo y avisos entre usuarios conectados. |
| `downloads` | Entrega de los archivos exportados. |

Sin dependencias externas de JavaScript. Solo se cargan tipografías de Google Fonts.
Si la página se abre fuera del visor de Claude, funciona en modo local con
`localStorage` como respaldo.

### Colecciones

```
contacts/<id>          asistente + datos comerciales + línea de tiempo
meetings/<agenda__día__hora>   reunión (el id impide la doble reserva)
imports/<id>           historial de importaciones
config/settings        evento, días, speech, respuestas rápidas
config/equipo          equipo comercial y roles
config/agendas         salas, horarios, bloques, almuerzo y bloqueos
```

### Estructura del código

```
src/00-head.html   tokens de diseño, tema claro/oscuro, componentes CSS
src/10-body.html   esqueleto de la interfaz
src/20-lib.js      utilidades, lector/escritor XLSX, normalización, similitud,
                   motor de scoring, asignación equilibrada
src/30-store.js    estado, persistencia, tiempo real, importación, exportación
src/40-views.js    navegación y vistas
src/50-app.js      importación, administración, ficha, modales y eventos
scripts/gen-seed.mjs  genera los documentos iniciales desde el Excel
build.sh           concatena src/ en index.html
```

Compilar: `./build.sh` → `index.html`.

---

## Roles

- **Administrador** — importa, configura equipo, agendas y mensajes, reasigna, exporta.
- **Comercial** — trabaja su lista, registra resultados, agenda reuniones.
- **Agenda / Evento** — gestiona salas y horarios.

La identidad se elige al abrir la app y queda guardada en el dispositivo. El acceso a la
página está restringido a miembros de la organización de Claude del propietario; la
selección de usuario identifica quién hace cada acción, no es un control de acceso.

---

## Sobre el contenido comercial

- Las oportunidades y ángulos de conversación se infieren del **sector y del cargo**, y
  aparecen marcados como `Hipótesis comercial`. No provienen de información verificada
  de cada empresa.
- La variante de speech sobre la **Ley 2573 de 2026** está redactada como tema de
  conversación. No afirma cumplimiento normativo: esa afirmación debe validarse
  internamente antes de usarse.

---

## Pendiente

- Migración opcional a Next.js + PostgreSQL + Prisma con autenticación propia, para
  desplegar en infraestructura de AutenTIC.
- Arrastrar y soltar para reasignar (hoy se hace con selector y reasignación masiva).
- Notificación de «reunión en 15 minutos» cuando las fechas del evento estén cargadas.
