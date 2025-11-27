import {
  View,
  TextInput,
  FlatList,
  Text,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useState, useEffect, useMemo } from "react";

export default function SearchScreen() {
  const [q, setQ] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch all users once; then filter locally by username or name
  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("http://localhost:4000/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: `query { users { _id username name email } }`,
          }),
        });
        const json = await res.json();
        if (json.errors) throw new Error(json.errors[0].message);
        setUsers(json.data.users || []);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const filtered = useMemo(() => {
    if (!q.trim()) return users;
    const needle = q.toLowerCase();
    return users.filter(
      (u) =>
        (u.username && u.username.toLowerCase().includes(needle)) ||
        (u.name && u.name.toLowerCase().includes(needle))
    );
  }, [q, users]);

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Cari username atau nama..."
        value={q}
        onChangeText={setQ}
      />
      {loading && <ActivityIndicator style={{ marginVertical: 12 }} />}
      {error && <Text style={styles.error}>Error: {error}</Text>}
      {!loading && !error && (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item._id || item.username}
          renderItem={({ item }) => (
            <View style={styles.itemRow}>
              <Text style={styles.username}>@{item.username}</Text>
              <Text style={styles.name}>{item.name}</Text>
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.empty}>Tidak ada hasil.</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  itemRow: { paddingVertical: 10, borderBottomWidth: 1, borderColor: "#eee" },
  username: { fontWeight: "600" },
  name: { color: "#555" },
  empty: { textAlign: "center", marginTop: 24, color: "#666" },
  error: { color: "red", marginVertical: 12 },
});
