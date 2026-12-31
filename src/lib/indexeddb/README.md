# IndexedDB

Opens the database defined in `@/config/indexeddb`. Used by `useIndexedDB` and by the TanStack Query cache.

## Index

| File                   | Export             | Description                                           |
| ---------------------- | ------------------ | ----------------------------------------------------- |
| `open-database.ts`     | `openDatabase`     | Opens the database and creates or upgrades its stores |
| `promisify-request.ts` | `promisifyRequest` | Turns an `IDBRequest` into a promise                  |

## Usage

```typescript
import { openDatabase, promisifyRequest } from '@/lib/indexeddb'

const db = await openDatabase({ onClose: () => setIsReady(false) })
const messages = await promisifyRequest(db.transaction('chat-messages').objectStore('chat-messages').getAll())
db.close()
```

## Several tabs

- When a newer tab upgrades the database, older tabs close their connection and call `onClose`. They need a reload to use the database again.
- `openDatabase` rejects when another tab does not close its connection. It never waits without a limit.
