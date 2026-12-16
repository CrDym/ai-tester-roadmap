import { readdirSync, writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const files = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((x) => x.isFile() && x.name !== "sw.js")
  .map((x) => "./" + (x.parentPath + "/" + x.name).slice(5));
const hash = createHash("sha256");
for (const f of files) hash.update(readFileSync("dist/" + f));
writeFileSync(
  "dist/sw.js",
  `
const prefix="tester-"+self.registration.scope+"-",name=prefix+"${hash.digest("hex").slice(0, 16)}"
const assets=${JSON.stringify([...files, "./"])}
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(assets))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==name).map(k=>caches.delete(k)))).then(()=>clients.claim())))
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&assets.some(a=>new URL(a,self.registration.scope).href===e.request.url.split('#')[0]))e.respondWith(caches.open(name).then(c=>c.match(e.request,{ignoreVary:true})).then(res=>res||fetch(e.request)))})
`,
);
