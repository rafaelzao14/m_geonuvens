import * as MediaLibrary from "expo-media-library";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { CLOUDS } from "@/src/data/clouds";
import { listCloudCatalogEntries } from "@/src/services/cloudCatalogService";
import { CloudClassificationResult } from "@/src/services/cloudClassifier";
import { processCloudImage } from "@/src/services/geonuvensApi";
import { saveObservation } from "@/src/services/observationService";
import { captureWatermarkedView } from "@/src/services/watermarkService";
import { CloudCatalogCategory, CloudLevel, CloudTypeId } from "@/src/types/cloud";
import { createId } from "@/src/utils/id";

export default function ResultScreen() {
  const { imageUri } = useLocalSearchParams<{ imageUri?: string | string[] }>();
  const normalizedImageUri = Array.isArray(imageUri) ? imageUri[0] : imageUri;
  const imageViewRef = useRef<View>(null);
  const [watermarkedImageUri, setWatermarkedImageUri] = useState<string | null>(
    null,
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [selectedCloudTypeIds, setSelectedCloudTypeIds] = useState<
    CloudTypeId[] | null
  >(null);
  const [selectedCatalogEntryIds, setSelectedCatalogEntryIds] = useState<
    string[] | null
  >(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<CloudClassificationResult | null>(null);

  useEffect(() => {
    if (!normalizedImageUri) {
      setResult(null);
      return;
    }

    let isActive = true;
    setIsProcessing(true);
    setResult(null);
    setSelectedCloudTypeIds(null);
    setSelectedCatalogEntryIds(null);
    setIsRegistered(false);

    processCloudImage(normalizedImageUri)
      .then((classification) => {
        if (isActive) {
          setResult(classification);
        }
      })
      .finally(() => {
        if (isActive) {
          setIsProcessing(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [normalizedImageUri]);

  const predictedCloudTypeIds = useMemo(
    () => result?.predictions.map((prediction) => prediction.cloud.id) ?? [],
    [result],
  );
  const validatedCloudTypeIds = selectedCloudTypeIds ?? predictedCloudTypeIds;
  const catalogEntries = useMemo(() => listCloudCatalogEntries(), []);
  const suggestedCatalogEntryIds = useMemo(
    () => result?.relatedCatalogEntries.map((entry) => entry.id) ?? [],
    [result],
  );
  const validatedCatalogEntryIds =
    selectedCatalogEntryIds ?? suggestedCatalogEntryIds;
  const validatedClouds = validatedCloudTypeIds
    .map((cloudTypeId) => CLOUDS.find((cloud) => cloud.id === cloudTypeId))
    .filter((cloud) => cloud !== undefined);
  const isBusy = isSaving || isRegistering;

  function toggleValidatedCloud(cloudTypeId: CloudTypeId) {
    if (isBusy) {
      return;
    }

    setSelectedCloudTypeIds((currentIds) => {
      const nextIds = currentIds ?? predictedCloudTypeIds;

      if (nextIds.includes(cloudTypeId)) {
        return nextIds.filter((id) => id !== cloudTypeId);
      }

      return [...nextIds, cloudTypeId];
    });
  }

  function toggleCatalogEntry(entryId: string) {
    if (isBusy) {
      return;
    }

    setSelectedCatalogEntryIds((currentIds) => {
      const nextIds = currentIds ?? suggestedCatalogEntryIds;

      if (nextIds.includes(entryId)) {
        return nextIds.filter((id) => id !== entryId);
      }

      return [...nextIds, entryId];
    });
  }

  async function saveWithWatermark() {
    if (!imageViewRef.current || !result || isBusy) {
      return;
    }

    try {
      setIsSaving(true);
      const permission = await MediaLibrary.requestPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          "Permissão necessária",
          "Autorize o acesso à galeria para salvar a imagem marcada.",
        );
        return;
      }

      const capturedUri = await captureWatermarkedView(imageViewRef);
      const asset = await MediaLibrary.createAssetAsync(capturedUri);
      setWatermarkedImageUri(asset.uri ?? capturedUri);
      Alert.alert(
        "Imagem salva",
        "A foto com marca d'água foi salva na galeria.",
      );
    } catch {
      Alert.alert(
        "Não foi possível salvar",
        "Tente novamente ou verifique as permissões da galeria.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  function registerObservation() {
    if (!normalizedImageUri || !result || isBusy) {
      return;
    }

    if (validatedCloudTypeIds.length === 0) {
      Alert.alert(
        "Selecione uma nuvem",
        "Marque pelo menos um tipo de nuvem observado na foto.",
      );
      return;
    }

    try {
      setIsRegistering(true);
      saveObservation({
        id: createId(),
        imageUri: normalizedImageUri,
        watermarkedImageUri,
        cloudTypeId: result.cloud.id,
        predictedCloudTypeId: result.cloudTypeId,
        correctedCloudTypeId: areSameIds(
          validatedCloudTypeIds,
          predictedCloudTypeIds,
        )
          ? null
          : validatedCloudTypeIds[0],
        predictedCloudTypeIds,
        correctedCloudTypeIds: areSameIds(
          validatedCloudTypeIds,
          predictedCloudTypeIds,
        )
          ? null
          : validatedCloudTypeIds,
        predictedCatalogEntryIds: suggestedCatalogEntryIds,
        correctedCatalogEntryIds: areSameStringIds(
          validatedCatalogEntryIds,
          suggestedCatalogEntryIds,
        )
          ? null
          : validatedCatalogEntryIds,
        confidence: result.confidence,
        observedAt: new Date().toISOString(),
        synced: false,
      });
      setIsRegistered(true);
      router.replace("/history");
    } catch {
      Alert.alert(
        "Não foi possível registrar",
        "Tente novamente ou verifique o armazenamento local.",
      );
    } finally {
      setIsRegistering(false);
    }
  }

  if (!normalizedImageUri) {
    return (
      <View style={styles.centered}>
        <Text style={styles.title}>Imagem não encontrada</Text>
        <Text style={styles.message}>
          Volte ao início e escolha uma foto para analisar.
        </Text>
        <Pressable
          style={styles.primaryButton}
          onPress={() => router.replace("/")}
        >
          <Text style={styles.primaryButtonText}>Voltar ao início</Text>
        </Pressable>
      </View>
    );
  }

  if (isProcessing || !result) {
    return (
      <View style={styles.centered}>
        <Text style={styles.title}>Enviando imagem</Text>
        <Text style={styles.message}>Analisando a imagem enviada. </Text>
      </View>
    );
  }

  const watermarkCloudNames =
    validatedClouds.map((cloud) => cloud.name).join(", ") || result.cloud.name;
  const watermarkText = `GeoNuvens | ${watermarkCloudNames} | ${new Date().toLocaleDateString("pt-BR")}`;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View ref={imageViewRef} collapsable={false} style={styles.imageWrap}>
        <Image source={{ uri: normalizedImageUri }} style={styles.image} />
        <View style={styles.watermark}>
          <Text style={styles.watermarkText}>{watermarkText}</Text>
        </View>
      </View>

      <View style={styles.resultBox}>
        <Text style={styles.kicker}>
          {result.source === "api"
            ? "Resultados do Servidor"
            : "Resultados offline"}
        </Text>
        <Text style={styles.cloudName}>
          {result.predictions
            .map((prediction) => prediction.cloud.name)
            .join(", ")}
        </Text>
        <Text style={styles.note}>
          Identificação inicial com uma ou mais nuvens possíveis. Confira o
          resultado com observação e atenção.
        </Text>
        {result.fallbackReason ? (
          <Text style={styles.fallbackNote}>
            Motivo do modo offline: {result.fallbackReason}
          </Text>
        ) : null}
        {result.predictions.map((prediction) => (
          <View key={prediction.cloud.id} style={styles.predictionRow}>
            <Text style={styles.predictionName}>{prediction.cloud.name}</Text>
            <Text style={styles.confidence}>
              {Math.round(prediction.confidence)}%
            </Text>
          </View>
        ))}
      </View>

      {result.predictions.map((prediction) => (
        <View key={prediction.cloud.id} style={styles.section}>
          <Text style={styles.sectionTitle}>{prediction.cloud.name}</Text>
          <Text style={styles.sectionText}>
            Nível atmosférico: {CLOUD_LEVEL_LABELS[prediction.cloud.level]}
          </Text>
          <Text style={styles.sectionText}>{prediction.cloud.description}</Text>
          <Text style={styles.miniTitle}>Características visuais</Text>
          {prediction.cloud.visualCharacteristics.map((item) => (
            <Text key={item} style={styles.bullet}>
              - {item}
            </Text>
          ))}
          <Text style={styles.miniTitle}>Relação com o tempo</Text>
          <Text style={styles.sectionText}>
            {prediction.cloud.weatherRelation}
          </Text>
        </View>
      ))}

      {result.relatedCatalogEntries.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hipóteses do Atlas</Text>
          <Text style={styles.sectionText}>
            Entradas do atlas associadas aos gêneros sugeridos. Use como pista
            para discutir a foto e corrigir a observação.
          </Text>
          {result.relatedCatalogEntries.map((entry) => (
            <View key={entry.id} style={styles.catalogHint}>
              <Text style={styles.catalogHintTitle}>
                {entry.name}{" "}
                {entry.aliases?.length ? `(${entry.aliases.join(", ")})` : ""}
              </Text>
              <Text style={styles.catalogHintCategory}>
                {entry.isCustom
                  ? "Criada pela turma"
                  : CATALOG_CATEGORY_LABELS[entry.category]}
              </Text>
              <Text style={styles.sectionText}>{entry.description}</Text>
              {entry.visualCharacteristics.slice(0, 3).map((item) => (
                <Text key={item} style={styles.bullet}>
                  - {item}
                </Text>
              ))}
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Conferência</Text>
        <Text style={styles.sectionText}>
          Marque os gêneros principais observados na foto. As entradas criadas
          no atlas ajudam a explicar espécies, variedades e recursos visuais.
        </Text>
        <View style={styles.cloudOptions}>
          {CLOUDS.map((cloud) => {
            const isSelected = validatedCloudTypeIds.includes(cloud.id);

            return (
              <Pressable
                key={cloud.id}
                style={[
                  styles.cloudOption,
                  isSelected && styles.cloudOptionSelected,
                ]}
                onPress={() => toggleValidatedCloud(cloud.id)}
                disabled={isBusy}
              >
                <Text
                  style={[
                    styles.cloudOptionText,
                    isSelected && styles.cloudOptionTextSelected,
                  ]}
                >
                  {cloud.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Registro específico do atlas</Text>
        <Text style={styles.sectionText}>
          Marque tipos, variedades ou recursos observados na foto.
        </Text>
        <View style={styles.cloudOptions}>
          {catalogEntries
            .filter((entry) => entry.category !== "genero")
            .map((entry) => {
              const isSelected = validatedCatalogEntryIds.includes(entry.id);

              return (
                <Pressable
                  key={entry.id}
                  style={[
                    styles.cloudOption,
                    isSelected && styles.cloudOptionSelected,
                  ]}
                  onPress={() => toggleCatalogEntry(entry.id)}
                  disabled={isBusy}
                >
                  <Text
                    style={[
                      styles.cloudOptionText,
                      isSelected && styles.cloudOptionTextSelected,
                  ]}
                >
                    {entry.name}
                  </Text>
                </Pressable>
              );
            })}
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={[styles.primaryButton, isBusy && styles.disabledButton]}
          onPress={saveWithWatermark}
          disabled={isBusy}
        >
          {isSaving ? <ActivityIndicator color="#ffffff" /> : null}
          <Text style={styles.primaryButtonText}>
            {isSaving ? "Salvando..." : "Salvar com marca d'água"}
          </Text>
        </Pressable>
        <Pressable
          style={[styles.secondaryButton, isBusy && styles.disabledButton]}
          onPress={registerObservation}
          disabled={isRegistered || isBusy}
        >
          {isRegistering ? <ActivityIndicator color="#17324d" /> : null}
          <Text style={styles.secondaryButtonText}>
            {isRegistering
              ? "Registrando..."
              : isRegistered
                ? "Observação registrada"
                : "Registrar observação"}
          </Text>
        </Pressable>
        <Pressable
          style={[styles.ghostButton, isBusy && styles.disabledButton]}
          onPress={() => router.replace("/")}
          disabled={isBusy}
        >
          <Text style={styles.ghostButtonText}>Voltar ao Início</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function areSameIds(
  firstIds: CloudTypeId[],
  secondIds: CloudTypeId[],
): boolean {
  return areSameStringIds(firstIds, secondIds);
}

function areSameStringIds(firstIds: string[], secondIds: string[]): boolean {
  if (firstIds.length !== secondIds.length) {
    return false;
  }

  return firstIds.every((id) => secondIds.includes(id));
}

const CLOUD_LEVEL_LABELS: Record<CloudLevel, string> = {
  alta: "Alta",
  media: "Média",
  baixa: "Baixa",
  vertical: "Vertical",
};

const CATALOG_CATEGORY_LABELS: Record<CloudCatalogCategory, string> = {
  genero: "Gênero",
  especie: "Espécie",
  variedade: "Variedade",
  "recurso-suplementar": "Recurso suplementar",
  "nuvem-acessoria": "Nuvem acessória",
  "nuvem-especial": "Nuvem especial",
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#f7fbff",
    flex: 1,
  },
  content: {
    padding: 18,
    paddingBottom: 34,
  },
  centered: {
    alignItems: "center",
    backgroundColor: "#f7fbff",
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  title: {
    color: "#17324d",
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 10,
    textAlign: "center",
  },
  message: {
    color: "#5b7187",
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 22,
    textAlign: "center",
  },
  imageWrap: {
    backgroundColor: "#d8e7f3",
    borderRadius: 14,
    marginBottom: 18,
    overflow: "hidden",
  },
  image: {
    aspectRatio: 4 / 3,
    width: "100%",
  },
  watermark: {
    backgroundColor: "rgba(23, 50, 77, 0.76)",
    bottom: 0,
    left: 0,
    paddingHorizontal: 12,
    paddingVertical: 9,
    position: "absolute",
    right: 0,
  },
  watermarkText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
  },
  resultBox: {
    backgroundColor: "#eaf4fb",
    borderColor: "#c5d9eb",
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
    padding: 16,
  },
  kicker: {
    color: "#2b78c2",
    fontSize: 14,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  cloudName: {
    color: "#17324d",
    fontSize: 32,
    fontWeight: "800",
    marginTop: 6,
  },
  confidence: {
    color: "#40576d",
    fontSize: 17,
    fontWeight: "800",
  },
  note: {
    color: "#5b7187",
    fontSize: 14,
    lineHeight: 20,
    marginTop: 10,
  },
  fallbackNote: {
    color: "#9a3412",
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 18,
    marginTop: 10,
  },
  section: {
    backgroundColor: "#ffffff",
    borderColor: "#d8e7f3",
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
    padding: 16,
  },
  sectionTitle: {
    color: "#17324d",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 8,
  },
  sectionText: {
    color: "#40576d",
    fontSize: 16,
    lineHeight: 24,
  },
  predictionRow: {
    alignItems: "center",
    borderTopColor: "#c5d9eb",
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
    paddingTop: 12,
  },
  predictionName: {
    color: "#17324d",
    flex: 1,
    fontSize: 16,
    fontWeight: "800",
    marginRight: 12,
  },
  miniTitle: {
    color: "#17324d",
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 6,
    marginTop: 12,
  },
  catalogHint: {
    borderTopColor: "#d8e7f3",
    borderTopWidth: 1,
    marginTop: 12,
    paddingTop: 12,
  },
  catalogHintTitle: {
    color: "#17324d",
    fontSize: 16,
    fontWeight: "900",
  },
  catalogHintCategory: {
    color: "#2b78c2",
    fontSize: 12,
    fontWeight: "800",
    marginBottom: 6,
    marginTop: 2,
    textTransform: "uppercase",
  },
  bullet: {
    color: "#40576d",
    fontSize: 16,
    lineHeight: 24,
  },
  cloudOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  cloudOption: {
    backgroundColor: "#e6f0f8",
    borderColor: "#c5d9eb",
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  cloudOptionSelected: {
    backgroundColor: "#2b78c2",
    borderColor: "#2b78c2",
  },
  cloudOptionText: {
    color: "#17324d",
    fontSize: 13,
    fontWeight: "800",
  },
  cloudOptionTextSelected: {
    color: "#ffffff",
  },
  actions: {
    gap: 12,
    marginTop: 6,
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: "#2b78c2",
    borderRadius: 12,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    paddingVertical: 15,
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "800",
  },
  secondaryButton: {
    alignItems: "center",
    backgroundColor: "#e6f0f8",
    borderColor: "#c5d9eb",
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    paddingVertical: 15,
  },
  secondaryButtonText: {
    color: "#17324d",
    fontSize: 16,
    fontWeight: "800",
  },
  ghostButton: {
    alignItems: "center",
    paddingVertical: 12,
  },
  ghostButtonText: {
    color: "#2b78c2",
    fontSize: 16,
    fontWeight: "800",
  },
  disabledButton: {
    opacity: 0.58,
  },
});
