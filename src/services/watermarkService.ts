import { RefObject } from 'react';
import { View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

export async function captureWatermarkedView(viewRef: RefObject<View | null>): Promise<string> {
  if (!viewRef.current) {
    throw new Error("View de marca d'água indisponível.");
  }

  return captureRef(viewRef, {
    format: 'jpg',
    quality: 0.95,
  });
}
