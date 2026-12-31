import { useEffect, useState } from 'react'
import type { RefObject } from 'react'

type UseResizeObserverParams = {
	ref: RefObject<Element | null>
	enabled?: boolean
	box?: ResizeObserverBoxOptions
}

const isResizeObserverSupported = () => typeof window !== 'undefined' && 'ResizeObserver' in window

const getSize = (entry: ResizeObserverEntry, box: ResizeObserverBoxOptions) => {
	if (box === 'content-box') return { width: entry.contentRect.width, height: entry.contentRect.height }

	const boxSizes = box === 'border-box' ? entry.borderBoxSize : entry.devicePixelContentBoxSize
	const boxSize = boxSizes.at(0)

	return { width: boxSize?.inlineSize ?? null, height: boxSize?.blockSize ?? null }
}

export const useResizeObserver = ({ ref, enabled = true, box = 'content-box' }: UseResizeObserverParams) => {
	const [entry, setEntry] = useState<ResizeObserverEntry | null>(null)

	useEffect(() => {
		const element = ref.current

		if (!enabled || !element || !isResizeObserverSupported()) return

		const observer = new ResizeObserver((entries) => {
			const observerEntry = entries.at(0)
			if (!observerEntry) return

			setEntry(observerEntry)
		})

		observer.observe(element, { box })

		return () => observer.disconnect()
	}, [ref, enabled, box])

	const { width, height } = entry ? getSize(entry, box) : { width: null, height: null }

	return { entry, width, height }
}
