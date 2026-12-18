import {cp, mkdir, rm, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {escape, pages, publicTemplates} from './public.mjs';

const canonical = new URL('https://mustafa-shah-tech.github.io/demo-treval-agency-/');
const base = process.env.SITE_BASE || canonical.pathname;
if (!/^\/(?:[a-zA-Z0-9-]+\/)*$/.test(base)) throw new Error('SITE_BASE must be an absolute path ending with /');
const dist = new URL('../dist/', import.meta.url);
const target = new URL('.' + base, dist);
await rm(dist, {recursive:true, force:true});
await mkdir(target, {recursive:true});
for (const directory of ['assets','media']) {
  await cp(new URL('../src/' + directory, import.meta.url), new URL(directory, target), {recursive:true});
}
const {globalLayout} = publicTemplates(base);
const policy = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'";
function frame(title, description, route, body, admin = false, noCanonical = false) {
  const address = new URL(route ? route + '/' : '', canonical).href;
  const brand = 'Demo Travel Agency';
  const fullTitle = title + ' | ' + brand;
  const structured = JSON.stringify({'@context':'https://schema.org','@type':'WebSite',name:brand,url:canonical.href,description:'An illustrative flight quotation website using fictional records.'});
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="referrer" content="no-referrer"><meta name="robots" content="noindex,nofollow,noarchive"><meta name="theme-color" content="#081C2C"><title>${escape(fullTitle)}</title><meta name="description" content="${escape(description)}"><link rel="icon" href="${base}media/mark.svg" type="image/svg+xml"><link rel="stylesheet" href="${base}assets/site.css">${admin ? `<link rel="stylesheet" href="${base}assets/admin.css">` : ''}${!noCanonical ? `<link rel="canonical" href="${address}"><meta property="og:type" content="website"><meta property="og:site_name" content="${brand}"><meta property="og:title" content="${escape(fullTitle)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${address}"><meta property="og:image" content="${new URL('media/preview.jpg',canonical)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Passenger airliner above sunlit clouds and mountains"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(fullTitle)}"><meta name="twitter:description" content="${escape(description)}"><meta name="twitter:image" content="${new URL('media/preview.jpg',canonical)}"><meta name="twitter:image:alt" content="Passenger airliner above sunlit clouds and mountains">${route ? '' : `<script type="application/ld+json">${structured}</script>`}` : ''}<script type="module" src="${base}assets/${admin ? 'admin' : 'public'}.js"></script></head><body data-base="${base}"${admin ? ' class="admin-body"' : ''}>${body}</body></html>`;
}
const out = name => new URL(name, target);
async function publish(file, html) {
  const destination = out(file);
  await mkdir(new URL('.',destination), {recursive:true});
  await writeFile(destination,html);
}
for (const [route,[title,description]] of Object.entries(pages)) {
  await publish(route === '404' ? '404.html' : join(route,'index.html').replaceAll('\\','/'), frame(title,description,route,globalLayout(route),false,route==='404'));
}
const modules = {
  '':'Overview', inquiries:'Inquiries', customers:'Customers', bookings:'Bookings', destinations:'Destinations',
  offers:'Offers', testimonials:'Testimonials', content:'Website content', settings:'Settings', login:'Enter sample workspace'
};
for (const [module,label] of Object.entries(modules)) {
  const route = 'admin/' + (module ? module + '/' : '');
  await publish(route+'index.html', frame(label+' · Workspace','Fictional, browser-local travel operations workspace.',route,`<a class="skip" href="#workspace">Skip to workspace</a><div id="admin" data-module="${module}" aria-busy="true"><main id="workspace" class="initial"><h1>${label}</h1><p role="status">Opening the sample workspace…</p><noscript><p>JavaScript is required for the browser-local workspace.</p></noscript></main></div><dialog id="record-dialog" aria-labelledby="dialog-title"></dialog><dialog id="confirm-dialog" aria-labelledby="confirm-title"></dialog><div class="toast" role="status" aria-live="polite" hidden></div>`,true,true));
}
await publish('robots.txt','# Demo pages expose noindex so crawlers can observe the directive.\nUser-agent: *\nDisallow:\n');
const inventory = Object.keys(pages).filter(route=>route!=='404').map(route=>`  <url><loc>${new URL(route ? route+'/' : '',canonical)}</loc></url>`).join('\n');
await publish('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<!-- Route inventory for validation. Do not submit while this demonstration is noindex. -->\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${inventory}\n</urlset>\n`);
await writeFile(new URL('.nojekyll',dist),'');
if (base !== '/') await cp(out('404.html'),new URL('404.html',dist));
console.log(`Built ${Object.keys(pages).length} public and ${Object.keys(modules).length} workspace routes at ${base}`);
