# FLUSH · Inventario de ficheros del proyecto

Rutas relativas a la raíz propuesta `flush/`. **Primer hito** indica cuándo crear el fichero con su primera función real. Los nombres son una propuesta para el equipo. Los IDs, las dependencias y los criterios de entrega proceden de la especificación. Un mismo fichero se amplía en hitos posteriores.

## Cómo empezar

1. En A00, empezar por `README.md`, `docs/specs/producto.md` y `docs/flows/v01-rectangulo.md`. Producto y el equipo deben poder describir el mismo gesto y su resultado.
2. Completar los contratos, el catálogo, las decisiones de A00 y la procedencia de las escenas de prueba.
3. En A01, comparar los cuatro prototipos con la misma entrada y guardar el PNG y las mediciones. ADR-0001 selecciona el camino de producción.
4. En V01, conectar en este orden: documento y coordenadas → comando e historial → motor → herramienta e inspector → guardado y prueba de reapertura.

## Mapa de directorios

```text
flush/
├── apps/          editor, escritorio, reproductor y prototipos
├── engine/crates/ módulos Rust del motor
├── packages/      contratos, adaptadores y kits de desarrollo
├── shaders/       programas gráficos por función
├── docs/          especificación, decisiones, API, flujos y entregas
├── fixtures/      escenas e imágenes de prueba con resultados conocidos
├── tests/         aceptación y compatibilidad del producto
├── benchmarks/    mediciones y protocolo del laboratorio
├── scripts/       tareas reproducibles
└── dist/          salidas de distribución generadas
```

**Decisiones abiertas.** Las rutas React y TypeScript describen una interfaz posible. Si gana una interfaz nativa, conservar T01–T36 y P01–P26 y crear sus módulos bajo `apps/desktop/src/tools/` y `apps/desktop/src/panels/` con extensión Rust y, si procede, vistas Slint. Los cuatro candidatos se comparan en laboratorio. Para producción se mantiene el contenedor seleccionado. Los archivos de configuración específicos del framework, empaquetador y proveedor de integración continua se concretan en A01.

**Ejemplo para asignar una tarea.** Para mover el rectángulo en V01, T01 recoge el arrastre, TRF-001 entra por `flush-commands/src/trf.rs`, la transacción confirma una sola edición y el historial conserva su inversa. La geometría se lee del documento. El panel P01 muestra la posición resultante. La prueba de aceptación está en `tests/aceptacion/v01-objeto.md`. Las rutas abreviadas de crates parten de `engine/crates/`.

## Inventario por orden de creación

### A00 · Especificación

**Resultado que debe poder demostrarse.** Aprobar alcance, ADR críticos, schema inicial, catálogo, fixtures y plan de contratación. Sin código productivo obligatorio.

| Fichero desde la raíz | Responsabilidad inicial |
|---|---|
| `README.md` | Explica qué hace FLUSH, cómo reproducir el último hito y dónde encontrar las decisiones. |
| `docs/specs/producto.md` | Conserva los requisitos y los flujos aprobados por producto. |
| `docs/specs/comandos.json` | Registra cada ID, entradas admitidas, clase, permisos, acceso desde la interfaz, hito y prueba. |
| `docs/specs/documento-inicial.md` | Define proyecto, composición, capas, dibujos e identidad antes de programar la persistencia. |
| `docs/flows/v01-rectangulo.md` | Describe los pasos para crear, mover, deshacer, guardar y reabrir el primer objeto. |
| `docs/specs/equipo.md` | Asigna responsable y revisor y establece quién acepta cada hito. |
| `fixtures/README.md` | Explica el origen, licencia y resultado esperado de los archivos de prueba. |
| `docs/adr/0002-entidades-componentes.md` | Registrar opciones, evidencia y decisión sobre Entidades/componentes. Entrega indicada: Invariantes, registry híbrido / A00. |
| `docs/adr/0003-coordenadas-unidades.md` | Registrar opciones, evidencia y decisión sobre Coordenadas/unidades. Entrega indicada: Convención matriz, singularidad, tests / A00. |
| `docs/adr/0004-comandos-transacciones.md` | Registrar opciones, evidencia y decisión sobre Comandos/transacciones. Entrega indicada: Patch, inversos y concurrencia / A00. |
| `docs/adr/0005-propiedades.md` | Registrar opciones, evidencia y decisión sobre Propiedades. Entrega indicada: Precedencia, fuentes, operadores / A00. |
| `docs/adr/0006-simbolos-e-identidad.md` | Registrar opciones, evidencia y decisión sobre Símbolos e identidad. Entrega indicada: Instance path y overrides / A00. |
| `docs/adr/0008-tiempo.md` | Registrar opciones, evidencia y decisión sobre Tiempo. Entrega indicada: Racional, subframes, retiming / A00. |
| `docs/adr/0009-capas-y-exposiciones.md` | Registrar opciones, evidencia y decisión sobre Capas y exposiciones. Entrega indicada: Layer/Element/Drawing/Track / A00. |
| `docs/adr/0011-seleccion.md` | Registrar opciones, evidencia y decisión sobre Selección. Entrega indicada: Dominios y foco / A00. |
| `docs/adr/0017-grafos-y-simulaciones.md` | Registrar opciones, evidencia y decisión sobre Grafos y simulaciones. Entrega indicada: DAG, state, ciclo, solver / A00–V10. |
| `docs/adr/0018-edit-modifier-bake.md` | Registrar opciones, evidencia y decisión sobre Edit/Modifier/Bake. Entrega indicada: Fuente y datos derivados / A00. |
| `docs/adr/0023-licencias-y-contribuciones.md` | Registrar opciones, evidencia y decisión sobre Licencias y contribuciones. Entrega indicada: Decisión legal y política / A00. |
| `docs/specs/distribucion.md` | Registra propuesta de licencia, revisión jurídica y atribuciones pendientes. |

### A01 · Lab / A00

**Resultado que debe poder demostrarse.** Comparar candidatos, seleccionar backend/GUI y establecer matriz de rendimiento. PNG headless del fixture.

| Fichero desde la raíz | Responsabilidad inicial |
|---|---|
| `Cargo.toml` | Declara los paquetes Rust que ya se pueden compilar juntos. |
| `Cargo.lock` | Cargo lo genera para reproducir las versiones probadas. |
| `rust-toolchain.toml` | Fija el compilador usado para comparar prototipos. |
| `.gitignore` | Excluye compilaciones, cachés y salidas temporales. |
| `fixtures/lab/escena-base.json` | Entrada común para los cuatro prototipos. |
| `benchmarks/lab/protocolo.md` | Fija equipo, carga, calentamiento y repeticiones. |
| `benchmarks/lab/resultados.csv` | Registra mediciones reales con candidato, sistema, equipo y unidad. |
| `scripts/verificar.py` | Ejecuta desde la raíz las comprobaciones disponibles para el hito. |
| `tests/referencia/escena-base.png` | Imagen de referencia revisada para el render sin ventana. |
| `apps/playground/egui/README.md` | Pasos para ejecutar este candidato, medir entrada y obtener el PNG de referencia. |
| `apps/playground/egui/Cargo.toml` | Dependencias y punto de entrada del prototipo Rust. |
| `apps/playground/egui/src/main.rs` | Arranca el prototipo egui y conecta la escena de laboratorio. |
| `apps/playground/slint/README.md` | Pasos para ejecutar este candidato, medir entrada y obtener el PNG de referencia. |
| `apps/playground/slint/Cargo.toml` | Dependencias y punto de entrada del prototipo Rust. |
| `apps/playground/slint/src/main.rs` | Arranca el prototipo slint y conecta la escena de laboratorio. |
| `apps/playground/slint/ui/lab.slint` | Describe la ventana de prueba y sus controles. |
| `apps/playground/tauri-react/README.md` | Pasos para ejecutar este candidato, medir entrada y obtener el PNG de referencia. |
| `apps/playground/tauri-react/src-tauri/Cargo.toml` | Dependencias y punto de entrada del prototipo Rust. |
| `apps/playground/tauri-react/src-tauri/src/main.rs` | Arranca el prototipo tauri-react y conecta la escena de laboratorio. |
| `apps/playground/tauri-react/package.json` | Dependencias y comandos del laboratorio web. |
| `apps/playground/tauri-react/src/App.tsx` | Prueba paneles, texto y tableta en el contenedor real. |
| `apps/playground/electron-react/README.md` | Pasos para ejecutar este candidato, medir entrada y obtener el PNG de referencia. |
| `apps/playground/electron-react/package.json` | Dependencias y comandos del laboratorio web. |
| `apps/playground/electron-react/src/App.tsx` | Prueba paneles, texto y tableta en el contenedor real. |
| `apps/playground/electron-react/main.ts` | Crea la ventana Electron para la comparación. |
| `docs/adr/0001-backend-y-gui.md` | Registrar opciones, evidencia y decisión sobre Backend y GUI. Entrega indicada: Informe comparativo, elección y fallback / A01. |
| `docs/adr/0010-topologia-vectorial.md` | Registrar opciones, evidencia y decisión sobre Topología vectorial. Entrega indicada: Spike intersección, booleanas, fill / A01–V04. |
| `docs/adr/0012-herramientas.md` | Registrar opciones, evidencia y decisión sobre Herramientas. Entrega indicada: State machine, cancelación, input / A01. |
| `docs/adr/0014-color-y-alfa.md` | Registrar opciones, evidencia y decisión sobre Color y alfa. Entrega indicada: Linear/sRGB, ICC y export / A01. |
| `docs/adr/0016-memoria.md` | Registrar opciones, evidencia y decisión sobre Memoria. Entrega indicada: Propiedad, cuotas y cachés / A01. |
| `docs/adr/0019-engine-bridge.md` | Registrar opciones, evidencia y decisión sobre Engine bridge. Entrega indicada: Fuente de verdad, revisión, transporte / A01. |
| `docs/adr/0024-determinismo-pruebas.md` | Registrar opciones, evidencia y decisión sobre Determinismo/pruebas. Entrega indicada: Fixtures, tolerancias, CI / A01. |
| `docs/adr/0025-input-rendimiento.md` | Registrar opciones, evidencia y decisión sobre Input/rendimiento. Entrega indicada: Presupuesto, método, hardware / A01. |
| `engine/crates/flush-render/Cargo.toml` | Declara el paquete flush-render y sus dependencias reales. |
| `engine/crates/flush-render/src/lib.rs` | Publica las funciones y tipos disponibles del módulo render. |
| `engine/crates/flush-render/src/plan.rs` | Describir qué dibujar en la escena común. |
| `engine/crates/flush-render/src/headless.rs` | Generar una imagen sin ventana. |
| `shaders/geometry/solid.wgsl` | Si se aprueba la ruta WGSL: Dibujar geometría básica del laboratorio. |

### V01 · Objeto / A01

**Resultado que debe poder demostrarse.** Abrir editor, crear rectángulo, seleccionar/mover, undo/redo, guardar y reabrir. DOC, SEL, TRF, VEC básicos; P01/P02/P24.

| Fichero desde la raíz | Responsabilidad inicial |
|---|---|
| `docs/adr/0007-persistencia.md` | Registrar opciones, evidencia y decisión sobre Persistencia. Entrega indicada: Schema, migración y journal / V01. |
| `engine/crates/flush-types/Cargo.toml` | Declara el paquete flush-types y sus dependencias reales. |
| `engine/crates/flush-types/src/lib.rs` | Publica las funciones y tipos disponibles del módulo types. |
| `engine/crates/flush-types/src/ids.rs` | Identificadores estables para guardar y volver a abrir. |
| `engine/crates/flush-types/src/properties.rs` | Tipos y unidades de propiedades editables. |
| `engine/crates/flush-math/Cargo.toml` | Declara el paquete flush-math y sus dependencias reales. |
| `engine/crates/flush-math/src/lib.rs` | Publica las funciones y tipos disponibles del módulo math. |
| `engine/crates/flush-math/src/transform.rs` | Conversión entre posición local y de escena. |
| `engine/crates/flush-math/src/bounds.rs` | Límites visibles de un objeto. |
| `engine/crates/flush-document/Cargo.toml` | Declara el paquete flush-document y sus dependencias reales. |
| `engine/crates/flush-document/src/lib.rs` | Publica las funciones y tipos disponibles del módulo document. |
| `engine/crates/flush-document/src/project.rs` | Proyecto, escenas y ajustes. |
| `engine/crates/flush-document/src/entity.rs` | Objetos, capas y componentes. |
| `engine/crates/flush-commands/Cargo.toml` | Declara el paquete flush-commands y sus dependencias reales. |
| `engine/crates/flush-commands/src/lib.rs` | Publica las funciones y tipos disponibles del módulo commands. |
| `engine/crates/flush-commands/src/dispatch.rs` | Validación y envío al responsable de la operación. |
| `engine/crates/flush-commands/src/transaction.rs` | Confirmar o cancelar cambios como una unidad. |
| `engine/crates/flush-commands/src/history.rs` | Deshacer y rehacer una transacción. |
| `engine/crates/flush-geometry/Cargo.toml` | Declara el paquete flush-geometry y sus dependencias reales. |
| `engine/crates/flush-geometry/src/lib.rs` | Publica las funciones y tipos disponibles del módulo geometry. |
| `engine/crates/flush-geometry/src/primitives.rs` | Rectángulo editable del primer hito. |
| `engine/crates/flush-assets/Cargo.toml` | Declara el paquete flush-assets y sus dependencias reales. |
| `engine/crates/flush-assets/src/lib.rs` | Publica las funciones y tipos disponibles del módulo assets. |
| `engine/crates/flush-assets/src/registry.rs` | Referencias estables a recursos y detección de ausencias. |
| `engine/crates/flush-io/Cargo.toml` | Declara el paquete flush-io y sus dependencias reales. |
| `engine/crates/flush-io/src/lib.rs` | Publica las funciones y tipos disponibles del módulo io. |
| `engine/crates/flush-io/src/archive.rs` | Leer y guardar un proyecto .flush de forma atómica. |
| `engine/crates/flush-io/src/manifest.rs` | Versión, dependencias e integridad. |
| `engine/crates/flush-io/src/recovery.rs` | Recuperar en una copia separada. |
| `engine/crates/flush-io/src/migration.rs` | Actualizar documentos de versiones anteriores. |
| `engine/crates/flush-engine/Cargo.toml` | Declara el paquete flush-engine y sus dependencias reales. |
| `engine/crates/flush-engine/src/lib.rs` | Publica las funciones y tipos disponibles del módulo engine. |
| `engine/crates/flush-engine/src/session.rs` | Coordinar un proyecto abierto y serializar sus ediciones. |
| `engine/crates/flush-engine/src/query.rs` | Consultar la revisión y los datos para los paneles. |
| `engine/crates/flush-commands/src/doc.rs` | Recibe y valida órdenes de la familia DOC; delega el cálculo al módulo correspondiente. Ejemplo: Crear proyecto. |
| `engine/crates/flush-commands/src/edt.rs` | Recibe y valida órdenes de la familia EDT; delega el cálculo al módulo correspondiente. Ejemplo: Deshacer. |
| `engine/crates/flush-commands/src/sel.rs` | Recibe y valida órdenes de la familia SEL; delega el cálculo al módulo correspondiente. Ejemplo: Seleccionar objeto. |
| `engine/crates/flush-commands/src/trf.rs` | Recibe y valida órdenes de la familia TRF; delega el cálculo al módulo correspondiente. Ejemplo: Trasladar. |
| `engine/crates/flush-commands/src/vec.rs` | Recibe y valida órdenes de la familia VEC; delega el cálculo al módulo correspondiente. Ejemplo: Crear contorno. |
| `engine/crates/flush-commands/src/app.rs` | Recibe y valida órdenes de la familia APP; delega el cálculo al módulo correspondiente. Ejemplo: Configurar relleno. |
| `engine/crates/flush-commands/src/cam.rs` | Recibe y valida órdenes de la familia CAM; delega el cálculo al módulo correspondiente. Ejemplo: Crear cámara. |
| `apps/editor/src/app/App.tsx` | React: monta el editor y abre la sesión de proyecto. |
| `apps/editor/src/layout/Workspace.tsx` | React: distribuye lienzo, barras y paneles. |
| `apps/editor/src/interaction/Viewport.tsx` | React: conecta la superficie de dibujo con los eventos del puntero. |
| `apps/editor/src/interaction/gesture.ts` | React: controla el inicio, vista previa, confirmación y cancelación de un gesto. |
| `apps/editor/src/registries/tools.ts` | React: conecta los IDs Txx con sus herramientas disponibles. |
| `apps/editor/src/registries/panels.ts` | React: conecta los IDs Pxx con sus paneles. |
| `apps/editor/src/stores/session.ts` | React: mantiene selección, foco y vista para el proyecto abierto. |
| `apps/editor/src/dialogs/ProjectDialog.tsx` | React: recoge nombre, tamaño y velocidad del proyecto. |
| `apps/editor/src/styles/editor.css` | React: define distribución, foco visible y escala de controles. |
| `apps/editor/src/main.tsx` | React: arranca la interfaz de producción. |
| `apps/editor/index.html` | React: contiene el punto de montaje del editor web. |
| `apps/editor/package.json` | React: declara dependencias, arranque y compilación del editor. |
| `apps/editor/tsconfig.json` | React: configura la comprobación de tipos. |
| `packages/contracts/src/generated.ts` | React, generado: contratos públicos derivados del esquema Rust. |
| `packages/engine-bridge/src/index.ts` | React: envía comandos y recibe consultas, revisiones y errores del motor. |
| `packages/editor-ui/src/NumberField.tsx` | React: control reutilizable para valor, unidad y selección con valores mixtos. |
| `apps/desktop/src/main.rs` | Opción nativa o Tauri: inicia la aplicación de escritorio con el adaptador aprobado. |
| `apps/desktop/Cargo.toml` | Opción nativa o Tauri: declara el ejecutable Rust de escritorio. |
| `apps/desktop/src/native_editor.rs` | Solo interfaz nativa: monta paneles y herramientas con el framework elegido en A01. |
| `apps/desktop/main.ts` | Solo Electron: inicia la ventana de escritorio y enlaza el motor. |
| `apps/desktop/package.json` | Solo Electron: registra el arranque y empaquetado del contenedor. |
| `apps/desktop/tauri.conf.json` | Solo Tauri: configura ventana, distribución y permisos de la aplicación. |
| `packages/contracts/package.json` | React: declara el paquete de contratos compartidos. |
| `packages/engine-bridge/package.json` | React: declara el adaptador entre interfaz y motor. |
| `packages/editor-ui/package.json` | React: publica los controles compartidos del editor. |
| `package.json` | React: registra los paquetes del workspace de JavaScript si se elige npm. |
| `package-lock.json` | React y npm: archivo generado con versiones resueltas. Si se elige otro gestor se usa su lockfile. |
| `docs/api/commands.md` | Explica cómo enviar una orden y cómo interpretar su revisión y sus errores. |
| `apps/editor/src/tools/T01-selection.ts` | React · Selection. Clic, marquee, drag, selección superior; SEL/TRF Opciones: Área, objeto, snap, multiselect. |
| `apps/editor/src/tools/T14-rectangle.ts` | React · Rectangle. Primitiva editable Opciones: Fill/stroke, radios, proporción. |
| `apps/editor/src/tools/T32-hand.ts` | React · Hand. Pan de vista, no del documento Opciones: Inercia opcional. |
| `apps/editor/src/tools/T33-zoom.ts` | React · Zoom. Zoom y encuadre sin modificar escena Opciones: Centro/cursor, ajuste. |
| `apps/editor/src/tools/T34-rotate-view.ts` | React · Rotate View. Rotar vista únicamente Opciones: Ángulo, reset. |
| `apps/editor/src/panels/P01-properties.tsx` | React · Properties. Identidad; transform X/Y/Z, escala, tamaño, rotación, skew, pivote, visibilidad; fill/stroke, opacity, blend; fuente de propiedad/keyframe; multiedición con mixed values. |
| `apps/editor/src/panels/P02-tool-settings.tsx` | React · Tool Settings. Schema de opciones de herramienta, presets, reset, validación de rangos y unidades. |
| `apps/editor/src/panels/P06-scenes.tsx` | React · Scenes. Lista, crear/duplicar/borrar/ordenar, duración, tamaño, escena activa. |
| `apps/editor/src/panels/P24-history.tsx` | React · History. Etiqueta, revisión, undo/redo, salto, memoria y límite. |
| `apps/editor/src/panels/P26-diagnostics.tsx` | React · Diagnostics. FPS, percentiles CPU/GPU, latencia, RAM/VRAM si disponible, caches, logs y backend. |
| `tests/aceptacion/v01-objeto.md` | Pasos, entrada y resultado esperado para crear y mover el rectángulo, deshacer y reabrir. |
| `engine/crates/flush-engine/tests/objeto.rs` | Prueba de integración de la parte del motor necesaria para crear y mover el rectángulo, deshacer y reabrir. |
| `engine/crates/flush-commands/tests/undo.rs` | Deshacer y rehacer conservando identidad y orden. |
| `engine/crates/flush-io/tests/round_trip.rs` | Guardar y reabrir sin perder datos. |

### V02 · Anidación / V01

**Resultado que debe poder demostrarse.** Capas, grupos, entrar/salir, reparent, pivote, escala/rotación, snap, alineación, outliner. Mantener mundo y round-trip.

| Fichero desde la raíz | Responsabilidad inicial |
|---|---|
| `engine/crates/flush-document/src/hierarchy.rs` | Organizar grupos, capas y relaciones padre-hijo. |
| `engine/crates/flush-commands/src/hie.rs` | Recibe y valida órdenes de la familia HIE; delega el cálculo al módulo correspondiente. Ejemplo: Crear capa. |
| `apps/editor/src/tools/T02-direct-selection.ts` | React · Direct Selection. Editar subelementos en contexto; VEC/SEL Opciones: Vértice/segmento/región, tolerancia. |
| `apps/editor/src/tools/T03-free-transform.ts` | React · Free Transform. Mover, escalar, rotar, sesgar; TRF Opciones: Uniforme, ejes, centro, snap. |
| `apps/editor/src/tools/T04-rotate.ts` | React · Rotate. Rotación interactiva local/global Opciones: Pivote, incremento angular. |
| `apps/editor/src/tools/T05-scale.ts` | React · Scale. Escala, reflejo, límites singulares Opciones: Proporción, eje, referencia. |
| `apps/editor/src/tools/T06-skew.ts` | React · Skew. Sesgado afín sin pérdida Opciones: Eje, ángulo, referencia. |
| `apps/editor/src/tools/T07-pivot.ts` | React · Pivot. Pivote temporal o persistente Opciones: Local/global, preservar apariencia. |
| `apps/editor/src/tools/T08-lasso.ts` | React · Lasso. Selección libre por dominio Opciones: Sumar/restar, intersección. |
| `apps/editor/src/tools/T36-guide.ts` | React · Guide. Crear/mover/eliminar guías Opciones: Orientación, posición, snap. |
| `apps/editor/src/panels/P03-outliner.tsx` | React · Outliner. Capas y árbol, nombre, icono, lock, visible, solo, filtro, selección, orden, reparent, drag/drop. |
| `apps/editor/src/panels/P09-align-distribute.tsx` | React · Align & Distribute. Referencia (selección/escena/clave), eje, borde/centro, espaciado, orden. |
| `apps/editor/src/panels/P25-navigator.tsx` | React · Navigator. Miniatura, viewport bounds, zoom y encuadre. |
| `tests/aceptacion/v02-anidacion.md` | Pasos, entrada y resultado esperado para cambiar de padre sin desplazar la mano. |
| `engine/crates/flush-engine/tests/anidacion.rs` | Prueba de integración de la parte del motor necesaria para cambiar de padre sin desplazar la mano. |

### V03 · Animación / V02

**Resultado que debe poder demostrarse.** Rectángulo con 2 keyframes, timeline, curvas lineal/step, play/seek, export secuencia PNG; reabrir y reproducir igual.

| Fichero desde la raíz | Responsabilidad inicial |
|---|---|
| `docs/adr/0015-texto-y-fuentes.md` | Registrar opciones, evidencia y decisión sobre Texto y fuentes. Entrega indicada: Shaping, RTL, embedding / antes V04. |
| `docs/adr/0022-interoperabilidad.md` | Registrar opciones, evidencia y decisión sobre Interoperabilidad. Entrega indicada: Subsets y degradación / antes V04. |
| `engine/crates/flush-animation/Cargo.toml` | Declara el paquete flush-animation y sus dependencias reales. |
| `engine/crates/flush-animation/src/lib.rs` | Publica las funciones y tipos disponibles del módulo animation. |
| `engine/crates/flush-animation/src/time.rs` | Tiempo exacto y conversión a fotogramas. |
| `engine/crates/flush-animation/src/tracks.rs` | Claves y valores de propiedades. |
| `engine/crates/flush-animation/src/evaluate.rs` | Calcular el valor en el instante solicitado. |
| `engine/crates/flush-export/Cargo.toml` | Declara el paquete flush-export y sus dependencias reales. |
| `engine/crates/flush-export/src/lib.rs` | Publica las funciones y tipos disponibles del módulo export. |
| `engine/crates/flush-export/src/sequence.rs` | Escribir la secuencia PNG desde una revisión fija. |
| `engine/crates/flush-commands/src/tim.rs` | Recibe y valida órdenes de la familia TIM; delega el cálculo al módulo correspondiente. Ejemplo: Posicionar playhead. |
| `engine/crates/flush-commands/src/ani.rs` | Recibe y valida órdenes de la familia ANI; delega el cálculo al módulo correspondiente. Ejemplo: Crear keyframe. |
| `engine/crates/flush-commands/src/exp.rs` | Recibe y valida órdenes de la familia EXP; delega el cálculo al módulo correspondiente. Ejemplo: Exportar imagen. |
| `apps/editor/src/panels/P10-timeline.tsx` | React · Timeline. Capas/entidades/tracks, playhead, FPS, rango, loop, keyframes, exposiciones, zoom, auto-key, onion skin. |
| `apps/editor/src/panels/P12-graph-editor.tsx` | React · Graph Editor. Curvas por propiedad, selección, tangentes, easing, valor/tiempo, escala, fit, retime. |
| `tests/aceptacion/v03-dos-claves.md` | Pasos, entrada y resultado esperado para reabrir dos claves y exportar sus PNG. |
| `engine/crates/flush-engine/tests/dos_claves.rs` | Prueba de integración de la parte del motor necesaria para reabrir dos claves y exportar sus PNG. |
| `fixtures/escenas/dos-claves.flush` | Escena versionada y con recursos autorizados para reabrir dos claves y exportar sus PNG. |

### V04 · Dibujo / V03

**Resultado que debe poder demostrarse.** Ilustración vectorial con paths, pincel, regiones, booleanas, gradientes, paletas, texto, art layers y PNG/SVG subset.

| Fichero desde la raíz | Responsabilidad inicial |
|---|---|
| `engine/crates/flush-geometry/src/paths.rs` | Curvas, vértices y tangentes. |
| `engine/crates/flush-geometry/src/regions.rs` | Intersecciones, operaciones entre formas y relleno de regiones. |
| `engine/crates/flush-geometry/src/text.rs` | Componer caracteres con fuentes y convertir a curvas. |
| `engine/crates/flush-document/src/art_layers.rs` | Separar línea y color. |
| `engine/crates/flush-assets/src/palette.rs` | Mantener colores vinculados. |
| `engine/crates/flush-io/src/svg.rs` | Leer formas SVG del subconjunto inicial. |
| `engine/crates/flush-export/src/svg.rs` | Exportar las formas compatibles e informar pérdidas. |
| `apps/editor/src/tools/T09-pen.ts` | React · Pen. Crear/cerrar Bézier; editar tangentes Opciones: Fill/stroke, snap, smooth/corner. |
| `apps/editor/src/tools/T10-pencil.ts` | React · Pencil. Trazo libre vectorial Opciones: Ancho, suavizado, simplificación. |
| `apps/editor/src/tools/T11-brush.ts` | React · Brush. Pincelada transaccional Opciones: Vector/raster, size, presión, preset. |
| `apps/editor/src/tools/T12-eraser.ts` | React · Eraser. Borrar vector o alfa raster Opciones: Tamaño, dureza, modo, alcance. |
| `apps/editor/src/tools/T13-line.ts` | React · Line. Segmento con snap Opciones: Stroke, ancho, ángulo. |
| `apps/editor/src/tools/T15-ellipse.ts` | React · Ellipse. Primitiva editable Opciones: Fill/stroke, círculo, arco. |
| `apps/editor/src/tools/T16-polygon.ts` | React · Polygon. Primitiva paramétrica Opciones: Lados, estrella, radios. |
| `apps/editor/src/tools/T17-text.ts` | React · Text. Insertar/editar texto, IME Opciones: Fuente, tamaño, alineación, color. |
| `apps/editor/src/tools/T18-knife.ts` | React · Knife. Dividir contorno, remapear IDs Opciones: Corte libre/recto, snap. |
| `apps/editor/src/tools/T19-fill.ts` | React · Fill. Rellenar región vector/raster Opciones: Color, tolerancia, cerrar huecos. |
| `apps/editor/src/tools/T20-eyedropper.ts` | React · Eyedropper. Muestrear sin modificar fuente Opciones: Color/estilo, muestra compuesta. |
| `apps/editor/src/tools/T21-gradient.ts` | React · Gradient. Editar gizmos del gradiente Opciones: Lineal/radial, stops, spread. |
| `apps/editor/src/tools/T22-stroke.ts` | React · Stroke. Aplicar apariencia de trazo Opciones: Color, ancho, cap, join. |
| `apps/editor/src/tools/T23-width.ts` | React · Width. Editar ancho local Opciones: Perfil, simetría, suavizado. |
| `apps/editor/src/panels/P04-drawing-layers.tsx` | React · Drawing Layers. Line/Color/Overlay/Underlay; visible, lock, active, referencia de fill, orden permitido. |
| `apps/editor/src/panels/P07-color-swatches.tsx` | React · Color & Swatches. RGB/HSV/hex/alpha, perfil, paletas vinculadas, gradient stops, sampler, rename. |
| `apps/editor/src/panels/P08-brushes.tsx` | React · Brushes. Presets, tamaño, presión, dureza, smoothing, spacing, textura, jitter, import/export preset. |
| `tests/aceptacion/v04-hebilla.md` | Pasos, entrada y resultado esperado para recortar y guardar una hebilla con hueco. |
| `engine/crates/flush-engine/tests/hebilla.rs` | Prueba de integración de la parte del motor necesaria para recortar y guardar una hebilla con hueco. |
| `engine/crates/flush-geometry/tests/regions.rs` | Comprobar contornos con huecos e intersecciones. |

### V05 · Tradicional / V04

**Resultado que debe poder demostrarse.** Pelota rebotando frame a frame, exposures/Element, onion skin, X-Sheet, sustitución, holds y vacíos.

| Fichero desde la raíz | Responsabilidad inicial |
|---|---|
| `engine/crates/flush-animation/src/exposure.rs` | Asignar dibujos a intervalos y representar vacíos. |
| `engine/crates/flush-document/src/drawings.rs` | Identidad de colección y dibujo compartido. |
| `engine/crates/flush-commands/src/drw.rs` | Recibe y valida órdenes de la familia DRW; delega el cálculo al módulo correspondiente. Ejemplo: Crear dibujo. |
| `apps/editor/src/panels/P11-x-sheet.tsx` | React · X-Sheet. Columnas ExposureTrack, nombres de dibujo, celdas, rangos, hold, vacío, insert/delete, copiar. |
| `apps/editor/src/panels/P13-substitutions.tsx` | React · Substitutions. Element activo, dibujos, miniaturas, crear/duplicar/renombrar, exposición y asignación. |
| `tests/aceptacion/v05-pelota.md` | Pasos, entrada y resultado esperado para mostrar un dibujo sostenido y un vacío. |
| `engine/crates/flush-engine/tests/pelota.rs` | Prueba de integración de la parte del motor necesaria para mostrar un dibujo sostenido y un vacío. |
| `fixtures/escenas/pelota.flush` | Escena versionada y con recursos autorizados para mostrar un dibujo sostenido y un vacío. |

### V06 · Símbolos / V05

**Resultado que debe poder demostrarse.** Personaje con boca/ojos reutilizables, timeline anidada, remapeo, Make Unique, overrides, curvas completas, library.

| Fichero desde la raíz | Responsabilidad inicial |
|---|---|
| `engine/crates/flush-document/src/symbols.rs` | Definiciones, instancias y ajustes locales. |
| `engine/crates/flush-animation/src/symbol_time.rs` | Convertir el tiempo global a tiempo de una instancia. |
| `engine/crates/flush-commands/src/sym.rs` | Recibe y valida órdenes de la familia SYM; delega el cálculo al módulo correspondiente. Ejemplo: Importar recurso. |
| `apps/editor/src/panels/P05-library.tsx` | React · Library. Recursos/carpetas, miniatura, búsqueda, tipo, uso, referencia, importar, reemplazar, make unique, eliminar. |
| `tests/aceptacion/v06-personaje.md` | Pasos, entrada y resultado esperado para editar dos instancias de forma independiente. |
| `engine/crates/flush-engine/tests/personaje.rs` | Prueba de integración de la parte del motor necesaria para editar dos instancias de forma independiente. |
| `fixtures/escenas/personaje.flush` | Escena versionada y con recursos autorizados para editar dos instancias de forma independiente. |

### V07 · Raster / V05

**Resultado que debe poder demostrarse.** Pincel y goma por tiles, presión, máscaras de selección, flood fill, dibujo raster animado, undo y round-trip.

| Fichero desde la raíz | Responsabilidad inicial |
|---|---|
| `engine/crates/flush-raster/Cargo.toml` | Declara el paquete flush-raster y sus dependencias reales. |
| `engine/crates/flush-raster/src/lib.rs` | Publica las funciones y tipos disponibles del módulo raster. |
| `engine/crates/flush-raster/src/tiles.rs` | Almacenar solo regiones de píxeles necesarias. |
| `engine/crates/flush-raster/src/brush.rs` | Aplicar muestras del pincel y la goma. |
| `engine/crates/flush-raster/src/fill.rs` | Rellenar píxeles con máscara y tolerancia. |
| `engine/crates/flush-commands/src/ras.rs` | Recibe y valida órdenes de la familia RAS; delega el cálculo al módulo correspondiente. Ejemplo: Crear superficie raster. |
| `shaders/raster/brush.wgsl` | Si se aprueba la ruta WGSL: Presentar o procesar regiones de la pincelada. |
| `tests/aceptacion/v07-textura.md` | Pasos, entrada y resultado esperado para deshacer una pincelada sin perder píxeles. |
| `engine/crates/flush-engine/tests/textura.rs` | Prueba de integración de la parte del motor necesaria para deshacer una pincelada sin perder píxeles. |
| `fixtures/escenas/textura.flush` | Escena versionada y con recursos autorizados para deshacer una pincelada sin perder píxeles. |
| `engine/crates/flush-raster/tests/brush_undo.rs` | Comprobar píxeles y regiones restauradas. |

### V08 · Cut-out / V06

**Resultado que debe poder demostrarse.** Walk cycle con esqueleto, FK, bind y pesos; pose base y export.

| Fichero desde la raíz | Responsabilidad inicial |
|---|---|
| `engine/crates/flush-rig/Cargo.toml` | Declara el paquete flush-rig y sus dependencias reales. |
| `engine/crates/flush-rig/src/lib.rs` | Publica las funciones y tipos disponibles del módulo rig. |
| `engine/crates/flush-rig/src/skeleton.rs` | Pose inicial y relaciones entre huesos. |
| `engine/crates/flush-rig/src/weights.rs` | Vincular geometría y normalizar influencias. |
| `engine/crates/flush-commands/src/rig.rs` | Recibe y valida órdenes de la familia RIG; delega el cálculo al módulo correspondiente. Ejemplo: Crear hueso. |
| `apps/editor/src/tools/T24-bone.ts` | React · Bone. Crear cadenas articuladas Opciones: FK, longitud, snap, parent. |
| `apps/editor/src/tools/T25-bind.ts` | React · Bind. Crear vínculo y pesos iniciales Opciones: Método, geometría, esqueleto. |
| `apps/editor/src/tools/T26-weight-paint.ts` | React · Weight Paint. Pintar/normalizar pesos Opciones: Radio, fuerza, hueso, modo. |
| `apps/editor/src/panels/P15-skeleton.tsx` | React · Skeleton. Huesos, jerarquía, longitud, bind pose, orientación, pesos, FK. |
| `tests/aceptacion/v08-caminata.md` | Pasos, entrada y resultado esperado para exportar una caminata con pesos válidos. |
| `engine/crates/flush-engine/tests/caminata.rs` | Prueba de integración de la parte del motor necesaria para exportar una caminata con pesos válidos. |
| `fixtures/escenas/caminata.flush` | Escena versionada y con recursos autorizados para exportar una caminata con pesos válidos. |

### V09 · Rig avanzado / V08

**Resultado que debe poder demostrarse.** IK, limits, curve/mesh/envelope/pins, morph, controladores y biblioteca de poses; bake reversible.

| Fichero desde la raíz | Responsabilidad inicial |
|---|---|
| `engine/crates/flush-deform/Cargo.toml` | Declara el paquete flush-deform y sus dependencias reales. |
| `engine/crates/flush-deform/src/lib.rs` | Publica las funciones y tipos disponibles del módulo deform. |
| `engine/crates/flush-deform/src/stack.rs` | Aplicar los deformadores en orden. |
| `engine/crates/flush-deform/src/mesh.rs` | Mover puntos de malla. |
| `engine/crates/flush-deform/src/controls.rs` | Mapear un control a una pose. |
| `engine/crates/flush-rig/src/ik.rs` | Resolver la postura de la cadena con límites. |
| `engine/crates/flush-commands/src/def.rs` | Recibe y valida órdenes de la familia DEF; delega el cálculo al módulo correspondiente. Ejemplo: Añadir deformador. |
| `apps/editor/src/tools/T27-curve-deformer.ts` | React · Curve Deformer. Editar control de curva Opciones: Curva, handles, falloff. |
| `apps/editor/src/tools/T28-mesh-deformer.ts` | React · Mesh Deformer. Mover controles de malla Opciones: Rejilla/topología, simetría. |
| `apps/editor/src/tools/T29-envelope.ts` | React · Envelope. Deformar por contorno Opciones: Cage, tangentes, influencia. |
| `apps/editor/src/tools/T30-puppet-pin.ts` | React · Puppet Pin. Crear/mover restricciones locales Opciones: Pin, radio, rigidez. |
| `apps/editor/src/tools/T31-rig-controller.ts` | React · Rig Controller. Crear y manipular controlador Opciones: 1D/2D, rango, targets. |
| `apps/editor/src/panels/P16-deformers.tsx` | React · Deformers. Stack ordenado, tipo, intensidad, target, control points, reset/bake. |
| `apps/editor/src/panels/P17-constraints.tsx` | React · Constraints. IK, target/pole, límites, influencia, prioridad, iteraciones/diagnóstico. |
| `apps/editor/src/panels/P18-controllers.tsx` | React · Controllers. Tipo 1D/2D, rango, valor, mappings, poses, destinos y operador. |
| `shaders/deformation/mesh.wgsl` | Si se aprueba la ruta WGSL: Aplicar deformaciones de malla. |
| `tests/aceptacion/v09-codo.md` | Pasos, entrada y resultado esperado para resolver el codo dentro de los límites. |
| `engine/crates/flush-engine/tests/codo.rs` | Prueba de integración de la parte del motor necesaria para resolver el codo dentro de los límites. |

### V10 · Composición / V06,V09

**Resultado que debe poder demostrarse.** Grafo tipado con máscaras, capas, efectos, blend; diagnóstico de ciclos y nodos fallidos.

| Fichero desde la raíz | Responsabilidad inicial |
|---|---|
| `engine/crates/flush-graph/Cargo.toml` | Declara el paquete flush-graph y sus dependencias reales. |
| `engine/crates/flush-graph/src/lib.rs` | Publica las funciones y tipos disponibles del módulo graph. |
| `engine/crates/flush-graph/src/ports.rs` | Conexiones con tipos compatibles. |
| `engine/crates/flush-graph/src/evaluate.rs` | Ordenar operaciones y detectar ciclos. |
| `engine/crates/flush-compositor/Cargo.toml` | Declara el paquete flush-compositor y sus dependencias reales. |
| `engine/crates/flush-compositor/src/lib.rs` | Publica las funciones y tipos disponibles del módulo compositor. |
| `engine/crates/flush-compositor/src/layers.rs` | Combinar capas y modos de mezcla. |
| `engine/crates/flush-compositor/src/mask.rs` | Aplicar máscaras alfa y luminancia. |
| `engine/crates/flush-compositor/src/effects.rs` | Encadenar efectos y calcular su extensión. |
| `engine/crates/flush-commands/src/grf.rs` | Recibe y valida órdenes de la familia GRF; delega el cálculo al módulo correspondiente. Ejemplo: Crear nodo. |
| `engine/crates/flush-commands/src/fx.rs` | Recibe y valida órdenes de la familia FX; delega el cálculo al módulo correspondiente. Ejemplo: Añadir efecto. |
| `apps/editor/src/panels/P14-node-graph.tsx` | React · Node Graph. Nodos/puertos tipados, cables, parámetros, grupos, bypass, búsqueda, validación y errores. |
| `apps/editor/src/panels/P19-effects-materials.tsx` | React · Effects & Materials. Stack, máscaras, blend, shader, uniforms, texturas, errores, bypass. |
| `shaders/compositing/blend.wgsl` | Si se aprueba la ruta WGSL: Combinar imágenes respetando alfa. |
| `tests/aceptacion/v10-sombra.md` | Pasos, entrada y resultado esperado para exportar la sombra con máscara. |
| `engine/crates/flush-engine/tests/sombra.rs` | Prueba de integración de la parte del motor necesaria para exportar la sombra con máscara. |
| `fixtures/escenas/sombra.flush` | Escena versionada y con recursos autorizados para exportar la sombra con máscara. |

### V11 · Procedural / V10

**Resultado que debe poder demostrarse.** Shader material, partículas, fuerzas, semilla, caché/seek y export determinista dentro de tolerancia.

| Fichero desde la raíz | Responsabilidad inicial |
|---|---|
| `engine/crates/flush-procedural/Cargo.toml` | Declara el paquete flush-procedural y sus dependencias reales. |
| `engine/crates/flush-procedural/src/lib.rs` | Publica las funciones y tipos disponibles del módulo procedural. |
| `engine/crates/flush-procedural/src/particles.rs` | Emisión y avance con semilla reproducible. |
| `engine/crates/flush-procedural/src/materials.rs` | Validar parámetros y materiales programables. |
| `apps/editor/src/panels/P20-particles.tsx` | React · Particles. Rate, cantidad, velocidad, spread, fuerza, lifetime, size/color, seed, cache. |
| `shaders/materials/material.wgsl` | Si se aprueba la ruta WGSL: Material de referencia con parámetros. |
| `shaders/particles/particles.wgsl` | Si se aprueba la ruta WGSL: Ejecutar la ruta gráfica de partículas. |
| `tests/aceptacion/v11-confeti.md` | Pasos, entrada y resultado esperado para repetir el confeti con la misma semilla. |
| `engine/crates/flush-engine/tests/confeti.rs` | Prueba de integración de la parte del motor necesaria para repetir el confeti con la misma semilla. |
| `fixtures/escenas/confeti.flush` | Escena versionada y con recursos autorizados para repetir el confeti con la misma semilla. |

### V12 · Producción / V07,V10

**Resultado que debe poder demostrarse.** Escena audiovisual con cámara 2.5D, parallax, clips, lip-sync manual y video sincronizado.

| Fichero desde la raíz | Responsabilidad inicial |
|---|---|
| `docs/adr/0013-scripting.md` | Registrar opciones, evidencia y decisión sobre Scripting. Entrega indicada: Expresiones y sandbox / antes V13. |
| `docs/adr/0020-runtime.md` | Registrar opciones, evidencia y decisión sobre Runtime. Entrega indicada: Formato compilado, estados / antes V13. |
| `engine/crates/flush-audio/Cargo.toml` | Declara el paquete flush-audio y sus dependencias reales. |
| `engine/crates/flush-audio/src/lib.rs` | Publica las funciones y tipos disponibles del módulo audio. |
| `engine/crates/flush-audio/src/clips.rs` | Recortar y situar los clips. |
| `engine/crates/flush-audio/src/mix.rs` | Mezclar pistas, volumen, fundidos y reloj de reproducción. |
| `engine/crates/flush-document/src/camera.rs` | Guardar proyección y cámara activa. |
| `engine/crates/flush-export/src/video.rs` | Sincronizar fotogramas y audio con el codificador aprobado. |
| `engine/crates/flush-commands/src/aud.rs` | Recibe y valida órdenes de la familia AUD; delega el cálculo al módulo correspondiente. Ejemplo: Añadir clip. |
| `apps/editor/src/tools/T35-camera.ts` | React · Camera. Editar cámara de composición Opciones: Activa, ejes, modo 2.5D. |
| `apps/editor/src/panels/P21-cameras.tsx` | React · Cameras. Activa, posición, orientación, proyección, zoom, encuadre, profundidad. |
| `apps/editor/src/panels/P22-audio.tsx` | React · Audio. Waveform, clips, tiempo, recorte, gain, pan, fades, mute/solo, marcadores. |
| `tests/aceptacion/v12-voz-y-camara.md` | Pasos, entrada y resultado esperado para exportar cámara y voz sincronizadas. |
| `engine/crates/flush-engine/tests/voz_y_camara.rs` | Prueba de integración de la parte del motor necesaria para exportar cámara y voz sincronizadas. |
| `fixtures/escenas/voz-y-camara.flush` | Escena versionada y con recursos autorizados para exportar cámara y voz sincronizadas. |

### V13 · Interactivo / V06,V10

**Resultado que debe poder demostrarse.** Inputs, eventos y estados con transiciones; expresiones y preview controlado.

| Fichero desde la raíz | Responsabilidad inicial |
|---|---|
| `engine/crates/flush-expressions/Cargo.toml` | Declara el paquete flush-expressions y sus dependencias reales. |
| `engine/crates/flush-expressions/src/lib.rs` | Publica las funciones y tipos disponibles del módulo expressions. |
| `engine/crates/flush-expressions/src/parse.rs` | Leer y comprobar tipos de expresiones. |
| `engine/crates/flush-expressions/src/evaluate.rs` | Calcular propiedades con límites de ejecución. |
| `engine/crates/flush-animation/src/state_machine.rs` | Cambiar de estado ante entradas y eventos. |
| `engine/crates/flush-commands/src/scr.rs` | Recibe y valida órdenes de la familia SCR; delega el cálculo al módulo correspondiente. Ejemplo: Crear expresión. |
| `apps/editor/src/panels/P23-expressions-scripts.tsx` | React · Expressions & Scripts. Código, binding, validación, consola, permisos; eventos/estados runtime. |
| `tests/aceptacion/v13-saludo-interactivo.md` | Pasos, entrada y resultado esperado para activar el saludo mediante un evento. |
| `engine/crates/flush-engine/tests/saludo_interactivo.rs` | Prueba de integración de la parte del motor necesaria para activar el saludo mediante un evento. |
| `fixtures/escenas/saludo-interactivo.flush` | Escena versionada y con recursos autorizados para activar el saludo mediante un evento. |

### V14 · Runtime / V13

**Resultado que debe poder demostrarse.** Compilar .flushrt, reproducir en host sin editor; capability manifest y diagnósticos.

| Fichero desde la raíz | Responsabilidad inicial |
|---|---|
| `docs/adr/0021-extensiones.md` | Registrar opciones, evidencia y decisión sobre Extensiones. Entrega indicada: Capacidades, aislamiento, versionado / antes V15. |
| `engine/crates/flush-export/src/runtime_package.rs` | Compilar recursos usados y capacidades a .flushrt. |
| `apps/runtime/Cargo.toml` | Declara el reproductor y sus destinos de compilación aprobados. |
| `apps/runtime/src/lib.rs` | Carga el paquete, recibe eventos y avanza el tiempo sin el editor. |
| `packages/runtime-sdk/src/index.ts` | Adaptador web propuesto para cargar, avanzar, dibujar y liberar una instancia. |
| `apps/playground/runtime-web/index.html` | Página de prueba del saludo interactivo con el editor cerrado. |
| `tests/aceptacion/v14-reproductor.md` | Pasos, entrada y resultado esperado para reproducir .flushrt fuera del editor. |
| `engine/crates/flush-engine/tests/reproductor.rs` | Prueba de integración de la parte del motor necesaria para reproducir .flushrt fuera del editor. |

### V15 · Extensiones / V14

**Resultado que debe poder demostrarse.** SDK, sandbox, plugin de nodo y propiedad; compatibilidad y preservación de datos.

| Fichero desde la raíz | Responsabilidad inicial |
|---|---|
| `engine/crates/flush-engine/src/extensions.rs` | Comprobar permisos y aislar la extensión. |
| `packages/plugin-sdk/README.md` | Explica cómo registrar un nodo, declarar capacidades y probar compatibilidad. |
| `packages/plugin-sdk/schema/manifest.json` | Describe campos, versiones y permisos de una extensión. |
| `apps/playground/plugin-math/manifest.json` | Declara la extensión de ejemplo y su propiedad visible. |
| `docs/api/extensions.md` | Documenta qué ocurre al abrir un proyecto sin la extensión instalada. |
| `tests/aceptacion/v15-extension.md` | Pasos, entrada y resultado esperado para conservar datos al retirar la extensión. |
| `engine/crates/flush-engine/tests/extension.rs` | Prueba de integración de la parte del motor necesaria para conservar datos al retirar la extensión. |

### V16 · Interoperabilidad / V12,V14

**Resultado que debe poder demostrarse.** Importar SVG/PNG/PSD subset; export Lottie/SVG, informe de pérdidas, presets; fixtures externos.

| Fichero desde la raíz | Responsabilidad inicial |
|---|---|
| `engine/crates/flush-io/src/psd.rs` | Importar las capas PSD admitidas. |
| `engine/crates/flush-export/src/lottie.rs` | Exportar animación compatible e identificar pérdidas. |
| `tests/aceptacion/v16-intercambio.md` | Pasos, entrada y resultado esperado para informar las pérdidas por objeto. |
| `engine/crates/flush-engine/tests/intercambio.rs` | Prueba de integración de la parte del motor necesaria para informar las pérdidas por objeto. |

### V17 · Beta / V01–V16

**Resultado que debe poder demostrarse.** Matriz de plataformas, fuzz, migraciones, perfiles, accesibilidad, seguridad y casos de producción completos.

| Fichero desde la raíz | Responsabilidad inicial |
|---|---|
| `tests/compatibilidad/matriz.csv` | Registra plataforma, controlador, caso, resultado y revisión ejecutada. |
| `scripts/verificar-migraciones.py` | Abre proyectos antiguos de referencia y comprueba invariantes tras guardarlos. |
| `tests/aceptacion/v17-compatibilidad.md` | Pasos, entrada y resultado esperado para recuperar, migrar y abrir proyectos en la matriz de plataformas. |

### V18 · 1.0 / V17

**Resultado que debe poder demostrarse.** Binarios firmados donde aplique, instalador, docs, licencia, SBOM, soporte y rollback; sin bloqueadores críticos.

| Fichero desde la raíz | Responsabilidad inicial |
|---|---|
| `docs/release/publicacion.md` | Describe la validación de instaladores, firmas y dependencias. |
| `docs/release/reversion.md` | Detalla la prueba para volver a la versión anterior y verificar el proyecto. |
| `docs/usuario/primer-saludo.md` | Guía de instalación y primer flujo de animación probado. |
| `scripts/empaquetar.py` | Construye los paquetes de distribución para la plataforma aprobada. |
| `LICENSE` | Incluye el texto de la licencia aprobada para distribuir el proyecto; incorporar antes si ya se publica código. |
| `dist/sbom.spdx.json` | Salida generada al empaquetar: inventario de componentes y versiones del binario distribuido. |
| `tests/aceptacion/v18-instalacion.md` | Pasos, entrada y resultado esperado para instalar, actualizar y volver a la versión anterior. |

## Índice de comandos por fichero

Buscar el ID de la tarea en esta tabla. El fichero de familia recibe la petición. Los algoritmos se implementan en el módulo especializado indicado en la especificación. La primera aparición de una familia marca el inicio de su implementación.

### DOC · `engine/crates/flush-commands/src/doc.rs`

| ID | Acción |
|---|---|
| DOC-001 | Crear proyecto |
| DOC-002 | Abrir proyecto |
| DOC-003 | Cerrar proyecto |
| DOC-004 | Guardar |
| DOC-005 | Guardar como |
| DOC-006 | Recuperar proyecto |
| DOC-007 | Importar proyecto |
| DOC-008 | Configurar proyecto |
| DOC-009 | Validar documento |
| DOC-010 | Revincular recursos |
| DOC-011 | Empaquetar proyecto |
| DOC-012 | Crear respaldo |

### EDT · `engine/crates/flush-commands/src/edt.rs`

| ID | Acción |
|---|---|
| EDT-001 | Deshacer |
| EDT-002 | Rehacer |
| EDT-003 | Copiar |
| EDT-004 | Cortar |
| EDT-005 | Pegar |
| EDT-006 | Pegar en posición original |
| EDT-007 | Duplicar |
| EDT-008 | Eliminar |
| EDT-009 | Repetir operación |
| EDT-010 | Navegar historial |

### SEL · `engine/crates/flush-commands/src/sel.rs`

| ID | Acción |
|---|---|
| SEL-001 | Seleccionar objeto |
| SEL-002 | Seleccionar por área |
| SEL-003 | Seleccionar todo |
| SEL-004 | Deseleccionar |
| SEL-005 | Invertir selección |
| SEL-006 | Seleccionar por tipo |
| SEL-007 | Entrar en objeto |
| SEL-008 | Salir de objeto |
| SEL-009 | Volver a escena raíz |
| SEL-010 | Seleccionar padre |
| SEL-011 | Seleccionar hijos |
| SEL-012 | Aislar selección |
| SEL-013 | Seleccionar subelemento por dominio |
| SEL-014 | Cambiar dominio/foco |

### TRF · `engine/crates/flush-commands/src/trf.rs`

| ID | Acción |
|---|---|
| TRF-001 | Trasladar |
| TRF-002 | Rotar |
| TRF-003 | Escalar |
| TRF-004 | Sesgar |
| TRF-005 | Modificar pivote |
| TRF-006 | Restablecer transformación |
| TRF-007 | Voltear |
| TRF-008 | Alinear |
| TRF-009 | Distribuir |
| TRF-010 | Reordenar profundidad de dibujo |
| TRF-011 | Cambiar padre |
| TRF-012 | Aplicar transformación a geometría |

### HIE · `engine/crates/flush-commands/src/hie.rs`

| ID | Acción |
|---|---|
| HIE-001 | Crear capa |
| HIE-002 | Agrupar |
| HIE-003 | Desagrupar |
| HIE-004 | Renombrar |
| HIE-005 | Cambiar visibilidad |
| HIE-006 | Cambiar bloqueo |
| HIE-007 | Crear escena |
| HIE-008 | Eliminar escena |
| HIE-009 | Duplicar escena |
| HIE-010 | Reordenar escenas |
| HIE-011 | Cambiar escena activa |
| HIE-012 | Gestionar subcapas de arte |
| HIE-013 | Eliminar capa |
| HIE-014 | Duplicar capa |
| HIE-015 | Reordenar capa |
| HIE-016 | Mover entidad entre capas |
| HIE-017 | Cambiar solo de capa |
| HIE-018 | Configurar capa de grupo |

### VEC · `engine/crates/flush-commands/src/vec.rs`

| ID | Acción |
|---|---|
| VEC-001 | Crear contorno |
| VEC-002 | Crear trazo |
| VEC-003 | Crear primitiva |
| VEC-004 | Añadir vértice |
| VEC-005 | Eliminar vértice |
| VEC-006 | Editar vértice |
| VEC-007 | Editar tangente |
| VEC-008 | Abrir o cerrar contorno |
| VEC-009 | Dividir contorno |
| VEC-010 | Unir contornos |
| VEC-011 | Simplificar geometría |
| VEC-012 | Operaciones booleanas |
| VEC-013 | Offset de contornos |
| VEC-014 | Expandir trazo |
| VEC-015 | Borrar geometría |
| VEC-016 | Rellenar región |
| VEC-017 | Convertir primitiva a path |
| VEC-018 | Configurar modo de dibujo |
| VEC-019 | Añadir/modificar/eliminar modificador geométrico |

### RAS · `engine/crates/flush-commands/src/ras.rs`

| ID | Acción |
|---|---|
| RAS-001 | Crear superficie raster |
| RAS-002 | Pintar píxeles |
| RAS-003 | Borrar píxeles |
| RAS-004 | Rellenar píxeles |
| RAS-005 | Transformar región raster |
| RAS-006 | Editar máscara de selección |
| RAS-007 | Limpiar región |
| RAS-008 | Remuestrear imagen |

### APP · `engine/crates/flush-commands/src/app.rs`

| ID | Acción |
|---|---|
| APP-001 | Configurar relleno |
| APP-002 | Configurar contorno |
| APP-003 | Editar perfil de grosor |
| APP-004 | Editar gradiente |
| APP-005 | Cambiar opacidad |
| APP-006 | Cambiar blending |
| APP-007 | Crear color de paleta |
| APP-008 | Editar color de paleta |
| APP-009 | Eliminar color de paleta |
| APP-010 | Muestrear apariencia |
| APP-011 | Crear texto |
| APP-012 | Editar texto |
| APP-013 | Convertir texto a curvas |
| APP-014 | Gestionar presets de pincel |
| APP-015 | Gestionar paletas |
| APP-016 | Gestionar fuentes |

### TIM · `engine/crates/flush-commands/src/tim.rs`

| ID | Acción |
|---|---|
| TIM-001 | Posicionar playhead |
| TIM-002 | Reproducir o pausar |
| TIM-003 | Detener |
| TIM-004 | Avanzar o retroceder fotograma |
| TIM-005 | Configurar rango |
| TIM-006 | Configurar loop |
| TIM-007 | Cambiar FPS |
| TIM-008 | Cambiar duración |
| TIM-009 | Insertar fotogramas |
| TIM-010 | Eliminar fotogramas |
| TIM-011 | Desplazar rango temporal |
| TIM-012 | Configurar onion skin |
| TIM-013 | Crear/eliminar track |
| TIM-014 | Cambiar scope temporal |

### DRW · `engine/crates/flush-commands/src/drw.rs`

| ID | Acción |
|---|---|
| DRW-001 | Crear dibujo |
| DRW-002 | Duplicar dibujo |
| DRW-003 | Eliminar dibujo |
| DRW-004 | Renombrar dibujo |
| DRW-005 | Asignar exposición |
| DRW-006 | Extender exposición |
| DRW-007 | Dividir exposición |
| DRW-008 | Limpiar exposición |
| DRW-009 | Sustituir dibujo |
| DRW-010 | Gestionar colección de dibujos |
| DRW-011 | Crear/eliminar Element |

### ANI · `engine/crates/flush-commands/src/ani.rs`

| ID | Acción |
|---|---|
| ANI-001 | Crear keyframe |
| ANI-002 | Eliminar keyframe |
| ANI-003 | Mover keyframe |
| ANI-004 | Editar valor |
| ANI-005 | Configurar easing |
| ANI-006 | Editar tangentes |
| ANI-007 | Cambiar interpolación |
| ANI-008 | Configurar auto-key |
| ANI-009 | Copiar keyframes |
| ANI-010 | Pegar keyframes |
| ANI-011 | Hornear animación |
| ANI-012 | Reescalar tiempo |
| ANI-013 | Desvincular/conectar fuente de propiedad |

### SYM · `engine/crates/flush-commands/src/sym.rs`

| ID | Acción |
|---|---|
| SYM-001 | Importar recurso |
| SYM-002 | Eliminar recurso |
| SYM-003 | Renombrar recurso |
| SYM-004 | Crear símbolo |
| SYM-005 | Instanciar símbolo |
| SYM-006 | Reemplazar instancia |
| SYM-007 | Desvincular instancia |
| SYM-008 | Crear instancia única |
| SYM-009 | Editar overrides |
| SYM-010 | Configurar reproducción interna |
| SYM-011 | Exportar recurso |
| SYM-012 | Gestionar colecciones |

### RIG · `engine/crates/flush-commands/src/rig.rs`

| ID | Acción |
|---|---|
| RIG-001 | Crear hueso |
| RIG-002 | Eliminar hueso |
| RIG-003 | Editar pose base |
| RIG-004 | Cambiar padre de hueso |
| RIG-005 | Vincular geometría |
| RIG-006 | Desvincular geometría |
| RIG-007 | Pintar pesos |
| RIG-008 | Normalizar pesos |
| RIG-009 | Crear restricción |
| RIG-010 | Editar restricción |
| RIG-011 | Eliminar restricción |
| RIG-012 | Resolver pose |
| RIG-013 | Editar pose FK |

### DEF · `engine/crates/flush-commands/src/def.rs`

| ID | Acción |
|---|---|
| DEF-001 | Añadir deformador |
| DEF-002 | Eliminar deformador |
| DEF-003 | Reordenar deformadores |
| DEF-004 | Editar puntos de control |
| DEF-005 | Restablecer deformación |
| DEF-006 | Hornear deformación |
| DEF-007 | Definir correspondencias de morphing |
| DEF-008 | Crear controlador |
| DEF-009 | Editar mapeos de controlador |
| DEF-010 | Eliminar controlador |
| DEF-011 | Aplicar pose |
| DEF-012 | Guardar pose |
| DEF-013 | Editar topología de malla |
| DEF-014 | Gestionar biblioteca de poses |

### GRF · `engine/crates/flush-commands/src/grf.rs`

| ID | Acción |
|---|---|
| GRF-001 | Crear nodo |
| GRF-002 | Eliminar nodo |
| GRF-003 | Conectar puertos |
| GRF-004 | Desconectar puertos |
| GRF-005 | Agrupar nodos |
| GRF-006 | Desagrupar nodos |
| GRF-007 | Activar bypass |
| GRF-008 | Editar parámetros |
| GRF-009 | Mover nodo |
| GRF-010 | Exponer puertos |
| GRF-011 | Validar grafo |

### FX · `engine/crates/flush-commands/src/fx.rs`

| ID | Acción |
|---|---|
| FX-001 | Añadir efecto |
| FX-002 | Eliminar efecto |
| FX-003 | Reordenar efectos |
| FX-004 | Configurar máscara |
| FX-005 | Asignar material |
| FX-006 | Editar shader |
| FX-007 | Crear emisor |
| FX-008 | Configurar emisor |
| FX-009 | Añadir fuerza |
| FX-010 | Eliminar fuerza |
| FX-011 | Configurar semilla |
| FX-012 | Cachear simulación |
| FX-013 | Resetear simulación |
| FX-014 | Eliminar emisor |
| FX-015 | Gestionar biblioteca de materiales |

### CAM · `engine/crates/flush-commands/src/cam.rs`

| ID | Acción |
|---|---|
| CAM-001 | Crear cámara |
| CAM-002 | Cambiar cámara activa |
| CAM-003 | Configurar proyección |
| CAM-004 | Editar cámara |
| CAM-005 | Desplazar vista |
| CAM-006 | Cambiar zoom |
| CAM-007 | Rotar vista |
| CAM-008 | Encuadrar selección o escena |
| CAM-009 | Gestionar guías |
| CAM-010 | Configurar snapping |
| CAM-011 | Eliminar cámara |

### AUD · `engine/crates/flush-commands/src/aud.rs`

| ID | Acción |
|---|---|
| AUD-001 | Añadir clip |
| AUD-002 | Eliminar clip |
| AUD-003 | Mover clip |
| AUD-004 | Recortar clip |
| AUD-005 | Configurar volumen y panorámica |
| AUD-006 | Configurar fades |
| AUD-007 | Cambiar mute o solo |
| AUD-008 | Gestionar marcadores |

### SCR · `engine/crates/flush-commands/src/scr.rs`

| ID | Acción |
|---|---|
| SCR-001 | Crear expresión |
| SCR-002 | Editar expresión |
| SCR-003 | Vincular expresión |
| SCR-004 | Eliminar expresión |
| SCR-005 | Validar o ejecutar script |
| SCR-006 | Gestionar extensión |
| SCR-007 | Definir evento interactivo |
| SCR-008 | Previsualizar runtime |
| SCR-009 | Gestionar estado/transición |
| SCR-010 | Gestionar parámetro runtime |
| SCR-011 | Configurar permisos de extensión |

### EXP · `engine/crates/flush-commands/src/exp.rs`

| ID | Acción |
|---|---|
| EXP-001 | Exportar imagen |
| EXP-002 | Exportar secuencia |
| EXP-003 | Exportar video |
| EXP-004 | Exportar SVG |
| EXP-005 | Exportar runtime |
| EXP-006 | Cancelar exportación |
| EXP-007 | Modificar preferencias |
| EXP-008 | Gestionar workspace |
| EXP-009 | Personalizar atajos |
| EXP-010 | Capturar diagnóstico |
| EXP-011 | Exportar Lottie |
| EXP-012 | Configurar preset de exportación |
| EXP-013 | Exportar informe de compatibilidad |
