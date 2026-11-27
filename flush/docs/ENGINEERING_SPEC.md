# FLUSH — Especificación técnica de producto y desarrollo

Baseline 2.0 · 24 noviembre 2026 · Propuesta para aprobación

## Índice

- 01 · Mandato del producto
- 02 · Mapa arquitectónico y propiedad del estado
- 03 · Modelo de documento: composición, capas y dibujos
- 04 · Identidad, componentes y esquema de propiedades
- 05 · Coordenadas, transformaciones y selección
- 06 · Tiempo, exposiciones y evaluación de propiedades
- 07 · Geometría vectorial y raster
- 08 · Grafos, rigging, composición y render
- 09 · Contratos de aplicación y transacciones
- 10 · Interfaz, menús y reglas de interacción
- 11 · Registro de herramientas: selección y dibujo
- 12 · Registro de herramientas: apariencia, rig y vista
- 13 · Registro de paneles: edición y animación
- 14 · Registro de paneles: procesamiento y producción
- 15 · Catálogo maestro: reglas de implementación
- 16 · Comandos DOC / EDT
- 17 · Comandos SEL / TRF
- 18 · Comandos HIE / VEC
- 19 · Comandos RAS / APP
- 20 · Comandos TIM / DRW
- 21 · Comandos ANI / SYM
- 22 · Comandos RIG / DEF
- 23 · Comandos GRF / FX
- 24 · Comandos CAM / AUD
- 25 · Comandos SCR / EXP
- 26 · Repositorio y responsabilidades de módulos
- 27 · Formatos, recursos, texto y seguridad
- 28 · Runtime, scripting y extensibilidad
- 29 · Laboratorio tecnológico y puerta A01
- 30 · Presupuestos de rendimiento y memoria
- 31 · Roadmap vertical: A00 a V07
- 32 · Roadmap vertical: V08 a V18
- 33 · Equipo, presupuesto temporal y gobernanza
- 34 · QA, CI y criterios de aceptación
- 35 · ADRs obligatorios y registro de decisiones
- 36 · Licencia, riesgos y arranque contractual

## 01 · Mandato del producto

**Estado:** propuesta técnica para aprobación (baseline 2.0). Fecha: 24 de noviembre de 2026. Audiencia: dirección de producto, arquitectura, ingeniería, QA y responsables de contratación. No describe software ya implementado.

FLUSH es un editor de animación 2D gratuito, local-first y multiplataforma. Combina dibujo directo y símbolos de Adobe Animate con exposiciones, rigging y composición por nodos de Harmony. Añade materiales programables y un runtime interactivo. El editor y el runtime se construyen sobre un núcleo compartido, pero no comparten el formato de distribución.

**Resultados obligatorios de 1.0**
- Crear ilustraciones vectoriales y rasterizadas, editar objetos anidados, producir animación tradicional y cut-out, reutilizar personajes, componer efectos y renderizar una escena audiovisual sin depender de servidores.
- Exportar imágenes, secuencias y video; importar SVG, PNG, PSD (subconjunto documentado), audio y fuentes autorizadas; exportar SVG y Lottie compatibles y un paquete runtime compilado.
- Permitir interactividad mediante eventos, parámetros y máquinas de estado; extender el sistema con nodos y herramientas declaradas, sin acceso indiscriminado al motor.
- Mantener el documento editable, recuperación ante fallos, interoperabilidad documentada, compatibilidad con proyectos antiguos y rendimiento medido sobre hardware de referencia.

**Fuera de alcance 1.0:** modelado/escultura 3D, edición de video generalista, DAW, IA generativa, colaboración multiusuario en tiempo real, compatibilidad completa FLA/ActionScript/Harmony, marketplace comercial, simulaciones 3D. No se promete paridad absoluta con los productos de referencia.

**Principios normativos:** DEBE indica requisito obligatorio; DEBERÍA, recomendación con excepción documentada; PUEDE, opción. Una decisión propuesta no se considera validada hasta superar su puerta de aceptación. Toda expansión que altere contratos fundamentales exige ADR y aprobación.

**Productos:** Flush Editor (autoría), Flush Engine (biblioteca Rust headless) y Flush Runtime (reproductor compilado). No se permite que una función esencial dependa de una suscripción o cuenta. La gratuidad no equivale a ausencia de costes de mantenimiento.

---

## 02 · Mapa arquitectónico y propiedad del estado

| Capa | Responsabilidad | Restricción |
|---|---|---|
| L0 Dominio | IDs, tipos, tiempo, matemáticas, esquema | Sin GUI ni GPU |
| L1 Motores | Geometría, raster, animación, rig, grafo, render, audio | No leen estado visual de React |
| L2 Aplicación | Comandos, transacciones, consultas, sesión, evaluación | Único escritor del documento |
| L3 Interacción | Herramientas, gestos, foco, snapping, hit-test | Invocan comandos; preview transaccional |
| L4 Presentación | Inspector, docks, timeline, viewport | Proyecciones de lectura y estado UI |
| L5 Producción | Workspaces, exportación, flujos, runtime | Reutilizan contratos inferiores |
| L6 Plataforma | IO, adaptadores, SDK, distribución, pruebas | Dependencias explícitas, versionadas |

**Flujo de datos**
```
Input / UI / script → CommandDispatcher → Transaction → Document
                                           ↓            ↓
                                    History / Journal  Revision
                                                        ↓
                                     Evaluator → RenderPlan → GPU
                                                        ↓
                                        Events / Queries → UI
```

El documento autoritativo vive en una única instancia Rust por proyecto abierto, nativa o WASM según ADR-0001. React/Zustand, si se elige, conserva solamente vistas derivadas, preferencias y sesión UI. Un actor de documento serializa escrituras; workers operan sobre snapshots inmutables con revisión. Ningún resultado obsoleto puede sobrescribir una revisión nueva. El renderizador consume datos derivados y no modifica el documento. El motor no depende de un framework UI.

Se separan documento persistente, sesión (foco, selección, playhead, navegación), datos evaluados, cachés descartables y estado de simulación. Las consultas pueden ser paginadas; las suscripciones emiten deltas y revisión. Ante un salto de revisión, la UI solicita snapshot de su proyección. El transporte de imágenes por Base64/IPC en cada frame queda prohibido.

**Regla de dependencias:** los tipos de dominio se compilan hacia arriba; los algoritmos reciben entradas explícitas; los adaptadores de plataforma implementan interfaces; el orquestador integra servicios sin convertirlos en un monolito.

---

## 03 · Modelo de documento: composición, capas y dibujos

| Tipo | Identidad y relaciones |
|---|---|
| Project | ID, esquema, recursos, composiciones, ajustes |
| Composition | Contenedor con tamaño, duración, FPS, árbol y tracks; escena raíz o definición de símbolo |
| Layer | Contenedor organizativo ordenado; tipo grupo, dibujo, audio o cámara; visibilidad, bloqueo, solo, máscara |
| Entity | Objeto espacial en una composición; padre espacial opcional; pertenece a una capa |
| Element | Recurso que agrupa variantes Drawing; puede compartirse |
| Drawing | Recurso con subcapas artísticas y contenido vector/raster |
| ArtLayer | Line Art, Color Art, Underlay, Overlay; orden y visibilidad propios |
| Symbol | Recurso que referencia una composición reutilizable |
| Instance | Entidad con referencia a Symbol, mapa temporal y overrides |
| ExposureTrack | Propiedad discreta de una entidad de dibujo, restringida a su Element |
| Exposure | Intervalo [inicio, fin) con DrawingId o vacío explícito |
| PropertyTrack | Curva temporal dirigida a una dirección de propiedad |
| Asset | Recurso tipado, ID, hash, origen, metadatos y dependencia |

**Invariantes:** la jerarquía espacial es acíclica; una entidad tiene una sola capa propietaria; el orden de capa determina composición, el orden local de hijos determina apilado dentro de ella. El padre espacial no cambia la capa implícitamente; mover entre capas es operación explícita. Una capa puede contener varios objetos; crear un dibujo animado genera una entidad con Element y exposición. Las filas de Timeline proyectan capas, entidades y tracks; una columna X-Sheet proyecta un ExposureTrack, no otro modelo persistente.

El motor distingue un dibujo compartido de una exposición que lo usa. Editar un Drawing modifica sus referencias; duplicarlo para un nuevo fotograma crea otro ID. Crear exposición no duplica geometría. Eliminar recursos referenciados exige reemplazo, desvinculación válida o rechazo. Las referencias de símbolos recursivas se rechazan antes de confirmar una transacción.

**Caso de aceptación:** una capa contiene dos entidades, una con boca de cinco dibujos y otra con cejas. Ambas tienen tracks de rotación independientes; editar un dibujo de boca actualiza sus exposiciones sin alterar cejas ni duplicar recursos.

---

## 04 · Identidad, componentes y esquema de propiedades

IDs persistentes opacos de 128 bits; handles densos generacionales solo en ejecución. Nunca se persisten offsets de memoria ni índices de GPU. Una dirección de objeto evaluado incluye composición raíz, ruta de instancias y EntityId; un PropertyAddress añade ComponentTypeId y PropertyId. Los subelementos geométricos tienen IDs estables mientras sobreviva su topología; las operaciones que la cambian devuelven remapeo o invalidación de selección.

```
EntityAddress { root, instance_path: [InstanceId], entity }
PropertyAddress { target: EntityAddress, component, property }
Entity { id, layer_id, parent_id?, components }
PropertySpec { id, kind, default, units, range?, flags,
               interpolation, combine_modes, invalidation }
```

Componentes nativos tipados: Transform, Appearance, Vector, Raster, Text, Drawing, SymbolInstance, AnimationBindings, Skeleton, Deformers, Material, Emitter, Camera y Audio. No todos son compatibles entre sí: el registro de tipos valida cardinalidad, requisitos y exclusiones. Extensiones usan namespaces, esquema versionado y almacenamiento opaco preservable; su código no modifica memoria interna. Los componentes desconocidos deben sobrevivir apertura/guardado aunque no puedan evaluarse.

**Esquema de propiedades:** tipo, valor por defecto, unidad, rango y precisión UI, editable/animable/conectable, lectura exclusiva, modos de interpolación, dependencia y clase de invalidación. Tipos: scalar, boolean, enum, string, color, vec2/3/4, angle, matrix, asset-ref, entity-ref, path, curve, list y estructura registrada. Animación discreta para IDs y enums, interpolación definida por tipo para números y vectores; no se interpolan matrices arbitrarias sin contrato.

Una sola fuente de verdad en Rust genera contratos UI (evaluar ts-rs/specta si se usa TypeScript), metadatos y fixtures. CI falla ante divergencias. Nombres visibles traducibles no son identificadores.

**Aceptación:** dos instancias del mismo personaje permiten seleccionar ojos distintos; un override modifica solamente una; al editar la definición se actualizan las demás salvo sus overrides. Guardar/reabrir mantiene identidades.

---

## 05 · Coordenadas, transformaciones y selección

Unidades de documento: unidades lógicas equivalentes a px a escala 1; origen de composición superior izquierdo, +X derecha, +Y abajo, rotación positiva visual horaria. Z positivo hacia el espectador; cámara ortográfica por defecto. Documento y geometría en f64; renderer usa f32 relativo a cámara/origen local cuando sea apropiado. ADR-0003 debe fijar convención de matrices y orden antes de V01.

Convención propuesta con vectores columna: M_local = T(pos) · T(pivot) · R · K · S · T(-pivot). M_world = M_parent · M_local. Las dimensiones mostradas son bounds derivados; el inspector distingue modificar primitiva de aplicar escala. Reparent conservando mundo: M_new = inverse(M_parent_new) · M_world_old. Matrices singulares: rechazar inversión, ofrecer reparación explícita; no producir NaN. Mantener una representación afín exacta si la descomposición es ambigua. Cambiar pivote conserva apariencia por defecto.

| Espacio | Uso |
|---|---|
| Screen / Viewport | Eventos físicos, DPR, cámara de edición |
| Scene / Parent / Local | Transformaciones globales, relativas, objeto |
| Geometry / Deformed | Fuente editable y resultado de modificadores |

| Dominio | Selección y comportamiento |
|---|---|
| Object / Layer | Entidades, capas; multiselección y orden |
| Geometry / Mesh | Vértices, segmentos, regiones, aristas, caras |
| Raster / Text | Máscara de píxeles, rango de caracteres |
| Timeline / Keyframe | Celdas, exposiciones, rangos, puntos/tangentes |
| Graph / Rig | Nodos, puertos, conexiones, huesos, controles |
| Asset | Recursos y definiciones |

El dominio activo y el foco determinan Delete, copiar, pegar y Ctrl/Cmd+A. Se conserva selección de otros dominios donde sea útil; ninguna operación borra objetos si el foco está en un campo de texto. Contextos: escena, grupo, símbolo (definición o edición de instancia permitida), geometría, rig, raster, texto. Doble clic entra según tipo, Escape cancela gesto antes de salir, breadcrumb navega antecesores. Hit-test usa índice espacial, orden visual, tolerancia en píxeles, bloqueo y modo de selección (fuente vs deformado).

---

## 06 · Tiempo, exposiciones y evaluación de propiedades

Tiempo persistente racional reducido con numerador entero firmado y denominador positivo; operaciones checked (intermedios amplios) y límites de archivo. FPS racional (p. ej. 24000/1001). La UI presenta frames enteros desde 1; el motor usa índice desde 0 y t = frame/fps. Keyframes admiten subframes, exposiciones se alinean a frames de su composición. Intervalos semiabiertos evitan dobles exposiciones; huecos son transparentes. Una acción de retiming decide explícitamente si preserva segundos o índices.

| Tipo | Semántica |
|---|---|
| Exposure | Hold de un DrawingId hasta fin de intervalo |
| Keyframes | Step, linear, Bézier/Hermite según tipo; extremos mantienen valor |
| SymbolTime | t_local = (t_parent - start) × rate + offset; loop, once/clamp, fixed; negativo definido |
| Simulation | Paso fijo, semilla, checkpoints; seek desde checkpoint o reinicio |
| Playback | Reloj monotónico; audio maestro cuando activo; puede omitir presentación, no estados necesarios |

La dirección de propiedad incluye ruta de instancia. Orden inicial normativo: valor authored (constante o track) → override de instancia (si autorizado) → fuentes conectadas/expresiones/controladores en orden explícito → restricciones espaciales → valor evaluado. Cada fuente tiene operador replace, add, multiply o blend si el tipo lo admite. No hay prioridad implícita por orden de creación. Conexiones forman dependencias tipadas; los resultados de constraints alimentan el grafo solo a través de puertos definidos, sin ciclos algebraicos accidentales.

Auto-key: si está activo, la edición de propiedad animable crea/actualiza keyframe en tiempo local; si no, modifica la fuente base únicamente cuando editable. Si la propiedad es conducida por una conexión, inspector muestra valor evaluado y fuente; para modificar se edita el driver, se crea override permitido o se desconecta con confirmación. Nunca se escribe silenciosamente el resultado evaluado.

**Aceptación:** una composición a 24 fps referencia símbolo a 30 fps con velocidad 1/2; el seek a un subframe coincide con exportación y no cambia datos authored. Evaluación sin estado reproducible sin recorrer frames anteriores; simulación declara explícitamente su coste de seek.

---

## 07 · Geometría vectorial y raster

**Vector canónico:** contornos cúbicos Bézier (líneas y cuadráticas convertibles), paths abiertos/cerrados, winding nonzero/even-odd, curvas y vértices estables, stroke con cap/join/miter/dashes y ancho variable. Primitivas paramétricas preservan parámetros hasta conversión explícita. La triangulación y cobertura antialias son datos derivados; no reemplazan la fuente. f64 para edición/topología; tolerancias por escala documentadas, predicados robustos y límites de complejidad.

Tres modos, sin duplicar el motor: (1) Object Drawing: cada forma independiente; (2) Merge Drawing: edición de regiones y corte/fusión de trazos en el mismo contexto; (3) Art Layers: Line Art separado de Color Art, cierre de huecos con umbral y referencia de fronteras. El prototipo ADR-0010 compara representación de mapa planar/DCEL con arreglos de curvas calculados localmente. No aprobar Merge Drawing hasta probar intersecciones, huecos, auto-intersección, tangencias y undo. El usuario selecciona explícitamente modo; no se fusionan objetos de capas distintas.

**Operaciones:** Edit modifica fuente; Modifier crea salida derivada; Bake persiste resultado, con opción de conservar original. Booleanas union/intersect/difference/xor, offset, split, join, simplificación, expansión de trazo y conversión a curvas. Los parámetros y remapeos de ID deben quedar definidos. La edición de regiones fallida deja documento intacto y diagnóstico.

**Raster:** superficies por tiles (256×256 candidato), sparse cuando convenga, RGBA premultiplicado interno, resolución y perfil explícitos. Pincel: muestreo por distancia, presión/inclinación, espaciado, dureza, textura, jitter con semilla; goma por alfa; flood fill con tolerancia, máscara y límites. Undo almacena regiones/tiles afectados. No se copia un bitmap completo por evento de puntero.

**Aceptación:** editar Bézier con zoom extremo, rellenar región con hueco, cortar curva, unir booleanas, deshacer un trazo de 4096×4096, reabrir y verificar geometría y píxeles. Fuzz y property tests para entradas degeneradas; operaciones con presupuesto o cancelación.

---

## 08 · Grafos, rigging, composición y render

Grafo espacial, de propiedades y de procesamiento son relaciones distintas. El grafo visible presenta operadores tipados con puertos de valores, geometría, imagen, transform, audio/eventos donde corresponda. El evaluador construye DAG por instancia y revisión, verifica tipos y ciclos; feedback solo por nodo Delay/State explícito. Las restricciones IK se resuelven en un solver acotado; no justifican ciclos arbitrarios. Nodos fallidos emiten diagnóstico, fallback o última salida válida etiquetada; exportación estricta falla si la salida no es válida.

**Rig:** huesos con bind pose y pose actual, matrices inversas de bind, pesos normalizados y límites; FK, IK 2-bone y cadenas iterativas con tolerancia/iteraciones; targets, pole y constraints de orientación/posición. Bind asigna geometría al esqueleto; Weight Paint modifica influencias, no crea enlace por sí mismo. Curve Deformer usa coordenadas a lo largo de curva; Mesh usa lattice o malla triangulada; Envelope deforma mediante contorno/cage; Puppet Pin crea restricciones puntuales sobre malla; morph exige correspondencia explícita o reporte de incompatibilidad. Controladores 1D/2D mapean parámetros y poses.

**Pipeline lógico:** resolver tiempo y recursos → evaluar propiedades → resolver espacio y rig → aplicar modificadores → culling conservador → generar render plan → componer capas/efectos → presentar viewport con overlays separados. El orden de dependencias real se determina por DAG; efectos con expansión de bounds se consideran antes de culling. Exportación usa el mismo evaluador y render plan sin overlays.

**Composición:** máscara alfa/luma, inversión, feather, aislamiento de grupos, blend normal/multiply/screen/overlay/add, blur, shadow, glow, color adjust, displacement y motion blur (subframes). Materiales WGSL si backend lo permite, texturas/uniforms tipados, compilación asíncrona y límites. Partículas CPU/GPU según capacidad, emisión, fuerzas, semilla, lifetime, caché; determinismo de estado definido independientemente del backend.

**Color:** colores UI sRGB; espacio de trabajo lineal sRGB y alfa premultiplicado por defecto, con modo legacy sRGB explícito por composición si se aprueba. Conversión al importar/exportar, política ICC y advertencia para perfiles no soportados. No se mezclan datos lineales y codificados sin conversión.

---

## 09 · Contratos de aplicación y transacciones

```
CommandEnvelope { id, request_id, expected_revision?, payload }
CommandResult { revision, events, changed_addresses, diagnostics }
DocumentTransaction { forward_patch, inverse_patch, invalidations }
EngineApi { dispatch, begin, preview, commit, cancel,
            query, subscribe, evaluate, export, cancel_job }
```

Los comandos declaran schema de payload, categoría, requisitos de contexto, permisos y undoable. Validación autoritativa en motor antes de mutar. Patch tipado con operaciones SetProperty, Insert/RemoveEntity, Reparent, ReplaceRange, ReplaceGeometry, TileDelta y equivalentes; inverso construido con preimagen antes de confirmar. Una transacción atómica incluye múltiples cambios, validación de invariantes y una revisión; errores no dejan modificaciones parciales.

Gestos: Idle → Armed → Dragging/Editing → Commit o Cancel. Captura de puntero, cancelación por Escape, pointercancel, pérdida de foco o cierre del documento. Preview sobre overlay/estado transitorio, no journal por movimiento; commit produce una entrada undo. Un stroke se consolida por tiles o segmentos. Undo/redo usa patches validados, restablece referencias y emite invalidaciones; nueva edición elimina rama redo. Historial por documento, límite de memoria con snapshots y descarte de entradas antiguas comunicado al usuario.

Tipos de comando: D (documental, undoable salvo excepciones IO), S (sesión/foco/selección), V (vista), P (playback), J (trabajo externo cancelable), A (administrativo). Solo D modifica contenido; undo/redo son operaciones especiales. Los IDs del catálogo son estables aunque cambien traducciones o UI. Comandos de edición genéricos despachan por dominio. Errores estructurados: InvalidPayload, InvalidContext, StaleRevision, Locked, MissingResource, Cycle, Unsupported, BudgetExceeded, Cancelled, IoError.

**Ejemplo de criterio:** TRF-001 mueve N objetos en espacio escena, respetando bloqueo y padre; preview no persiste, commit crea patch inverso; cancelar deja hash intacto; undo restaura matrices, orden y recursos. Reparent mantiene mundo según ADR-0003. Trabajo de export usa snapshot y no bloquea cambios del editor.

---

## 10 · Interfaz, menús y reglas de interacción

La aplicación tiene Menu Bar, Tool Options Bar, Left Toolbar, Viewport con breadcrumb, Right Dock, Bottom Dock y Status Bar. Docks tabulables, reordenables, redimensionables, flotantes si el framework lo permite; disposición persistida por usuario. Documentos en pestañas, marcador de cambios sin guardar, confirmación al cerrar, menú contextual por dominio.

| Menú | Operaciones |
|---|---|
| File | Nuevo/abrir/guardar/recuperar/importar/exportar, configuración |
| Edit | Undo, redo, portapapeles, preferencias y atajos |
| Object | Grupo, orden, padre, alineación, transformaciones, símbolos |
| Draw | Paths, booleanas, conversión, raster, paletas |
| Animation | Frames, exposiciones, keyframes, reproducción, retiming |
| Rig | Huesos, bind, pesos, constraints, deformadores, poses |
| Graph | Nodos, conexiones, efectos, materiales y simulación |
| View / Window | Zoom, guías, snapping, paneles, workspaces |
| Help | Documentación, diagnóstico, versión/licencias |

Workspaces: Drawing (props, layers, brushes, color); Animation (timeline, X-Sheet, curves, library); Rigging (skeleton, deformers, constraints, controllers); Compositing (graph, effects, particles); Scene (outliner, camera, audio); Scripting (scripts, graph, diagnostics). Ninguno posee datos propios de proyecto.

Atajos editables y por plataforma: Ctrl/Cmd+Z, Ctrl/Cmd+A, Delete/Backspace, Shift multiselección, Alt/Option arrastrar duplica, Space+drag pan, flechas nudge, Escape cancela primero; Tab conserva navegación de controles y texto, ocultar paneles usa atajo reasignable. Atajos no globales cuando hay edición de texto/IME. Touch/tableta: presión/inclinación cuando disponibles, mouse como fallback. Snap a cuadrícula, guías, pivotes, vértices, centros, bordes y ángulos; tolerancia visual y prioridades configurables.

**Accesibilidad:** foco visible, teclado completo en menús/inspector, etiquetas accesibles, escala UI y contraste, no depender solo de color. UI localizada ES/EN con strings externas; números y unidades localizados sin cambiar serialización.

---

## 11 · Registro de herramientas: selección y dibujo

Cada herramienta posee ID estable, icono, dominios admitidos, estados, atajo, schema de opciones, comandos asociados y pruebas de interacción. Los botones se agrupan en flyouts; el usuario puede fijar los frecuentes. Los valores por herramienta se conservan en preferencias; el documento cambia solo vía comando.

| ID / herramienta | Opciones visibles | Comportamiento exigido |
|---|---|---|
| T01 Selection | Área, objeto, snap, multiselect | Clic, marquee, drag, selección superior; SEL/TRF |
| T02 Direct Selection | Vértice/segmento/región, tolerancia | Editar subelementos en contexto; VEC/SEL |
| T03 Free Transform | Uniforme, ejes, centro, snap | Mover, escalar, rotar, sesgar; TRF |
| T04 Rotate | Pivote, incremento angular | Rotación interactiva local/global |
| T05 Scale | Proporción, eje, referencia | Escala, reflejo, límites singulares |
| T06 Skew | Eje, ángulo, referencia | Sesgado afín sin pérdida |
| T07 Pivot | Local/global, preservar apariencia | Pivote temporal o persistente |
| T08 Lasso | Sumar/restar, intersección | Selección libre por dominio |
| T09 Pen | Fill/stroke, snap, smooth/corner | Crear/cerrar Bézier; editar tangentes |
| T10 Pencil | Ancho, suavizado, simplificación | Trazo libre vectorial |
| T11 Brush | Vector/raster, size, presión, preset | Pincelada transaccional |
| T12 Eraser | Tamaño, dureza, modo, alcance | Borrar vector o alfa raster |
| T13 Line | Stroke, ancho, ángulo | Segmento con snap |
| T14 Rectangle | Fill/stroke, radios, proporción | Primitiva editable |
| T15 Ellipse | Fill/stroke, círculo, arco | Primitiva editable |
| T16 Polygon | Lados, estrella, radios | Primitiva paramétrica |
| T17 Text | Fuente, tamaño, alineación, color | Insertar/editar texto, IME |
| T18 Knife | Corte libre/recto, snap | Dividir contorno, remapear IDs |

T01–T08 se entregan V01–V02, T09–T18 progresivamente V04/V07. Prueba transversal: selección correcta con zoom, capas bloqueadas y grupos; previsualización cancelable; ninguna operación genera historial por cada movimiento.

---

## 12 · Registro de herramientas: apariencia, rig y vista

| ID / herramienta | Opciones visibles | Comportamiento exigido |
|---|---|---|
| T19 Fill | Color, tolerancia, cerrar huecos | Rellenar región vector/raster |
| T20 Eyedropper | Color/estilo, muestra compuesta | Muestrear sin modificar fuente |
| T21 Gradient | Lineal/radial, stops, spread | Editar gizmos del gradiente |
| T22 Stroke | Color, ancho, cap, join | Aplicar apariencia de trazo |
| T23 Width | Perfil, simetría, suavizado | Editar ancho local |
| T24 Bone | FK, longitud, snap, parent | Crear cadenas articuladas |
| T25 Bind | Método, geometría, esqueleto | Crear vínculo y pesos iniciales |
| T26 Weight Paint | Radio, fuerza, hueso, modo | Pintar/normalizar pesos |
| T27 Curve Deformer | Curva, handles, falloff | Editar control de curva |
| T28 Mesh Deformer | Rejilla/topología, simetría | Mover controles de malla |
| T29 Envelope | Cage, tangentes, influencia | Deformar por contorno |
| T30 Puppet Pin | Pin, radio, rigidez | Crear/mover restricciones locales |
| T31 Rig Controller | 1D/2D, rango, targets | Crear y manipular controlador |
| T32 Hand | Inercia opcional | Pan de vista, no del documento |
| T33 Zoom | Centro/cursor, ajuste | Zoom y encuadre sin modificar escena |
| T34 Rotate View | Ángulo, reset | Rotar vista únicamente |
| T35 Camera | Activa, ejes, modo 2.5D | Editar cámara de composición |
| T36 Guide | Orientación, posición, snap | Crear/mover/eliminar guías |

T19–T23: V04/V07; T24–T26: V08; T27–T31: V09; T32–T34 y guías básicas: V01–V02; T35: V12. Si una herramienta no es aplicable al contexto, se deshabilita con motivo. Opciones no implementadas se ocultan o marcan explícitamente; no deben existir controles ficticios en releases.

**Gestos comunes:** pointerdown arma; umbral físico de arrastre evita movimientos accidentales; pointermove actualiza preview; pointerup confirma; Escape cancela; focus lost cancela o finaliza según contrato probado. La UI muestra cursor, ayudas y feedback coherentes con dominio, restricciones y snapping.

---

## 13 · Registro de paneles: edición y animación

| ID / panel | Campos y acciones obligatorios | Hito |
|---|---|---|
| P01 Properties | Identidad; transform X/Y/Z, escala, tamaño, rotación, skew, pivote, visibilidad; fill/stroke, opacity, blend; fuente de propiedad/keyframe; multiedición con mixed values | V01+ |
| P02 Tool Settings | Schema de opciones de herramienta, presets, reset, validación de rangos y unidades | V01+ |
| P03 Outliner | Capas y árbol, nombre, icono, lock, visible, solo, filtro, selección, orden, reparent, drag/drop | V02 |
| P04 Drawing Layers | Line/Color/Overlay/Underlay; visible, lock, active, referencia de fill, orden permitido | V04 |
| P05 Library | Recursos/carpetas, miniatura, búsqueda, tipo, uso, referencia, importar, reemplazar, make unique, eliminar | V06 |
| P06 Scenes | Lista, crear/duplicar/borrar/ordenar, duración, tamaño, escena activa | V01/V12 |
| P07 Color & Swatches | RGB/HSV/hex/alpha, perfil, paletas vinculadas, gradient stops, sampler, rename | V04 |
| P08 Brushes | Presets, tamaño, presión, dureza, smoothing, spacing, textura, jitter, import/export preset | V04/V07 |
| P09 Align & Distribute | Referencia (selección/escena/clave), eje, borde/centro, espaciado, orden | V02 |
| P10 Timeline | Capas/entidades/tracks, playhead, FPS, rango, loop, keyframes, exposiciones, zoom, auto-key, onion skin | V03–V06 |
| P11 X-Sheet | Columnas ExposureTrack, nombres de dibujo, celdas, rangos, hold, vacío, insert/delete, copiar | V05 |
| P12 Graph Editor | Curvas por propiedad, selección, tangentes, easing, valor/tiempo, escala, fit, retime | V03–V06 |
| P13 Substitutions | Element activo, dibujos, miniaturas, crear/duplicar/renombrar, exposición y asignación | V05 |

La timeline se virtualiza en dos ejes; filtros y expansión son estado UI. P10, P11 y P12 comparten playhead y las mismas estructuras temporales. P04 nunca se confunde con capas de escena. P01 presenta campos habilitados por schema de propiedad, origen authored/evaluado y estado mixto; no se escriben valores derivados por defecto.

---

## 14 · Registro de paneles: procesamiento y producción

| ID / panel | Campos y acciones obligatorios | Hito |
|---|---|---|
| P14 Node Graph | Nodos/puertos tipados, cables, parámetros, grupos, bypass, búsqueda, validación y errores | V10 |
| P15 Skeleton | Huesos, jerarquía, longitud, bind pose, orientación, pesos, FK | V08 |
| P16 Deformers | Stack ordenado, tipo, intensidad, target, control points, reset/bake | V09 |
| P17 Constraints | IK, target/pole, límites, influencia, prioridad, iteraciones/diagnóstico | V09 |
| P18 Controllers | Tipo 1D/2D, rango, valor, mappings, poses, destinos y operador | V09 |
| P19 Effects & Materials | Stack, máscaras, blend, shader, uniforms, texturas, errores, bypass | V10–V11 |
| P20 Particles | Rate, cantidad, velocidad, spread, fuerza, lifetime, size/color, seed, cache | V11 |
| P21 Cameras | Activa, posición, orientación, proyección, zoom, encuadre, profundidad | V12 |
| P22 Audio | Waveform, clips, tiempo, recorte, gain, pan, fades, mute/solo, marcadores | V12 |
| P23 Expressions & Scripts | Código, binding, validación, consola, permisos; eventos/estados runtime | V13–V15 |
| P24 History | Etiqueta, revisión, undo/redo, salto, memoria y límite | V01 |
| P25 Navigator | Miniatura, viewport bounds, zoom y encuadre | V02 |
| P26 Diagnostics | FPS, percentiles CPU/GPU, latencia, RAM/VRAM si disponible, caches, logs y backend | A01+ |

**Diálogos obligatorios:** bienvenida/recientes; nuevo proyecto (nombre, tamaño, FPS, duración, color); importar (formato/opciones); exportar (formato, rango, resolución, alfa, destino, perfil, calidad); preferencias (input, apariencia, idioma, memoria, rendimiento); editor de atajos y gestor de extensiones; recuperación; dependencias faltantes; licencias y About. No se cuenta cada diálogo como panel.

**Inspector específico:** formas (dimensiones/radios/lados/arcos), path (vértices/tangentes/winding), raster (resolución/perfil), texto (fuente/tamaño/tracking/leading/RTL), instancia (símbolo/tiempo/overrides), cámara (proyección), audio (clip/gain/fades), rig/efectos (parámetros registrados). Los controles se generan por schema con widgets especializados.

---

## 15 · Catálogo maestro: reglas de implementación

El catálogo revisado contiene **255 familias de operaciones identificadas**, distribuidas en 20 categorías. Reemplaza el conteo preliminar de 224; conserva los IDs previamente asignados y añade huecos detectados (capas, tracks, runtime, etc.). La cifra cuenta entradas del registro, no cada variante de payload. Cada entrada DEBE tener handler, schema, contextos, clase D/S/V/P/J/A, permisos, hito específico, tests, acceso UI y documentación. Las entradas compuestas como gestionar tienen suboperaciones explícitas en el payload; no deben ocultar funcionalidades no inventariadas.

**Reglas comunes de aceptación por comando:** validar parámetros y contexto; respetar bloqueo y referencias; para D producir patch reversible y evento con revisión; para S/V/P no alterar contenido; para J reportar progreso/cancelación y trabajar con snapshot; pruebas de error y éxito; accesibilidad por menú/panel/atajo según corresponda. Los comandos que requieren motor futuro se registran como planned, no como botones funcionales.

| Familia | UI principal | Flujo |
|---|---|---|
| DOC / EDT | File, Edit, History | Crear, guardar, recuperar y revertir |
| SEL / TRF / HIE | Viewport, Outliner, Properties | Seleccionar, entrar, mover y organizar |
| VEC / RAS / APP | Toolbar, Drawing Layers, Color | Dibujar y modificar arte |
| TIM / DRW / ANI | Timeline, X-Sheet, Graph Editor | Exposición y animación |
| SYM | Library, Properties | Recursos e instancias |
| RIG / DEF | Skeleton, Deformers, Controllers | Animación cut-out |
| GRF / FX | Node Graph, Effects, Particles | Composición y procedimientos |
| CAM / AUD | Cameras, Audio, Timeline | Escena audiovisual |
| SCR / EXP | Scripts, File, Preferences | Runtime y distribución |

Los siguientes folios enumeran todos los comandos por ID, con sus criterios de familia. La matriz de hito por comando debe materializarse como registro machine-readable en A00; los rangos indican inicio y final de entrega, no fecha contractual.

---

## 16 · Comandos DOC / EDT

**DOC · Documentos — V01–V16**

| ID | Operación | ID | Operación |
|---|---|---|---|
| DOC-001 | Crear proyecto | DOC-007 | Importar proyecto |
| DOC-002 | Abrir proyecto | DOC-008 | Configurar proyecto |
| DOC-003 | Cerrar proyecto | DOC-009 | Validar documento |
| DOC-004 | Guardar | DOC-010 | Revincular recursos |
| DOC-005 | Guardar como | DOC-011 | Empaquetar proyecto |
| DOC-006 | Recuperar proyecto | DOC-012 | Crear respaldo |

Aceptación de familia: Round-trip conserva IDs, esquema y recursos; recuperación no sobreescribe el original; empaquetado valida rutas y referencias.

**EDT · Edición e historial — V01–V02**

| ID | Operación | ID | Operación |
|---|---|---|---|
| EDT-001 | Deshacer | EDT-006 | Pegar en posición original |
| EDT-002 | Rehacer | EDT-007 | Duplicar |
| EDT-003 | Copiar | EDT-008 | Eliminar |
| EDT-004 | Cortar | EDT-009 | Repetir operación |
| EDT-005 | Pegar | EDT-010 | Navegar historial |

Aceptación de familia: Portapapeles por dominio; undo/redo restauran contenido y orden; duplicar genera IDs y remapea referencias internas.

---

## 17 · Comandos SEL / TRF

**SEL · Selección y contextos — V01–V09**

| ID | Operación | ID | Operación |
|---|---|---|---|
| SEL-001 | Seleccionar objeto | SEL-008 | Salir de objeto |
| SEL-002 | Seleccionar por área | SEL-009 | Volver a escena raíz |
| SEL-003 | Seleccionar todo | SEL-010 | Seleccionar padre |
| SEL-004 | Deseleccionar | SEL-011 | Seleccionar hijos |
| SEL-005 | Invertir selección | SEL-012 | Aislar selección |
| SEL-006 | Seleccionar por tipo | SEL-013 | Seleccionar subelemento por dominio |
| SEL-007 | Entrar en objeto | SEL-014 | Cambiar dominio/foco |

Aceptación de familia: Foco y dominio correctos; respeta bloqueo; entrar/salir conserva transformación y breadcrumb.

**TRF · Transformaciones — V01–V02**

| ID | Operación | ID | Operación |
|---|---|---|---|
| TRF-001 | Trasladar | TRF-007 | Voltear |
| TRF-002 | Rotar | TRF-008 | Alinear |
| TRF-003 | Escalar | TRF-009 | Distribuir |
| TRF-004 | Sesgar | TRF-010 | Reordenar profundidad de dibujo |
| TRF-005 | Modificar pivote | TRF-011 | Cambiar padre |
| TRF-006 | Restablecer transformación | TRF-012 | Aplicar transformación a geometría |

Aceptación de familia: Transformaciones en espacio solicitado, pivote y snap coherentes; undo exacto; reparent conserva mundo.

---

## 18 · Comandos HIE / VEC

**HIE · Jerarquía y escenas — V01–V12**

| ID | Operación | ID | Operación |
|---|---|---|---|
| HIE-001 | Crear capa | HIE-010 | Reordenar escenas |
| HIE-002 | Agrupar | HIE-011 | Cambiar escena activa |
| HIE-003 | Desagrupar | HIE-012 | Gestionar subcapas de arte |
| HIE-004 | Renombrar | HIE-013 | Eliminar capa |
| HIE-005 | Cambiar visibilidad | HIE-014 | Duplicar capa |
| HIE-006 | Cambiar bloqueo | HIE-015 | Reordenar capa |
| HIE-007 | Crear escena | HIE-016 | Mover entidad entre capas |
| HIE-008 | Eliminar escena | HIE-017 | Cambiar solo de capa |
| HIE-009 | Duplicar escena | HIE-018 | Configurar capa de grupo |

Aceptación de familia: Orden y pertenencia consistentes; no ciclos; visibilidad heredada y eliminación referencial segura.

**VEC · Geometría vectorial — V01–V04**

| ID | Operación | ID | Operación |
|---|---|---|---|
| VEC-001 | Crear contorno | VEC-011 | Simplificar geometría |
| VEC-002 | Crear trazo | VEC-012 | Operaciones booleanas |
| VEC-003 | Crear primitiva | VEC-013 | Offset de contornos |
| VEC-004 | Añadir vértice | VEC-014 | Expandir trazo |
| VEC-005 | Eliminar vértice | VEC-015 | Borrar geometría |
| VEC-006 | Editar vértice | VEC-016 | Rellenar región |
| VEC-007 | Editar tangente | VEC-017 | Convertir primitiva a path |
| VEC-008 | Abrir o cerrar contorno | VEC-018 | Configurar modo de dibujo |
| VEC-009 | Dividir contorno | VEC-019 | Añadir/modificar/eliminar modificador geométrico |
| VEC-010 | Unir contornos | — | — |

Aceptación de familia: Topología válida; fallos atómicos; precisión y remapeo de IDs; huecos y winding preservados.

---

## 19 · Comandos RAS / APP

**RAS · Dibujo rasterizado — V07**

| ID | Operación | ID | Operación |
|---|---|---|---|
| RAS-001 | Crear superficie raster | RAS-005 | Transformar región raster |
| RAS-002 | Pintar píxeles | RAS-006 | Editar máscara de selección |
| RAS-003 | Borrar píxeles | RAS-007 | Limpiar región |
| RAS-004 | Rellenar píxeles | RAS-008 | Remuestrear imagen |

Aceptación de familia: Solo tiles afectados; máscara y alfa correctos; presión reproducible; undo restaura píxeles.

**APP · Apariencia y texto — V01–V07**

| ID | Operación | ID | Operación |
|---|---|---|---|
| APP-001 | Configurar relleno | APP-009 | Eliminar color de paleta |
| APP-002 | Configurar contorno | APP-010 | Muestrear apariencia |
| APP-003 | Editar perfil de grosor | APP-011 | Crear texto |
| APP-004 | Editar gradiente | APP-012 | Editar texto |
| APP-005 | Cambiar opacidad | APP-013 | Convertir texto a curvas |
| APP-006 | Cambiar blending | APP-014 | Gestionar presets de pincel |
| APP-007 | Crear color de paleta | APP-015 | Gestionar paletas |
| APP-008 | Editar color de paleta | APP-016 | Gestionar fuentes |

Aceptación de familia: Paletas vinculadas propagan cambios; texto editable, shaping y fallback; conversión explícita.

---

## 20 · Comandos TIM / DRW

**TIM · Tiempo y reproducción — V03–V06**

| ID | Operación | ID | Operación |
|---|---|---|---|
| TIM-001 | Posicionar playhead | TIM-008 | Cambiar duración |
| TIM-002 | Reproducir o pausar | TIM-009 | Insertar fotogramas |
| TIM-003 | Detener | TIM-010 | Eliminar fotogramas |
| TIM-004 | Avanzar o retroceder fotograma | TIM-011 | Desplazar rango temporal |
| TIM-005 | Configurar rango | TIM-012 | Configurar onion skin |
| TIM-006 | Configurar loop | TIM-013 | Crear/eliminar track |
| TIM-007 | Cambiar FPS | TIM-014 | Cambiar scope temporal |

Aceptación de familia: No altera FPS/segundos implícitamente; rangos y playhead coherentes; undo de retiming.

**DRW · Dibujos y exposiciones — V05**

| ID | Operación | ID | Operación |
|---|---|---|---|
| DRW-001 | Crear dibujo | DRW-007 | Dividir exposición |
| DRW-002 | Duplicar dibujo | DRW-008 | Limpiar exposición |
| DRW-003 | Eliminar dibujo | DRW-009 | Sustituir dibujo |
| DRW-004 | Renombrar dibujo | DRW-010 | Gestionar colección de dibujos |
| DRW-005 | Asignar exposición | DRW-011 | Crear/eliminar Element |
| DRW-006 | Extender exposición | — | — |

Aceptación de familia: Exposiciones no solapadas, referencias válidas a Element; hold y vacío diferenciados.

---

## 21 · Comandos ANI / SYM

**ANI · Interpolación — V03–V06**

| ID | Operación | ID | Operación |
|---|---|---|---|
| ANI-001 | Crear keyframe | ANI-008 | Configurar auto-key |
| ANI-002 | Eliminar keyframe | ANI-009 | Copiar keyframes |
| ANI-003 | Mover keyframe | ANI-010 | Pegar keyframes |
| ANI-004 | Editar valor | ANI-011 | Hornear animación |
| ANI-005 | Configurar easing | ANI-012 | Reescalar tiempo |
| ANI-006 | Editar tangentes | ANI-013 | Desvincular/conectar fuente de propiedad |
| ANI-007 | Cambiar interpolación | — | — |

Aceptación de familia: Curvas deterministas en subframes, auto-key contextual, tangentes y retiming preservados.

**SYM · Símbolos y recursos — V06–V16**

| ID | Operación | ID | Operación |
|---|---|---|---|
| SYM-001 | Importar recurso | SYM-007 | Desvincular instancia |
| SYM-002 | Eliminar recurso | SYM-008 | Crear instancia única |
| SYM-003 | Renombrar recurso | SYM-009 | Editar overrides |
| SYM-004 | Crear símbolo | SYM-010 | Configurar reproducción interna |
| SYM-005 | Instanciar símbolo | SYM-011 | Exportar recurso |
| SYM-006 | Reemplazar instancia | SYM-012 | Gestionar colecciones |

Aceptación de familia: Sin recursión; edición de definición propaga; override/Make Unique aislados; tiempo interno correcto.

---

## 22 · Comandos RIG / DEF

**RIG · Esqueletos — V08–V09**

| ID | Operación | ID | Operación |
|---|---|---|---|
| RIG-001 | Crear hueso | RIG-008 | Normalizar pesos |
| RIG-002 | Eliminar hueso | RIG-009 | Crear restricción |
| RIG-003 | Editar pose base | RIG-010 | Editar restricción |
| RIG-004 | Cambiar padre de hueso | RIG-011 | Eliminar restricción |
| RIG-005 | Vincular geometría | RIG-012 | Resolver pose |
| RIG-006 | Desvincular geometría | RIG-013 | Editar pose FK |
| RIG-007 | Pintar pesos | — | — |

Aceptación de familia: Bind pose estable; pesos válidos; límites y diagnóstico del solver; undo de pose.

**DEF · Deformadores y controladores — V09**

| ID | Operación | ID | Operación |
|---|---|---|---|
| DEF-001 | Añadir deformador | DEF-008 | Crear controlador |
| DEF-002 | Eliminar deformador | DEF-009 | Editar mapeos de controlador |
| DEF-003 | Reordenar deformadores | DEF-010 | Eliminar controlador |
| DEF-004 | Editar puntos de control | DEF-011 | Aplicar pose |
| DEF-005 | Restablecer deformación | DEF-012 | Guardar pose |
| DEF-006 | Hornear deformación | DEF-013 | Editar topología de malla |
| DEF-007 | Definir correspondencias de morphing | DEF-014 | Gestionar biblioteca de poses |

Aceptación de familia: Fuente preservada, stack ordenado, bake explícito, correspondencias validadas.

---

## 23 · Comandos GRF / FX

**GRF · Grafos — V10–V11**

| ID | Operación | ID | Operación |
|---|---|---|---|
| GRF-001 | Crear nodo | GRF-007 | Activar bypass |
| GRF-002 | Eliminar nodo | GRF-008 | Editar parámetros |
| GRF-003 | Conectar puertos | GRF-009 | Mover nodo |
| GRF-004 | Desconectar puertos | GRF-010 | Exponer puertos |
| GRF-005 | Agrupar nodos | GRF-011 | Validar grafo |
| GRF-006 | Desagrupar nodos | — | — |

Aceptación de familia: Tipos y ciclos validados; cambios incrementales; layout de nodo no altera salida.

**FX · Efectos y simulaciones — V10–V11**

| ID | Operación | ID | Operación |
|---|---|---|---|
| FX-001 | Añadir efecto | FX-009 | Añadir fuerza |
| FX-002 | Eliminar efecto | FX-010 | Eliminar fuerza |
| FX-003 | Reordenar efectos | FX-011 | Configurar semilla |
| FX-004 | Configurar máscara | FX-012 | Cachear simulación |
| FX-005 | Asignar material | FX-013 | Resetear simulación |
| FX-006 | Editar shader | FX-014 | Eliminar emisor |
| FX-007 | Crear emisor | FX-015 | Gestionar biblioteca de materiales |
| FX-008 | Configurar emisor | — | — |

Aceptación de familia: Composición y máscara correctas; shaders inválidos no bloquean UI; simulación seek reproducible.

---

## 24 · Comandos CAM / AUD

**CAM · Cámara y navegación — V01–V12**

| ID | Operación | ID | Operación |
|---|---|---|---|
| CAM-001 | Crear cámara | CAM-007 | Rotar vista |
| CAM-002 | Cambiar cámara activa | CAM-008 | Encuadrar selección o escena |
| CAM-003 | Configurar proyección | CAM-009 | Gestionar guías |
| CAM-004 | Editar cámara | CAM-010 | Configurar snapping |
| CAM-005 | Desplazar vista | CAM-011 | Eliminar cámara |
| CAM-006 | Cambiar zoom | — | — |

Aceptación de familia: Pan/zoom/rotación de vista no cambian escena; cámara activa exporta encuadre correcto.

**AUD · Audio — V12**

| ID | Operación | ID | Operación |
|---|---|---|---|
| AUD-001 | Añadir clip | AUD-005 | Configurar volumen y panorámica |
| AUD-002 | Eliminar clip | AUD-006 | Configurar fades |
| AUD-003 | Mover clip | AUD-007 | Cambiar mute o solo |
| AUD-004 | Recortar clip | AUD-008 | Gestionar marcadores |

Aceptación de familia: Edición no destructiva; waveform y reloj coherentes; export sincronizado.

---

## 25 · Comandos SCR / EXP

**SCR · Programación — V13–V15**

| ID | Operación | ID | Operación |
|---|---|---|---|
| SCR-001 | Crear expresión | SCR-007 | Definir evento interactivo |
| SCR-002 | Editar expresión | SCR-008 | Previsualizar runtime |
| SCR-003 | Vincular expresión | SCR-009 | Gestionar estado/transición |
| SCR-004 | Eliminar expresión | SCR-010 | Gestionar parámetro runtime |
| SCR-005 | Validar o ejecutar script | SCR-011 | Configurar permisos de extensión |
| SCR-006 | Gestionar extensión | — | — |

Aceptación de familia: Sandbox, cuotas, permisos y errores; estados/eventos reproducibles; plugins no confiables bloqueados.

**EXP · Exportación y configuración — V03–V18**

| ID | Operación | ID | Operación |
|---|---|---|---|
| EXP-001 | Exportar imagen | EXP-008 | Gestionar workspace |
| EXP-002 | Exportar secuencia | EXP-009 | Personalizar atajos |
| EXP-003 | Exportar video | EXP-010 | Capturar diagnóstico |
| EXP-004 | Exportar SVG | EXP-011 | Exportar Lottie |
| EXP-005 | Exportar runtime | EXP-012 | Configurar preset de exportación |
| EXP-006 | Cancelar exportación | EXP-013 | Exportar informe de compatibilidad |
| EXP-007 | Modificar preferencias | — | — |

Aceptación de familia: Export desde snapshot; cancelación limpia temporales; informe de pérdidas; preferencias no cambian documento.

---

## 26 · Repositorio y responsabilidades de módulos

Monorepo con Cargo workspace; si se aprueba UI web, workspace JS con lockfile. Se crean crates cuando existe código real; se mantienen límites lógicos desde A00. No se permiten dependencias cíclicas.

```
flush/
  apps/{editor,desktop,runtime,playground}/
  engine/crates/{flush-types,flush-math,flush-document,
    flush-commands,flush-geometry,flush-raster,flush-animation,
    flush-graph,flush-rig,flush-deform,flush-procedural,
    flush-compositor,flush-render,flush-audio,flush-expressions,
    flush-assets,flush-io,flush-export,flush-engine}/
  packages/{contracts,engine-bridge,editor-ui,plugin-sdk,runtime-sdk}/
  shaders/{geometry,raster,deformation,compositing,materials,particles}/
  docs/{adr,specs,api,flows}/  fixtures/  benchmarks/  tests/  scripts/
```

| Módulo | Contrato y responsabilidad |
|---|---|
| types / math | IDs, units, time, vectors/matrices, tolerancias; sin dependencias UI |
| document / commands | Modelo persistente, invariantes, patch, journal, dispatch |
| geometry / raster | Fuente, topología, teselación, tiles; algoritmos puros o cancelables |
| animation / graph | Tracks, exposiciones, evaluación temporal, puertos/dependencias |
| rig / deform | Solver, bind, constraints, mallas y modificadores |
| procedural / expressions | Simulaciones, funciones, sandbox y dependencias |
| compositor / render | RenderPlan, passes, GPU y backend CPU de referencia limitado |
| audio / assets | Decodificación, mezcla, recursos y referencias |
| io / export | Validación, esquema, codecs, compilación runtime |
| engine | Orquestación, actor, queries, jobs, caché; no algoritmos duplicados |

Si se usa React: editor/src/{app,layout,panels,tools,interaction,registries,stores,hooks,dialogs,styles}; cada panel corresponde a Pxx y cada herramienta a Txx. El bridge genera tipos desde Rust; no hay dos esquemas manuales. Con UI nativa se conservan registros y responsabilidades equivalentes.

---

## 27 · Formatos, recursos, texto y seguridad

`.flush` es contenedor ZIP versionado con manifest.json, project.json, scenes/, assets/, graphs/, rigs/, expressions/ y previews/ opcional. IDs enlazan entradas; blobs binarios para tiles/mallas/audio, hashes para deduplicación e integridad. Manifest: schemaVersion, minReaderVersion, projectId, engineVersion, colorSpace, timeBase, coordinateConvention, dependencies y extensions. No se guarda caché GPU ni datos derivados como requisito de apertura.

Guardado atómico en volumen local: temporal, flush/sync según plataforma, reemplazo seguro y backup; journal de transacciones con checksum, revisión y checkpoints. Recuperación ofrece copia separada; no sobreescribe original sin elección. Migraciones secuenciales con fixtures; archivo de versión futura abre solo si seguro (lectura o rechazo). Límites de ZIP, tamaños, rutas, recursión, decodificación y memoria; impedir path traversal y zip bombs. Recursos faltantes se representan con placeholder y relink. Enlaces externos explícitos y empaquetado verificable; no red por defecto.

**Texto:** UTF-8, grapheme clusters, bidi/RTL, shaping OpenType (evaluar rustybuzz/cosmic-text), fallback y font discovery, IME, tracking/leading/alineación. Fuente embebida solo si licencia autoriza; de otro modo referencia y aviso, conversión a curvas voluntaria. El texto convertido pierde editabilidad de texto; conservar fuente opcional. Fijar versiones de fuentes en fixtures.

**Formatos de intercambio:** PNG con alfa y perfil; SVG subset documentado (paths, transform, fills, strokes, gradients, máscaras compatibles), PSD import por capas rasterizadas y jerarquía compatible; audio WAV/formatos autorizados. Lottie y SVG exportan subset y hornean solo con autorización; reporte por objeto de degradaciones. Video inicial libre (p. ej. WebM VP9/Opus) sujeto a auditoría de codecs; H.264 opcional solo tras revisión jurídica y de distribución.

**Seguridad:** archivos, scripts, shaders y plugins son entradas no confiables; límites de recursos, validación, ejecución explícita; permisos por capacidad, sin filesystem/red/shell por defecto. Exporta a ruta autorizada; temporales limpios al cancelar. Reportes de diagnóstico excluyen contenido y rutas sensibles salvo consentimiento.

---

## 28 · Runtime, scripting y extensibilidad

`.flushrt` es paquete compilado para reproducción: encabezado y versión, capability manifest, tablas compactas de recursos, curvas preprocesadas, render instructions, inputs, eventos, máquina de estados y checkpoints opcionales. No contiene historial, UI, fuentes de edición ni metadatos innecesarios. Editor compila desde snapshot, elimina recursos no usados y emite mapa de incompatibilidades. Runtime valida límites y versión, permite carga parcial si diseño aprobado.

```
Runtime.load(bytes, capabilities) -> Instance | Error
Instance.setInput(name, typedValue)
Instance.emit(event, payload)
Instance.advance(deltaSeconds) / seek(time)
Instance.render(target) / dispose()
```

Máquinas de estado: estados con animación y tiempo, transiciones por evento o guard tipado, prioridad explícita, blend de duración configurable, acciones de entrada/salida limitadas. Avance determinista con orden de eventos y límite de transiciones por tick; seek para clips sin estado, reset/replay para estado dependiente. API de parámetros públicos y callbacks; sin evaluación de scripts arbitrarios del host.

**Expresiones:** lenguaje pequeño, tipado y puro para propiedades (aritmética, vectores, tiempo, funciones matemáticas, referencias declaradas); sin IO ni efectos. Scripts de autoría: evaluar Rhai/Lua/JS sandbox (ADR-0013), separar API de comandos de expresión y runtime. Cuotas de tiempo, memoria y recursión; errores no destruyen proyecto. No elegir un intérprete antes de evaluar integración nativa y WASM.

**Plugins:** manifest con namespace, API version, capacidades, esquemas de nodos/propiedades/herramientas, firma o procedencia y compatibilidad. Extensión aislada (WASM o proceso según ADR-0021), llamadas a API tipada, sin punteros nativos arbitrarios. Se deshabilita por defecto contenido no confiable; datos desconocidos se conservan y se identifican. SDK con ejemplos, versionado semántico y pruebas de contrato. No prometer ABI Rust estable.

**Aceptación:** compilación del personaje interactivo; reproducir en host web y escritorio elegido, inputs controlan estado, sin editor instalado; diagnóstico de efectos no soportados; plugin de nodo matemático añade propiedad al inspector y se elimina sin perder datos.

---

## 29 · Laboratorio tecnológico y puerta A01

Decisión preferida: Rust para dominio y evaluación, wgpu como candidato gráfico, UI aún no cerrada. Tauri usa WebViews del sistema [1]; no se presume paridad de WebGPU. wgpu documenta rutas web WebGPU/WebGL2 [2], pero no todas las capacidades son equivalentes. Probar antes de comprometer el producto.

| Candidato | Spike requerido |
|---|---|
| Rust + wgpu + egui | Docks, texto/IME, tableta, gráficos, accesibilidad |
| Rust + wgpu + Slint | Integración de superficie, licencias, UI y eventos |
| Rust/WASM + Tauri/React | WebView real en 3 SO, WebGPU, memoria, workers |
| Rust/WASM + Electron/React | Chromium distribuido, consumo, IPC, tamaño |

Comparar mismo fixture y render plan (formas, 10k objetos estáticos, 1k animados, 4K raster, stroke continuo, timeline virtualizada y nodo). Probar entrada física, presión/inclinación, escalas DPR, suspender/reanudar, pérdida de dispositivo, export offscreen. Medir RSS total de procesos, VRAM cuando disponible, arranque frío, P50/P95/P99 frame, CPU/GPU, latencia input-to-photon con método reproducible y tamaño instalador. Medir WebAssembly 32-bit y memoria compartida/aislamiento; no suponer que 4 GB teóricos estén disponibles.

**Matriz inicial:** Windows 10/11 (verificar soporte y drivers), Linux distribución LTS (X11/Wayland), macOS soportado (Apple Silicon y política Intel por decidir). Hardware mínimo de referencia: i5-3470 + GTX 1050, RAM/VRAM/SSD y driver se registran en informe; referencia moderna y GPU integrada adicional. Versiones de OS y drivers definitivas se fijan en A01.

**Gate A01:** un prototipo elegido satisface el perfil base, demuestra ruta multiplataforma, export PNG headless, render sin IPC por frame y editor input viable; ADR-0001 con mediciones, limitaciones, fallback y costes. Si falla, se reduce requisito gráfico de plataforma con aprobación o se cambia candidato. No se inicia Foundation productiva con riesgo de backend sin resolver.

---

## 30 · Presupuestos de rendimiento y memoria

Todos son objetivos iniciales, no resultados. A01 fija fixtures, configuración, calentamiento, repeticiones y tolerancias; CI registra regressions y no compara hardware heterogéneo como si fuera idéntico.

| Métrica / fixture | Objetivo propuesto |
|---|---|
| Idle con proyecto vacío | No loop continuo salvo necesidad; CPU P95 < 3% en equipo de referencia (medición definida) |
| Arranque frío en SSD | ≤ 3 s hasta interacción, P95; presupuesto RSS total ≤ 300 MB inicial aspiracional |
| Escena 1080p, 1000 formas animadas simples | P95 frame ≤ 16.7 ms (60 Hz), P99 ≤ 33.3 ms |
| 10k formas estáticas, pan/zoom | P95 ≤ 16.7 ms en fixture fijo; degradación controlada |
| Pincel continuo, pantalla 60 Hz | P95 input-to-photon ≤ 50 ms objetivo; no perder muestras; medir a 120 Hz aparte |
| Timeline 1000 filas × 10k frames sparse | Scroll P95 ≤ 16.7 ms, sin instanciar 10 millones de celdas |
| 4096×4096 raster, trazo 128 px | Actualización por tiles; undo sin copiar superficie íntegra |
| Rig 100 huesos / fixture definido | Reproducción P95 ≤ 16.7 ms objetivo, solver acotado |

Presupuesto de reproducción orientativo: input/estado 2 ms, evaluación 2 ms, geometría 3 ms, GPU 5 ms, composición 2 ms, margen 2.67 ms. CPU/GPU pueden solaparse; medir ruta crítica. Latencia del pincel separada: coalesced events, resampling, predicción solo visual y cancelable, trazos confirmados deterministas.

**Memoria:** document, snapshots, evaluated data, geometry cache, GPU buffers, tiles, simulation cache, undo, preview y scratch tienen dueño y límites. Configuración inicial propuesta: caché CPU 256 MiB y undo 128 MiB ajustables; GPU según adaptador y presupuesto, expulsión LRU/priority, proteger recursos activos. Backpressure, jobs cancelables, pooling y reclamación de memoria. Pérdida GPU reconstruye desde fuente; presión de memoria no descarta documento ni cambios sin guardar.

Optimización incremental, dirty flags por propiedad, índices espaciales, instancing/batching, tessellation adaptativa, culling conservador, caché de shader/pipeline y virtualización UI desde primeras slices. No introducir optimización compleja sin perfil que la justifique.

---

## 31 · Roadmap vertical: A00 a V07

Los hitos entregan flujos completos. Cada uno incluye código, tests, demo reproducible, documentación, benchmark pertinente y revisión de arquitectura. Cada subfunción recibe issue con ID de comando/herramienta/panel y aceptación; los hitos no son sprints de duración fija.

| Hito / dependencia | Entregable y aceptación verificable |
|---|---|
| A00 — Especificación | Aprobar alcance, ADR críticos, schema inicial, catálogo, fixtures y plan de contratación. Sin código productivo obligatorio. |
| A01 — Lab / A00 | Comparar candidatos, seleccionar backend/GUI y establecer matriz de rendimiento. PNG headless del fixture. |
| V01 — Objeto / A01 | Abrir editor, crear rectángulo, seleccionar/mover, undo/redo, guardar y reabrir. DOC, SEL, TRF, VEC básicos; P01/P02/P24. |
| V02 — Anidación / V01 | Capas, grupos, entrar/salir, reparent, pivote, escala/rotación, snap, alineación, outliner. Mantener mundo y round-trip. |
| V03 — Animación / V02 | Rectángulo con 2 keyframes, timeline, curvas lineal/step, play/seek, export secuencia PNG; reabrir y reproducir igual. |
| V04 — Dibujo / V03 | Ilustración vectorial con paths, pincel, regiones, booleanas, gradientes, paletas, texto, art layers y PNG/SVG subset. |
| V05 — Tradicional / V04 | Pelota rebotando frame a frame, exposures/Element, onion skin, X-Sheet, sustitución, holds y vacíos. |
| V06 — Símbolos / V05 | Personaje con boca/ojos reutilizables, timeline anidada, remapeo, Make Unique, overrides, curvas completas, library. |
| V07 — Raster / V05 | Pincel y goma por tiles, presión, máscaras de selección, flood fill, dibujo raster animado, undo y round-trip. |

**Release 0.3:** V01–V06 completos, V07 puede formar parte de la siguiente beta según decisión de producto; no se anuncia raster si no pasa su gate. Aceptación pública: usuario nuevo crea una animación de 5 s, guarda, reabre y exporta sin intervención del equipo.

Las primeras slices implementan interfaces reales de documento, tiempo y evaluación, no mocks que deban sustituirse. Los motores futuros pueden tener implementaciones mínimas, pero su contrato persistente está validado desde el primer round-trip.

---

## 32 · Roadmap vertical: V08 a V18

| Hito / dependencia | Entregable y aceptación verificable |
|---|---|
| V08 — Cut-out / V06 | Walk cycle con esqueleto, FK, bind y pesos; pose base y export. |
| V09 — Rig avanzado / V08 | IK, limits, curve/mesh/envelope/pins, morph, controladores y biblioteca de poses; bake reversible. |
| V10 — Composición / V06,V09 | Grafo tipado con máscaras, capas, efectos, blend; diagnóstico de ciclos y nodos fallidos. |
| V11 — Procedural / V10 | Shader material, partículas, fuerzas, semilla, caché/seek y export determinista dentro de tolerancia. |
| V12 — Producción / V07,V10 | Escena audiovisual con cámara 2.5D, parallax, clips, lip-sync manual y video sincronizado. |
| V13 — Interactivo / V06,V10 | Inputs, eventos y estados con transiciones; expresiones y preview controlado. |
| V14 — Runtime / V13 | Compilar .flushrt, reproducir en host sin editor; capability manifest y diagnósticos. |
| V15 — Extensiones / V14 | SDK, sandbox, plugin de nodo y propiedad; compatibilidad y preservación de datos. |
| V16 — Interoperabilidad / V12,V14 | Importar SVG/PNG/PSD subset; export Lottie/SVG, informe de pérdidas, presets; fixtures externos. |
| V17 — Beta / V01–V16 | Matriz de plataformas, fuzz, migraciones, perfiles, accesibilidad, seguridad y casos de producción completos. |
| V18 — 1.0 / V17 | Binarios firmados donde aplique, instalador, docs, licencia, SBOM, soporte y rollback; sin bloqueadores críticos. |

**Release 0.6:** V07–V10 completados, flujo cut-out y composición probado. **Release 1.0:** V11–V18 completados, sin funciones esenciales ficticias ni dependencia remota obligatoria.

Dependencias cruzadas se revisan por ADR: la integración audiovisual y runtime puede avanzar en paralelo después de estabilizar sus contratos. V16 amplía formatos, pero PNG y subset SVG se prueban temprano. No se posterga rendimiento, persistencia, recuperación, licencias ni pruebas a V17; V17 endurece y consolida.

---

## 33 · Equipo, presupuesto temporal y gobernanza

Plan orientativo para una persona experimentada a tiempo completo en esfuerzo secuencial, no compromiso. La escala profesional puede excederlo. Contratar por competencias y ownership de contratos, no por número de pantallas.

| Etapa | Rango de referencia |
|---|---|
| Arquitectura y experimentación | 1–2 meses |
| Editor vectorial básico | 3–6 meses |
| Animación y símbolos | 3–6 meses |
| Rigging y deformadores | 4–9 meses |
| Composición y procedimientos | 4–8 meses |
| Runtime y extensiones | 3–6 meses |
| Estabilización y compatibilidad | 3–6 meses |
| Suma secuencial orientativa | 21–43 meses; planificación plurianual y reserva adicional |

| Rol | Ownership / entregables |
|---|---|
| Tech lead / arquitecto Rust | Contratos, ADR, review, integración, riesgos y releases |
| Graphics/geometry engineer | Topología, render, raster, shaders, profiling |
| Animation/rig engineer | Tiempo, exposición, símbolos, solver, deformación |
| UI/interaction engineer | Docks, herramientas, selección, inspector, accesibilidad |
| Runtime/platform engineer | Export, codecs, sandbox, SDK, instaladores y CI |
| QA / performance engineer | Fixtures, automatización, regresiones y matriz de plataformas |
| Product owner / artista técnico | Flujos, criterios, pruebas de producción y alcance |

Equipo pequeño inicial: lead, graphics y UI, con QA/artista parcial; incorporar animación y runtime según gates. Roles pueden combinarse, pero cada módulo tiene owner y reviewer distinto cuando sea posible. Paralelismo no divide linealmente el calendario; tras A01 estimar por epic, capacidad, dependencias, riesgo y disponibilidad. Roadmap trimestral revisable; releases por gates, no por fecha.

**Gobernanza:** Product owner aprueba alcance; lead aprueba ADR y contratos; QA certifica gate; responsable legal valida distribución. Cambios de schema/API requieren migración, tests y revisión. Issues con ID, alcance, dependencia, criterio y evidencia; PR pequeño, CI verde y revisión. Cambios no planificados se registran como RFC; no se introducen silenciosamente.

---

## 34 · QA, CI y criterios de aceptación

| Nivel | Pruebas exigidas |
|---|---|
| Unit | Math, inversas, curvas, interpolation, exposure, parsers |
| Property / fuzz | Booleanas, paths degenerados, archivos ZIP, referencias, comandos, parsers y shaders |
| Integration | Transacciones, undo, round-trip, migraciones, símbolos, invalidación |
| UI / E2E | Gestos, foco, teclado, contextos, docks, timeline, tableta y export |
| Visual | PNG golden con backend de referencia y tolerancia perceptual documentada por GPU |
| Performance | Fixtures, P50/P95/P99, memoria, latencia, profiling y regresiones |
| Security | Importación malformada, sandbox, cuotas, permisos, path traversal |
| Compatibility | OS/driver matrix, versiones de formatos, fuentes, codecs, recuperación GPU |

Casos de referencia obligatorios: nested transforms (10 grupos), selección por dominio, undo de 1000 operaciones, 100 instancias del mismo símbolo con overrides, exposiciones con huecos, seek subframes, 10k formas, 4K raster, rig walk cycle, composición con máscaras, partículas seek, audio/cámara, runtime eventos y plugin desconocido. Exactitud bitwise solo cuando contrato lo permita (documento, valores discretos, backend fijo); raster entre GPUs usa tolerancias y revisión visual. Fixtures reproducibles y licenciados.

CI por PR: format/lint, tests Rust, contratos generados, UI typecheck/tests si aplica, esquema/migración y smoke headless. CI nocturna: fuzz acotado, visual, performance en hardware controlado. Release: SBOM, licencias, auditoría de dependencias, firmas/checksums, instaladores y pruebas de actualización/rollback.

**Definition of Done:** contrato documentado; implementación con owner; validación y errores; integración UI/engine; undo/redo cuando proceda; persistencia, contexto anidado y animación cuando aplican; unit/integration/E2E; performance sin regresión no aprobada; documentación usuario/API; demo en flujo de referencia. No se cierra issue con solo captura de pantalla. Gate exige cero fallos críticos de pérdida de datos, corrupción, seguridad y exportación esencial.

---

## 35 · ADRs obligatorios y registro de decisiones

| ADR | Tema | Salida / puerta |
|---|---|---|
| 0001 | Backend y GUI | Informe comparativo, elección y fallback / A01 |
| 0002 | Entidades/componentes | Invariantes, registry híbrido / A00 |
| 0003 | Coordenadas/unidades | Convención matriz, singularidad, tests / A00 |
| 0004 | Comandos/transacciones | Patch, inversos y concurrencia / A00 |
| 0005 | Propiedades | Precedencia, fuentes, operadores / A00 |
| 0006 | Símbolos e identidad | Instance path y overrides / A00 |
| 0007 | Persistencia | Schema, migración y journal / V01 |
| 0008 | Tiempo | Racional, subframes, retiming / A00 |
| 0009 | Capas y exposiciones | Layer/Element/Drawing/Track / A00 |
| 0010 | Topología vectorial | Spike intersección, booleanas, fill / A01–V04 |
| 0011 | Selección | Dominios y foco / A00 |
| 0012 | Herramientas | State machine, cancelación, input / A01 |
| 0013 | Scripting | Expresiones y sandbox / antes V13 |
| 0014 | Color y alfa | Linear/sRGB, ICC y export / A01 |
| 0015 | Texto y fuentes | Shaping, RTL, embedding / antes V04 |
| 0016 | Memoria | Propiedad, cuotas y cachés / A01 |
| 0017 | Grafos y simulaciones | DAG, state, ciclo, solver / A00–V10 |
| 0018 | Edit/Modifier/Bake | Fuente y datos derivados / A00 |
| 0019 | Engine bridge | Fuente de verdad, revisión, transporte / A01 |
| 0020 | Runtime | Formato compilado, estados / antes V13 |
| 0021 | Extensiones | Capacidades, aislamiento, versionado / antes V15 |
| 0022 | Interoperabilidad | Subsets y degradación / antes V04 |
| 0023 | Licencias y contribuciones | Decisión legal y política / A00 |
| 0024 | Determinismo/pruebas | Fixtures, tolerancias, CI / A01 |
| 0025 | Input/rendimiento | Presupuesto, método, hardware / A01 |

Formato ADR: estado, contexto, opciones, decisión, justificación, consecuencias, evidencia y fecha, owner, dependencias, plan de reversión. Propuestas de este documento son baseline para validar; ADR aceptado prevalece y debe actualizar especificación y catálogo.

---

## 36 · Licencia, riesgos y arranque contractual

**Licencia propuesta:** MPL-2.0 para código propio de editor/motor/runtime (copyleft a nivel de archivo); SDK y ejemplos según ADR-0023. DCO como mecanismo de contribución propuesto; contratos de personal deben definir derechos de código, terceros y entrega al repositorio. Revisión jurídica antes de publicar. FFmpeg tiene condiciones distintas según build y componentes GPL como libx264 [3]; patentes y fuentes requieren evaluación independiente. No incorporar dependencias sin licencia y versión auditadas.

| Riesgo | Mitigación / owner |
|---|---|
| Backend no uniforme | A01 compara plataformas, fallback y métricas / lead |
| Booleanas y merge inestables | Prototipo robusto, fuzz, errores atómicos / geometry |
| Desincronización editor/motor | Rust único writer, schemas generados / lead |
| Pérdida de datos | Journal, backups, migraciones, fuzz / platform + QA |
| Rig/grafos con ciclos | Puertos tipados, solver acotado, diagnóstico / animation |
| RAM y latencia | Presupuestos, tiles, caches y benchmarks / graphics |
| Alcance excesivo | Gates, RFC, releases parciales / product |
| Licencias/codecs | SBOM, revisión legal, builds auditados / platform |

**Primer paquete de trabajo para contratar:** (1) lead redacta ADR A00 y schemas; (2) graphics crea fixture y candidatos de render; (3) UI prueba docks/input y bridge sin copia de frames; (4) QA define hardware, mediciones, round-trip y PNG golden; (5) product valida flujo V01–V03. Entregables A01: repositorio reproducible, resultados crudos, informe, código de spike, ADR aceptado y backlog de V01. No se aceptan demos sin código fuente ni instrucciones de ejecución.

**Referencias técnicas para verificación durante A01** (consultadas 24 nov 2026; fijar versión en ADR):
[1] Tauri, Webview Versions — https://tauri.app/reference/webview-versions/
[2] wgpu, Web platform — https://wgpu.rs/doc/wgpu/documentation/platforms/web/index.html
[3] FFmpeg, License and Legal Considerations — https://ffmpeg.org/legal.html

Este documento es una propuesta de ingeniería; las capacidades de bibliotecas, licencias, compatibilidad y objetivos se verifican con las versiones elegidas. El resultado esperado es una guía de implementación mantenida en Git, no una especificación congelada que ignore evidencia.
