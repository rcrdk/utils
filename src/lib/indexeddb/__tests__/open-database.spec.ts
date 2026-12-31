import { IDBFactory } from 'fake-indexeddb'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { INDEXED_DB_CONFIG } from '@/config/indexeddb'
import { openDatabase, promisifyRequest } from '@/lib/indexeddb'

const { DB_NAME, DB_VERSION } = INDEXED_DB_CONFIG
const OLD_VERSION = DB_VERSION - 1

const openOldDatabase = async () => {
	const request = indexedDB.open(DB_NAME, OLD_VERSION)

	request.onupgradeneeded = () => {
		request.result.createObjectStore('chat-messages', { keyPath: 'id', autoIncrement: true }).put({ id: 1 })
		request.result.createObjectStore('react-query', { keyPath: 'key' }).put({ key: 'old-cache' })
	}

	return promisifyRequest(request)
}

const getAllFrom = (db: IDBDatabase, storeName: string) =>
	promisifyRequest(db.transaction(storeName).objectStore(storeName).getAll())

describe('OpenDatabase', () => {
	beforeEach(() => {
		vi.stubGlobal('indexedDB', new IDBFactory())
	})

	afterEach(() => {
		vi.unstubAllGlobals()
	})

	it('should create every configured store', async () => {
		const db = await openDatabase()

		expect(Array.from(db.objectStoreNames)).toEqual(['chat-messages', 'react-query'])
	})

	it('should keep user data and clear disposable stores on upgrade', async () => {
		const oldDb = await openOldDatabase()
		oldDb.close()

		const db = await openDatabase()

		await expect(getAllFrom(db, 'chat-messages')).resolves.toEqual([{ id: 1 }])
		await expect(getAllFrom(db, 'react-query')).resolves.toEqual([])
	})

	it('should reject when a connection to an older version stays open', async () => {
		const oldDb = await openOldDatabase()

		await expect(openDatabase()).rejects.toThrow('blocked by another tab')

		oldDb.close()
	})

	it('should close the connection and call "onClose" when a newer version opens', async () => {
		const onClose = vi.fn()
		await openDatabase({ onClose })

		const newerDb = await promisifyRequest(indexedDB.open(DB_NAME, DB_VERSION + 1))

		expect(newerDb.version).toBe(DB_VERSION + 1)
		expect(onClose).toHaveBeenCalledTimes(1)
	})
})
