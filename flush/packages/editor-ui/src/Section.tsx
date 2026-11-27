import React from 'react';
import {Icon} from './Icon.tsx';
export function Section({title,children,open=true,onToggle}:{title:string;children:React.ReactNode;open?:boolean;onToggle?:()=>void}){return <section className="ui-section">{onToggle?<button className="section-heading" onClick={onToggle} aria-expanded={open}><Icon name={open?'chevron':'right'} size={15}/>{title}</button>:<div className="section-heading"><Icon name="chevron" size={15}/>{title}</div>}{open&&<div className="section-content">{children}</div>}</section>}
