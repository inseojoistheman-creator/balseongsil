// 화면은 새 것이 우선, 3.5초 안에 안 오면 저장해 둔 것을 쓴다. 피아노 소리는 한 번 받으면 다시 받지 않는다
const PAGE='bal-v10', SND='bal-s1', FONT='bal-f1', KEEP=[PAGE,SND,FONT];
const CORE=['./','./index.html','./manifest.json','./icon-180.png','./icon-512.png'], PIANO=['A1','Ds2','A2','Ds3','A3','Ds4','A4','Ds5','A5'].map(n=>'./s/'+n+'.mp3');
self.addEventListener('install',e=>{ e.waitUntil((async()=>{ const c=await caches.open(PAGE); await Promise.all(CORE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{}))); await self.skipWaiting(); })()); });
// 같은 주소에 다른 앱도 산다. 이 앱의 옛 저장분만 지운다
self.addEventListener('activate',e=>{ e.waitUntil((async()=>{ for(const k of await caches.keys()) if(k.startsWith('bal-')&&!KEEP.includes(k)) await caches.delete(k); await self.clients.claim(); const c=await caches.open(SND); for(const u of PIANO) if(!await c.match(u)) await c.add(u).catch(()=>{}); })()); });
const first=async(name,req)=>{ const c=await caches.open(name), h=await c.match(req); if(h) return h; const r=await fetch(req); if(r&&(r.ok||r.type==='opaque')) c.put(req,r.clone()); return r; };
self.addEventListener('fetch',e=>{ const q=e.request; if(q.method!=='GET') return; const u=new URL(q.url);
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.host)){ e.respondWith(first(FONT,q).catch(()=>Response.error())); return; }
  if(u.origin!==location.origin||!u.pathname.startsWith(new URL('./',location).pathname)) return;
  if(/\/s\/[^/]+\.mp3$/.test(u.pathname)){ e.respondWith(first(SND,q)); return; }
  e.respondWith((async()=>{ const c=await caches.open(PAGE), key=q.mode==='navigate'?'./index.html':q; const net=fetch(q).then(r=>{ if(r&&r.ok) c.put(key,r.clone()); return r; }); try{ return await Promise.race([net,new Promise((_,n)=>setTimeout(n,3500,'느림'))]); }catch(x){ const h=await c.match(key,{ignoreSearch:true}); if(h){ net.catch(()=>{}); return h; } return net; } })()); });
