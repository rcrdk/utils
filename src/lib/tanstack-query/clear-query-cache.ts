import { queryClient } from '@/lib/tanstack-query'
import { removeClient } from '@/lib/tanstack-query/persister-methods'

export const clearQueryCache = async () => {
	queryClient.clear()
	await removeClient()
}
