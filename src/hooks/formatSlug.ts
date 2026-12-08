import type { FieldHook } from 'payload'

import { slugify } from '../lib/slugify'

/**
 * Fills an empty slug from another field (usually the name), so the owner
 * never has to type URL slugs by hand. A slug typed in the admin is kept.
 */
export const formatSlug =
  (fallbackField: string): FieldHook =>
  ({ value, data, originalDoc }) => {
    if (typeof value === 'string' && value.trim()) return slugify(value)
    const source = data?.[fallbackField] ?? originalDoc?.[fallbackField]
    return typeof source === 'string' ? slugify(source) : value
  }
