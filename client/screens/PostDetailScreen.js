import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { gql } from "@apollo/client";
import { useMutation, useQuery } from "@apollo/client/react";
import { useMemo, useState, useEffect } from "react";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
// import { useHeaderHeight } from "@react-navigation/elements";

const GET_POST_DETAIL = gql`
  query PostById($postByIdId: ID!) {
    postById(id: $postByIdId) {
      content
      createdAt
      imageUrl
      authorId
      tags
      detailAuthor {
        _id
        name
        email
        isFollowing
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

const ADD_COMMENT = gql`
  mutation AddComment($postId: ID!, $content: String!) {
    addComment(postId: $postId, content: $content) {
      content
      authorId
      tags
      comments {
        content
        username
      }
    }
  }
`;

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

const GET_USER_BY_ID = gql`
  query UserByID($userByIdId: ID!) {
    userByID(id: $userByIdId) {
      _id
      username
      isFollowing
      follower {
        followerId
      }
    }
  }
`;

export default function PostDetailScreen({ route }) {
  // Source - https://stackoverflow.com/a
  // Posted by 5-10, modified by community. See post 'Timeline' for change history
  // Retrieved 2025-11-28, License - CC BY-SA 4.0

  const [isKeyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      "keyboardDidShow",
      () => {
        setKeyboardVisible(true); // or some other action
      }
    );
    const keyboardDidHideListener = Keyboard.addListener(
      "keyboardDidHide",
      () => {
        setKeyboardVisible(false); // or some other action
      }
    );

    return () => {
      keyboardDidHideListener.remove();
      keyboardDidShowListener.remove();
    };
  }, []);

  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  // const headerHeight = useHeaderHeight();
  const { data, loading, error, refetch } = useQuery(GET_POST_DETAIL, {
    variables: {
      postByIdId: route?.params?.id,
    },
    skip: !route?.params?.id,
  });
  const authorId = data?.postById?.authorId;
  const { data: ownData } = useQuery(GET_USER_OWN);
  const { data: authorData } = useQuery(GET_USER_BY_ID, {
    variables: { userByIdId: authorId },
    skip: !authorId,
  });
  const [following, setFollowing] = useState(false);
  const [runFollow, { loading: followingLoading }] = useMutation(
    MUTATION_FOLLOW_USER,
    {
      variables: { followingId: authorId },
      onCompleted: () => {
        setFollowing(true);
      },
      onError: (error) => {
        // keep state unchanged on error
        Alert.alert("Follow Failed", error.message);
      },
    }
  );
  useEffect(() => {
    const fromAuthorQuery = !!authorData?.userByID?.isFollowing;
    const fromPostDetail = !!data?.postById?.detailAuthor?.isFollowing;
    setFollowing(fromAuthorQuery || fromPostDetail);
  }, [
    authorData?.userByID?.isFollowing,
    data?.postById?.detailAuthor?.isFollowing,
  ]);
  const [comment, setComment] = useState("");
  const [addComment, { loading: loadingComment }] = useMutation(ADD_COMMENT);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [runAddLike, { loading: liking }] = useMutation(ADD_LIKE, {
    variables: { postId: route?.params?.id },
    onCompleted: (res) => {
      const next = res?.addLike?.likes?.length;
      if (typeof next === "number") setLikeCount(next);
      setLiked(true);
    },
  });

  useEffect(() => {
    const initialLiked = !!data?.postById?.likedByUsername;
    const initialCount = data?.postById?.likes?.length || 0;
    setLiked(initialLiked);
    setLikeCount(initialCount);
  }, [data?.postById?.likedByUsername, data?.postById?.likes?.length]);
  const handleComment = async () => {
    if (!comment.trim()) return;
    const result = await addComment({
      variables: {
        content: comment.trim(),
        postId: data?.postById?._id,
      },
    });
    setComment("");
    await refetch();
    console.log(result);
  };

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
    <View style={styles.wrapper}>
      <KeyboardAvoidingView
        enabled
        style={{
          flex: 1,
          paddingBottom: isKeyboardVisible ? insets.bottom : 10,
        }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        // keyboardVerticalOffset={Platform.OS === "ios" ? headerHeight : 0}
      >
        <SafeAreaView style={{ flex: 1 }} edges={["top", "left", "right"]}>
          <ScrollView
            style={styles.container}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingBottom: 120 + (insets.bottom || 0),
            }}
          >
            <View style={styles.authorRow}>
              <TouchableOpacity
                style={{ flexDirection: "row", alignItems: "center", flex: 1 }}
                activeOpacity={0.7}
                onPress={() => {
                  const ownId = ownData?.userOwnProfile?._id;
                  const targetId = data?.postById?.authorId;
                  if (ownId && targetId && ownId === targetId) {
                    navigation.navigate("Profile");
                  } else {
                    navigation.navigate("DetailUser", { userId: targetId });
                  }
                }}
              >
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
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.followBtn, following && styles.followingBtn]}
                activeOpacity={0.8}
                onPress={() => {
                  if (following || followingLoading) return;
                  if (!authorId) return;
                  runFollow().catch(() => {});
                }}
                disabled={following || followingLoading}
              >
                <Text
                  style={[
                    styles.followText,
                    following && styles.followingBtnText,
                  ]}
                >
                  {following ? "Mengikuti" : "Ikuti"}
                </Text>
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
              <TouchableOpacity
                style={styles.actionGroup}
                activeOpacity={0.7}
                onPress={() => {
                  if (liked || liking) return;
                  if (!route?.params?.id) return;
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
              <View style={styles.actionGroup}>
                {/* add_comment */}
                <Ionicons
                  name="chatbubble-ellipses-outline"
                  size={22}
                  color="#333"
                />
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

            {/* Divider between post and comments */}
            <View style={styles.divider} />

            <View style={{ marginTop: 16 }}>
              {(data?.postById?.comments || []).slice(0, 3).map((c, idx) => (
                <View key={idx} style={styles.commentRow}>
                  <View style={styles.commentHeader}>
                    <Image
                      source={{ uri: "https://placehold.co/40x40" }}
                      style={styles.commentAvatar}
                    />
                    <Text style={styles.commentUser}>
                      @{c.username || "user"}
                    </Text>
                    <Text style={styles.dot}> • </Text>
                    {c.createdAt ? (
                      <Text style={styles.time}>{toRelative(c.createdAt)}</Text>
                    ) : null}
                    <View style={{ flex: 1 }} />
                    <Ionicons
                      name="ellipsis-horizontal"
                      size={18}
                      color="#555"
                    />
                  </View>
                  <Text style={styles.commentText}>{c.content}</Text>
                </View>
              ))}
            </View>
          </ScrollView>
          {/* keyboard tidak menutupi input comment */}

          <View
            style={[
              styles.footer,
              { paddingBottom: Math.max(insets.bottom, 10) },
            ]}
          >
            <TextInput
              style={styles.input}
              placeholder="Tulis komentar..."
              value={comment}
              onChangeText={setComment}
              editable={!loadingComment}
            />
            <TouchableOpacity
              style={[
                styles.sendBtn,
                { opacity: comment.trim() && !loadingComment ? 1 : 0.5 },
              ]}
              onPress={handleComment}
              disabled={!comment.trim() || loadingComment}
            >
              <Text style={styles.sendText}>Kirim</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: "#fff" },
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
    borderColor: "#000",
    backgroundColor: "#000",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  followText: { fontWeight: "600", color: "#fff" },
  followingBtn: {
    backgroundColor: "#e5e5e5",
    borderColor: "#e5e5e5",
  },
  followingBtnText: { color: "#111", fontWeight: "600" },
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
  divider: {
    height: 1,
    backgroundColor: "#eee",
    marginTop: 12,
    marginBottom: 8,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderColor: "#eee",
    backgroundColor: "#fff",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#fafafa",
    marginRight: 12,
  },
  sendBtn: {
    backgroundColor: "#000",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sendText: { color: "#fff", fontWeight: "600" },
});
