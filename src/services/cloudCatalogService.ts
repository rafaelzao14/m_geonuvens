import { CLOUD_CATALOG } from '@/src/data/clouds';
import { getDatabase, initDatabase } from '@/src/database/database';
import { CloudCatalogCategory, CloudCatalogEntry, CloudTypeId } from '@/src/types/cloud';
import { createId } from '@/src/utils/id';

type CloudCatalogRow = Omit<CloudCatalogEntry, 'aliases' | 'parentCloudTypeIds' | 'visualCharacteristics' | 'isCustom'> & {
  aliases?: string | null;
  parentCloudTypeIds?: string | null;
  visualCharacteristics: string;
};

export interface SaveCloudCatalogEntryInput {
  name: string;
  aliases?: string[];
  category: CloudCatalogCategory;
  parentCloudTypeIds?: CloudTypeId[];
  description: string;
  visualCharacteristics: string[];
  weatherRelation?: string;
}

export function listCloudCatalogEntries(): CloudCatalogEntry[] {
  return [...CLOUD_CATALOG, ...listCustomCloudCatalogEntries()];
}

export function listCustomCloudCatalogEntries(): CloudCatalogEntry[] {
  initDatabase();

  const rows = getDatabase().getAllSync<CloudCatalogRow>(
    'SELECT * FROM cloud_catalog_entries ORDER BY createdAt DESC;',
  );

  return rows.map(mapCloudCatalogRow);
}

export function saveCustomCloudCatalogEntry(entry: SaveCloudCatalogEntryInput): CloudCatalogEntry {
  initDatabase();
  const createdAt = new Date().toISOString();

  const savedEntry: CloudCatalogEntry = {
    id: `custom_${createId()}`,
    name: entry.name.trim(),
    aliases: cleanList(entry.aliases),
    category: entry.category,
    parentCloudTypeIds: entry.parentCloudTypeIds ?? [],
    description: entry.description.trim(),
    visualCharacteristics: cleanList(entry.visualCharacteristics),
    weatherRelation: entry.weatherRelation?.trim() || undefined,
    isCustom: true,
    createdAt,
  };

  getDatabase().runSync(
    `INSERT INTO cloud_catalog_entries (
      id,
      name,
      aliases,
      category,
      parentCloudTypeIds,
      description,
      visualCharacteristics,
      weatherRelation,
      createdAt
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [
      savedEntry.id,
      savedEntry.name,
      JSON.stringify(savedEntry.aliases ?? []),
      savedEntry.category,
      JSON.stringify(savedEntry.parentCloudTypeIds ?? []),
      savedEntry.description,
      JSON.stringify(savedEntry.visualCharacteristics),
      savedEntry.weatherRelation ?? null,
      createdAt,
    ],
  );

  return savedEntry;
}

function mapCloudCatalogRow(row: CloudCatalogRow): CloudCatalogEntry {
  return {
    ...row,
    aliases: parseStringList(row.aliases),
    parentCloudTypeIds: parseStringList(row.parentCloudTypeIds) as CloudTypeId[],
    visualCharacteristics: parseStringList(row.visualCharacteristics),
    isCustom: true,
  };
}

function parseStringList(value: string | null | undefined): string[] {
  if (!value) {
    return [];
  }

  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed) && parsed.every((item) => typeof item === 'string')) {
      return parsed;
    }
  } catch {
    return [];
  }

  return [];
}

function cleanList(values: string[] | undefined): string[] {
  return [...new Set((values ?? []).map((value) => value.trim()).filter(Boolean))];
}
