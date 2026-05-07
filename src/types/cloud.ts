export type CloudLevel = 'alta' | 'media' | 'baixa' | 'vertical';

export type CloudTypeId =
  | 'cirrus'
  | 'cirrocumulus'
  | 'cirrostratus'
  | 'altocumulus'
  | 'altostratus'
  | 'nimbostratus'
  | 'stratocumulus'
  | 'stratus'
  | 'cumulus'
  | 'cumulonimbus';

export interface CloudType {
  id: CloudTypeId;
  name: string;
  level: CloudLevel;
  description: string;
  visualCharacteristics: string[];
  weatherRelation: string;
}

export type CloudCatalogCategory =
  | 'genero'
  | 'especie'
  | 'variedade'
  | 'recurso-suplementar'
  | 'nuvem-acessoria'
  | 'nuvem-especial';

export interface CloudCatalogEntry {
  id: string;
  name: string;
  aliases?: string[];
  category: CloudCatalogCategory;
  parentCloudTypeIds?: CloudTypeId[];
  description: string;
  visualCharacteristics: string[];
  weatherRelation?: string;
  isCustom?: boolean;
  createdAt?: string;
}

export interface Observation {
  id: string;
  imageUri: string;
  watermarkedImageUri?: string | null;
  cloudTypeId: CloudTypeId;
  predictedCloudTypeId?: CloudTypeId;
  correctedCloudTypeId?: CloudTypeId | null;
  predictedCloudTypeIds: CloudTypeId[];
  correctedCloudTypeIds?: CloudTypeId[] | null;
  predictedCatalogEntryIds?: string[];
  correctedCatalogEntryIds?: string[] | null;
  confidence: number;
  observedAt: string;
  synced: boolean;
}

export interface ApiCloudPrediction {
  cloudTypeId: CloudTypeId;
  confidence: number;
}

export interface ApiProcessResponse {
  modelVersion: string;
  predictions: ApiCloudPrediction[];
}
