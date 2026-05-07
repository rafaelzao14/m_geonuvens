import { beforeEach, describe, expect, it, vi } from 'vitest';
import { listCustomCloudCatalogEntries, saveCustomCloudCatalogEntry } from '@/src/services/cloudCatalogService';

vi.mock('@/src/database/database', () => {
  const rows: unknown[] = [];

  return {
    initDatabase: vi.fn(),
    getDatabase: () => ({
      getAllSync: vi.fn(() => rows),
      runSync: vi.fn((_sql: string, values: unknown[]) => {
        rows.push({
          id: values[0],
          name: values[1],
          aliases: values[2],
          category: values[3],
          parentCloudTypeIds: values[4],
          description: values[5],
          visualCharacteristics: values[6],
          weatherRelation: values[7],
          createdAt: values[8],
        });
      }),
    }),
    __rows: rows,
  };
});

describe('cloudCatalogService', () => {
  beforeEach(async () => {
    const databaseMock = await import('@/src/database/database');
    (databaseMock as unknown as { __rows: unknown[] }).__rows.length = 0;
  });

  it('salva entradas criadas pela turma no atlas local', () => {
    saveCustomCloudCatalogEntry({
      name: 'Mammatus da turma',
      aliases: ['mammatus'],
      category: 'recurso-suplementar',
      parentCloudTypeIds: ['cumulonimbus'],
      description: 'Bolsas pendentes observadas na base da nuvem.',
      visualCharacteristics: ['Bolsas arredondadas', 'Base pendente'],
    });

    expect(listCustomCloudCatalogEntries()).toEqual([
      expect.objectContaining({
        name: 'Mammatus da turma',
        aliases: ['mammatus'],
        category: 'recurso-suplementar',
        parentCloudTypeIds: ['cumulonimbus'],
        visualCharacteristics: ['Bolsas arredondadas', 'Base pendente'],
        isCustom: true,
      }),
    ]);
  });
});
