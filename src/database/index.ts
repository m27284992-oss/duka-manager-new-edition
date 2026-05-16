import { Database } from '@nozbe/watermelondb';
import LokiJSAdapter from '@nozbe/watermelondb/adapters/lokijs';

import { schema } from './schema';
import { Inventory, Sale, Employee } from './models';

// Initialize LokiJS adapter
const adapter = new LokiJSAdapter({
  schema,
  // (Optional) Database name
  dbName: 'DdukaManagerDB',
  // (Recommended) If you use WatermelonDB on web, you should use useWebWorker: true for performance
  useWebWorker: false, // Set to true if you have a web worker set up
  useIncrementalIndexedDB: true,
  // (Optional) Multi-tab support
  // onQuotaExceededError: (error) => { ... },
  // onSetUpError: (error) => { ... },
  // extraLokiOptions: { ... },
});

// Database instance
export const database = new Database({
  adapter,
  modelClasses: [Inventory, Sale, Employee],
});
