import fs from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const pkgUrl=new URL('package.json',root), htmlUrl=new URL('index.html',root);
const pkg=JSON.parse(await fs.readFile(pkgUrl,'utf8'));
const html=await fs.readFile(htmlUrl,'utf8');
if(!html.includes('<!-- OFFLINE_START -->')) {console.log('Vite ya configurado.');process.exit(0);}
await fs.copyFile(pkgUrl,new URL('package.offline.bak.json',root));
await fs.copyFile(htmlUrl,new URL('index.offline.bak.html',root));
pkg.scripts={dev:'vite',build:'vite build',preview:'vite preview',typecheck:'tsc --noEmit'};
pkg.dependencies={react:'^19.0.0','react-dom':'^19.0.0'};
pkg.devDependencies={vite:'^7.2.2',typescript:'^5.9.3','@types/react':'^19.0.0','@types/react-dom':'^19.0.0'};
await fs.writeFile(pkgUrl,JSON.stringify(pkg,null,2)+'\n');
await fs.writeFile(htmlUrl,html.replace(/\s*<!-- OFFLINE_START -->[\s\S]*?<!-- OFFLINE_END -->/,''));
console.log('Configurado para Vite real. Ahora requiere npm install. Los archivos originales tienen respaldo.');
