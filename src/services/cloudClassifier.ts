import { CLOUDS } from '@/src/data/clouds';
import { listCloudCatalogEntries } from '@/src/services/cloudCatalogService';
import { CloudCatalogEntry, CloudType, CloudTypeId } from '@/src/types/cloud';

export interface CloudPrediction {
  cloud: CloudType;
  confidence: number;
  cloudTypeId: CloudTypeId;
}

export interface CloudClassificationResult {
  cloud: CloudType;
  cloudTypeId: CloudTypeId;
  confidence: number;
  modelVersion: string;
  source: 'api' | 'mock';
  fallbackReason?: string;
  predictions: CloudPrediction[];
  relatedCatalogEntries: CloudCatalogEntry[];
}

export function classifyCloudMock(imageUri: string, fallbackReason?: string): CloudClassificationResult {
  const hash = hashString(imageUri);
  const predictionCount = 1 + (hash % 3);
  const usedIndexes = new Set<number>();
  const predictions: CloudPrediction[] = [];

  for (let offset = 0; predictions.length < predictionCount; offset += 1) {
    const index = (hash + offset * 7) % CLOUDS.length;

    if (!usedIndexes.has(index)) {
      usedIndexes.add(index);
      predictions.push({
        cloud: CLOUDS[index],
        cloudTypeId: CLOUDS[index].id,
        confidence: Math.max(52, 94 - predictions.length * 11 - (hash % 8)),
      });
    }
  }

  const primaryPrediction = predictions[0];
  const relatedCatalogEntries = findRelatedCatalogEntries(predictions.map((prediction) => prediction.cloudTypeId), hash);

  return {
    cloud: primaryPrediction.cloud,
    cloudTypeId: primaryPrediction.cloudTypeId,
    confidence: primaryPrediction.confidence,
    modelVersion: 'mock-v1',
    source: 'mock',
    fallbackReason,
    predictions,
    relatedCatalogEntries,
  };
}

export function findRelatedCatalogEntries(cloudTypeIds: CloudTypeId[], seedValue = 0): CloudCatalogEntry[] {
  const ids = new Set(cloudTypeIds);

  return listCloudCatalogEntries()
    .filter((entry) => entry.category !== 'genero')
    .filter((entry) => (entry.parentCloudTypeIds ?? []).some((cloudTypeId) => ids.has(cloudTypeId)))
    .sort((firstEntry, secondEntry) => {
      if (firstEntry.isCustom !== secondEntry.isCustom) {
        return firstEntry.isCustom ? -1 : 1;
      }

      return scoreEntry(secondEntry, seedValue) - scoreEntry(firstEntry, seedValue);
    })
    .slice(0, 4);
}

function hashString(value: string): number {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }

  return hash;
}

function scoreEntry(entry: CloudCatalogEntry, seedValue: number): number {
  return hashString(`${entry.id}:${seedValue}`) % 1000;
}
