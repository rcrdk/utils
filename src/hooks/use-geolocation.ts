import { useCallback, useRef, useState } from 'react'

import { reportError } from '@/lib/sentry/report-error'

const FAILURE_MESSAGE = 'Failed to retrieve location'
const NOT_SUPPORTED_MESSAGE = 'Geolocation is not supported'

type Coordinates = {
	lat: string
	lng: string
}

export const useGeolocation = () => {
	const [location, setLocation] = useState<Coordinates | null>(null)
	const [error, setError] = useState<string | null>(null)
	const [isRequestingLocation, setIsRequestingLocation] = useState(false)
	const hasRequestedRef = useRef(false)

	const onRequestLocation = useCallback(() => {
		const isSupported = typeof window !== 'undefined' && 'geolocation' in navigator

		if (!isSupported) {
			setError(NOT_SUPPORTED_MESSAGE)
			reportError({ error: NOT_SUPPORTED_MESSAGE, message: FAILURE_MESSAGE })
			return
		}

		if (hasRequestedRef.current) return
		hasRequestedRef.current = true

		setError(null)
		setIsRequestingLocation(true)

		navigator.geolocation.getCurrentPosition(
			(position) => {
				const { latitude, longitude } = position.coords
				setLocation({ lat: String(latitude), lng: String(longitude) })
				setIsRequestingLocation(false)
			},
			(geoError) => {
				const errorMessage = geoError.message || FAILURE_MESSAGE

				hasRequestedRef.current = false
				setError(errorMessage)
				reportError({ error: errorMessage, message: FAILURE_MESSAGE })
				setIsRequestingLocation(false)
			},
		)
	}, [])

	return {
		location,
		error,
		isRequestingLocation,
		onRequestLocation,
	}
}
