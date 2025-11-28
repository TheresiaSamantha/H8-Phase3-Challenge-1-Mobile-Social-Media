import {
  View,
  Text,
  StyleSheet,
  Button,
  Image,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useContext } from "react";
import { deleteItemAsync } from "expo-secure-store";
import { AuthContext } from "../contexts/AuthContext";
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
import { useRoute } from "@react-navigation/native";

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
    }
  }
`;

const getFollowersCount = (followers) => {
  if (!followers || followers.length === 0) return 0;
  return followers.length;
};

export default function ProfileScreen({ navigation }) {
  const { setIsSignedIn } = useContext(AuthContext);
  const route = useRoute();
  const viewingUserId = route?.params?.userId; // if present, viewing other user's profile

  const {
    data: ownData,
    loading: loadingOwn,
    error: errorOwn,
  } = useQuery(GET_OWN_PROFILE);

  const ownId = ownData?.userOwnProfile?._id;
  const viewingOther = !!viewingUserId && viewingUserId !== ownId;
  const {
    data: otherData,
    loading: loadingOther,
    error: errorOther,
  } = useQuery(GET_USER_DETAIL, {
    variables: { userByIdId: viewingUserId },
    skip: !viewingOther,
  });

  const isOwnProfile = !viewingOther;
  const profile = isOwnProfile ? ownData?.userOwnProfile : otherData?.userByID;
  const name = profile?.name || "";
  const username =
    profile?.username || (profile?.email ? profile.email.split("@")[0] : "");
  const followers = getFollowersCount(profile?.follower);

  if ((loadingOwn && isOwnProfile) || (loadingOther && !isOwnProfile)) {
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

  if ((errorOwn && isOwnProfile) || (errorOther && !isOwnProfile)) {
    return (
      <View style={[styles.container, { paddingTop: 32 }]}>
        <Text>Gagal memuat profil.</Text>
      </View>
    );
  }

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
        {isOwnProfile ? (
          <TouchableOpacity style={styles.actionBtn}>
            <Text
              style={styles.actionBtnText}
              onPress={async () => {
                await deleteItemAsync("token");
                setIsSignedIn(false);
              }}
            >
              Logout
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.actionBtn}>
            <Text style={styles.actionBtnText}>
              {/* jika belum diikuti => Follow; jika sudah diikuti => Following */}
              Follow
            </Text>
          </TouchableOpacity>
        )}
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
  actionBtn: {
    flex: 1,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
  },
  actionBtnText: { fontWeight: "600" },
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
