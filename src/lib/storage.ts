import * as SQLite from "expo-sqlite";
import { createSQLiteStorage } from "./sqliteStorage";

export const { readValue, writeValue } = createSQLiteStorage(() =>
  SQLite.openDatabaseAsync("allexi-v1.db"),
);
