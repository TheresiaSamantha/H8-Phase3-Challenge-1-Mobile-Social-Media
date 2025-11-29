import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useContext, useEffect, useState } from "react";
import { gql } from "@apollo/client";
import { useQuery, useMutation } from "@apollo/client/react";
import { useRoute } from "@react-navigation/native";
import { AuthContext } from "../contexts/AuthContext";

// Query to get another user's detail
const GET_USER_DETAIL = gql`
  query UserByID($userByIdId: ID!) {
    userByID(id: $userByIdId) {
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
      isFollowing
    }
  }
`;

// Mutation to follow a user
const MUTATION_FOLLOW_USER = gql`
  mutation AddFollow($followingId: ID!) {
    addFollow(followingId: $followingId) {
      followerId
      followingId
      createdAt
    }
  }
`;

const getFollowersCount = (followers) => {
  if (!followers || followers.length === 0) return 0;
  return followers.length;
};

export default function DetailUserScreen() {
  const route = useRoute();
  const viewingUserId = route?.params?.userId;
  const { setIsSignedIn } = useContext(AuthContext);

  const {
    data: otherData,
    loading: loadingOther,
    error: errorOther,
  } = useQuery(GET_USER_DETAIL, {
    variables: { userByIdId: viewingUserId },
    skip: !viewingUserId,
    fetchPolicy: "network-only",
  });

  const [following, setFollowing] = useState(false);
  const [runFollow, { loading: followLoading }] = useMutation(
    MUTATION_FOLLOW_USER,
    {
      variables: { followingId: viewingUserId },
      onCompleted: () => setFollowing(true),
      onError: () => {},
    }
  );

  useEffect(() => {
    if (otherData?.userByID) {
      setFollowing(!!otherData.userByID.isFollowing);
    }
  }, [otherData?.userByID?.isFollowing]);

  if (loadingOther) {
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

  if (errorOther || !otherData?.userByID) {
    return (
      <View style={[styles.container, { paddingTop: 32 }]}>
        <Text>Gagal memuat profil.</Text>
      </View>
    );
  }

  const profile = otherData.userByID;
  const name = profile?.name || "";
  const username =
    profile?.username || (profile?.email ? profile.email.split("@")[0] : "");
  const followers = getFollowersCount(profile?.follower);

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

      {/* Followers */}
      <View style={styles.followRow}>
        <Image
          source={{ uri: "https://placehold.co/28x28" }}
          style={styles.followAvatar}
        />
        <Text style={styles.followText}>{followers} pengikut</Text>
      </View>

      {/* Follow Button */}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={[styles.followBtn, following && styles.followingBtn]}
          activeOpacity={0.8}
          disabled={following || followLoading}
          onPress={() => {
            if (following || followLoading || !viewingUserId) return;
            runFollow().catch(() => {});
          }}
        >
          <Text
            style={[styles.followTextBtn, following && styles.followingBtnText]}
          >
            {following ? "Mengikuti" : "Ikuti"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabsRow}>
        <Text style={[styles.tabText, styles.tabActive]}>Threads</Text>
        <Text style={styles.tabText}>Balasan</Text>
        <Text style={styles.tabText}>Media</Text>
        <Text style={styles.tabText}>Postingan ulang</Text>
      </View>

      {/* Complete your profile cards */}
      <Text style={styles.sectionTitle}>Selesaikan profil Anda</Text>
      <View style={styles.cardsRow}>
        <View style={styles.cardBox}>
          <View style={styles.cardIconWrap}>
            <Text style={styles.cardIcon}>✎</Text>
          </View>
          <Text style={styles.cardTitle}>Buat utas</Text>
          <Text style={styles.cardDesc}>
            Sampaikan apa yang Anda pikirkan atau bagikan sorotan terbaru.
          </Text>
          <TouchableOpacity style={styles.cardCta}>
            <Text style={styles.cardCtaText}>Buat</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.cardBox}>
          <View style={styles.cardIconWrap}>
            <Text style={styles.cardIcon}>✎</Text>
          </View>
          <Text style={styles.cardTitle}>Tambahkan bio</Text>
          <Text style={styles.cardDesc}>
            Perkenalkan diri Anda dan ceritakan apa yang Anda sukai.
          </Text>
          <TouchableOpacity style={styles.cardCta}>
            <Text style={styles.cardCtaText}>Tambahkan</Text>
          </TouchableOpacity>
        </View>
      </View>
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
  followBtn: {
    flex: 1,
    backgroundColor: "#000",
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
  },
  followTextBtn: { fontWeight: "600", color: "#fff" },
  followingBtn: { backgroundColor: "#e5e5e5" },
  followingBtnText: { color: "#111", fontWeight: "600" },
  tabsRow: { flexDirection: "row", marginTop: 16, gap: 18 },
  tabText: { color: "#777" },
  tabActive: { color: "#000", fontWeight: "700" },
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
