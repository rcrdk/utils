import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'

import { SignOutButton } from '@/components/auth/sign-out-button'

const signOutAction = vi.hoisted(() => vi.fn())
const clearQueryCache = vi.hoisted(() => vi.fn())

vi.mock('@/app/_actions/auth', () => ({ signOutAction }))
vi.mock('@/lib/tanstack-query/clear-query-cache', () => ({ clearQueryCache }))

it('should clear the query cache before signing out', async () => {
	render(<SignOutButton>Sign out</SignOutButton>)

	fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))

	await waitFor(() => {
		expect(signOutAction).toHaveBeenCalledTimes(1)
	})
	expect(clearQueryCache).toHaveBeenCalledBefore(signOutAction)
})
