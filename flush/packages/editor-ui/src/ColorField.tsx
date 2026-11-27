import React from 'react';
export function ColorField({label,value,onChange}:{label:string;value:string;onChange:(s:string)=>void}){return <label className="color-field" aria-label={label}><span className="color-swatch" style={{background:value}}><input type="color" value={value} aria-label={label} onChange={e=>onChange(e.target.value)}/></span><span>{value.toUpperCase()}</span></label>}
