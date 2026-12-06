import { sendRequest } from './http';
export const login = (
  base: string,
  username: string,
  password: string,
  send: typeof fetch = fetch,
) =>
  sendRequest(
    base + '/request-token/',
    {
      method: 'POST',
      credentials: 'include',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    },
    send,
  );
export const logout = (base: string, send: typeof fetch = fetch) =>
  sendRequest(base + '/logout/', { method: 'POST', credentials: 'include' }, send);
