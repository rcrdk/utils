// Letters that "normalize" does not split into a base letter and an accent.
const LETTER_REPLACEMENTS: Readonly<Record<string, string>> = {
	ß: 'ss',
	æ: 'ae',
	œ: 'oe',
	ø: 'o',
	ł: 'l',
	đ: 'd',
	ð: 'd',
	þ: 'th',
}

export const generateSlug = (entry: string | null | undefined) => {
	if (!entry) return null

	const slug = entry
		.toLowerCase()
		.replace(/[ßæœøłđðþ]/g, (letter) => LETTER_REPLACEMENTS[letter] ?? letter)
		.normalize('NFD')
		.replace(/[\u0300-\u036f'’]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '')

	return slug || null
}
