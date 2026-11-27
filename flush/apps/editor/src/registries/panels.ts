// Visual registry only; no engine or document ownership.
export const panels={
 P01:{id:'properties',label:'Propiedades'},
 P02:{id:'options',label:'Opciones de herramienta',icon:'settings'},
 P03:{id:'outliner',label:'Jerarquía',icon:'layers'},
 P05:{id:'library',label:'Biblioteca'},
 P06:{id:'scenes',label:'Escenas',icon:'scene'},
 P10:{id:'timeline',label:'Línea de tiempo',icon:'film'},
 P11:{id:'sheet',label:'Hoja de exposición',icon:'table'},
 P24:{id:'history',label:'Historial',icon:'undo'},
 P26:{id:'diagnostics',label:'Diagnóstico',icon:'info'}
} as const;

// Existing dockable views only; P02 stays in its contextual bar.
export const dockPanels = {right:[panels.P01,panels.P05,panels.P06,panels.P03],bottom:[panels.P10,panels.P11,panels.P24,panels.P26]} as const;
