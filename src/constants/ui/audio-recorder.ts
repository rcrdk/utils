export const MICROPHONE_ERROR_MESSAGES = {
	DEVICE_NOT_COMPATIBLE: 'Your browser does not support audio recording.',
	PERMISSION_DENIED: 'Microphone access was denied. Enable it in your browser settings and try again.',
	INITIALIZATION: 'Could not initialize the microphone. Check your device and try again.',
	START: 'Could not start recording. Try again.',
} as const

export const AUDIO_TRANSCRIPTION_ERROR_MESSAGES = {
	EMPTY: 'No speech was detected in the recording.',
	UNEXPECTED: 'An unexpected error occurred while transcribing the audio.',
} as const

export const RECORD_BUTTON_ARIA_LABELS = {
	SENDING: 'Sending audio...',
	STOP_AND_SEND: 'Stop recording and send',
	RECORD: 'Record audio',
} as const

export const DISCARD_BUTTON_ARIA_LABEL = 'Discard recording'
