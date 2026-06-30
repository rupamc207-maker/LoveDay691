# Rupam & Rishika 💕

A personal PWA with real-time messages, sweet nothings, notes, and push notifications via Firebase.

## Repo structure

```
.
├── index.html                  # the app itself
├── manifest.json                # PWA manifest (icons, name, theme)
├── firebase-messaging-sw.js     # service worker — MUST stay in the root, next to index.html
├── firebase.json                # hosting + functions config
├── database.rules.json          # Realtime Database security rules
└── functions/
    ├── index.js                 # Cloud Function: sends push notifications on new DB entries
    └── package.json             # dependencies for the function
```

Note: `index.html`, `manifest.json`, and `firebase-messaging-sw.js` must stay together in the
same root folder — `index.html` loads them by relative path. `functions/index.js` is a separate
backend piece that only runs on Firebase's servers, not in the browser.

You'll also need an `icon.png` (512x512) in the root for the manifest and notifications to show
an icon — it wasn't included in the uploaded files, so add your own before deploying.

## Chat tab

The app now has a "Chat" tab (the first tab, like a WhatsApp/Instagram-style thread) alongside
the original "Messages" tab. It supports:

- Scrolling message bubbles aligned left/right by sender, grouped under date dividers
- Read receipts (single grey tick = sent, double blue tick = seen)
- A live typing indicator (animated dots) when the other person is typing
- Photos (under ~1.5MB, same limit as the Gallery tab) — tap to view full-size
- Voice messages, recorded directly in-browser

Messages sync through the same Firebase Realtime Database as the rest of the app, under a new
`chat` node, and a new Cloud Function (`onChatMessage` in `functions/index.js`) sends a push
notification for new chat messages, same as the other features.

## Deploying

1. Install the Firebase CLI: `npm install -g firebase-tools`
2. Log in: `firebase login`
3. From this folder: `firebase use --add` and select your project (`loveday69-431d0`)
4. Install function dependencies: `cd functions && npm install && cd ..`
5. Make sure your Firebase project is on the **Blaze** (pay-as-you-go) plan — required for Cloud
   Functions, though a 2-person app like this will stay well within the free quota.
6. Deploy everything: `firebase deploy`

   Or deploy pieces separately:
   - `firebase deploy --only hosting`
   - `firebase deploy --only functions`
   - `firebase deploy --only database`

## Push notifications setup

In the Firebase console, go to Project settings → Cloud Messaging, generate a **Web Push
certificate** (VAPID key), and paste it into the `VAPID_KEY` constant inside `index.html`.

## A note on the Firebase config

The Firebase config values in `firebase-messaging-sw.js` and `index.html` (API key, project ID,
etc.) identify your project — they aren't secret credentials the way an API secret key is, and
Google's docs confirm it's normal for these to be public in client-side code. Access to your data
is actually controlled by your Realtime Database security rules (`database.rules.json`), not by
hiding this config. Still, if you'd rather not have your project ID/database URL visible in a
public repo, keep this repository private on GitHub.
