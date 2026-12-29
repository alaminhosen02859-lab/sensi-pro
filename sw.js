// Shows the companion's messages as notifications
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const store = () => caches.open('sp-push');
self.addEventListener('message', e => {
  if (e.data && e.data.server) e.waitUntil(store().then(c => c.put('server', new Response(JSON.stringify(e.data)))));
});
self.addEventListener('push', e => e.waitUntil((async () => {
  const open = await clients.matchAll({ type: 'window' });
  if (open.some(c => c.visibilityState === 'visible')) return;
  let q = [], t = 0, name = 'Mim';
  try {
    const cfg = await (await (await store()).match('server')).json();
    name = cfg.name || name;
    const sub = await self.registration.pushManager.getSubscription();
    const r = await (await fetch(cfg.server + '/pull', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) })).json();
    q = r.q; t = r.t;
  } catch (_) {}
  if (!q.length) q = ['নতুন মেসেজ 🙂'];
  const k = q.length - 1;
  await self.registration.showNotification(name, { body: q[k], icon: 'icon-192.png', badge: 'icon-192.png', tag: 'sp-' + t + '-' + k, vibrate: [120, 60, 120] });
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus() : clients.openWindow('./')));
});
