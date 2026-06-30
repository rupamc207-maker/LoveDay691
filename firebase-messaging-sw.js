// firebase-messaging-sw.js
// This file lets push notifications arrive even when the app/browser tab is fully closed.
// Keep it in the SAME FOLDER as index.html — do not rename or move it.
//
// Setup reminder: paste the same Firebase config used in index.html below,
// and make sure you've generated a "Web Push certificate" (VAPID key) in
// Firebase console → Project settings → Cloud Messaging, and pasted that
// key into the VAPID_KEY constant inside index.html.

importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyD62vx-6ci3luJqD7y7Fwl3avZmLKqO0RA",
  authDomain: "loveday69-431d0.firebaseapp.com",
  databaseURL: "https://loveday69-431d0-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "loveday69-431d0",
  storageBucket: "loveday69-431d0.firebasestorage.app",
  messagingSenderId: "773411458452",
  appId: "1:773411458452:web:c77352bdd209942da51381"
});

const messaging = firebase.messaging();

// Shows the system notification when a push arrives while the app is closed/backgrounded
messaging.onBackgroundMessage((payload) => {
  const data = payload.notification || {};
  const title = data.title || 'Rupam & Rishika 💕';
  const options = {
    body: data.body || '',
    icon: 'icon.png',
    badge: 'icon.png'
  };
  self.registration.showNotification(title, options);
});

// Tapping the notification brings the app to the foreground
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window' }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes('index.html') && 'focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow('./index.html');
    })
  );
});
