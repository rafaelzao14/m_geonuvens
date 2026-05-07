import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import "react-native-reanimated";

import { initDatabase } from "@/src/database/database";

export default function RootLayout() {
  useEffect(() => {
    initDatabase();
  }, []);

  return (
    <>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#eaf4fb" },
          headerTintColor: "#17324d",
          headerTitleStyle: { fontWeight: "700" },
          contentStyle: { backgroundColor: "#f7fbff" },
        }}
      >
        <Stack.Screen name="index" options={{ title: "GeoNuvens" }} />
        <Stack.Screen name="camera" options={{ title: "Câmera" }} />
        <Stack.Screen name="gallery" options={{ title: "Galeria" }} />
        <Stack.Screen name="result" options={{ title: "Resultado" }} />
        <Stack.Screen name="atlas" options={{ title: "Atlas de Nuvens" }} />
        <Stack.Screen name="atlas-new" options={{ title: "Nova entrada" }} />
        <Stack.Screen name="history" options={{ title: "Histórico" }} />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}
