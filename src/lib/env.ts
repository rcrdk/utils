import { createEnv } from '@t3-oss/env-nextjs'
import { z } from 'zod'

const requiredInProduction = (schema: z.ZodString) =>
	process.env.NODE_ENV === 'production' ? schema : schema.optional()

export const env = createEnv({
	server: {
		AUTH_SECRET: requiredInProduction(z.string().min(1)),
		AUTH_GOOGLE_ID: requiredInProduction(z.string().min(1)),
		AUTH_GOOGLE_SECRET: requiredInProduction(z.string().min(1)),
		CI: z.string().optional(),
		SENTRY_ORG: z.string().optional(),
		SENTRY_PROJECT: z.string().optional(),
		SENTRY_AUTH_TOKEN: z.string().optional(),
	},
	client: {
		NEXT_PUBLIC_SKIP_CACHE_RESTORE: z.enum(['true', 'false']).optional(),
		NEXT_PUBLIC_SENTRY_DSN: z.string().url().optional(),
		NEXT_PUBLIC_SENTRY_ENVIRONMENT: z.enum(['development', 'test', 'production']).optional(),
	},
	shared: {
		NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
	},
	experimental__runtimeEnv: {
		NODE_ENV: process.env.NODE_ENV,
		NEXT_PUBLIC_SKIP_CACHE_RESTORE: process.env.NEXT_PUBLIC_SKIP_CACHE_RESTORE,
		NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
		NEXT_PUBLIC_SENTRY_ENVIRONMENT: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT,
	},
	emptyStringAsUndefined: true,
	skipValidation: !!process.env.SKIP_ENV_VALIDATION,
})

export const isProduction = env.NODE_ENV === 'production'
