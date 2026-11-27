import React from 'react';
export function Slider({label,value,onChange,min=0,max=100}:{label:string;value:number;onChange:(n:number)=>void;min?:number;max?:number}){return <input className="ui-slider" aria-label={label} type="range" min={min} max={max} value={value} style={{'--progress':`${(value-min)/(max-min)*100}%`} as React.CSSProperties} onChange={e=>onChange(Number(e.target.value))}/>}
