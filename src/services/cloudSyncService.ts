import { synchronize } from '@nozbe/watermelondb/sync';
import { database } from '../database';

// Simulated Supabase/PostgreSQL backend endpoints
const SYNC_URL = 'https://api.stocksync.com/v1/sync';

export async function syncWithCloud() {
  // Check if internet is available
  if (!navigator.onLine) {
    console.log('No internet connection. Cloud sync skipped.');
    return;
  }

  await synchronize({
    database,
    pullChanges: async ({ lastPulledAt, schemaVersion, migration }) => {
      const url = `${SYNC_URL}?last_pulled_at=${lastPulledAt || 0}&schema_version=${schemaVersion}`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to pull changes from cloud');
      }

      const { changes, timestamp } = await response.json();
      return { changes, timestamp };
    },
    pushChanges: async ({ changes, lastPulledAt }) => {
      const response = await fetch(SYNC_URL, {
        method: 'POST',
        body: JSON.stringify({ changes, last_pulled_at: lastPulledAt }),
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) {
        throw new Error('Failed to push changes to cloud');
      }
    },
    migrationsEnabledAtVersion: 1,
  });
}

// Auto-sync listener for network status changes
window.addEventListener('online', () => {
  console.log('Back online! Triggering cloud sync...');
  syncWithCloud().catch(console.error);
});
