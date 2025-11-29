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
import { gql } from "@apollo/client";
import { useMutation, useQuery } from "@apollo/client/react";
import { useNavigation } from "@react-navigation/native";

const GET_USER_SEARCH = gql`
  query UserByNameOrUsername($identifier: String!) {
    userByNameOrUsername(identifier: $identifier) {
      _id
      name
      username
      follower {
        followerId
      }
      following {
        followerId
        followingId
      }
      isFollowing
    }
  }
`;
const GET_USER_OWN = gql`
  query UserOwnProfile {
    userOwnProfile {
      _id
    }
  }
`;

const MUTATION_FOLLOW_USER = gql`
  mutation AddFollow($followingId: ID!) {
    addFollow(followingId: $followingId) {
      followerId
      followingId
      createdAt
    }
  }
`;

export default function SearchScreen() {
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [followState, setFollowState] = useState({});
  const navigation = useNavigation();

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);

  const { data, loading, error } = useQuery(GET_USER_SEARCH, {
    variables: { identifier: debouncedQ },
    skip: !debouncedQ,
    fetchPolicy: "network-only",
  });
  const { data: ownData } = useQuery(GET_USER_OWN);
  const [runFollow, { loading: followLoading }] =
    useMutation(MUTATION_FOLLOW_USER);

  const formatFollowers = (followersArr) => {
    const n = Array.isArray(followersArr) ? followersArr.length : 0;
    if (n >= 1000) {
      const v = (n / 1000).toFixed(1).replace(".", ",");
      return `${v}RB pengikut`;
    }
    return `${n} pengikut`;
  };

  const results = useMemo(() => {
    const raw = data?.userByNameOrUsername;
    if (!debouncedQ) return [];
    if (!raw) return [];
    return Array.isArray(raw) ? raw : [raw];
  }, [data, debouncedQ]);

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
          placeholder="Cari Username atau Nama"
          value={q}
          onChangeText={setQ}
          placeholderTextColor="#999"
        />
      </View>
      {loading && <ActivityIndicator style={{ marginVertical: 16 }} />}
      {error && <Text style={styles.error}>Error: {error}</Text>}
      {!loading && !error && debouncedQ.length > 0 && (
        <FlatList
          data={results}
          keyExtractor={(item) => item._id || item.username}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          renderItem={({ item }) => {
            const key = item._id || item.username;
            const isFollowing = !!item.isFollowing || !!followState[key];
            return (
              <TouchableOpacity
                style={styles.itemRow}
                activeOpacity={0.85}
                onPress={() => {
                  const ownId = ownData?.userOwnProfile?._id;
                  const targetId = item._id;
                  if (ownId && targetId && ownId === targetId) {
                    navigation.navigate("Profile");
                  } else {
                    navigation.navigate("DetailUser", { userId: targetId });
                  }
                }}
              >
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
                    {formatFollowers(item.follower)}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.followBtn, isFollowing && styles.followingBtn]}
                  onPress={() => {
                    if (isFollowing || followLoading) return;
                    if (!item._id) return;
                    runFollow({ variables: { followingId: item._id } })
                      .then(() => {
                        setFollowState((prev) => ({ ...prev, [key]: true }));
                      })
                      .catch(() => {});
                  }}
                  disabled={isFollowing || followLoading}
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
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={
            <Text style={styles.empty}>Tidak ada hasil.</Text>
          }
          contentContainerStyle={
            results.length === 0 && { flexGrow: 1, justifyContent: "center" }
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
