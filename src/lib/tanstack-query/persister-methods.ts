import type { PersistedClient } from '@tanstack/query-persist-client-core'

import { REACT_QUERY_CACHE_KEY } from '@/config/tanstack-query'
import { openDatabase, promisifyRequest } from '@/lib/indexeddb'
import { reportError } from '@/lib/sentry/report-error'

const STORE_NAME = 'react-query'

type PersistedEntry = {
	key: string
	value: PersistedClient
}

type RunOnStoreParams<T> = {
	mode: IDBTransactionMode
	operation: (store: IDBObjectStore) => IDBRequest<T>
}

const runOnStore = async <T>({ mode, operation }: Readonly<RunOnStoreParams<T>>): Promise<T> => {
	const db = await openDatabase()

	try {
		const store = db.transaction(STORE_NAME, mode).objectStore(STORE_NAME)
		return await promisifyRequest(operation(store))
	} finally {
		db.close()
	}
}

export const persistClient = async (client: PersistedClient) => {
	try {
		await runOnStore({
			mode: 'readwrite',
			operation: (store) => store.put({ key: REACT_QUERY_CACHE_KEY, value: client }),
		})
	} catch (error) {
		reportError({ error, message: 'Failed to persist Tanstack Query client' })
	}
}

export const restoreClient = async (): Promise<PersistedClient | undefined> => {
	try {
		const entry = await runOnStore<PersistedEntry | undefined>({
			mode: 'readonly',
			operation: (store) => store.get(REACT_QUERY_CACHE_KEY),
		})

		return entry?.value
	} catch (error) {
		reportError({ error, message: 'Failed to restore Tanstack Query client' })
	}
}

export const removeClient = async () => {
	try {
		await runOnStore({ mode: 'readwrite', operation: (store) => store.delete(REACT_QUERY_CACHE_KEY) })
	} catch (error) {
		reportError({ error, message: 'Failed to remove Tanstack Query client' })
	}
}
