'use client'

import { type ReactNode } from 'react'
import { IsRestoringProvider, QueryClientProvider } from '@tanstack/react-query'

import { useQueryClientRestore } from '@/hooks/use-query-client-restore'
import { queryClient } from '@/lib/tanstack-query'

interface TanstackQueryProviderProps {
	children: ReactNode
}

export function TanstackQueryProvider({ children }: Readonly<TanstackQueryProviderProps>) {
	const isRestoring = useQueryClientRestore()

	return (
		<QueryClientProvider client={queryClient}>
			<IsRestoringProvider value={isRestoring}>{children}</IsRestoringProvider>
		</QueryClientProvider>
	)
}
