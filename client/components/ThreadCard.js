import { View, Text, StyleSheet, Image, Button } from "react-native";
import { useState } from "react";

export default function ThreadCard({
  author = "@user",
  content = "Post content",
  timestamp = "now",
  imageUrl,
  comments = [],
  likes = [],
  onLike,
}) {
  const [showComments, setShowComments] = useState(false);

  return (
    <View style={styles.card}>
      <Text style={styles.author}>{author}</Text>
      <Text style={styles.content}>{content}</Text>
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={styles.image}
          resizeMode="cover"
        />
      ) : null}
      <View style={styles.actions}>
        <Button title={`Like (${likes?.length || 0})`} onPress={onLike} />
        <View style={{ width: 12 }} />
        <Button
          title={`Comments (${comments?.length || 0})`}
          onPress={() => setShowComments((v) => !v)}
        />
      </View>
      {showComments && (
        <View style={styles.commentsBox}>
          {comments?.length ? (
            comments.map((c, idx) => (
              <View key={idx} style={styles.commentRow}>
                <Text style={styles.commentUser}>@{c.username}</Text>
                <Text style={styles.commentText}>{c.content}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.commentEmpty}>No comments yet</Text>
          )}
        </View>
      )}
      <Text style={styles.time}>{timestamp}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderBottomWidth: 1, borderColor: "#eee", paddingVertical: 12 },
  author: { fontWeight: "600", marginBottom: 6 },
  content: { fontSize: 16, marginBottom: 6 },
  image: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: "#f2f2f2",
  },
  actions: { flexDirection: "row", alignItems: "center", marginVertical: 8 },
  commentsBox: { marginTop: 8, gap: 6 },
  commentRow: { borderTopWidth: 1, borderColor: "#f0f0f0", paddingTop: 6 },
  commentUser: { fontWeight: "600" },
  commentText: { marginTop: 2 },
  commentEmpty: { color: "#666" },
  time: { color: "#888", fontSize: 12 },
});
