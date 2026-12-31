const normalizeAndClean = (str: string): string =>
	str
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.trim()
		.toLowerCase()

export const isQueryIncluded = (query: string | null | undefined, stringToCompare: string | null | undefined) => {
	if (!query || !stringToCompare) return false

	const normalizedQuery = normalizeAndClean(query)
	if (!normalizedQuery) return false

	const normalizedStringToCompare = normalizeAndClean(stringToCompare)

	return normalizedStringToCompare.includes(normalizedQuery)
}
