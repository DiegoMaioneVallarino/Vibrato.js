import React from 'react';
import {Icon} from '../../../../packages/editor-ui/src/Icon.tsx';
type Item={label:string;key?:string;action?:string};
const menus:{name:string;items:Item[]}[]=[
{name:'File',items:[{label:'Nuevo documento de muestra',key:'Ctrl+N',action:'new'},{label:'Abrir…',key:'Ctrl+O'},{label:'Marcar muestra como guardada',key:'Ctrl+S',action:'save'},{label:'Guardar como…'},{label:'Cerrar pestaña',action:'close'},{label:'Recuperar proyecto'},{label:'Importar…'},{label:'Exportar…'},{label:'Configuración del proyecto',action:'project-settings'}]},
{name:'Edit',items:[{label:'Deshacer (muestra)',key:'Ctrl+Z',action:'undo'},{label:'Rehacer (muestra)',key:'Ctrl+Y',action:'redo'},{label:'Cortar'},{label:'Copiar'},{label:'Pegar'},{label:'Preferencias'},{label:'Atajos'}]},
{name:'Object',items:[{label:'Agrupar'},{label:'Desagrupar'},{label:'Orden y profundidad'},{label:'Cambiar padre'},{label:'Alinear y distribuir'},{label:'Transformaciones'},{label:'Crear símbolo'}]},
{name:'Draw',items:[{label:'Editar paths'},{label:'Operaciones booleanas'},{label:'Convertir a curvas'},{label:'Raster'},{label:'Paletas'}]},
{name:'Animation',items:[{label:'Línea de tiempo',action:'timeline'},{label:'Hoja de exposición',action:'sheet'},{label:'Crear fotograma clave'},{label:'Interpolación'},{label:'Reproducir'}]},
{name:'Rig',items:[{label:'Huesos'},{label:'Vincular geometría'},{label:'Pesos'},{label:'Restricciones'},{label:'Deformadores'},{label:'Poses'}]},
{name:'Graph',items:[{label:'Nodos'},{label:'Conexiones'},{label:'Efectos'},{label:'Materiales'},{label:'Simulación'}]},
{name:'View',items:[{label:'Zoom 100 % (muestra)',action:'zoom'},{label:'Guías'},{label:'Ajuste a guías'},{label:'Mostrar / ocultar inspector',action:'inspector'},{label:'Modo enfoque / restaurar',action:'focus'}]},
{name:'Window',items:[{label:'Propiedades · P01',action:'properties'},{label:'Opciones de herramienta · P02',action:'options'},{label:'Biblioteca · P05',action:'library'},{label:'Escenas · P06',action:'scenes'},{label:'Jerarquía · P03',action:'outliner'},{label:'Diagnóstico · P26',action:'diagnostics'},{label:'Historial · P24',action:'history'},{label:'Línea de tiempo · P10',action:'timeline'},{label:'Hoja de exposición · P11',action:'sheet'},{label:'Plegar / mostrar herramientas',action:'tools-dock'},{label:'Plegar / mostrar panel inferior',action:'bottom-dock'},{label:'Restablecer distribución',action:'reset-layout'}]},
{name:'Help',items:[{label:'Acerca de FLUSH',action:'about'},{label:'Diagnóstico',action:'diagnostics'},{label:'Documentación'},{label:'Licencias'}]}
];
export class MenuBar extends React.Component<{onAction:(id:string)=>void},{open:string|null}>{
 state={open:null as string|null}; root:HTMLDivElement|null=null;
 outside=(e:MouseEvent)=>{if(this.root&&!this.root.contains(e.target as Node))this.setState({open:null})};
 componentDidMount(){document.addEventListener('mousedown',this.outside)} componentWillUnmount(){document.removeEventListener('mousedown',this.outside)}
 render(){return <div className="menu-bar" ref={e=>this.root=e} aria-label="Menús principales" onKeyDown={e=>{if(e.key==='Escape'){this.setState({open:null});e.stopPropagation()}}}>{menus.map(m=><div className="menu-anchor" key={m.name}><button className={'menu-trigger '+(this.state.open===m.name?'menu-open':'')} aria-expanded={this.state.open===m.name} onClick={()=>this.setState({open:this.state.open===m.name?null:m.name})}>{m.name}</button>{this.state.open===m.name&&<div className="menu-dropdown" aria-label={m.name}>{m.items.map(i=><button key={i.label} disabled={!i.action} title={!i.action?'Implementación del motor pendiente':undefined} onClick={()=>{this.setState({open:null});if(i.action)this.props.onAction(i.action)}}><span>{i.label}</span>{i.key&&<small>{i.key}</small>}</button>)}<div className="menu-foot"><Icon name="info" size={13}/> Mockup · acciones del motor deshabilitadas</div></div>}</div>)}</div>}
}
