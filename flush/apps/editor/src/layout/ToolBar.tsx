import React from 'react';
import {Surface} from '../../../../packages/editor-ui/src/Surface.tsx';
import {Button} from '../../../../packages/editor-ui/src/Button.tsx';
import {Section} from '../../../../packages/editor-ui/src/Section.tsx';
import {Icon} from '../../../../packages/editor-ui/src/Icon.tsx';
import {toolGroups} from '../registries/tools.ts';
export class ToolBar extends React.Component<{active:string;onSelect:(id:string)=>void;onCollapse?:()=>void},{open:string[];compact:boolean}>{
 state={open:toolGroups.map(g=>g.id),compact:false};
 resize=()=>{const compact=window.innerHeight<900;if(compact!==this.state.compact){this.setState({compact,open:compact?['selection','drawing']:toolGroups.map(g=>g.id)})}};
 componentDidMount(){this.resize();window.addEventListener('resize',this.resize)}
 componentWillUnmount(){window.removeEventListener('resize',this.resize)}
 toggle=(id:string)=>this.setState(s=>({open:s.open.includes(id)?s.open.filter(x=>x!==id):s.compact?[id]:[...s.open,id]}));
 render(){return <Surface className="tools-panel" label="Herramientas"><header className="tools-title"><h2>Herramientas</h2><Button icon="collapse-left" iconOnly title="Plegar Herramientas" onClick={this.props.onCollapse}/></header><div className="tool-groups">{toolGroups.map(g=><Section key={g.id} title={g.label} open={this.state.open.includes(g.id)} onToggle={()=>this.toggle(g.id)}><div className="tool-grid">{g.tools.map(([id,label,icon])=><Button key={id} icon={icon} active={this.props.active===id} title={`${id} · ${label} (vista de interfaz)`} onClick={()=>this.props.onSelect(id)}>{label}</Button>)}</div></Section>)}</div></Surface>}
}
