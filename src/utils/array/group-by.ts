type Groupable = PropertyKey | boolean

type AsRecordKey<T> = T extends boolean ? `${T}` : T extends PropertyKey ? T : string

const toGroupKey = (value: Groupable): PropertyKey => (typeof value === 'symbol' ? value : String(value))

export const groupBy = <T extends Record<K, Groupable>, K extends keyof T>(collection: T[], key: K) => {
	// A "Map" has no inherited keys, so values such as "constructor" are safe.
	const groups = collection.reduce((previous, current) => {
		const groupKey = toGroupKey(current[key])
		const group = previous.get(groupKey)

		if (group) group.push(current)
		else previous.set(groupKey, [current])

		return previous
	}, new Map<PropertyKey, T[]>())

	return Object.fromEntries(groups) as Record<AsRecordKey<T[K]>, T[]>
}
