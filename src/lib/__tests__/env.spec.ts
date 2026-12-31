import { afterEach, describe, expect, it, vi } from 'vitest'

const importEnv = async (nodeEnv: 'development' | 'production') => {
	vi.resetModules()
	vi.stubGlobal('window', undefined)
	vi.stubEnv('SKIP_ENV_VALIDATION', '')
	vi.stubEnv('NODE_ENV', nodeEnv)
	vi.stubEnv('AUTH_SECRET', '')

	return import('@/lib/env')
}

describe('Env', () => {
	afterEach(() => {
		vi.unstubAllEnvs()
		vi.unstubAllGlobals()
		vi.restoreAllMocks()
	})

	it('should reject a production start without "AUTH_SECRET"', async () => {
		vi.spyOn(console, 'error').mockImplementation(() => undefined)

		await expect(importEnv('production')).rejects.toThrow('Invalid environment variables')
	})

	it('should accept development without "AUTH_SECRET"', async () => {
		const { env } = await importEnv('development')

		expect(env.AUTH_SECRET).toBeUndefined()
	})
})
