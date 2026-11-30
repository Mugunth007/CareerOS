/**
 * A save found the stored document changed since the caller read it: another window or device saved it first
 * (docs/specs/model.md, "Saving from two windows"). Nothing was written.
 */
export class ConflictError extends Error {
  constructor(
    public collection: string,
    public id: string
  ) {
    super(`${collection}/${id} changed since it was read`)
    this.name = 'ConflictError'
  }
}

/**
 * A new document would pass the most CareerOS keeps of its kind (CAPS in runtime/limits.ts) or of one bucket
 * (SHARD_CAP). Nothing was written. `collection` is the kind, for example `targets`.
 */
export class FullError extends Error {
  constructor(public collection: string) {
    super(`${collection} is full`)
    this.name = 'FullError'
  }
}
