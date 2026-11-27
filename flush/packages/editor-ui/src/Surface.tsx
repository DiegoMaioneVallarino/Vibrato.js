import React from 'react';
export function Surface({children,className='',label}:{children:React.ReactNode;className?:string;label?:string}){return <section className={'ui-surface '+className} aria-label={label}>{children}</section>}
