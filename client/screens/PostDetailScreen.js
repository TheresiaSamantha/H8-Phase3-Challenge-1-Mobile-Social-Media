import { View, Text, StyleSheet } from "react-native";

export default function PostDetailScreen({ route }) {
  const { id } = route.params || {};
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Post Detail</Text>
      <Text>ID: {id ?? "N/A"}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 16 },
  title: { fontSize: 20, fontWeight: "600", marginBottom: 8 },
});
