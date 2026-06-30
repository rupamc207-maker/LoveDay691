// functions/index.js
//
// This is the missing piece that makes push notifications actually arrive when
// the app is fully closed on the OTHER person's phone. The app itself (index.html)
// can only RECEIVE pushes when closed — something has to SEND them, and that has
// to run on a server. This Cloud Function is that server piece.
//
// ── HOW TO DEPLOY THIS (one-time, roughly 10 minutes) ──
// 1. Install the Firebase CLI on your computer:  npm install -g firebase-tools
// 2. In a terminal:  firebase login
// 3. In an empty folder:  firebase init functions
//    - choose "Use an existing project" → pick your project (loveday69-431d0)
//    - choose JavaScript
// 4. Replace the generated functions/index.js with this file's contents.
// 5. Deploy:  firebase deploy --only functions
// 6. Your Firebase project needs to be on the "Blaze" (pay-as-you-go) plan to deploy
//    functions — but the free monthly quota is generous and a 2-person app like this
//    will almost certainly stay completely free.
//
// What it does: whenever a new love message, sweet nothing, note, or reaction is
// added to the database, it looks up the recipient's saved push token(s) and sends
// them a real push notification, even if their phone/app is completely closed.

const { initializeApp } = require('firebase-admin/app');
const { getMessaging } = require('firebase-admin/messaging');
const { getDatabase } = require('firebase-admin/database');
const { onValueCreated } = require('firebase-functions/v2/database');

initializeApp();

async function sendPushTo(personCode, title, body) {
  const db = getDatabase();
  const tokensSnap = await db.ref(`rupam-rishika/push-tokens/${personCode}`).get();
  if (!tokensSnap.exists()) return;
  const tokens = Object.keys(tokensSnap.val());
  if (!tokens.length) return;
  await getMessaging().sendEachForMulticast({
    tokens,
    notification: { title, body }
  });
}

function nameToCode(name) {
  return name === 'Rupam' ? 'R' : name === 'Rishika' ? 'Ri' : null;
}

// Love messages
exports.onLoveMessage = onValueCreated('/rupam-rishika/cm/{id}', async (event) => {
  const m = event.data.val();
  const toCode = nameToCode(m.to);
  if (toCode) await sendPushTo(toCode, `💌 ${m.who} sent you a message`, m.text);
});

// Sweet nothings
exports.onSweetNothing = onValueCreated('/rupam-rishika/sw/{id}', async (event) => {
  const s = event.data.val();
  const toCode = nameToCode(s.who === 'Rupam' ? 'Rishika' : 'Rupam');
  if (toCode) await sendPushTo(toCode, `🌹 ${s.who} sent something sweet`, s.text);
});

// Notes
exports.onNote = onValueCreated('/rupam-rishika/sn/{id}', async (event) => {
  const n = event.data.val();
  const toCode = n.who === 'R' ? 'Ri' : 'R';
  await sendPushTo(toCode, `💬 ${n.whoName} left you a note`, n.text);
});

// Feelings / reactions
exports.onReaction = onValueCreated('/rupam-rishika/rl/{id}', async (event) => {
  const r = event.data.val();
  const toCode = nameToCode(r.to);
  if (toCode) await sendPushTo(toCode, `${r.emoji} ${r.who} sent you a feeling`, r.label);
});

// Chat messages (text, photo, voice)
exports.onChatMessage = onValueCreated('/rupam-rishika/chat/{id}', async (event) => {
  const m = event.data.val();
  const toCode = nameToCode(m.to);
  if (!toCode) return;
  const title = m.type === 'photo' ? `📷 ${m.who} sent a photo`
    : m.type === 'voice' ? `🎙️ ${m.who} sent a voice message`
    : `💬 ${m.who}`;
  const body = m.type === 'text' ? m.text : (m.type === 'photo' ? 'Photo' : 'Voice message');
  await sendPushTo(toCode, title, body);
});
