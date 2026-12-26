// Network-only: never persist private wellness records or authentication data.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.mode !== 'navigate' || event.request.method !== 'GET' ||
      url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  event.respondWith(fetch(event.request).catch(() => new Response(
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Self Love</title><body style="font-family:system-ui;text-align:center;padding:3rem"><h1>Connection needed</h1><p>Reconnect to the internet and reopen the app.</p><a href="/">Try again</a></body></html>',
    {headers:{'Content-Type':'text/html; charset=utf-8'},status:503}
  )));
});
