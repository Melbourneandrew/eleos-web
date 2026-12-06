export function postParts(content: string) {
  return content
    .split(/(https?:\/\/[^\s<>]+|@[A-Za-z0-9_]+)/g)
    .filter(Boolean)
    .map((text) => ({
      text,
      external: /^https?:\/\//.test(text),
      handle: /^@[A-Za-z0-9_]+$/.test(text),
    }));
}

/** The interstitial allows only absolute web URLs. */
export function externalUrl(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  try {
    const url = new URL(input);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}
