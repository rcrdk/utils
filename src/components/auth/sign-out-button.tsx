'use client'

import type { ReactNode } from 'react'

import { signOutAction } from '@/app/_actions/auth'
import { clearQueryCache } from '@/lib/tanstack-query/clear-query-cache'

interface SignOutButtonProps {
	children: ReactNode
	className?: string
}

const clearCacheAndSignOut = async () => {
	await clearQueryCache()
	await signOutAction()
}

export function SignOutButton({ children, className }: Readonly<SignOutButtonProps>) {
	return (
		<form action={clearCacheAndSignOut}>
			<button type="submit" className={className}>
				{children}
			</button>
		</form>
	)
}
