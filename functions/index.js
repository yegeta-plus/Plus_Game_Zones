const { timingSafeEqual } = require('node:crypto');
const { initializeApp, getApps } = require('firebase-admin/app');
const { FieldValue, getFirestore } = require('firebase-admin/firestore');
const { defineSecret } = require('firebase-functions/params');
const { onRequest } = require('firebase-functions/v2/https');
const { validateDailySummary } = require('./dailySummary');

const firestoreDatabaseId = 'ai-studio-pluszonefinancee-81b56110-6dcb-4d53-93e5-bd5cf2918283';
const app = getApps().length ? getApps()[0] : initializeApp();
const db = getFirestore(app, firestoreDatabaseId);
const apiToken = defineSecret('GAME_COUNTER_DAILY_SUMMARY_TOKEN');

function hasValidToken(header, expectedToken) {
  if (typeof header !== 'string' || !expectedToken) return false;
  const prefix = 'Bearer ';
  if (!header.startsWith(prefix)) return false;
  const supplied = Buffer.from(header.slice(prefix.length));
  const expected = Buffer.from(expectedToken);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

exports.submitGameCounterDailySummary = onRequest(
  { region: 'us-central1', secrets: [apiToken], maxInstances: 2 },
  async (req, res) => {
    if (req.method === 'GET') {
      return res.status(200).json({ status: 'ok', service: 'PlusZone Game Counter Summary' });
    }
    if (req.method !== 'POST') {
      res.set('Allow', 'GET, POST');
      return res.status(405).json({ error: 'Method not allowed.' });
    }
    if (!hasValidToken(req.get('Authorization'), apiToken.value())) {
      return res.status(401).json({ error: 'Unauthorized.' });
    }

    const validationError = validateDailySummary(req.body);
    if (validationError) return res.status(400).json({ error: validationError });

    try {
      const { dateKey, ...summary } = req.body;
      await db.collection('game_counter_daily_summaries').doc(dateKey).set({
        ...summary,
        dateKey,
        receivedAt: FieldValue.serverTimestamp()
      });
      return res.status(200).json({ status: 'stored', dateKey });
    } catch (error) {
      console.error('Failed to store Game Counter daily summary:', error);
      return res.status(500).json({ error: 'Could not store daily summary.' });
    }
  }
);
