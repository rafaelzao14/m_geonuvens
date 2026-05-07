import { Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.title}>GeoNuvens</Text>
        <Text style={styles.subtitle}>
          Identifique nuvens e aprenda climatologia
        </Text>
      </View>

      <View style={styles.actions}>
        <Link href="/camera" style={styles.primaryButton}>
          Tirar foto
        </Link>
        <Link href="/gallery" style={styles.button}>
          Enviar da galeria
        </Link>
        <Link href="/atlas" style={styles.button}>
          Atlas de nuvens
        </Link>
        <Link href="/atlas-new" style={styles.button}>
          Novo registro atlas
        </Link>
        <Link href="/history" style={styles.button}>
          Histórico
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#f7fbff",
  },
  hero: {
    marginBottom: 40,
  },
  title: {
    color: "#17324d",
    fontSize: 42,
    fontWeight: "800",
    textAlign: "center",
  },
  subtitle: {
    color: "#5b7187",
    fontSize: 18,
    lineHeight: 26,
    marginTop: 12,
    textAlign: "center",
  },
  actions: {
    gap: 14,
  },
  primaryButton: {
    backgroundColor: "#2b78c2",
    borderRadius: 12,
    color: "#ffffff",
    fontSize: 17,
    fontWeight: "700",
    overflow: "hidden",
    paddingHorizontal: 18,
    paddingVertical: 16,
    textAlign: "center",
  },
  button: {
    backgroundColor: "#e6f0f8",
    borderColor: "#c5d9eb",
    borderRadius: 12,
    borderWidth: 1,
    color: "#17324d",
    fontSize: 17,
    fontWeight: "700",
    overflow: "hidden",
    paddingHorizontal: 18,
    paddingVertical: 16,
    textAlign: "center",
  },
});
