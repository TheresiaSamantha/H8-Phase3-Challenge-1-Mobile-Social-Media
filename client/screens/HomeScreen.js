import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Platform,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import ThreadCard from "../components/ThreadCard";
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
import { useNavigation } from "@react-navigation/native";
import { TouchableOpacity } from "react-native";

const GET_POSTS = gql`
  query Posts {
    posts {
      _id
      authorId
      content
      imageUrl
      tags
      createdAt
      likedByUsername
      comments {
        content
        username
      }
      likes {
        username
      }
      detailAuthor {
        _id
        name
        email
        isFollowing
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

export default function HomeScreen() {
  const navigation = useNavigation();
  const { loading, error, data, refetch } = useQuery(GET_POSTS);
  const { data: ownData } = useQuery(GET_USER_OWN);
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    if (data?.posts) {
      setPosts(
        data.posts.map((p) => ({
          id: p._id,
          authorId: p.authorId,
          content: p.content,
          imageUrl: p.imageUrl,
          tags: p.tags || [],
          createdAt: p.createdAt || new Date().toISOString(),
          updatedAt: p.updatedAt || p.createdAt || new Date().toISOString(),
          authorName:
            p.detailAuthor?.username || p.detailAuthor?.name || "@unknown",
          likes: Array.isArray(p.likes) ? p.likes : [],
          comments: Array.isArray(p.comments) ? p.comments : [],
          likedByUsername: !!p.likedByUsername,
        }))
      );
    }
  }, [data]);

  if (loading && posts.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="gray" />
        <Text>Loading...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text>{error.message}</Text>
      </View>
    );
  }

  const handleLike = (postId) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              likes: [...p.likes, { username: "you" }],
              updatedAt: new Date().toISOString(),
            }
          : p
      )
    );
    // TODO: like mutation then refetch/update cache
    refetch();
  };

  const toRelative = (iso) => {
    if (!iso) return "";
    const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
    if (diff < 60) return `${diff}s`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    return `${Math.floor(diff / 86400)}d`;
  };

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top", "left", "right"]}>
      <View style={styles.container}>
        <TouchableOpacity
          style={styles.composePrompt}
          activeOpacity={0.8}
          onPress={() => navigation.navigate("Create")}
        >
          <Text style={styles.composeText}>Apa yang baru?</Text>
        </TouchableOpacity>
        <FlatList
          data={posts}
          keyExtractor={(item) => item.id}
          refreshing={loading}
          onRefresh={refetch}
          renderItem={({ item }) => (
            <ThreadCard
              postId={item.id}
              authorId={item.authorId}
              author={item.authorName}
              content={item.content}
              createdAt={item.createdAt}
              imageUrl={item.imageUrl}
              comments={item.comments}
              likes={item.likes}
              likedByUsername={item.likedByUsername}
              onPressAuthor={() => {
                const ownId = ownData?.userOwnProfile?._id;
                const targetId = item.authorId;
                if (ownId && targetId && ownId === targetId) {
                  navigation.navigate("Profile");
                } else {
                  navigation.navigate("DetailUser", { userId: targetId });
                }
              }}
              onOpenDetail={() =>
                navigation.navigate("PostDetail", { id: item.id })
              }
            />
          )}
          ListEmptyComponent={!loading ? <Text>No posts yet</Text> : null}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 16,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight || 24 : 16,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  title: { fontSize: 20, fontWeight: "700" },
  composePrompt: {
    backgroundColor: "#f2f2f2",
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  composeText: { color: "#777" },
});
