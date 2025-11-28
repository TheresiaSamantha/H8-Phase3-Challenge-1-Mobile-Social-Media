import {
  View,
  TextInput,
  FlatList,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Image,
} from "react-native";
import { useState, useEffect, useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";

export default function SearchScreen() {
  const [q, setQ] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [followState, setFollowState] = useState({});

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

  const formatFollowers = (n) => {
    if (n >= 1000) {
      const v = (n / 1000).toFixed(1).replace(".", ",");
      return `${v}RB pengikut`;
    }
    return `${n} pengikut`;
  };

  // Add a synthetic follower count for UI demo purposes
  const enriched = useMemo(() => {
    return users.map((u) => {
      const seed = (u._id || u.username || "0").length * 9973;
      const followers = (seed % 50000) + 120; // range 120..50119
      return { ...u, followers };
    });
  }, [users]);

  const filtered = useMemo(() => {
    if (!q.trim()) return enriched;
    const needle = q.toLowerCase();
    return enriched.filter(
      (u) =>
        (u.username && u.username.toLowerCase().includes(needle)) ||
        (u.name && u.name.toLowerCase().includes(needle))
    );
  }, [q, enriched]);

  const toggleFollow = (id) => {
    setFollowState((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchWrapper}>
        <Ionicons
          name="search"
          size={18}
          color="#666"
          style={{ marginRight: 6 }}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Cari Useername atau Nama"
          value={q}
          onChangeText={setQ}
          placeholderTextColor="#999"
        />
      </View>
      {loading && <ActivityIndicator style={{ marginVertical: 16 }} />}
      {error && <Text style={styles.error}>Error: {error}</Text>}
      {!loading && !error && (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item._id || item.username}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          renderItem={({ item }) => {
            const isFollowing = !!followState[item._id || item.username];
            return (
              <View style={styles.itemRow}>
                <Image
                  source={{
                    uri: `https://placehold.co/56x56/png?text=${
                      item.username?.charAt(0) || "U"
                    }`,
                  }}
                  style={styles.avatar}
                />
                <View style={styles.itemTextWrap}>
                  <Text numberOfLines={1} style={styles.username}>
                    @{item.username}
                  </Text>
                  <Text numberOfLines={1} style={styles.name}>
                    {item.name || "(no name)"}
                  </Text>
                  <Text style={styles.followers}>
                    {formatFollowers(item.followers)}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.followBtn, isFollowing && styles.followingBtn]}
                  onPress={() => toggleFollow(item._id || item.username)}
                >
                  <Text
                    style={[
                      styles.followBtnText,
                      isFollowing && styles.followingBtnText,
                    ]}
                  >
                    {isFollowing ? "Mengikuti" : "Ikuti"}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          }}
          ListEmptyComponent={
            <Text style={styles.empty}>Tidak ada hasil.</Text>
          }
          contentContainerStyle={
            filtered.length === 0 && { flexGrow: 1, justifyContent: "center" }
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f2f2f2",
    borderRadius: 24,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 15 },
  separator: { height: 1, backgroundColor: "#eee" },
  itemRow: { flexDirection: "row", alignItems: "center", paddingVertical: 14 },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
    backgroundColor: "#ddd",
  },
  itemTextWrap: { flex: 1 },
  username: { fontWeight: "700", fontSize: 15, color: "#111" },
  name: { color: "#555", marginTop: 2, fontSize: 13 },
  followers: { color: "#666", marginTop: 2, fontSize: 12 },
  followBtn: {
    backgroundColor: "#000",
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
  },
  followingBtn: { backgroundColor: "#e5e5e5" },
  followBtnText: { color: "#fff", fontWeight: "600", fontSize: 13 },
  followingBtnText: { color: "#111" },
  empty: { textAlign: "center", marginTop: 24, color: "#666" },
  error: { color: "red", marginVertical: 12, textAlign: "center" },
});
