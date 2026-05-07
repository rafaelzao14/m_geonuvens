import { listPendingObservations, markObservationSynced } from '@/src/services/observationService';
import { syncObservations } from '@/src/services/geonuvensApi';

export interface SyncResult {
  sent: number;
  skipped: boolean;
  message: string;
}

export async function syncPendingObservations(): Promise<SyncResult> {
  if (!process.env.EXPO_PUBLIC_GEONUVENS_API_URL) {
    return {
      sent: 0,
      skipped: true,
      message: 'API online ainda não configurada. Defina EXPO_PUBLIC_GEONUVENS_API_URL para enviar observações.',
    };
  }

  const pendingObservations = listPendingObservations();
  if (pendingObservations.length === 0) {
    return {
      sent: 0,
      skipped: false,
      message: 'Não há observações pendentes para sincronizar.',
    };
  }

  await syncObservations(pendingObservations);

  pendingObservations.forEach((observation) => {
    markObservationSynced(observation.id);
  });

  return {
    sent: pendingObservations.length,
    skipped: false,
    message: `${pendingObservations.length} observação(ões) enviada(s) para a API.`,
  };
}
