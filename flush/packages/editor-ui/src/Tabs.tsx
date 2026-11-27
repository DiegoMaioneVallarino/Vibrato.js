import React from 'react';
import {Button} from './Button.tsx';
export function Tabs({items,value,onChange,className=''}:{items:{id:string;label:string;icon?:string}[];value:string;onChange:(s:string)=>void;className?:string}){return <div className={'ui-tabs '+className}>{items.map(t=><Button key={t.id} active={t.id===value} icon={t.icon} onClick={()=>onChange(t.id)}>{t.label}</Button>)}</div>}
