import {
  View,
  Text,
  StyleSheet,
  Button,
  Image,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useContext, useState } from "react";
import { deleteItemAsync } from "expo-secure-store";
import { AuthContext } from "../contexts/AuthContext";
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
import { useNavigation } from "@react-navigation/native";

const GET_OWN_PROFILE = gql`
  query UserOwnProfile {
    userOwnProfile {
      _id
      email
      name
      username
      follower {
        followerId
      }
      following {
        followingId
      }
    }
  }
`;

// Detail user query & follow mutation moved to DetailUserScreen.js

const GET_USER_BY_ID = gql`
  query UserByID($userByIdId: ID!) {
    userByID(id: $userByIdId) {
      _id
      username
      name
    }
  }
`;

function OwnUserRow({ userId }) {
  const navigation = useNavigation();
  const { data } = useQuery(GET_USER_BY_ID, {
    variables: { userByIdId: userId },
    skip: !userId,
    fetchPolicy: "cache-first",
  });
  const u = data?.userByID;
  const username = u?.username || "user";
  const name = u?.name || "Pengguna";
  return (
    <TouchableOpacity
      style={styles.userRow}
      activeOpacity={0.85}
      onPress={() => navigation.navigate("DetailUser", { userId })}
    >
      <Image
        source={{
          uri: `https://placehold.co/48x48/png?text=${
            username?.charAt(0) || "U"
          }`,
        }}
        style={styles.userAvatar}
      />
      <View style={{ flex: 1 }}>
        <Text style={styles.userUsername}>@{username}</Text>
        <Text style={styles.userName}>{name}</Text>
      </View>
    </TouchableOpacity>
  );
}

const getFollowersCount = (followers) => {
  if (!followers || followers.length === 0) return 0;
  return followers.length;
};

export default function ProfileScreen({ navigation }) {
  const { setIsSignedIn } = useContext(AuthContext);
  const { data: ownData, loading, error } = useQuery(GET_OWN_PROFILE);
  const [activeTab, setActiveTab] = useState("followers");

  if (loading) {
    return (
      <View
        style={[
          styles.container,
          { alignItems: "center", justifyContent: "center" },
        ]}
      >
        <Text>Loading profile...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, { paddingTop: 32 }]}>
        <Text style={{ marginBottom: 12 }}>Gagal memuat profil.</Text>
        <TouchableOpacity style={styles.actionBtnLogout}>
          <Text
            style={styles.actionBtnLogoutText}
            onPress={async () => {
              await deleteItemAsync("token");
              setIsSignedIn(false);
            }}
          >
            Logout
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  const profile = ownData?.userOwnProfile;
  const name = profile?.name || "";
  const username =
    profile?.username || (profile?.email ? profile.email.split("@")[0] : "");
  const followers = getFollowersCount(profile?.follower);
  const followerIds = Array.isArray(profile?.follower)
    ? profile.follower.map((f) => f?.followerId).filter(Boolean)
    : [];
  const followingIds = Array.isArray(profile?.following)
    ? profile.following.map((f) => f?.followingId).filter(Boolean)
    : [];
  const listIds = activeTab === "followers" ? followerIds : followingIds;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 24 }}
    >
      {/* Header row with avatar and actions */}
      <View style={styles.headerRow}>
        <Image
          source={{ uri: "https://placehold.co/64x64" }}
          style={styles.avatar}
        />
        <View style={{ flex: 1 }} />
        <TouchableOpacity style={styles.circleBtn}>
          <Text style={styles.circleIcon}>＋</Text>
        </TouchableOpacity>
      </View>

      {/* Name + username */}
      <Text style={styles.name}>{name}</Text>
      <Text style={styles.username}>{username}</Text>

      {/* Followers ketika diklik muncul followers list */}
      <View style={styles.followRow}>
        <Image
          source={{ uri: "https://placehold.co/28x28" }}
          style={styles.followAvatar}
        />
        <Text style={styles.followText}>{followers} pengikut</Text>
      </View>

      {/* Action buttons 
        - kalau profil sendiri: Logout
        - kalau profil orang lain: tommbol Follow dengan ketentuan sebagai berikut:
          - kalau belum diikuti: Follow
          - kalau sudah diikuti: Following
      */}
      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.actionBtnLogout}>
          <Text
            style={styles.actionBtnLogoutText}
            onPress={async () => {
              await deleteItemAsync("token");
              setIsSignedIn(false);
            }}
          >
            Logout
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabsRow}>
        <TouchableOpacity
          onPress={() => setActiveTab("followers")}
          style={{ paddingVertical: 4 }}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "followers" && styles.tabActive,
            ]}
          >
            Follower
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab("following")}
          style={{ paddingVertical: 4 }}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "following" && styles.tabActive,
            ]}
          >
            Following
          </Text>
        </TouchableOpacity>
      </View>

      {listIds.length === 0 ? (
        <Text style={{ color: "#777", marginTop: 10 }}>
          Tidak ada {activeTab === "followers" ? "follower" : "following"}
        </Text>
      ) : (
        listIds.map((uid) => <OwnUserRow key={uid} userId={uid} />)
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 16 },
  headerRow: { flexDirection: "row", alignItems: "center" },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: "#eee" },
  circleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#f2f2f2",
    alignItems: "center",
    justifyContent: "center",
  },
  circleIcon: { fontSize: 18 },
  name: { fontSize: 26, fontWeight: "700", marginTop: 12 },
  username: { fontSize: 14, color: "#555", marginTop: 4 },
  pillsRow: { flexDirection: "row", marginTop: 10 },
  pill: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pillText: { color: "#333" },
  followRow: { flexDirection: "row", alignItems: "center", marginTop: 10 },
  followAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 8,
    backgroundColor: "#eee",
  },
  followText: { color: "#333" },
  actionsRow: { flexDirection: "row", marginTop: 14 },
  actionBtnLogout: {
    flex: 1,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
  },
  actionBtnLogoutText: { fontWeight: "600" },
  followBtn: {
    flex: 1,
    backgroundColor: "#000",
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
  },
  followText: { fontWeight: "600", color: "#fff" },
  followingBtn: { backgroundColor: "#e5e5e5" },
  followingBtnText: { color: "#111", fontWeight: "600" },
  tabsRow: { flexDirection: "row", marginTop: 16, gap: 18 },
  tabText: { color: "#777" },
  tabActive: { color: "#000", fontWeight: "700" },
  userRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
    backgroundColor: "#ddd",
  },
  userUsername: { fontWeight: "700", fontSize: 14, color: "#111" },
  userName: { color: "#555", fontSize: 13 },
  sectionTitle: { color: "#777", marginTop: 16 },
  cardsRow: { flexDirection: "row", gap: 12, marginTop: 8 },
  cardBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 12,
    padding: 12,
  },
  cardIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f2f2f2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  cardIcon: { fontSize: 18 },
  cardTitle: { fontWeight: "700", marginBottom: 4 },
  cardDesc: { color: "#555", marginBottom: 10 },
  cardCta: {
    backgroundColor: "#000",
    borderRadius: 20,
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  cardCtaText: { color: "#fff", fontWeight: "600" },
});
