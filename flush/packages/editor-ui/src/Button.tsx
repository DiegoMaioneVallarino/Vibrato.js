import React from 'react';
import {Icon} from './Icon.tsx';
type Props = {children?:React.ReactNode; icon?:string; active?:boolean; disabled?:boolean; title?:string; onClick?:()=>void; className?:string; iconOnly?:boolean};
export function Button({children,icon,active,disabled,title,onClick,className='',iconOnly}:Props){return <button type="button" className={'ui-button '+(active?'is-active ':'')+(iconOnly?'icon-only ':'')+className} disabled={disabled} title={title} aria-label={iconOnly?title:undefined} aria-pressed={active===undefined?undefined:active} onClick={onClick}>{icon&&<Icon name={icon}/>} {children}</button>}
