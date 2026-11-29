import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { createSQLiteStorage } from '../src/lib/sqliteStorage.ts';

function connection() {
  const sqlite = new DatabaseSync(':memory:');
  return {
    execAsync: async sql => sqlite.exec(sql),
    getFirstAsync: async (sql, ...params) => sqlite.prepare(sql).get(...params) ?? null,
    runAsync: async (sql, ...params) => sqlite.prepare(sql).run(...params),
    closeAsync: async () => sqlite.close(),
  };
}

test('parallel startup shares initialization and preserves existing values on updates', async () => {
  const db = connection();
  let opens = 0;
  const store = createSQLiteStorage(async () => { opens++; return db; });
  try {
    assert.deepEqual(await Promise.all([store.readValue('preferences'), store.readValue('readerScope')]), [null, null]);
    assert.equal(opens, 1);
    await store.writeValue('records:guest', [{ text: 'My study' }]);
    await store.writeValue('preferences', { welcomed: false });
    await store.writeValue('preferences', { welcomed: true });
    assert.deepEqual(await store.readValue('preferences'), { welcomed: true });
    assert.deepEqual(await store.readValue('records:guest'), [{ text: 'My study' }]);
  } finally { await db.closeAsync(); }
});

test('a failed database open can be retried', async () => {
  const db = connection();
  let opens = 0;
  const store = createSQLiteStorage(async () => {
    if (++opens === 1) throw new Error('temporary open failure');
    return db;
  });
  try {
    await assert.rejects(store.readValue('preferences'), /temporary open failure/);
    await store.writeValue('preferences', { welcomed: true });
    assert.equal(opens, 2);
    assert.deepEqual(await store.readValue('preferences'), { welcomed: true });
  } finally { await db.closeAsync(); }
});

test('failed initialization closes its connection and opens a fresh one on retry', async () => {
  const db = connection();
  let closed = false;
  let opens = 0;
  const store = createSQLiteStorage(async () => ++opens === 1 ? {
    ...db,
    execAsync: async () => { throw new Error('temporary setup failure'); },
    closeAsync: async () => { closed = true; },
  } : db);
  try {
    await assert.rejects(store.readValue('preferences'), /temporary setup failure/);
    assert.equal(closed, true);
    assert.equal(await store.readValue('preferences'), null);
    assert.equal(opens, 2);
  } finally { await db.closeAsync(); }
});
