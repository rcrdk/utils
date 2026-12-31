import { useCallback, useEffect, useRef, useState } from 'react'

import type { IndexedDBStoresNames } from '@/config/indexeddb'
import { openDatabase, promisifyRequest } from '@/lib/indexeddb'
import { reportError } from '@/lib/sentry/report-error'

export const useIndexedDB = () => {
	const [isDatabaseReady, setIsDatabaseReady] = useState(false)

	const dbRef = useRef<IDBDatabase | null>(null)
	const initializationRef = useRef<Promise<void> | null>(null)
	const isMountedRef = useRef(false)

	const initializeDB = useCallback(async () => {
		if (dbRef.current) return

		if (initializationRef.current) {
			await initializationRef.current
			return
		}

		const handleClose = () => {
			dbRef.current = null
			setIsDatabaseReady(false)
		}

		const initialize = async () => {
			try {
				const db = await openDatabase({ onClose: handleClose })

				if (!isMountedRef.current) {
					db.close()
					return
				}

				dbRef.current = db
				setIsDatabaseReady(true)
			} catch (error) {
				reportError({ error, message: 'Failed to open IndexedDB database' })
			}
		}

		initializationRef.current = initialize()
		await initializationRef.current
		initializationRef.current = null
	}, [])

	useEffect(() => {
		isMountedRef.current = true
		void initializeDB()

		return () => {
			isMountedRef.current = false
			dbRef.current?.close()
			dbRef.current = null
		}
	}, [initializeDB])

	const getStore = (storeName: IndexedDBStoresNames, mode: IDBTransactionMode = 'readonly') => {
		if (!dbRef.current) throw new Error('Database not ready')
		return dbRef.current.transaction(storeName, mode).objectStore(storeName)
	}

	const add = async <T>(
		storeName: IndexedDBStoresNames,
		value: T,
		key?: IDBValidKey,
	): Promise<IDBValidKey | undefined> => {
		await initializeDB()
		const store = getStore(storeName, 'readwrite')
		return promisifyRequest(store.add(value, key))
	}

	const put = async <T>(
		storeName: IndexedDBStoresNames,
		value: T,
		key?: IDBValidKey,
	): Promise<IDBValidKey | undefined> => {
		await initializeDB()
		const store = getStore(storeName, 'readwrite')
		return promisifyRequest(store.put(value, key))
	}

	const upsert = async <T>(
		storeName: IndexedDBStoresNames,
		value: T,
		key?: IDBValidKey,
	): Promise<IDBValidKey | undefined> => {
		try {
			return await add(storeName, value, key)
		} catch (error) {
			if (!(error instanceof DOMException) || error.name !== 'ConstraintError') throw error
			return put(storeName, value, key)
		}
	}

	const getItem = async <T>(storeName: IndexedDBStoresNames, key: IDBValidKey): Promise<T | undefined> => {
		await initializeDB()
		const store = getStore(storeName)
		return promisifyRequest(store.get(key))
	}

	const getAll = async <T>(storeName: IndexedDBStoresNames): Promise<T[]> => {
		await initializeDB()
		const store = getStore(storeName)
		return promisifyRequest(store.getAll())
	}

	const deleteItem = async (storeName: IndexedDBStoresNames, key: IDBValidKey): Promise<void> => {
		await initializeDB()
		const store = getStore(storeName, 'readwrite')
		return promisifyRequest(store.delete(key))
	}

	const deleteMany = async (storeName: IndexedDBStoresNames, keys: IDBValidKey[]): Promise<void> => {
		if (keys.length === 0) return Promise.resolve()

		await initializeDB()
		const store = getStore(storeName, 'readwrite')
		await Promise.all(keys.map((key) => promisifyRequest(store.delete(key))))
		return undefined
	}

	return {
		db: { add, put, upsert, getItem, getAll, deleteItem, deleteMany },
		isDatabaseReady,
	}
}
