import { notFound } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'

import { AUTH_CONFIG } from '@/config/auth'
import type { User } from '@/types/auth/user'
import { actionWithUser, validatedActionWithUser } from '@/utils/action/validated-actions'

const getSessionUser = vi.hoisted(() => vi.fn<() => Promise<User | null>>())
const reportError = vi.hoisted(() => vi.fn())

vi.mock('@/lib/auth/get-session-user', () => ({ getSessionUser }))
vi.mock('@/lib/sentry/report-error', () => ({ reportError }))

const mockUser: User = {
	id: '1',
	name: 'John Doe',
	email: 'john.doe@example.com',
}

const taskSchema = z.object({
	title: z.string(),
})

const loginRedirect = { digest: expect.stringContaining(`;${AUTH_CONFIG.LOGIN_PATH};`) }

beforeEach(() => {
	reportError.mockReset()
	getSessionUser.mockReset()
	getSessionUser.mockResolvedValue(mockUser)
})

describe('ActionWithUser', () => {
	it('should return the action data for an authenticated user', async () => {
		const loadProfile = actionWithUser(async (user) => user.email)

		await expect(loadProfile()).resolves.toEqual({ success: true, data: 'john.doe@example.com' })
	})

	it('should redirect to login when the user is not authenticated', async () => {
		getSessionUser.mockResolvedValue(null)
		const action = vi.fn()

		await expect(actionWithUser(action)()).rejects.toMatchObject(loginRedirect)
		expect(action).not.toHaveBeenCalled()
	})

	it('should return "UNAUTHORIZED" when "disableRedirectOnError" is true', async () => {
		getSessionUser.mockResolvedValue(null)
		const action = vi.fn()

		const result = await actionWithUser(action, { disableRedirectOnError: true })()

		expect(result).toEqual({ success: false, error: 'UNAUTHORIZED' })
		expect(action).not.toHaveBeenCalled()
	})

	it('should report the error and return "UNEXPECTED" when the action rejects', async () => {
		const error = new Error('load failed')
		const loadProfile = actionWithUser(async () => Promise.reject(error))

		await expect(loadProfile()).resolves.toEqual({ success: false, error: 'UNEXPECTED' })
		expect(reportError).toHaveBeenCalledExactlyOnceWith({ error })
	})

	it('should report the error and return "UNEXPECTED" when the session cannot be read', async () => {
		const error = new Error('session failed')
		getSessionUser.mockRejectedValue(error)
		const action = vi.fn()

		await expect(actionWithUser(action)()).resolves.toEqual({ success: false, error: 'UNEXPECTED' })
		expect(reportError).toHaveBeenCalledExactlyOnceWith({ error })
		expect(action).not.toHaveBeenCalled()
	})

	it('should let Next.js errors such as "notFound" pass through', async () => {
		const loadProfile = actionWithUser(async () => notFound())

		await expect(loadProfile()).rejects.toMatchObject({ digest: expect.stringContaining('404') })
		expect(reportError).not.toHaveBeenCalled()
	})
})

describe('ValidatedActionWithUser', () => {
	it('should return the action data when input is valid', async () => {
		const saveTask = validatedActionWithUser(taskSchema, async (data, user) => ({
			title: data.title,
			userId: user.id,
		}))

		const result = await saveTask({ title: 'Follow up' })

		expect(result).toEqual({ success: true, data: { title: 'Follow up', userId: '1' } })
	})

	it.each([
		['a field', taskSchema, { title: 123 }, 'title'],
		['a nested field', z.object({ meta: z.object({ priority: z.number() }) }), { meta: { priority: 'high' } }, 'meta'],
	] as const)('should return "fieldErrors" when %s is invalid', async (_label, schema, values, field) => {
		const action = vi.fn()

		const result = await validatedActionWithUser(schema as z.ZodObject, action)(values)

		expect(result).toEqual({
			success: false,
			error: 'VALIDATION',
			fieldErrors: { [field]: [expect.any(String)] },
		})
		expect(action).not.toHaveBeenCalled()
	})

	it('should check the session before the input', async () => {
		getSessionUser.mockResolvedValue(null)
		const saveTask = validatedActionWithUser(taskSchema, async (data) => data.title)

		await expect(saveTask({ title: 123 } as never)).rejects.toMatchObject(loginRedirect)
	})

	it('should return "UNAUTHORIZED" when "disableRedirectOnError" is true', async () => {
		getSessionUser.mockResolvedValue(null)
		const saveTask = validatedActionWithUser(taskSchema, async (data) => data.title, { disableRedirectOnError: true })

		await expect(saveTask({ title: 'Follow up' })).resolves.toEqual({ success: false, error: 'UNAUTHORIZED' })
	})

	it('should report the error and return "UNEXPECTED" when the action rejects', async () => {
		const error = new Error('save failed')
		const saveTask = validatedActionWithUser(taskSchema, async () => Promise.reject(error))

		await expect(saveTask({ title: 'Follow up' })).resolves.toEqual({ success: false, error: 'UNEXPECTED' })
		expect(reportError).toHaveBeenCalledExactlyOnceWith({ error })
	})

	it('should strip unknown fields before calling the action', async () => {
		const saveTask = validatedActionWithUser(taskSchema, async (data) => data)

		const result = await saveTask({ title: 'Follow up', extra: 'ignored' } as never)

		expect(result).toEqual({ success: true, data: { title: 'Follow up' } })
	})
})
