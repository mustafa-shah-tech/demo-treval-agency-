import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
import {extname,join} from 'node:path';

const root='dist/demo-treval-agency-';
async function files(folder) {
  const entries=await readdir(folder,{withFileTypes:true});
  return (await Promise.all(entries.map(entry=>entry.isDirectory()?files(join(folder,entry.name)):join(folder,entry.name)))).flat();
}
const maximum={'.js':250*1024,'.css':120*1024};
const totals={'.js':0,'.css':0};
let html=0;
const sitemap=await readFile(join(root,'sitemap.xml'),'utf8');
assert.equal((sitemap.match(/<loc>/g) || []).length,12);
assert.ok(!sitemap.includes('/admin/'));
for (const file of await files(root)) {
  const type=extname(file);
  if (type in totals) totals[type]+=(await stat(file)).size;
  if (type!=='.html') continue;
  html++;
  const page=await readFile(file,'utf8');
  assert.ok(Buffer.byteLength(page)<=100*1024,file+' HTML budget');
  assert.match(page,/<meta name="robots" content="noindex,nofollow,noarchive">/,file);
  assert.match(page,/Content-Security-Policy/);
  assert.equal((page.match(/<h1[ >]/g)||[]).length,1,file);
  const privateOrError=/[\\/]admin[\\/]|404\.html$/.test(file);
  if (!privateOrError) assert.match(page,/rel="canonical".*property="og:image"/);
  if (privateOrError) assert.doesNotMatch(page,/rel="canonical"/);
  for (const match of page.matchAll(/(?:href|src|srcset)="(\/demo-treval-agency-\/[^"#?]*)/g)) {
    const path=match[1].endsWith('/') ? match[1]+'index.html' : match[1];
    const result=await stat(join('dist',path));
    assert.ok(result.isFile(),path);
  }
}
assert.equal(html,23);
for (const [type,total] of Object.entries(totals)) assert.ok(total<=maximum[type],type+' output exceeds budget');
const hero=(await stat(join(root,'media/istanbul.webp'))).size;
assert.ok(hero<=250*1024);
console.log({html,jsBytes:totals['.js'],cssBytes:totals['.css'],heroBytes:hero});
