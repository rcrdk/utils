import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { MICROPHONE_ERROR_MESSAGES, RECORD_BUTTON_ARIA_LABELS } from '@/constants/ui/audio-recorder'
import { useAudioRecorder } from '@/hooks/use-audio-recorder'

const reportError = vi.hoisted(() => vi.fn())

vi.mock('@/lib/sentry/report-error', () => ({ reportError }))

const SEND_RECORDING_DELAY = 50

type MockMediaRecorderInstance = {
	state: string
	stream: MediaStream
	ondataavailable: ((event: { data: Blob }) => void) | null
	start: ReturnType<typeof vi.fn>
	stop: ReturnType<typeof vi.fn>
}

const createMockMediaRecorder = () => {
	const mockTrack = { stop: vi.fn() }
	const mockStream = { getTracks: () => [mockTrack] } as unknown as MediaStream
	const instances: MockMediaRecorderInstance[] = []

	const MockMediaRecorder = vi.fn(function MockMediaRecorder(this: MockMediaRecorderInstance) {
		this.state = 'inactive'
		this.stream = mockStream
		this.ondataavailable = null
		this.start = vi.fn(() => {
			this.state = 'recording'
		})
		this.stop = vi.fn(() => {
			this.state = 'inactive'
			this.ondataavailable?.({ data: new Blob(['audio'], { type: 'audio/webm' }) })
		})

		instances.push(this)
	}) as unknown as typeof MediaRecorder

	return { MockMediaRecorder, instances, mockStream, mockTrack }
}

const defaultOptions = {
	onTranscription: vi.fn(),
	onError: vi.fn(),
	onStartRecording: vi.fn(),
	onStopRecording: vi.fn(),
}

const renderRecorderHook = (options: Partial<typeof defaultOptions & { isTranscribing?: boolean }> = {}) =>
	renderHook(() =>
		useAudioRecorder({
			...defaultOptions,
			...options,
		}),
	)

describe('UseAudioRecorder', () => {
	let mediaRecorderMock: ReturnType<typeof createMockMediaRecorder>
	let getUserMedia: ReturnType<typeof vi.fn>

	beforeEach(() => {
		vi.useFakeTimers()
		mediaRecorderMock = createMockMediaRecorder()
		getUserMedia = vi.fn().mockResolvedValue(mediaRecorderMock.mockStream)

		vi.stubGlobal('MediaRecorder', mediaRecorderMock.MockMediaRecorder)
		Object.assign(navigator, { mediaDevices: { getUserMedia } })
	})

	afterEach(() => {
		vi.useRealTimers()
		vi.unstubAllGlobals()
	})

	it('should initialize with "isRecording" as false and default record label', () => {
		const { result } = renderRecorderHook()

		expect(result.current.isRecording).toBe(false)
		expect(result.current.recordButtonLabel).toBe(RECORD_BUTTON_ARIA_LABELS.RECORD)
	})

	it('should return "RECORD_BUTTON_ARIA_LABELS.SENDING" when "isTranscribing" is true', () => {
		const { result } = renderRecorderHook({ isTranscribing: true })

		expect(result.current.recordButtonLabel).toBe(RECORD_BUTTON_ARIA_LABELS.SENDING)
	})

	it('should call "onError" with "MICROPHONE_ERROR_MESSAGES.DEVICE_NOT_COMPATIBLE" when media devices are unavailable', async () => {
		Object.assign(navigator, { mediaDevices: undefined })
		const onError = vi.fn()

		const { result } = renderRecorderHook({ onError })

		await act(async () => {
			await result.current.onRecordButtonClick()
		})

		expect(onError).toHaveBeenCalledWith(MICROPHONE_ERROR_MESSAGES.DEVICE_NOT_COMPATIBLE)
		expect(result.current.isRecording).toBe(false)
	})

	it('should call "onError" with "MICROPHONE_ERROR_MESSAGES.PERMISSION_DENIED" when microphone permission is denied', async () => {
		getUserMedia.mockRejectedValue(new DOMException('denied', 'NotAllowedError'))
		const onError = vi.fn()

		const { result } = renderRecorderHook({ onError })

		await act(async () => {
			await result.current.onRecordButtonClick()
		})

		expect(onError).toHaveBeenCalledWith(MICROPHONE_ERROR_MESSAGES.PERMISSION_DENIED)
	})

	it('should start recording and update the record label when microphone access is granted', async () => {
		const onStartRecording = vi.fn()
		const { result } = renderRecorderHook({ onStartRecording })

		await act(async () => {
			await result.current.onRecordButtonClick()
		})

		expect(onStartRecording).toHaveBeenCalledTimes(1)
		expect(result.current.isRecording).toBe(true)
		expect(result.current.recordButtonLabel).toBe(RECORD_BUTTON_ARIA_LABELS.STOP_AND_SEND)
		expect(mediaRecorderMock.instances.at(0)?.start).toHaveBeenCalledTimes(1)
	})

	it('should send the recording blob to "onTranscription" when the record button is clicked twice', async () => {
		const onTranscription = vi.fn()
		const onStopRecording = vi.fn()
		const { result } = renderRecorderHook({ onTranscription, onStopRecording })

		await act(async () => {
			await result.current.onRecordButtonClick()
		})

		await act(async () => {
			await result.current.onRecordButtonClick()
		})

		await act(async () => {
			vi.advanceTimersByTime(SEND_RECORDING_DELAY)
		})

		expect(onStopRecording).toHaveBeenCalledTimes(1)
		expect(onTranscription).toHaveBeenCalledTimes(1)
		expect(onTranscription.mock.calls.at(0)?.at(0)).toBeInstanceOf(Blob)
		expect(result.current.isRecording).toBe(false)
	})

	it('should discard the recording when "onDiscardRecording" is called', async () => {
		const onTranscription = vi.fn()
		const { result } = renderRecorderHook({ onTranscription })

		await act(async () => {
			await result.current.onRecordButtonClick()
		})

		act(() => {
			result.current.onDiscardRecording()
		})

		await act(async () => {
			vi.advanceTimersByTime(SEND_RECORDING_DELAY)
		})

		expect(onTranscription).not.toHaveBeenCalled()
		expect(result.current.isRecording).toBe(false)
	})

	it('should ask for the microphone only once per recording', async () => {
		const { result } = renderRecorderHook()

		await act(async () => {
			await result.current.onRecordButtonClick()
		})

		expect(getUserMedia).toHaveBeenCalledTimes(1)
	})

	it('should open one microphone when the button is clicked twice while it opens', async () => {
		const { result } = renderRecorderHook()

		await act(async () => {
			await Promise.all([result.current.onRecordButtonClick(), result.current.onRecordButtonClick()])
		})

		expect(getUserMedia).toHaveBeenCalledTimes(1)
		expect(result.current.isRecording).toBe(true)
	})

	it('should turn off the microphone when it opens after unmount', async () => {
		const onStartRecording = vi.fn()
		const { result, unmount } = renderRecorderHook({ onStartRecording })

		const click = result.current.onRecordButtonClick()
		unmount()
		await click

		expect(mediaRecorderMock.mockTrack.stop).toHaveBeenCalledTimes(1)
		expect(onStartRecording).not.toHaveBeenCalled()
	})

	it('should turn off the microphone on unmount while recording', async () => {
		const { result, unmount } = renderRecorderHook()

		await act(async () => {
			await result.current.onRecordButtonClick()
		})
		unmount()

		expect(mediaRecorderMock.mockTrack.stop).toHaveBeenCalledTimes(1)
	})

	it('should turn off the microphone and call "onError" when "MediaRecorder" cannot be created', async () => {
		vi.stubGlobal(
			'MediaRecorder',
			vi.fn(function FailingMediaRecorder() {
				throw new DOMException('mime type', 'NotSupportedError')
			}),
		)
		const onError = vi.fn()
		const { result } = renderRecorderHook({ onError })

		await act(async () => {
			await result.current.onRecordButtonClick()
		})

		expect(onError).toHaveBeenCalledExactlyOnceWith(MICROPHONE_ERROR_MESSAGES.INITIALIZATION)
		expect(mediaRecorderMock.mockTrack.stop).toHaveBeenCalledTimes(1)
	})

	it('should report the error when "onTranscription" rejects', async () => {
		const error = new Error('transcription failed')
		const { result } = renderRecorderHook({ onTranscription: vi.fn().mockRejectedValue(error) })

		await act(async () => {
			await result.current.onRecordButtonClick()
		})
		await act(async () => {
			await result.current.onRecordButtonClick()
		})
		await act(async () => {
			await vi.advanceTimersByTimeAsync(SEND_RECORDING_DELAY)
		})

		expect(reportError).toHaveBeenCalledWith({ error, message: 'Failed to handle the recorded audio' })
	})
})
