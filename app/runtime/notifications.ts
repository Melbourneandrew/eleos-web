import type { Env } from './bindings';
import { token } from './crypto';
import { query } from './posts';
export async function notify(
  env: Env,
  recipient: string,
  from: string,
  id: string | null,
  text: string,
) {
  if (recipient !== from)
    await query(
      env,
      'INSERT INTO notifications VALUES(?,?,?,?,?,?)',
      token(12),
      recipient,
      from,
      id,
      text,
      new Date().toISOString(),
    ).run();
}
