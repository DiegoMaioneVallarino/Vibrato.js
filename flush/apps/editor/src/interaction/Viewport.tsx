import React from 'react';
export function Viewport({zoom=100}:{zoom?:number}){return <section className="viewport" aria-label="Lienzo vacío"><div className="stage" style={{transform:`scale(${zoom/100})`,transformOrigin:'center'}} aria-label="Superficie de trabajo vacía"/><span className="viewport-caption">Lienzo vacío · {zoom}% · motor pendiente</span></section>}
