import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
import { useMemo } from "react";

const GET_POST_DETAIL = gql`
  query PostById($postByIdId: ID!) {
    postById(id: $postByIdId) {
      content
      createdAt
      imageUrl
      authorId
      tags
      detailAuthor {
        name
        email
      }
      comments {
        username
        content
      }
      likes {
        username
      }
    }
  }
`;

export default function PostDetailScreen({ route }) {
  const { data, loading, error, refetch } = useQuery(GET_POST_DETAIL, {
    variables: {
      postByIdId: route?.params?.id,
    },
    skip: !route?.params?.id,
  });

  const toMs = (val) => {
    if (!val) return NaN;
    const direct = new Date(val).getTime();
    if (!Number.isNaN(direct)) return direct;
    const n = Number(val);
    if (!Number.isNaN(n)) return n > 1e12 ? n : n * 1000;
    return NaN;
  };

  const timeString = useMemo(() => {
    const ms = toMs(data?.postById?.createdAt);
    if (Number.isNaN(ms)) return "";
    const diffSec = Math.floor((Date.now() - ms) / 1000);
    if (diffSec < 60) return `${diffSec}s`;
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h`;
    return `${Math.floor(diffSec / 86400)}d`;
  }, [data?.postById?.createdAt]);

  const toRelative = (iso) => {
    const ms = toMs(iso);
    if (Number.isNaN(ms)) return "";
    const diff = Math.floor((Date.now() - ms) / 1000);
    if (diff < 60) return `${diff}s`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    return `${Math.floor(diff / 86400)}d`;
  };

  if (loading) {
    return (
      <View
        style={[
          styles.container,
          { alignItems: "center", justifyContent: "center" },
        ]}
      >
        <ActivityIndicator size="small" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, { paddingTop: 32 }]}>
        <Text>Gagal memuat postingan.</Text>
        <Text style={{ color: "#888", marginTop: 4 }}>
          {String(error.message || error)}
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 24 }}
    >
      <View style={styles.authorRow}>
        <Image
          source={{ uri: "https://placehold.co/64x64" }}
          style={styles.avatar}
        />
        <View style={{ flex: 1 }}>
          <View style={styles.nameTimeRow}>
            <Text style={styles.name}>
              {data?.postById?.detailAuthor?.name || "Pengguna"}
            </Text>
            <Text style={styles.dot}> • </Text>
            <Text style={styles.time}>{timeString}</Text>
          </View>
          {/* <Text style={styles.subtitle}>11.535 kali dilihat</Text> */}
        </View>
        <TouchableOpacity style={styles.followBtn}>
          <Text style={styles.followText}>Ikuti</Text>
        </TouchableOpacity>
      </View>

      <View style={{ marginTop: 12 }}>
        <Text style={styles.content}>{data?.postById?.content}</Text>
      </View>

      {data?.postById?.imageUrl ? (
        <Image
          source={{ uri: data?.postById?.imageUrl }}
          style={styles.image}
          resizeMode="cover"
        />
      ) : null}

      <View style={styles.actionsRow}>
        <View style={styles.actionGroup}>
          <Ionicons name="heart-outline" size={22} color="#333" />
          <Text style={styles.actionCount}>
            {data?.postById?.likes?.length}
          </Text>
        </View>
        <View style={styles.actionGroup}>
          <Ionicons name="chatbubble-ellipses-outline" size={22} color="#333" />
          <Text style={styles.actionCount}>
            {data?.postById?.comments?.length}
          </Text>
        </View>
        <View style={styles.actionGroup}>
          <Ionicons name="repeat" size={22} color="#333" />
          <Text style={styles.actionCount}>0</Text>
        </View>
        <View style={{ flex: 1 }} />
        <Ionicons name="ellipsis-horizontal" size={22} color="#333" />
      </View>

      <View style={{ marginTop: 16 }}>
        {(data?.postById?.comments || []).slice(0, 3).map((c, idx) => (
          <View key={idx} style={styles.commentRow}>
            <View style={styles.commentHeader}>
              <Image
                source={{ uri: "https://placehold.co/40x40" }}
                style={styles.commentAvatar}
              />
              <Text style={styles.commentUser}>@{c.username || "user"}</Text>
              <Text style={styles.dot}> • </Text>
              {c.createdAt ? (
                <Text style={styles.time}>{toRelative(c.createdAt)}</Text>
              ) : null}
              <View style={{ flex: 1 }} />
              <Ionicons name="ellipsis-horizontal" size={18} color="#555" />
            </View>
            <Text style={styles.commentText}>{c.content}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 16 },
  authorRow: { flexDirection: "row", alignItems: "center" },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
    backgroundColor: "#eee",
  },
  nameTimeRow: { flexDirection: "row", alignItems: "center" },
  name: { fontWeight: "700" },
  dot: { color: "#888" },
  time: { color: "#888" },
  subtitle: { color: "#666", fontSize: 12 },
  followBtn: {
    borderWidth: 1,
    borderColor: "#333",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  followText: { fontWeight: "600" },
  content: { fontSize: 16 },
  image: {
    width: "100%",
    height: 300,
    borderRadius: 12,
    marginTop: 10,
    backgroundColor: "#f2f2f2",
  },
  actionsRow: { flexDirection: "row", alignItems: "center", marginTop: 12 },
  actionGroup: { flexDirection: "row", alignItems: "center", marginRight: 18 },
  actionCount: { marginLeft: 6, color: "#555" },
  commentRow: { marginBottom: 16 },
  commentHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  commentAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginRight: 8,
    backgroundColor: "#eee",
  },
  commentUser: { fontWeight: "600" },
  commentText: { fontSize: 14 },
});
