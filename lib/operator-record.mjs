import { readFile } from 'node:fs/promises';

export async function operatorRecord(username) {
  const file = process.env.OPERATORS_FILE;
  const users = file ? JSON.parse(await readFile(file, 'utf8')) : {};
  if (!Object.hasOwn(users, username)) return null;
  const record = users[username];
  return typeof record === 'string' ? { credential: record } : record;
}
