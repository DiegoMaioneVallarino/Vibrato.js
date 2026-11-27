# FLUSH · v0.0.2 — UI Foundation

Prototipo visual. Ejecutar `npm run dev` sin instalar paquetes. Abrir http://127.0.0.1:5173; recargar tras cambios. Node 20.19+.

Se conserva React 16.0 y TypeScript local, no Vite. ADR-0001 sigue abierta. No hay documento, dibujo, animación, GPU, comandos ni Rust. Valores del inspector, filas y selección son muestras visuales. Las pestañas de workspace muestran estilos; reproducir, crear y borrar capas están deshabilitados. El lienzo vacío es intencional. Sin scroll global; en alturas menores de 920px se pliegan categorías para preservar botones. Destinado a escritorio, zoom de navegador 100%, desde 1024×700.

Rutas del inventario: `apps/editor/src/app/App.tsx`, `layout/Workspace.tsx`, `interaction/Viewport.tsx`, `registries/tools.ts`, `panels/P01-properties.tsx`, `P05-library.tsx`, `P10-timeline.tsx`, `styles/editor.css`, `packages/editor-ui/src/NumberField.tsx`. Los demás controles y ToolBar son subdivisiones propuestas de presentación. No agregan dominios de producto. `docs/PROJECT_STRUCTURE.md` conserva el inventario; `docs/ENGINEERING_SPEC_REVISED.docx` la especificación revisada.

No tratar el estado mock como modelo del documento. El bridge futuro suministrará proyecciones y comandos. `npm run enable:vite` no es necesario ni se ha validado con dependencias descargadas.

## v0.0.3 — V01 mockup de interfaz

Se amplía la presentación, no el motor. Menús File/Edit/Object/Draw/Animation/Rig/Graph/View/Window/Help, pestañas de documentos de muestra, barra contextual P02 con valores por herramienta, P24 historial simulado y barra de estado. P01 incluye transformación, apariencia, selección múltiple y fuentes de propiedad. Las acciones de archivo y de historial solo simulan la interacción; no guardan documentos ni ejecutan comandos reales. Las opciones se mantienen en memoria durante la sesión de navegador. El registro de paneles conserva IDs del inventario. MenuBar, DocumentTabs y StatusBar son subdivisiones de layout, no nuevos motores. La interfaz conserva las dependencias offline de 0.0.2. No ejecutar npm install.

## v0.0.4 — Dock Management (mockup)

Arrastra los tres separadores o enfócalos con Tab y usa las flechas (Mayús: paso mayor; Inicio/Fin: límites). Doble clic restablece el tamaño del separador; Escape cancela el arrastre. Los paneles laterales e inferior se pliegan con sus botones y se restauran desde sus rieles. Las pestañas de cada dock se seleccionan, cierran y reordenan por arrastre o Alt+flechas. Window permite reabrirlas y restablecer la distribución. El botón de enfoque maximiza el lienzo temporalmente sin cambiar preferencias. Los tamaños, pestañas abiertas/orden/selección y plegado se guardan en localStorage (`flush.ui.docks.v1`) por origen del navegador; los datos de documentos no se guardan. Los tamaños se limitan al viewport sin sobrescribir la preferencia cuando cambia la ventana. No hay docking entre regiones ni ventanas flotantes todavía; workspaces siguen siendo muestras y no se guardan por separado hasta v0.0.9. No se ha implementado ningún motor ni añadido dependencias.

Verificación reproducible: `npm run test:ui` ejecuta cinco pruebas de preferencias, tamaños, pestañas y almacenamiento con Node local. Se comprobó además la UI en Chromium con un bundle local aislado (el navegador de pruebas bloquea la navegación HTTP; se usó un sustituto de localStorage para simular la recarga). Resoluciones: 1920×1080, 1648×928, 1440×900, 1366×768 y 1024×700. Arrastre de tres separadores, cancelación, teclado, plegado/restauración, enfoque, reordenación y reapertura de pestañas sin errores JS observados. El servidor offline se comprobó por HTTP por separado; no se hizo typecheck integral ni se probó en Windows.
