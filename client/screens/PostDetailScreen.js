import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function PostDetailScreen({ route }) {
  const { id, post } = route.params || {};
  const author = post?.authorName || "ranch0w";
  const createdAt = post?.createdAt || new Date().toISOString();
  const content = post?.content || "The feeling 🔥 😭\n#meme";
  const imageUrl = post?.imageUrl || "https://placehold.co/600x400/png";
  const stats = {
    likes: post?.likes?.length || 77,
    comments: post?.comments?.length || 9,
    reposts: 11,
  };

  const toRelative = (iso) => {
    const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
    if (diff < 60) return `${diff}s`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    return `${Math.floor(diff / 86400)}d`;
  };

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
            <Text style={styles.name}>{author}</Text>
            <Text style={styles.dot}> • </Text>
            <Text style={styles.time}>{toRelative(createdAt)}</Text>
          </View>
          <Text style={styles.subtitle}>11.535 kali dilihat</Text>
        </View>
        <TouchableOpacity style={styles.followBtn}>
          <Text style={styles.followText}>Ikuti</Text>
        </TouchableOpacity>
      </View>

      <View style={{ marginTop: 12 }}>
        <Text style={styles.content}>{content}</Text>
      </View>

      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={styles.image}
          resizeMode="cover"
        />
      ) : null}

      <View style={styles.actionsRow}>
        <View style={styles.actionGroup}>
          <Ionicons name="heart-outline" size={22} color="#333" />
          <Text style={styles.actionCount}>{stats.likes}</Text>
        </View>
        <View style={styles.actionGroup}>
          <Ionicons name="chatbubble-ellipses-outline" size={22} color="#333" />
          <Text style={styles.actionCount}>{stats.comments}</Text>
        </View>
        <View style={styles.actionGroup}>
          <Ionicons name="repeat" size={22} color="#333" />
          <Text style={styles.actionCount}>{stats.reposts}</Text>
        </View>
        <View style={{ flex: 1 }} />
        <Ionicons name="ellipsis-horizontal" size={22} color="#333" />
      </View>

      <View style={{ marginTop: 16 }}>
        {(post?.comments || []).slice(0, 3).map((c, idx) => (
          <View key={idx} style={styles.commentRow}>
            <View style={styles.commentHeader}>
              <Image
                source={{ uri: "https://placehold.co/40x40" }}
                style={styles.commentAvatar}
              />
              <Text style={styles.commentUser}>@{c.username || "user"}</Text>
              <Text style={styles.dot}> • </Text>
              <Text style={styles.time}>
                {toRelative(c.createdAt || createdAt)}
              </Text>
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
