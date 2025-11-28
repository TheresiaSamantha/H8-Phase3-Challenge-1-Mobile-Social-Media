import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState, useEffect } from "react";
import { gql } from "@apollo/client";
import { useMutation } from "@apollo/client/react";

const ADD_LIKE = gql`
  mutation AddLike($postId: ID!) {
    addLike(postId: $postId) {
      likes {
        username
      }
      comments {
        username
        content
      }
    }
  }
`;

export default function ThreadCard({
  authorId,
  author = "@user",
  content = "Post content",
  timestamp,
  createdAt,
  imageUrl,
  comments = [],
  likes = [],
  postId,
  likedByUsername = false,
  onLike,
  onOpenDetail,
  onPressAuthor,
}) {
  const [showComments, setShowComments] = useState(false);
  const [liked, setLiked] = useState(!!likedByUsername);
  const [likeCount, setLikeCount] = useState(likes?.length || 0);

  useEffect(() => {
    // Keep external updates in sync until user likes locally
    if (!liked) setLikeCount(likes?.length || 0);
  }, [likes, liked]);

  useEffect(() => {
    // Reflect server state on initial render or refetch
    setLiked(!!likedByUsername);
  }, [likedByUsername]);

  const [runAddLike, { loading: liking }] = useMutation(ADD_LIKE, {
    variables: { postId },
    onCompleted: (res) => {
      const next = res?.addLike?.likes?.length ?? likeCount + 1;
      setLikeCount(next);
      setLiked(true);
      if (onLike) onLike();
    },
  });

  const timeString = useMemo(() => {
    if (createdAt) {
      const diffSec = Math.floor(
        (Date.now() - new Date(createdAt).getTime()) / 1000
      );
      if (diffSec < 60) return `${diffSec}s`;
      if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m`;
      if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h`;
      return `${Math.floor(diffSec / 86400)}d`;
    }
    return timestamp || "";
  }, [createdAt, timestamp]);

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.85}
      onPress={onOpenDetail}
    >
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={onPressAuthor} activeOpacity={0.7}>
          <Text style={styles.author}>{author}</Text>
        </TouchableOpacity>
        {timeString ? (
          <>
            <Text style={styles.dot}> • </Text>
            <Text style={styles.time}>{timeString}</Text>
          </>
        ) : null}
      </View>
      <Text style={styles.content}>{content}</Text>
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={styles.image}
          resizeMode="cover"
        />
      ) : null}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.action}
          onPress={() => {
            if (liked || liking) return;
            if (!postId) return;
            runAddLike().catch(() => {});
          }}
          disabled={liked || liking}
        >
          <Ionicons
            name={liked ? "heart" : "heart-outline"}
            size={22}
            color={liked ? "#e11d48" : "#333"}
          />
          <Text style={styles.actionCount}>{likeCount}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.action} onPress={onOpenDetail}>
          <Ionicons name="chatbubble-ellipses-outline" size={22} color="#333" />
          <Text style={styles.actionCount}>{comments?.length || 0}</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { borderBottomWidth: 1, borderColor: "#eee", paddingVertical: 12 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  author: { fontWeight: "600" },
  dot: { color: "#888" },
  content: { fontSize: 16, marginBottom: 6 },
  image: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: "#f2f2f2",
  },
  actions: { flexDirection: "row", alignItems: "center", marginVertical: 8 },
  action: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 16,
    paddingVertical: 4,
  },
  actionCount: { marginLeft: 6, color: "#555" },
  time: { color: "#888", fontSize: 12 },
});
