self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { title: 'Powiadomienie', body: event.data ? event.data.text() : '' };
  }

  const summary = payload.summary;
  const title = payload.title || (summary ? 'Transfer plików zakończony' : 'Nowe powiadomienie');
  const body = summary
    ? `Sukcesy: ${summary.items.filter((item) => item.status === 'success').length}/${summary.items.length}`
    : payload.body || 'Sprawdź aplikację OneDrive ↔ Google Drive.';

  const options = {
    body,
    data: payload
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow('/'));
});
