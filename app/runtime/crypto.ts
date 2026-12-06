const enc = new TextEncoder();
const hex = (a: ArrayBuffer | Uint8Array) =>
  Array.from(new Uint8Array(a), (x) => x.toString(16).padStart(2, '0')).join('');
export const token = (n: number) => hex(crypto.getRandomValues(new Uint8Array(n)));
export const digest = async (v: string | ArrayBuffer) =>
  hex(await crypto.subtle.digest('SHA-256', typeof v === 'string' ? enc.encode(v) : v));
