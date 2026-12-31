import { useQuery } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { TanstackQueryProvider } from '@/components/providers/tanstack-query'

const useQueryClientRestore = vi.hoisted(() => vi.fn())
const queryFn = vi.hoisted(() => vi.fn())

vi.mock('@/hooks/use-query-client-restore', () => ({ useQueryClientRestore }))

function Profile() {
	const { data = 'loading' } = useQuery({ queryKey: ['profile'], queryFn })

	return <p>{data}</p>
}

const profilePage = (
	<TanstackQueryProvider>
		<Profile />
	</TanstackQueryProvider>
)

describe('TanstackQueryProvider component', () => {
	beforeEach(() => {
		queryFn.mockReset().mockResolvedValue('John Doe')
	})

	it('should render the children on the server while the cache is not restored', () => {
		useQueryClientRestore.mockReturnValue(true)

		expect(renderToString(profilePage)).toBe('<p>loading</p>')
	})

	it('should hold the queries until the cache is restored', async () => {
		useQueryClientRestore.mockReturnValue(true)
		const { rerender } = render(profilePage)

		expect(queryFn).not.toHaveBeenCalled()

		useQueryClientRestore.mockReturnValue(false)
		rerender(
			<TanstackQueryProvider>
				<Profile />
			</TanstackQueryProvider>,
		)

		expect(await screen.findByText('John Doe')).toBeInTheDocument()
	})
})
