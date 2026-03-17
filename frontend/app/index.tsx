import React, { useMemo, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";



export default function Index() {
  const baseUrl = process.env.EXPO_PUBLIC_API_URL;
  const [first, setFirst] = useState("");
  const [second, setSecond] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  async function onSubmit() {
    setLoading(true);
    setResult(null);
    try {
      const resp = await fetch(`${baseUrl}/api/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ first, second }),
      });

      const data = await resp.json().catch(() => null);
      if (!resp.ok) {
        const msg = data?.error ?? `Request failed (${resp.status})`;
        Alert.alert("Error", msg);
        return;
      }

      setResult(
        `Saved to MongoDB!\nID: ${data.submission.id}\nFirst: ${data.submission.first}\nSecond: ${data.submission.second}`
      );
    } catch (e: any) {
      Alert.alert(
        "Network error",
        "Could not reach the backend. If you're on a physical phone, replace the base URL with your PC's LAN IP."
      );
    } finally {
      setLoading(false);
    }
  }

  const disabled = loading || first.trim().length === 0 || second.trim().length === 0;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Two Inputs → Backend</Text>
        <Text style={styles.subtitle}>API: {baseUrl}</Text>

        <View style={styles.card}>
          <Text style={styles.label}>First value</Text>
          <TextInput
            value={first}
            onChangeText={setFirst}
            placeholder="Type first value"
            autoCapitalize="none"
            style={styles.input}
          />

          <Text style={styles.label}>Second value</Text>
          <TextInput
            value={second}
            onChangeText={setSecond}
            placeholder="Type second value"
            autoCapitalize="none"
            style={styles.input}
          />

          <Pressable
            onPress={onSubmit}
            disabled={disabled}
            style={({ pressed }) => [
              styles.button,
              disabled && styles.buttonDisabled,
              pressed && !disabled && styles.buttonPressed,
            ]}
          >
            <Text style={styles.buttonText}>{loading ? "Submitting..." : "Submit"}</Text>
          </Pressable>
        </View>

        {result ? (
          <View style={styles.resultBox}>
            <Text style={styles.resultTitle}>Response</Text>
            <Text style={styles.resultText}>{result}</Text>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0b1220" },
  container: { flex: 1, padding: 20, gap: 14 },
  title: { color: "white", fontSize: 22, fontWeight: "700", marginTop: 6 },
  subtitle: { color: "#9fb0cc", fontSize: 12 },
  card: {
    backgroundColor: "#121c33",
    borderColor: "#1f2a44",
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  label: { color: "#c9d5ee", fontSize: 12, fontWeight: "600" },
  input: {
    backgroundColor: "#0b1220",
    borderColor: "#24304d",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: "white",
  },
  button: {
    marginTop: 6,
    backgroundColor: "#4f7cff",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  buttonPressed: { opacity: 0.85 },
  buttonDisabled: { backgroundColor: "#2a375a" },
  buttonText: { color: "white", fontWeight: "700" },
  resultBox: {
    backgroundColor: "#0f1730",
    borderColor: "#24304d",
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 6,
  },
  resultTitle: { color: "#c9d5ee", fontSize: 12, fontWeight: "700" },
  resultText: { color: "white", lineHeight: 20 },
});

