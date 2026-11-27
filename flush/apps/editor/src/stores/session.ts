// UI session preferences only. No document, engine state or undo history here.
export type DockSide = 'left' | 'right' | 'bottom';
export type TabDock = 'right' | 'bottom';
export const dockTabIds = {right:['properties','library','scenes'], bottom:['timeline','sheet','history','diagnostics']} as const;
export type DockLayout = {
  sizes: Record<DockSide, number | null>;
  collapsed: Record<DockSide, boolean>;
  tabs: Record<TabDock, string[]>;
  active: Record<TabDock, string | null>;
};
const STORAGE_KEY = 'flush.ui.docks.v1';
export const defaultLayout = (): DockLayout => ({sizes:{left:null,right:null,bottom:null},collapsed:{left:false,right:false,bottom:false},tabs:{right:[...dockTabIds.right],bottom:[...dockTabIds.bottom]},active:{right:'properties',bottom:'timeline'}});
export function normalizeLayout(value: unknown): DockLayout {
  const d = defaultLayout();
  if (!value || typeof value !== 'object') return d;
  const v = value as Partial<DockLayout>;
  for (const side of ['left','right','bottom'] as DockSide[]) {
    const size = v.sizes?.[side];
    if (typeof size === 'number' && Number.isFinite(size) && size > 0) d.sizes[side] = Math.min(10000,size);
    if (typeof v.collapsed?.[side] === 'boolean') d.collapsed[side] = v.collapsed[side];
  }
  for (const side of ['right','bottom'] as TabDock[]) {
    const allowed: readonly string[] = dockTabIds[side];
    if (Array.isArray(v.tabs?.[side])) d.tabs[side] = [...new Set(v.tabs[side].filter(x=>typeof x==='string' && allowed.includes(x)))];
    const active = v.active?.[side];
    d.active[side] = active && d.tabs[side].includes(active) ? active : d.tabs[side][0] ?? null;
    if (!d.tabs[side].length) d.collapsed[side] = true;
  }
  return d;
}
export function loadLayout(): DockLayout {
  try {return normalizeLayout(JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'))} catch {return defaultLayout()}
}
export function saveLayout(layout: DockLayout): boolean {
  try {localStorage.setItem(STORAGE_KEY, JSON.stringify(layout));return true} catch {return false}
}
export function openTab(layout:DockLayout, side:TabDock,id:string):DockLayout {
  if (!(dockTabIds[side] as readonly string[]).includes(id)) return layout;
  return {...layout,tabs:{...layout.tabs,[side]:layout.tabs[side].includes(id)?layout.tabs[side]:[...layout.tabs[side],id]},active:{...layout.active,[side]:id},collapsed:{...layout.collapsed,[side]:false}};
}
export function closeTab(layout:DockLayout, side:TabDock,id:string):DockLayout {
  const index=layout.tabs[side].indexOf(id); if(index<0)return layout;
  const tabs=layout.tabs[side].filter(x=>x!==id);
  return {...layout,tabs:{...layout.tabs,[side]:tabs},active:{...layout.active,[side]:layout.active[side]===id?tabs[Math.min(index,tabs.length-1)]??null:layout.active[side]},collapsed:{...layout.collapsed,[side]:tabs.length?layout.collapsed[side]:true}};
}
export function reorderTab(layout:DockLayout,side:TabDock,from:string,to:string):DockLayout {
  const tabs=[...layout.tabs[side]],a=tabs.indexOf(from),b=tabs.indexOf(to);
  if(a<0||b<0||a===b)return layout;
  tabs.splice(a,1);tabs.splice(b,0,from);
  return {...layout,tabs:{...layout.tabs,[side]:tabs}};
}
export function toggleDock(layout:DockLayout, side:DockSide):DockLayout {
  if(side!=='left'&&layout.collapsed[side]&&!layout.tabs[side].length) return openTab(layout,side,dockTabIds[side][0]);
  return {...layout,collapsed:{...layout.collapsed,[side]:!layout.collapsed[side]}};
}
export const RAIL=36, GUTTER=10;
const clamp=(v:number,min:number,max:number)=>Math.min(Math.max(v,min),Math.max(min,max));
export type DockMetrics={left:number;right:number;bottom:number;leftMin:number;rightMin:number;bottomMin:number;leftMax:number;rightMax:number;bottomMax:number};
// Size preferences stay unchanged when a smaller window temporarily clamps them.
export function measureLayout(layout:DockLayout,width:number,height:number,focus=false):DockMetrics {
  const w=Math.max(0,width),h=Math.max(0,height);
  const centerMin=w>=900?320:Math.min(260,Math.round(w*.35));
  const available=Math.max(0,w-centerMin-2*GUTTER);
  const leftMin=Math.min(260,Math.max(0,Math.floor(available*.48)));
  const rightMin=Math.min(250,Math.max(0,available-leftMin));
  const leftDefault=clamp(w*.222,270,375),rightDefault=clamp(w*.22,250,365);
  const lmin=layout.collapsed.left?RAIL:leftMin,rmin=layout.collapsed.right?RAIL:rightMin;
  const left=layout.collapsed.left?RAIL:clamp(layout.sizes.left??leftDefault,lmin,Math.min(620,available-rmin));
  const right=layout.collapsed.right?RAIL:clamp(layout.sizes.right??rightDefault,rmin,Math.min(600,available-left));
  const bottomMin=Math.min(190,Math.floor(h*.40));
  const bottomMax=Math.max(bottomMin,h-Math.min(260,Math.round(h*.45))-GUTTER);
  const bottom=layout.collapsed.bottom?RAIL:clamp(layout.sizes.bottom??h*.35,bottomMin,bottomMax);
  return {left:focus?0:left,right:focus?0:right,bottom:focus?0:bottom,leftMin,rightMin,bottomMin,leftMax:Math.max(leftMin,Math.min(620,available-right)),rightMax:Math.max(rightMin,Math.min(600,available-left)),bottomMax};
}

// Ephemeral presentation fixtures only; never serialized as a .flush document.
export type SceneSettings = {name:string;width:number;height:number;fps:number;duration:number};
export type MockScene = SceneSettings & {id:string};
export type SceneList = {items:MockScene[];active:string;next:number};
export const sceneDefaults:SceneSettings={name:'Escena 1',width:1920,height:1080,fps:24,duration:120};
export function validScene(s:SceneSettings):boolean {
 return typeof s.name==='string'&&!!s.name.trim()&&s.name.trim().length<=80&&Number.isInteger(s.width)&&s.width>=1&&s.width<=16384&&Number.isInteger(s.height)&&s.height>=1&&s.height<=16384&&Number.isFinite(s.fps)&&s.fps>=1&&s.fps<=240&&Number.isInteger(s.duration)&&s.duration>=1&&s.duration<=100000;
}
export function initialScenes(settings:SceneSettings=sceneDefaults):SceneList {return {items:[{...settings,id:'s1'}],active:'s1',next:2}}
export const activeScene=(list:SceneList)=>list.items.find(x=>x.id===list.active)!;
export function addScene(list:SceneList,settings:SceneSettings):SceneList {if(!validScene(settings))return list;const id='s'+list.next;return {items:[...list.items,{...settings,name:settings.name.trim(),id}],active:id,next:list.next+1}}
export function updateScene(list:SceneList,id:string,settings:SceneSettings):SceneList {if(!validScene(settings)||!list.items.some(x=>x.id===id))return list;return {...list,items:list.items.map(x=>x.id===id?{...settings,name:settings.name.trim(),id}:x)}}
export function selectScene(list:SceneList,id:string):SceneList {return list.items.some(x=>x.id===id)?{...list,active:id}:list}
export function duplicateScene(list:SceneList,id:string):SceneList {const source=list.items.find(x=>x.id===id);return source?addScene(list,{...source,name:source.name.slice(0,72)+' copia'}):list}
export function removeScene(list:SceneList,id:string):SceneList {const index=list.items.findIndex(x=>x.id===id);if(index<0||list.items.length<=1)return list;const items=list.items.filter(x=>x.id!==id);return {...list,items,active:list.active===id?items[Math.min(index,items.length-1)].id:list.active}}
export function moveScene(list:SceneList,id:string,delta:number):SceneList {const items=[...list.items],i=items.findIndex(x=>x.id===id),j=i+delta;if(i<0||!Number.isInteger(delta)||j<0||j>=items.length||j===i)return list;items.splice(j,0,...items.splice(i,1));return {...list,items}}
