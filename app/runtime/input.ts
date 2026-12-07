import { Effect } from 'effect';
import { HttpError } from './http';

const invalid = (message: string) => new HttpError({ status: 400, message });
export function entityId(value: unknown) {
  return typeof value === 'string' && /^[a-f0-9]{24}$/.test(value)
    ? Effect.succeed(value)
    : Effect.fail(invalid('Invalid identifier'));
}
export function messageText(value: unknown, limit: number) {
  return typeof value === 'string' && value.length <= limit && value.trim()
    ? Effect.succeed(value.trim())
    : Effect.fail(invalid('Enter a shorter message'));
}
export function pageOffset(raw: string) {
  const page = Number(raw);
  return Number.isInteger(page) && page >= 1 && page <= 10000
    ? Effect.succeed((page - 1) * 35)
    : Effect.fail(invalid('Invalid page'));
}
export const pathSegment = (raw: string) =>
  Effect.try({
    try: () => decodeURIComponent(raw),
    catch: () => invalid('Invalid path segment'),
  });
