import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { processCloudImage, syncObservations } from '@/src/services/geonuvensApi';
import { Observation } from '@/src/types/cloud';

vi.mock('@/src/database/database', () => ({
  initDatabase: vi.fn(),
  getDatabase: () => ({
    getAllSync: vi.fn(() => []),
    runSync: vi.fn(),
  }),
}));

class FakeFormData {
  fields: [string, unknown][] = [];

  append(name: string, value: unknown) {
    this.fields.push([name, value]);
  }
}

describe('geonuvensApi', () => {
  const originalApiUrl = process.env.EXPO_PUBLIC_GEONUVENS_API_URL;
  const originalFormData = globalThis.FormData;

  beforeEach(() => {
    process.env.EXPO_PUBLIC_GEONUVENS_API_URL = 'http://127.0.0.1:8000';
    vi.stubGlobal('FormData', FakeFormData);
  });

  afterEach(() => {
    process.env.EXPO_PUBLIC_GEONUVENS_API_URL = originalApiUrl;
    vi.stubGlobal('FormData', originalFormData);
    vi.restoreAllMocks();
  });

  it('envia a imagem para POST /process e normaliza as predições', async () => {
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => ({
      ok: true,
      json: async () => ({
        modelVersion: 'mock-v1',
        predictions: [{ cloudTypeId: 'cirrus', confidence: 0.87 }],
      }),
    }));
    const fetcher = fetchMock as unknown as typeof fetch;

    const result = await processCloudImage('file:///tmp/cloud.jpg', fetcher);

    expect(fetchMock).toHaveBeenCalledWith(
      'http://127.0.0.1:8000/process',
      expect.objectContaining({
        method: 'POST',
        body: expect.any(FakeFormData),
      }),
    );
    expect(result.modelVersion).toBe('mock-v1');
    expect(result.source).toBe('api');
    expect(result.cloudTypeId).toBe('cirrus');
    expect(result.confidence).toBe(87);
    expect(result.predictions).toEqual([
      expect.objectContaining({
        cloudTypeId: 'cirrus',
        confidence: 87,
      }),
    ]);
  });

  it('usa o classificador offline quando a API falha', async () => {
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => {
      throw new Error('offline');
    });
    const fetcher = fetchMock as unknown as typeof fetch;

    const result = await processCloudImage('file:///tmp/offline.jpg', fetcher);

    expect(fetchMock).toHaveBeenCalledOnce();
    expect(result.modelVersion).toBe('mock-v1');
    expect(result.source).toBe('mock');
    expect(result.cloudTypeId).toBe(result.cloud.id);
    expect(result.predictions.length).toBeGreaterThan(0);
  });

  it('sincroniza observações no contrato da API', async () => {
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => ({
      ok: true,
    }));
    const fetcher = fetchMock as unknown as typeof fetch;
    const observations: Observation[] = [
      {
        id: 'obs_123',
        imageUri: 'file:///tmp/cloud.jpg',
        cloudTypeId: 'cirrus',
        predictedCloudTypeId: 'cirrus',
        predictedCloudTypeIds: ['cirrus', 'altocumulus'],
        predictedCatalogEntryIds: ['mamma'],
        correctedCloudTypeId: 'cirrus',
        correctedCloudTypeIds: ['cirrus'],
        correctedCatalogEntryIds: ['mamma'],
        confidence: 87.4,
        observedAt: '2026-05-05T12:00:00.000Z',
        synced: false,
      },
    ];

    const sent = await syncObservations(observations, fetcher);
    const request = fetchMock.mock.calls[0][1] as RequestInit;

    expect(sent).toBe(1);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://127.0.0.1:8000/observations',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    expect(JSON.parse(request.body as string)).toEqual({
      observations: [
        {
          id: 'obs_123',
          imageUri: 'file:///tmp/cloud.jpg',
          predictedCloudTypeId: 'cirrus',
          predictedCloudTypeIds: ['cirrus', 'altocumulus'],
          correctedCloudTypeId: 'cirrus',
          correctedCloudTypeIds: ['cirrus'],
          predictedCatalogEntryIds: ['mamma'],
          correctedCatalogEntryIds: ['mamma'],
          confidence: 87,
          observedAt: '2026-05-05T12:00:00.000Z',
        },
      ],
    });
  });
});
