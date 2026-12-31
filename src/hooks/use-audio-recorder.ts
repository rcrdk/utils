import { useCallback, useEffect, useRef, useState } from 'react'

import { MICROPHONE_ERROR_MESSAGES as ERROR_MESSAGES, RECORD_BUTTON_ARIA_LABELS } from '@/constants/ui/audio-recorder'
import { reportError } from '@/lib/sentry/report-error'

const SEND_RECORDING_DELAY = 50
const DISCARD_RECORDING_DELAY = 50
const RECORDING_MIME_TYPE = 'audio/webm'

interface UseAudioRecorderProps {
	isTranscribing?: boolean
	onTranscription?: (blob: Blob) => unknown
	onError?: (error: string) => void
	onStartRecording?: VoidFunction
	onStopRecording?: VoidFunction
}

type StopRecordingParams = {
	cancelled: boolean
}

const getRecordButtonAriaLabel = (isTranscribing: boolean, isRecording: boolean) => {
	if (isTranscribing) return RECORD_BUTTON_ARIA_LABELS.SENDING
	if (isRecording) return RECORD_BUTTON_ARIA_LABELS.STOP_AND_SEND
	return RECORD_BUTTON_ARIA_LABELS.RECORD
}

const getOpenErrorMessage = (error: unknown) => {
	const isPermissionDenied = error instanceof DOMException && error.name === 'NotAllowedError'

	return isPermissionDenied ? ERROR_MESSAGES.PERMISSION_DENIED : ERROR_MESSAGES.INITIALIZATION
}

const isMicrophoneSupported = () => typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices)

const stopStream = (stream: MediaStream) => stream.getTracks().forEach((track) => track.stop())

const createRecorder = async () => {
	const stream = await navigator.mediaDevices.getUserMedia({ audio: true })

	try {
		return new MediaRecorder(stream, { mimeType: RECORDING_MIME_TYPE })
	} catch (error) {
		stopStream(stream)
		throw error
	}
}

const closeRecorder = (recorder: MediaRecorder) => {
	try {
		if (recorder.state !== 'inactive') recorder.stop()
	} finally {
		stopStream(recorder.stream)
	}
}

export const useAudioRecorder = ({
	isTranscribing = false,
	onTranscription,
	onError,
	onStartRecording,
	onStopRecording,
}: UseAudioRecorderProps) => {
	const [isRecording, setIsRecording] = useState(false)
	const recordButtonLabel = getRecordButtonAriaLabel(isTranscribing, isRecording)

	const mediaRecorder = useRef<MediaRecorder | null>(null)
	const isOpeningRef = useRef(false)
	const isMountedRef = useRef(false)
	const stopTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
	const recordButtonRef = useRef<HTMLButtonElement>(null)

	const openRecorder = useCallback(async () => {
		isOpeningRef.current = true

		try {
			return await createRecorder()
		} catch (error) {
			if (isMountedRef.current) onError?.(getOpenErrorMessage(error))
			return null
		} finally {
			isOpeningRef.current = false
		}
	}, [onError])

	const startRecording = useCallback(async () => {
		if (isOpeningRef.current || mediaRecorder.current) return

		if (!isMicrophoneSupported()) {
			onError?.(ERROR_MESSAGES.DEVICE_NOT_COMPATIBLE)
			return
		}

		const recorder = await openRecorder()
		if (!recorder) return

		if (!isMountedRef.current) {
			closeRecorder(recorder)
			return
		}

		try {
			recorder.start()
		} catch {
			closeRecorder(recorder)
			onError?.(ERROR_MESSAGES.START)
			return
		}

		mediaRecorder.current = recorder
		setIsRecording(true)
		onStartRecording?.()
	}, [onError, onStartRecording, openRecorder])

	const sendRecording = useCallback(
		async (recording: Blob) => {
			if (recording.size === 0) return

			try {
				await onTranscription?.(new Blob([recording], { type: RECORDING_MIME_TYPE }))
			} catch (error) {
				reportError({ error, message: 'Failed to handle the recorded audio' })
			}
		},
		[onTranscription],
	)

	const stopRecording = useCallback(
		({ cancelled }: Readonly<StopRecordingParams>) => {
			const recorder = mediaRecorder.current
			if (!recorder) return

			mediaRecorder.current = null
			setIsRecording(false)
			onStopRecording?.()

			if (!cancelled) recorder.ondataavailable = (event) => void sendRecording(event.data)
			closeRecorder(recorder)
		},
		[onStopRecording, sendRecording],
	)

	const scheduleStop = useCallback(
		({ cancelled }: Readonly<StopRecordingParams>) => {
			if (stopTimeoutRef.current) clearTimeout(stopTimeoutRef.current)

			const delay = cancelled ? DISCARD_RECORDING_DELAY : SEND_RECORDING_DELAY
			stopTimeoutRef.current = setTimeout(() => stopRecording({ cancelled }), delay)
		},
		[stopRecording],
	)

	const onDiscardRecording = useCallback(() => scheduleStop({ cancelled: true }), [scheduleStop])

	const onRecordButtonClick = useCallback(async () => {
		if (isRecording) scheduleStop({ cancelled: false })
		else await startRecording()
	}, [isRecording, scheduleStop, startRecording])

	useEffect(() => {
		isMountedRef.current = true

		return () => {
			isMountedRef.current = false
			if (stopTimeoutRef.current) clearTimeout(stopTimeoutRef.current)
			if (mediaRecorder.current) closeRecorder(mediaRecorder.current)
			mediaRecorder.current = null
		}
	}, [])

	return { isRecording, recordButtonLabel, recordButtonRef, onDiscardRecording, onRecordButtonClick }
}
