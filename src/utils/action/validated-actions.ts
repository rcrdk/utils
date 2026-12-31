import { redirect, unstable_rethrow } from 'next/navigation'
import { z } from 'zod'

import { AUTH_CONFIG } from '@/config/auth'
import { getSessionUser } from '@/lib/auth/get-session-user'
import { reportError } from '@/lib/sentry/report-error'
import type { User } from '@/types/auth/user'

type FieldErrors<TValues> = Partial<Record<keyof TValues, string[]>>

type ActionSuccess<TOutput> = { success: true; data: TOutput }
type ActionFailure = { success: false; error: 'UNAUTHORIZED' | 'UNEXPECTED' }
type ActionValidationFailure<TValues> = { success: false; error: 'VALIDATION'; fieldErrors: FieldErrors<TValues> }

export type ActionResult<TOutput> = ActionSuccess<TOutput> | ActionFailure
export type ValidatedActionResult<TOutput, TValues> = ActionResult<TOutput> | ActionValidationFailure<TValues>

type AuthenticatedActionOptions = {
	disableRedirectOnError?: boolean
}

export const actionWithUser =
	<TOutput>(action: (user: User) => Promise<TOutput>, options?: Readonly<AuthenticatedActionOptions>) =>
	async (): Promise<ActionResult<TOutput>> => {
		const { disableRedirectOnError = false } = options ?? {}

		try {
			const user = await getSessionUser()

			if (!user && disableRedirectOnError) return { success: false, error: 'UNAUTHORIZED' }
			if (!user) redirect(AUTH_CONFIG.LOGIN_PATH)

			const data = await action(user)

			return { success: true, data }
		} catch (error) {
			// Next.js uses errors for "redirect" and "notFound". They must pass through.
			unstable_rethrow(error)
			reportError({ error })

			return { success: false, error: 'UNEXPECTED' }
		}
	}

export const validatedActionWithUser =
	<TInput extends z.ZodRawShape, TOutput>(
		schema: z.ZodObject<TInput>,
		action: (data: z.infer<z.ZodObject<TInput>>, user: User) => Promise<TOutput>,
		options?: Readonly<AuthenticatedActionOptions>,
	) =>
	async (
		values: z.infer<z.ZodObject<TInput>>,
	): Promise<ValidatedActionResult<TOutput, z.infer<z.ZodObject<TInput>>>> => {
		type Values = z.infer<z.ZodObject<TInput>>

		const validateAndRun = actionWithUser(
			async (user): Promise<ActionSuccess<TOutput> | ActionValidationFailure<Values>> => {
				const validation = await schema.safeParseAsync(values)

				if (!validation.success) {
					const { fieldErrors } = z.flattenError(validation.error)
					return { success: false, error: 'VALIDATION', fieldErrors: fieldErrors as FieldErrors<Values> }
				}

				const data = await action(validation.data, user)

				return { success: true, data }
			},
			options,
		)

		const result = await validateAndRun()

		return result.success ? result.data : result
	}
