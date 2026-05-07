import { CLOUDS } from '@/src/data/clouds';
import { classifyCloudMock, CloudClassificationResult, findRelatedCatalogEntries } from '@/src/services/cloudClassifier';
import { ApiProcessResponse, CloudTypeId, Observation } from '@/src/types/cloud';

type FetchLike = typeof fetch;
const REQUEST_TIMEOUT_MS = 8000;

interface SyncObservationPayload {
  id: string;
  imageUri: string;
  predictedCloudTypeId: CloudTypeId;
  predictedCloudTypeIds: CloudTypeId[];
  correctedCloudTypeId: CloudTypeId;
  correctedCloudTypeIds: CloudTypeId[];
  predictedCatalogEntryIds: string[];
  correctedCatalogEntryIds: string[];
  confidence: number;
  observedAt: string;
}

export async function processCloudImage(imageUri: string, fetcher: FetchLike = fetch): Promise<CloudClassificationResult> {
  const apiUrl = getApiUrl();

  if (!apiUrl) {
    const reason = 'EXPO_PUBLIC_GEONUVENS_API_URL não configurada.';
    console.warn(`${reason} Usando classificador offline.`);
    return classifyCloudMock(imageUri, reason);
  }

  try {
    const response = await fetchWithTimeout(fetcher, `${apiUrl}/process`, {
      method: 'POST',
      body: createImageFormData(imageUri),
    });

    if (!response.ok) {
      const responseBody = await readResponseText(response);
      throw new Error(`POST /process falhou com HTTP ${response.status}. ${responseBody}`);
    }

    return normalizeProcessResponse(await response.json(), imageUri);
  } catch (error) {
    const reason = getErrorMessage(error);
    console.warn('GeoNuvens API indisponivel, usando classificador offline.', reason);
    return classifyCloudMock(imageUri, reason);
  }
}

export async function syncObservations(observations: Observation[], fetcher: FetchLike = fetch): Promise<number> {
  const apiUrl = getApiUrl();

  if (!apiUrl || observations.length === 0) {
    return 0;
  }

  const response = await fetchWithTimeout(fetcher, `${apiUrl}/observations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      observations: observations.map(toObservationPayload),
    }),
  });

  if (!response.ok) {
    const responseBody = await readResponseText(response);
    throw new Error(`POST /observations falhou com HTTP ${response.status}. ${responseBody}`);
  }

  return observations.length;
}

export function normalizeProcessResponse(response: unknown, imageUri: string): CloudClassificationResult {
  if (!isApiProcessResponse(response)) {
    throw new Error('Resposta invalida da API.');
  }

  const predictions = response.predictions
    .map((prediction) => {
      const cloud = CLOUDS.find((item) => item.id === prediction.cloudTypeId);

      if (!cloud) {
        return null;
      }

      return {
        cloud,
        cloudTypeId: cloud.id,
        confidence: normalizeConfidence(prediction.confidence),
      };
    })
    .filter((prediction) => prediction !== null);

  const primaryPrediction = predictions[0];

  if (!primaryPrediction) {
    return classifyCloudMock(imageUri, 'API respondeu sem predições válidas.');
  }

  return {
    cloud: primaryPrediction.cloud,
    cloudTypeId: primaryPrediction.cloudTypeId,
    confidence: primaryPrediction.confidence,
    modelVersion: response.modelVersion,
    source: 'api',
    predictions,
    relatedCatalogEntries: findRelatedCatalogEntries(predictions.map((prediction) => prediction.cloudTypeId)),
  };
}

export function toObservationPayload(observation: Observation): SyncObservationPayload {
  const predictedCloudTypeId = observation.predictedCloudTypeId ?? observation.cloudTypeId;
  const correctedCloudTypeId = observation.correctedCloudTypeId ?? predictedCloudTypeId;

  return {
    id: observation.id,
    imageUri: observation.imageUri,
    predictedCloudTypeId,
    predictedCloudTypeIds: observation.predictedCloudTypeIds,
    correctedCloudTypeId,
    correctedCloudTypeIds: observation.correctedCloudTypeIds ?? observation.predictedCloudTypeIds,
    predictedCatalogEntryIds: observation.predictedCatalogEntryIds ?? [],
    correctedCatalogEntryIds: observation.correctedCatalogEntryIds ?? observation.predictedCatalogEntryIds ?? [],
    confidence: Math.round(normalizeConfidence(observation.confidence)),
    observedAt: observation.observedAt,
  };
}

function getApiUrl(): string | null {
  return process.env.EXPO_PUBLIC_GEONUVENS_API_URL?.replace(/\/+$/, '') || null;
}

async function fetchWithTimeout(fetcher: FetchLike, input: RequestInfo | URL, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  try {
    return await fetcher(input, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

function createImageFormData(imageUri: string): FormData {
  const formData = new FormData();
  const filename = imageUri.split('/').pop() || 'cloud.jpg';
  const extension = filename.split('.').pop()?.toLowerCase();
  const type = extension === 'png' ? 'image/png' : 'image/jpeg';

  formData.append('image', {
    uri: imageUri,
    name: filename,
    type,
  } as unknown as Blob);

  return formData;
}

function isApiProcessResponse(value: unknown): value is ApiProcessResponse {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Partial<ApiProcessResponse>;

  return typeof candidate.modelVersion === 'string' && Array.isArray(candidate.predictions);
}

function normalizeConfidence(value: number): number {
  const percentage = value <= 1 ? value * 100 : value;
  return Math.max(0, Math.min(100, percentage));
}

async function readResponseText(response: Response): Promise<string> {
  try {
    return await response.text();
  } catch {
    return '';
  }
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}
