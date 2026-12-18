import {createServer} from 'node:http';
import {readFile, stat} from 'node:fs/promises';
import {extname, resolve, sep} from 'node:path';

const root = resolve(process.argv[3] || 'dist');
const port = Number(process.argv[2] || 4173);
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.xml':'application/xml','.txt':'text/plain; charset=utf-8'};
createServer(async (req,res) => {
  try {
    const url = new URL(req.url,'http://127.0.0.1');
    const path = resolve(root,'.'+decodeURIComponent(url.pathname));
    if (path !== root && !path.startsWith(root+sep)) throw new Error('Invalid path');
    const isDirectory = (await stat(path)).isDirectory();
    if (isDirectory && !url.pathname.endsWith('/')) {
      res.writeHead(308,{location:url.pathname+'/'+url.search}).end();
      return;
    }
    const file = isDirectory ? resolve(path,'index.html') : path;
    const bytes = await readFile(file);
    res.writeHead(200,{'content-type':mime[extname(file)] || 'application/octet-stream','x-content-type-options':'nosniff'}).end(bytes);
  } catch {
    const body = await readFile(resolve(root,'404.html')).catch(()=>Buffer.from('404'));
    res.writeHead(404,{'content-type':mime['.html']}).end(body);
  }
}).listen(port,'127.0.0.1',()=>console.log('Preview at http://127.0.0.1:'+port));
