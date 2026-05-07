import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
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
import {
  deleteObservations,
  listObservations,
} from "@/src/services/observationService";
import { syncPendingObservations } from "@/src/services/syncService";
import { Observation } from "@/src/types/cloud";

export default function HistoryScreen() {
  const [observations, setObservations] = useState<Observation[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedObservationIds, setSelectedObservationIds] = useState<
    string[]
  >([]);
  const catalogEntries = listCloudCatalogEntries();
  const isBusy = isSyncing || isDeleting;

  const refreshObservations = useCallback(() => {
    const nextObservations = listObservations();
    setObservations(nextObservations);
    setSelectedObservationIds((currentIds) =>
      currentIds.filter((id) =>
        nextObservations.some((observation) => observation.id === id),
      ),
    );
  }, []);

  useFocusEffect(
    useCallback(() => {
      refreshObservations();
    }, [refreshObservations]),
  );

  async function handleSync() {
    if (isBusy) {
      return;
    }

    try {
      setIsSyncing(true);
      const result = await syncPendingObservations();
      refreshObservations();
      Alert.alert(
        result.skipped ? "Sincronização preparada" : "Sincronização",
        result.message,
      );
    } catch {
      Alert.alert(
        "Falha na sincronização",
        "Não foi possível enviar as observações agora.",
      );
    } finally {
      setIsSyncing(false);
    }
  }

  function toggleSelectedObservation(observationId: string) {
    if (isBusy) {
      return;
    }

    setSelectedObservationIds((currentIds) => {
      if (currentIds.includes(observationId)) {
        return currentIds.filter((id) => id !== observationId);
      }

      return [...currentIds, observationId];
    });
  }

  function toggleSelectAll() {
    if (isBusy) {
      return;
    }

    setSelectedObservationIds((currentIds) =>
      currentIds.length === observations.length
        ? []
        : observations.map((observation) => observation.id),
    );
  }

  function handleDeleteSelected() {
    if (selectedObservationIds.length === 0 || isBusy) {
      return;
    }

    Alert.alert(
      "Excluir registros",
      `${selectedObservationIds.length} registro(s) local(is) serão removidos do histórico deste aparelho.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => {
            setIsDeleting(true);
            try {
              deleteObservations(selectedObservationIds);
              setSelectedObservationIds([]);
              refreshObservations();
            } catch {
              Alert.alert(
                "Falha ao excluir",
                "Não foi possível excluir os registros selecionados.",
              );
            } finally {
              setIsDeleting(false);
            }
          },
        },
      ],
    );
  }

  if (observations.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>Nenhuma observação salva</Text>
        <Text style={styles.emptyText}>
          As observações registradas aparecem aqui e ficam disponíveis offline.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.actions}>
        <Pressable
          style={[styles.syncButton, isBusy && styles.disabledButton]}
          onPress={handleSync}
          disabled={isBusy}
        >
          {isSyncing ? <ActivityIndicator color="#ffffff" /> : null}
          <Text style={styles.syncButtonText}>
            {isSyncing ? "Sincronizando..." : "Sincronizar observações"}
          </Text>
        </Pressable>
        <View style={styles.selectionActions}>
          <Pressable
            style={[styles.secondaryButton, isBusy && styles.disabledButton]}
            onPress={toggleSelectAll}
            disabled={isBusy}
          >
            <Text style={styles.secondaryButtonText}>
              {selectedObservationIds.length === observations.length
                ? "Limpar seleção"
                : "Selecionar todos"}
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.deleteSelectedButton,
              (selectedObservationIds.length === 0 || isBusy) &&
                styles.disabledButton,
            ]}
            onPress={handleDeleteSelected}
            disabled={selectedObservationIds.length === 0 || isBusy}
          >
            {isDeleting ? <ActivityIndicator color="#ffffff" /> : null}
            <Text style={styles.deleteSelectedButtonText}>
              {isDeleting
                ? "Excluindo..."
                : `Excluir (${selectedObservationIds.length})`}
            </Text>
          </Pressable>
        </View>
      </View>

      {observations.map((observation) => {
        const predictedClouds = getCloudNames(
          observation.predictedCloudTypeIds,
        );
        const validatedClouds = getCloudNames(
          observation.correctedCloudTypeIds ??
            observation.predictedCloudTypeIds,
        );
        const catalogNames = getCatalogNames(
          observation.correctedCatalogEntryIds ??
            observation.predictedCatalogEntryIds,
          catalogEntries,
        );
        const wasCorrected =
          observation.correctedCloudTypeIds !== null &&
          observation.correctedCloudTypeIds !== undefined;
        const imageUri =
          observation.watermarkedImageUri || observation.imageUri;
        const isSelected = selectedObservationIds.includes(observation.id);

        return (
          <Pressable
            key={observation.id}
            style={[styles.card, isSelected && styles.cardSelected]}
            onPress={() => toggleSelectedObservation(observation.id)}
            disabled={isBusy}
          >
            <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
              {isSelected ? <Text style={styles.checkboxMark}>✓</Text> : null}
            </View>
            <Image source={{ uri: imageUri }} style={styles.image} />
            <View style={styles.cardContent}>
              <Text style={styles.cloudName}>{validatedClouds}</Text>
              {wasCorrected ? (
                <Text style={styles.correction}>
                  Validada: sugestão era {predictedClouds}
                </Text>
              ) : (
                <Text style={styles.correction}>Sugestões confirmadas</Text>
              )}
              {catalogNames ? (
                <Text style={styles.detail}>Específico: {catalogNames}</Text>
              ) : null}
              <Text style={styles.detail}>
                {Math.round(observation.confidence)}% de precisão
              </Text>
              <Text style={styles.detail}>
                {new Date(observation.observedAt).toLocaleString("pt-BR")}
              </Text>
              <Text style={styles.status}>
                {observation.synced ? "Sincronizada" : "Salva offline"}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function getCatalogNames(
  catalogEntryIds: string[] | null | undefined,
  catalogEntries: ReturnType<typeof listCloudCatalogEntries>,
): string {
  const names = (catalogEntryIds ?? [])
    .map((entryId) => {
      const entry = catalogEntries.find((item) => item.id === entryId);
      if (!entry) {
        return null;
      }

      return entry.name;
    })
    .filter((name) => name !== null);

  return names.join(", ");
}

function getCloudNames(cloudTypeIds: string[] | null | undefined): string {
  const names = (cloudTypeIds ?? [])
    .map(
      (cloudTypeId) => CLOUDS.find((cloud) => cloud.id === cloudTypeId)?.name,
    )
    .filter((name) => name !== undefined);

  return names.length > 0 ? names.join(", ") : "Nuvem desconhecida";
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#f7fbff",
    flex: 1,
  },
  content: {
    padding: 18,
    paddingBottom: 32,
  },
  actions: {
    gap: 10,
    marginBottom: 14,
  },
  syncButton: {
    alignItems: "center",
    backgroundColor: "#2b78c2",
    borderRadius: 12,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    paddingVertical: 14,
  },
  syncButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "800",
  },
  selectionActions: {
    flexDirection: "row",
    gap: 10,
  },
  secondaryButton: {
    alignItems: "center",
    backgroundColor: "#e6f0f8",
    borderColor: "#c5d9eb",
    borderRadius: 12,
    borderWidth: 1,
    flex: 1,
    paddingVertical: 12,
  },
  secondaryButtonText: {
    color: "#17324d",
    fontSize: 14,
    fontWeight: "800",
  },
  deleteSelectedButton: {
    alignItems: "center",
    backgroundColor: "#b42318",
    borderRadius: 12,
    flex: 1,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    paddingVertical: 12,
  },
  deleteSelectedButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "800",
  },
  disabledButton: {
    opacity: 0.58,
  },
  empty: {
    alignItems: "center",
    backgroundColor: "#f7fbff",
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  emptyTitle: {
    color: "#17324d",
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 10,
    textAlign: "center",
  },
  emptyText: {
    color: "#5b7187",
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
  },
  card: {
    backgroundColor: "#ffffff",
    borderColor: "#d8e7f3",
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    marginBottom: 14,
    overflow: "hidden",
  },
  cardSelected: {
    borderColor: "#2b78c2",
    borderWidth: 2,
  },
  checkbox: {
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderColor: "#93a9bd",
    borderRadius: 5,
    borderWidth: 2,
    height: 24,
    justifyContent: "center",
    left: 10,
    position: "absolute",
    top: 10,
    width: 24,
    zIndex: 1,
  },
  checkboxSelected: {
    backgroundColor: "#2b78c2",
    borderColor: "#2b78c2",
  },
  checkboxMark: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "900",
    lineHeight: 18,
  },
  image: {
    backgroundColor: "#d8e7f3",
    height: 116,
    width: 116,
  },
  cardContent: {
    flex: 1,
    justifyContent: "center",
    padding: 14,
  },
  cloudName: {
    color: "#17324d",
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 6,
  },
  detail: {
    color: "#40576d",
    fontSize: 14,
    lineHeight: 20,
  },
  correction: {
    color: "#5b7187",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 4,
  },
  status: {
    color: "#2b78c2",
    fontSize: 13,
    fontWeight: "800",
    marginTop: 6,
  },
});
