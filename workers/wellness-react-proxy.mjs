const ORIGIN="https://raw.githubusercontent.com/ChangeGrowsInc/changegrowsmeditation/wellness-built-site";
const TYPES={html:"text/html; charset=utf-8",js:"application/javascript; charset=utf-8",css:"text/css; charset=utf-8",jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",svg:"image/svg+xml",webp:"image/webp",mp3:"audio/mpeg",json:"application/json; charset=utf-8",ico:"image/x-icon"};
export default {async fetch(request,env){
const u=new URL(request.url),path=u.pathname;
if(path.startsWith("/api/")||path==="/client.js"||path==="/styles.css")return env.BACKEND.fetch(request);
if(!["GET","HEAD"].includes(request.method))return new Response("Method not allowed",{status:405});
let asset=path;if(asset==="/"||(!asset.includes(".")&&!asset.startsWith("/assets/")&&!asset.startsWith("/media/")))asset="/index.html";
if(!/^\/(index\.html|assets\/[a-zA-Z0-9._-]+|media\/[a-zA-Z0-9_./-]+)$/.test(asset)||asset.includes(".."))return new Response("Not found",{status:404});
const forward=new Headers();if(request.headers.has("Range"))forward.set("Range",request.headers.get("Range"));
const upstream=await fetch(ORIGIN+asset+(asset==="/index.html"?"?release=wellness-google-account-20261214":""),{headers:forward,cf:{cacheEverything:true,cacheTtl:asset==="/index.html"?60:86400}});
if(!upstream.ok)return new Response("Site asset unavailable",{status:upstream.status});
const h=new Headers();
h.set("Content-Type",TYPES[asset.split(".").pop().toLowerCase()]||"application/octet-stream");
h.set("Cache-Control",asset==="/index.html"?"public, max-age=60":asset.startsWith("/assets/")?"public, max-age=31536000, immutable":"public, max-age=3600");
h.set("X-Content-Type-Options","nosniff");h.set("Referrer-Policy","strict-origin-when-cross-origin");
for(const name of ["ETag","Last-Modified","Content-Range","Accept-Ranges","Content-Length"])if(upstream.headers.has(name))h.set(name,upstream.headers.get(name));
return new Response(request.method==="HEAD"?null:upstream.body,{status:upstream.status,headers:h});
}}