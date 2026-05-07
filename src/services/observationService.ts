import { getDatabase, initDatabase } from '@/src/database/database';
import { CloudTypeId, Observation } from '@/src/types/cloud';

type ObservationRow = Omit<
  Observation,
  'synced' | 'predictedCloudTypeIds' | 'correctedCloudTypeIds' | 'predictedCatalogEntryIds' | 'correctedCatalogEntryIds'
> & {
  cloudTypeId: CloudTypeId;
  predictedCloudTypeId?: CloudTypeId | null;
  predictedCloudTypeIds?: string | null;
  correctedCloudTypeIds?: string | null;
  predictedCatalogEntryIds?: string | null;
  correctedCatalogEntryIds?: string | null;
  synced: number;
};

export function saveObservation(observation: Observation): void {
  initDatabase();

  getDatabase().runSync(
    `INSERT OR REPLACE INTO observations (
      id,
      imageUri,
      watermarkedImageUri,
      cloudTypeId,
      predictedCloudTypeId,
      correctedCloudTypeId,
      predictedCloudTypeIds,
      correctedCloudTypeIds,
      predictedCatalogEntryIds,
      correctedCatalogEntryIds,
      confidence,
      observedAt,
      synced
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [
      observation.id,
      observation.imageUri,
      observation.watermarkedImageUri ?? null,
      observation.cloudTypeId,
      observation.predictedCloudTypeId ?? observation.cloudTypeId,
      observation.correctedCloudTypeId ?? null,
      JSON.stringify(observation.predictedCloudTypeIds),
      JSON.stringify(observation.correctedCloudTypeIds ?? null),
      JSON.stringify(observation.predictedCatalogEntryIds ?? []),
      JSON.stringify(observation.correctedCatalogEntryIds ?? null),
      observation.confidence,
      observation.observedAt,
      observation.synced ? 1 : 0,
    ],
  );
}

export function listObservations(): Observation[] {
  initDatabase();

  const rows = getDatabase().getAllSync<ObservationRow>(
    'SELECT * FROM observations ORDER BY observedAt DESC;',
  );

  return rows.map(mapObservationRow);
}

export function listPendingObservations(): Observation[] {
  initDatabase();

  const rows = getDatabase().getAllSync<ObservationRow>(
    'SELECT * FROM observations WHERE synced = 0 ORDER BY observedAt ASC;',
  );

  return rows.map(mapObservationRow);
}

export function markObservationSynced(id: string): void {
  initDatabase();
  getDatabase().runSync('UPDATE observations SET synced = 1 WHERE id = ?;', [id]);
}

export function deleteObservation(id: string): void {
  initDatabase();
  getDatabase().runSync('DELETE FROM observations WHERE id = ?;', [id]);
}

export function deleteObservations(ids: string[]): void {
  initDatabase();

  ids.forEach((id) => {
    getDatabase().runSync('DELETE FROM observations WHERE id = ?;', [id]);
  });
}

function mapObservationRow(row: ObservationRow): Observation {
  return {
    ...row,
    predictedCloudTypeId: row.predictedCloudTypeId ?? row.cloudTypeId,
    predictedCloudTypeIds: parseCloudIdList(row.predictedCloudTypeIds, [row.cloudTypeId]) ?? [row.cloudTypeId],
    correctedCloudTypeIds: parseCloudIdList(row.correctedCloudTypeIds, row.correctedCloudTypeId ? [row.correctedCloudTypeId] : null),
    predictedCatalogEntryIds: parseStringList(row.predictedCatalogEntryIds, []) ?? [],
    correctedCatalogEntryIds: parseStringList(row.correctedCatalogEntryIds, null),
    synced: row.synced === 1,
  };
}

function parseCloudIdList(value: string | null | undefined, fallback: CloudTypeId[] | null): CloudTypeId[] | null {
  if (!value) {
    return fallback;
  }

  try {
    const parsed = JSON.parse(value);

    if (Array.isArray(parsed) && parsed.every((item) => typeof item === 'string')) {
      return parsed as CloudTypeId[];
    }
  } catch {
    return fallback;
  }

  return fallback;
}

function parseStringList(value: string | null | undefined, fallback: string[] | null): string[] | null {
  if (!value) {
    return fallback;
  }

  try {
    const parsed = JSON.parse(value);

    if (Array.isArray(parsed) && parsed.every((item) => typeof item === 'string')) {
      return parsed;
    }
  } catch {
    return fallback;
  }

  return fallback;
}
