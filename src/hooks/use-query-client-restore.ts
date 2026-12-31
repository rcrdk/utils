import { useEffect, useState } from 'react'
import { persistQueryClient } from '@tanstack/query-persist-client-core'
import { defaultShouldDehydrateQuery, type Query } from '@tanstack/react-query'

import { REACT_QUERY_CONFIG } from '@/config/tanstack-query'
import { env } from '@/lib/env'
import { reportError } from '@/lib/sentry/report-error'
import { queryClient } from '@/lib/tanstack-query'
import { createQueryClientPersister } from '@/lib/tanstack-query/persister'

type StartQueryClientPersistenceParams = {
	onRestored: VoidFunction
}

const skipCacheRestore = env.NEXT_PUBLIC_SKIP_CACHE_RESTORE === 'true'

const hasIndexedDB = () => Boolean(window.indexedDB)

const shouldDehydrateQuery = (query: Query) =>
	query.meta?.persist === false ? false : defaultShouldDehydrateQuery(query)

const startQueryClientPersistence = ({ onRestored }: Readonly<StartQueryClientPersistenceParams>) => {
	if (!hasIndexedDB()) {
		onRestored()
		return
	}

	const persister = createQueryClientPersister()

	const [unsubscribe, restorePromise] = persistQueryClient({
		queryClient,
		persister,
		maxAge: REACT_QUERY_CONFIG.gcTime,
		dehydrateOptions: { shouldDehydrateQuery },
	})

	const restoreQueryClient = async () => {
		try {
			await restorePromise
		} catch (error) {
			reportError({ error, message: 'Failed to restore Tanstack Query client' })
		} finally {
			onRestored()
		}
	}

	void restoreQueryClient()

	return unsubscribe
}

export const useQueryClientRestore = () => {
	const [isRestoring, setIsRestoring] = useState(!skipCacheRestore)

	useEffect(() => {
		if (skipCacheRestore) return

		return startQueryClientPersistence({ onRestored: () => setIsRestoring(false) })
	}, [])

	return isRestoring
}
