# Game Counter daily summaries

The `submitGameCounterDailySummary` HTTPS function accepts only validated daily aggregates and writes them to the existing named Firestore database at `game_counter_daily_summaries/{YYYYMMDD}`. The Android app sends its aggregate at 10:30 PM `Africa/Addis_Ababa`; WorkManager retries when connectivity returns.

The function runtime is Node.js 24.

## Deploy

1. Confirm the Firebase project has the named Firestore database and Cloud Functions billing enabled, then install the Firebase CLI and authenticate to `arctic-history-nsjh2`.
2. From the repository root, set a strong random API token as a Firebase secret:

   ```sh
   firebase functions:secrets:set GAME_COUNTER_DAILY_SUMMARY_TOKEN --project arctic-history-nsjh2
   ```

3. Deploy the function and Firestore rules:

   ```sh
   firebase deploy --only functions:submitGameCounterDailySummary,firestore:rules --project arctic-history-nsjh2
   ```

4. In Game Counter, set the ERP URL to `https://us-central1-arctic-history-nsjh2.cloudfunctions.net` and enter the same token in **Runtime API Token**.

The token is a shared app credential and can be extracted from a modified APK. Keep it restricted to this summary-ingest endpoint and rotate it if the APK is distributed beyond trusted devices. Firestore writes use the function's server identity; the APK never receives Admin credentials.
