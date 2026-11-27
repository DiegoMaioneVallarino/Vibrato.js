// Offline unit tests for the pure UI preference model. No package installation.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {test} from 'node:test';
const require=createRequire(import.meta.url);
const ts=require('../tools/typescript/typescript.cjs');
const source=fs.readFileSync(new URL('../apps/editor/src/stores/session.ts',import.meta.url),'utf8');
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {defaultLayout,normalizeLayout,measureLayout,toggleDock,openTab,closeTab,reorderTab,loadLayout,saveLayout,GUTTER}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
test('invalid preferences and duplicate/unknown tabs are sanitized',()=>{
 assert.deepEqual(normalizeLayout(null),defaultLayout());
 const l=normalizeLayout({sizes:{left:-30,right:Infinity,bottom:99999},tabs:{right:['library','library','unknown'],bottom:[]},active:{right:'unknown'}});
 assert.equal(l.sizes.left,null);assert.equal(l.sizes.right,null);assert.equal(l.sizes.bottom,10000);assert.deepEqual(l.tabs.right,['library']);assert.equal(l.active.right,'library');assert.equal(l.active.bottom,null);assert.equal(l.collapsed.bottom,true);
});
test('collapse and restore preserve preferred sizes',()=>{
 let l=defaultLayout();l.sizes.left=410;let a=toggleDock(l,'left');assert.equal(measureLayout(a,1600,800).left,36);a=toggleDock(a,'left');assert.equal(a.sizes.left,410);assert.equal(measureLayout(a,1600,800).left,410);
});
test('reorder, close last tab, reopen and reject foreign tab',()=>{
 let l=defaultLayout();l=reorderTab(l,'bottom','history','timeline');assert.deepEqual(l.tabs.bottom,['history','timeline','sheet']);assert.equal(l.active.bottom,'timeline');l=closeTab(l,'right','properties');assert.equal(l.active.right,'library');l=closeTab(l,'right','library');assert.equal(l.collapsed.right,true);assert.equal(l.active.right,null);l=toggleDock(l,'right');assert.equal(l.active.right,'properties');assert.equal(l.collapsed.right,false);assert.equal(openTab(l,'right','history'),l);
});
test('viewport constraints preserve center with large stored widths',()=>{
 const l=defaultLayout();l.sizes={left:620,right:600,bottom:700};
 for(const [w,h] of [[1902,900],[1630,750],[1422,720],[1348,600],[1006,520]]){const m=measureLayout(l,w,h);assert.ok(w-m.left-m.right-2*GUTTER>=320);assert.ok(h-m.bottom-GUTTER>=Math.min(260,Math.round(h*.45)));assert.ok(m.left>=m.leftMin&&m.left<=m.leftMax);assert.ok(m.right>=m.rightMin&&m.right<=m.rightMax)}
 assert.deepEqual(l.sizes,{left:620,right:600,bottom:700});const m=measureLayout(l,1600,800,true);assert.equal(m.left+m.right+m.bottom,0);
});
test('storage round-trip and blocked storage fallback',()=>{
 const map=new Map();Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)}});const l=defaultLayout();l.sizes.right=400;l.collapsed.left=true;assert.equal(saveLayout(l),true);assert.deepEqual(loadLayout(),l);Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw new Error('blocked')}});assert.deepEqual(loadLayout(),defaultLayout());assert.equal(saveLayout(l),false);
});
