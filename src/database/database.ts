import * as SQLite from 'expo-sqlite';

const database = SQLite.openDatabaseSync('geonuvens.db');

export function getDatabase() {
  return database;
}

export function initDatabase(): void {
  database.execSync(`
    CREATE TABLE IF NOT EXISTS observations (
      id TEXT PRIMARY KEY NOT NULL,
      imageUri TEXT NOT NULL,
      watermarkedImageUri TEXT,
      cloudTypeId TEXT NOT NULL,
      predictedCloudTypeId TEXT,
      correctedCloudTypeId TEXT,
      predictedCloudTypeIds TEXT,
      correctedCloudTypeIds TEXT,
      predictedCatalogEntryIds TEXT,
      correctedCatalogEntryIds TEXT,
      confidence REAL NOT NULL,
      observedAt TEXT NOT NULL,
      synced INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS cloud_catalog_entries (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      aliases TEXT,
      category TEXT NOT NULL,
      parentCloudTypeIds TEXT,
      description TEXT NOT NULL,
      visualCharacteristics TEXT NOT NULL,
      weatherRelation TEXT,
      createdAt TEXT NOT NULL
    );
  `);

  ensureColumn('observations', 'correctedCloudTypeId', 'TEXT');
  ensureColumn('observations', 'predictedCloudTypeId', 'TEXT');
  ensureColumn('observations', 'predictedCloudTypeIds', 'TEXT');
  ensureColumn('observations', 'correctedCloudTypeIds', 'TEXT');
  ensureColumn('observations', 'predictedCatalogEntryIds', 'TEXT');
  ensureColumn('observations', 'correctedCatalogEntryIds', 'TEXT');
}

function ensureColumn(tableName: string, columnName: string, columnType: string): void {
  const columns = database.getAllSync<{ name: string }>(`PRAGMA table_info(${tableName});`);
  const hasColumn = columns.some((column) => column.name === columnName);

  if (!hasColumn) {
    database.execSync(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnType};`);
  }
}
