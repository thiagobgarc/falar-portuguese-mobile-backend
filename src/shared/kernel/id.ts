import { randomUUID } from 'node:crypto';

/** Branded string so a `UserId` can't be passed where a `VocabWordId` is expected, even though both are plain UUIDs at runtime. */
export type Id<Brand extends string> = string & { readonly __brand: Brand };

export function newId<Brand extends string>(): Id<Brand> {
  return randomUUID() as Id<Brand>;
}

export function asId<Brand extends string>(value: string): Id<Brand> {
  return value as Id<Brand>;
}
