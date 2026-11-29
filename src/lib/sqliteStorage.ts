import type { SQLiteDatabase } from "expo-sqlite";

export function createSQLiteStorage(open: () => Promise<SQLiteDatabase>) {
  let database: Promise<SQLiteDatabase> | undefined;
  function db() {
    if (!database) {
      database = (async () => {
        const connection = await open();
        try {
          await connection.execAsync("PRAGMA journal_mode = WAL;");
          await connection.execAsync(
            "CREATE TABLE IF NOT EXISTS local_state (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);",
          );
          return connection;
        } catch (error) {
          await connection.closeAsync().catch(() => {});
          throw error;
        }
      })().catch(error => {
        // A temporary open/setup failure must not poison every future retry.
        database = undefined;
        throw error;
      });
    }
    return database;
  }
  return {
    async readValue<T>(key: string): Promise<T | null> {
      const row = await (await db()).getFirstAsync<{ value: string }>(
        "SELECT value FROM local_state WHERE key = ?", key,
      );
      return row ? JSON.parse(row.value) as T : null;
    },
    async writeValue(key: string, value: unknown) {
      await (await db()).runAsync(
        "INSERT INTO local_state(key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
        key, JSON.stringify(value),
      );
    },
  };
}
