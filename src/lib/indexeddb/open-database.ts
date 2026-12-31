import { INDEXED_DB_CONFIG } from '@/config/indexeddb'

type OpenDatabaseParams = {
	onClose?: VoidFunction
}

const { DB_NAME, DB_VERSION, STORES } = INDEXED_DB_CONFIG

const upgradeStores = (db: IDBDatabase) => {
	for (const { name, options, isDisposable } of STORES) {
		if (isDisposable && db.objectStoreNames.contains(name)) db.deleteObjectStore(name)
		if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, options)
	}
}

export const openDatabase = ({ onClose }: Readonly<OpenDatabaseParams> = {}): Promise<IDBDatabase> =>
	new Promise((resolve, reject) => {
		const request = indexedDB.open(DB_NAME, DB_VERSION)

		request.onupgradeneeded = () => upgradeStores(request.result)

		// Another tab still holds an older version. Fail instead of waiting for it without a time limit.
		request.onblocked = () => {
			request.onsuccess = () => request.result.close()
			reject(new Error('IndexedDB upgrade is blocked by another tab'))
		}

		request.onerror = () => reject(request.error)

		request.onsuccess = () => {
			const db = request.result

			// Lets a newer tab upgrade the database.
			db.onversionchange = () => {
				db.close()
				onClose?.()
			}

			resolve(db)
		}
	})
