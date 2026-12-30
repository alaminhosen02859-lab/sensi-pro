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
  let d = {};
  try { d = e.data.json(); } catch (_) {}
  await self.registration.showNotification(d.name || 'Mim', { body: d.body || 'নতুন মেসেজ 🙂', icon: 'mim-icon.png', badge: 'mim-badge.png', timestamp: d.t || Date.now(), tag: 'sp-chat', renotify: true, vibrate: [120, 60, 120], actions: [{ action: 'reply', title: '💬 রিপ্লাই দাও' }] });
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus() : clients.openWindow('./')));
});
