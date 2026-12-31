import 'fake-indexeddb/auto'

import { persistQueryClient } from '@tanstack/query-persist-client-core'
import { expect, it, vi } from 'vitest'

import { queryClient } from '@/lib/tanstack-query'
import { clearQueryCache } from '@/lib/tanstack-query/clear-query-cache'
import { createQueryClientPersister } from '@/lib/tanstack-query/persister'
import { restoreClient } from '@/lib/tanstack-query/persister-methods'

it('should remove the previous user data from memory and from the saved cache', async () => {
	const [unsubscribe, restorePromise] = persistQueryClient({ queryClient, persister: createQueryClientPersister() })
	await restorePromise

	queryClient.setQueryData(['profile'], { email: 'first@example.com' })
	queryClient.setQueryData(['orders'], [{ id: 1 }])
	await vi.waitFor(async () => {
		const savedClient = await restoreClient()
		expect(savedClient?.clientState.queries).toHaveLength(2)
	})

	await clearQueryCache()

	const savedClient = await restoreClient()

	expect(queryClient.getQueryData(['profile'])).toBeUndefined()
	expect(savedClient?.clientState.queries ?? []).toEqual([])
	unsubscribe()
})
