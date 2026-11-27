// Offline unit tests for the pure UI preference model. No package installation.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {test} from 'node:test';
const require=createRequire(import.meta.url);
const ts=require('../tools/typescript/typescript.cjs');
const source=fs.readFileSync(new URL('../apps/editor/src/stores/session.ts',import.meta.url),'utf8');
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {defaultLayout,normalizeLayout,measureLayout,toggleDock,openTab,closeTab,reorderTab,loadLayout,saveLayout,GUTTER,initialScenes,sceneDefaults,validScene,activeScene,addScene,updateScene,selectScene,duplicateScene,removeScene,moveScene,initialHierarchy,treeRows,treeNode,treePath,treeLocked,treeVisible,selectTree,toggleTreeExpanded,enterTree,renameTree,toggleTreeFlag,toggleTreeSolo,canDropTree,dropTree,moveTree}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
test('invalid preferences and duplicate/unknown tabs are sanitized',()=>{
 assert.deepEqual(normalizeLayout(null),defaultLayout());
 const l=normalizeLayout({sizes:{left:-30,right:Infinity,bottom:99999},tabs:{right:['library','library','unknown'],bottom:[]},active:{right:'unknown'}});
 assert.equal(l.sizes.left,null);assert.equal(l.sizes.right,null);assert.equal(l.sizes.bottom,10000);assert.deepEqual(l.tabs.right,['library']);assert.equal(l.active.right,'library');assert.equal(l.active.bottom,null);assert.equal(l.collapsed.bottom,true);
});
test('collapse and restore preserve preferred sizes',()=>{
 let l=defaultLayout();l.sizes.left=410;let a=toggleDock(l,'left');assert.equal(measureLayout(a,1600,800).left,36);a=toggleDock(a,'left');assert.equal(a.sizes.left,410);assert.equal(measureLayout(a,1600,800).left,410);
});
test('reorder, close last tab, reopen and reject foreign tab',()=>{
 let l=defaultLayout();l=reorderTab(l,'bottom','history','timeline');assert.deepEqual(l.tabs.bottom,['history','timeline','sheet','diagnostics']);assert.equal(l.active.bottom,'timeline');l=closeTab(l,'right','properties');assert.equal(l.active.right,'library');l=closeTab(l,'right','library');l=closeTab(l,'right','scenes');l=closeTab(l,'right','outliner');assert.equal(l.collapsed.right,true);assert.equal(l.active.right,null);l=toggleDock(l,'right');assert.equal(l.active.right,'properties');assert.equal(l.collapsed.right,false);assert.equal(openTab(l,'right','history'),l);
});
test('viewport constraints preserve center with large stored widths',()=>{
 const l=defaultLayout();l.sizes={left:620,right:600,bottom:700};
 for(const [w,h] of [[1902,900],[1630,750],[1422,720],[1348,600],[1006,520]]){const m=measureLayout(l,w,h);assert.ok(w-m.left-m.right-2*GUTTER>=320);assert.ok(h-m.bottom-GUTTER>=Math.min(260,Math.round(h*.45)));assert.ok(m.left>=m.leftMin&&m.left<=m.leftMax);assert.ok(m.right>=m.rightMin&&m.right<=m.rightMax)}
 assert.deepEqual(l.sizes,{left:620,right:600,bottom:700});const m=measureLayout(l,1600,800,true);assert.equal(m.left+m.right+m.bottom,0);
});
test('storage round-trip and blocked storage fallback',()=>{
 const map=new Map();Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)}});const l=defaultLayout();l.sizes.right=400;l.collapsed.left=true;assert.equal(saveLayout(l),true);assert.deepEqual(loadLayout(),l);Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw new Error('blocked')}});assert.deepEqual(loadLayout(),defaultLayout());assert.equal(saveLayout(l),false);
});
test('new panel IDs can open from old saved layouts without discarding sizes',()=>{
 const old=normalizeLayout({sizes:{right:420},tabs:{right:['properties','library'],bottom:['timeline','history']},active:{right:'library',bottom:'history'}});const a=openTab(old,'right','scenes');const b=openTab(a,'bottom','diagnostics');assert.equal(b.sizes.right,420);assert.deepEqual(b.tabs.right,['properties','library','scenes']);assert.deepEqual(b.tabs.bottom,['timeline','history','diagnostics']);assert.equal(b.active.bottom,'diagnostics');assert.equal(normalizeLayout(b).active.right,'scenes');
});
test('mock scene creation, duplication, editing, ordering, removal preserve IDs and active scene',()=>{
 let a=initialScenes();const b=initialScenes();assert.equal(removeScene(a,'s1'),a);a=addScene(a,{...sceneDefaults,name:'Toma 2',fps:30});assert.equal(activeScene(a).id,'s2');a=duplicateScene(a,'s2');assert.equal(activeScene(a).id,'s3');a=moveScene(a,'s3',-1);assert.deepEqual(a.items.map(x=>x.id),['s1','s3','s2']);a=updateScene(a,'s3',{...activeScene(a),name:'Toma B',width:1080});assert.equal(activeScene(a).name,'Toma B');a=removeScene(a,'s3');assert.equal(a.active,'s2');a=selectScene(a,'s1');assert.equal(a.active,'s1');assert.equal(b.items.length,1);assert.equal(b.active,'s1');
});
test('invalid scene values and unknown IDs do not change the mock scene list',()=>{
 const a=initialScenes();for(const invalid of [{name:' '},{width:0},{width:1.5},{height:Infinity},{fps:0},{duration:0},{duration:1.5}]){const s={...sceneDefaults,...invalid};assert.equal(validScene(s),false);assert.equal(addScene(a,s),a);assert.equal(updateScene(a,'s1',s),a)}assert.equal(selectScene(a,'missing'),a);assert.equal(duplicateScene(a,'missing'),a);assert.equal(moveScene(a,'s1',1),a);
});

test('P03 filters find nested objects and retain ancestors',()=>{
 const h=initialHierarchy();const a=toggleTreeExpanded(h,'head');assert.ok(!treeRows(a).some(r=>r.node.id==='mouth'));assert.deepEqual(treeRows(a,'boca').map(r=>r.node.id),['character','person','head','mouth']);assert.equal(treeRows(a,'no existe').length,0);
});
test('P03 range and toggle selection, context and breadcrumb',()=>{
 let h=initialHierarchy();h=selectTree(h,'eye-l');h=selectTree(h,'mouth','range');assert.deepEqual(h.selected,['eye-l','eye-r','mouth']);h=selectTree(h,'eye-r','toggle');assert.deepEqual(h.selected,['eye-l','mouth']);h=enterTree(h,'head');assert.deepEqual(h.selected,[]);assert.deepEqual(treeRows(h).map(r=>r.node.id),['eye-l','eye-r','mouth']);assert.deepEqual(treePath(h,h.context).map(n=>n.id),['character','person','head']);assert.equal(enterTree(h,'mouth'),h);assert.equal(enterTree(h,null).context,null);
});
test('P03 rejects cycles, cross-kind invalid moves and locked sources',()=>{
 let h=initialHierarchy();assert.equal(canDropTree(h,'person','head','inside'),false);assert.equal(dropTree(h,'person','head','inside'),h);assert.equal(canDropTree(h,'background','head','inside'),false);assert.equal(canDropTree(h,'mouth','camera','before'),false);h=toggleTreeFlag(h,'head','locked');assert.equal(treeLocked(h,'mouth'),true);assert.equal(renameTree(h,'mouth','New'),h);assert.equal(dropTree(h,'mouth','arm','inside'),h);h=toggleTreeFlag(h,'head','locked');h=dropTree(h,'mouth','arm','inside');assert.equal(treeNode(h,'mouth').parent,'arm');assert.equal(h.nodes.length,initialHierarchy().nodes.length);h=moveTree(h,'mouth',-1);assert.deepEqual(h.nodes.filter(n=>n.parent==='arm').map(n=>n.id),['mouth','hand']);
});
test('P03 inherited visibility, solo and local fixtures',()=>{
 let h=initialHierarchy(),other=initialHierarchy();h=toggleTreeFlag(h,'person','visible');assert.equal(treeVisible(h,'hand'),false);h=toggleTreeFlag(h,'person','visible');assert.equal(treeVisible(h,'hand'),true);h=toggleTreeSolo(h,'character');assert.equal(treeVisible(h,'city'),false);assert.equal(treeVisible(h,'mouth'),true);h=renameTree(h,'mouth','Labios');assert.equal(treeNode(h,'mouth').name,'Labios');assert.equal(treeNode(other,'mouth').name,'Boca');assert.equal(renameTree(h,'mouth','  '),h);assert.equal(treeVisible(other,'city'),true);
});
test('P03 can reopen from old saved layout',()=>{
 const h=normalizeLayout({tabs:{right:['properties','scenes'],bottom:['timeline']},sizes:{right:395}});const a=openTab(h,'right','outliner');assert.equal(a.active.right,'outliner');assert.equal(a.sizes.right,395);assert.deepEqual(a.tabs.right,['properties','scenes','outliner']);
});
