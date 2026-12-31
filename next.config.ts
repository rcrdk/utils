import type { NextConfig } from 'next'
import { withSentryConfig } from '@sentry/nextjs/config'

import { env } from './src/lib/env'

const isCi = ['1', 'true'].includes(env.CI ?? '')

const isDevelopment = env.NODE_ENV === 'development'

const contentSecurityPolicy = [
	"default-src 'self'",
	`script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ''}`,
	"style-src 'self' 'unsafe-inline'",
	"img-src 'self' blob: data:",
	"media-src 'self' blob:",
	"font-src 'self'",
	"object-src 'none'",
	"base-uri 'self'",
	// The sign-in form redirects to Google.
	"form-action 'self' https://accounts.google.com",
	"frame-ancestors 'none'",
].join('; ')

const nextConfig: NextConfig = {
	reactStrictMode: true,
	reactCompiler: true,
	experimental: {
		serverActions: {
			// Room for a few minutes of recorded audio. The default is 1 MB.
			bodySizeLimit: '4mb',
		},
	},
	async headers() {
		return [
			{
				source: '/(.*)',
				headers: [
					{
						key: 'X-Content-Type-Options',
						value: 'nosniff',
					},
					{
						key: 'X-Frame-Options',
						value: 'DENY',
					},
					{
						key: 'Referrer-Policy',
						value: 'strict-origin-when-cross-origin',
					},
					{
						key: 'X-DNS-Prefetch-Control',
						value: 'on',
					},
					{
						key: 'Content-Security-Policy',
						value: contentSecurityPolicy,
					},
					{
						key: 'Cross-Origin-Opener-Policy',
						value: 'same-origin-allow-popups',
					},
				],
			},
		]
	},
}

export default withSentryConfig(nextConfig, {
	org: env.SENTRY_ORG,
	project: env.SENTRY_PROJECT,
	silent: !isCi,
	widenClientFileUpload: true,
	webpack: {
		treeshake: {
			removeDebugLogging: true,
		},
	},
	tunnelRoute: '/monitoring',
})
