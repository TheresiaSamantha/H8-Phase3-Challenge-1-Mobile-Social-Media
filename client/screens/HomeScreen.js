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
import Composer from "../components/Composer";
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";

const GET_POSTS = gql`
  query Posts {
    posts {
      _id
      authorId
      content
      imageUrl
      tags
      comments {
        content
      }
      detailAuthor {
        name
        email
      }
    }
  }
`;

export default function HomeScreen() {
  const { loading, error, data, refetch } = useQuery(GET_POSTS);
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    if (data?.posts) {
      setPosts(
        data.posts.map((p) => ({
          id: p._id,
          content: p.content,
          imageUrl: p.imageUrl,
          tags: p.tags || [],
          createdAt: p.createdAt || new Date().toISOString(),
          updatedAt: p.updatedAt || p.createdAt || new Date().toISOString(),
          authorName:
            p.detailAuthor?.username || p.detailAuthor?.name || "@unknown",
          likes: p.likes || [],
          comments: p.comments || [],
        }))
      );
    }
  }, [data]);

  if (loading && posts.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="tomato" />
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

  const onPost = (text) => {
    // TODO: integrate with server mutation
    console.log("New post:", text);
  };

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
        <Composer onPost={onPost} />
        <FlatList
          data={posts}
          keyExtractor={(item) => item.id}
          refreshing={loading}
          onRefresh={refetch}
          renderItem={({ item }) => (
            <ThreadCard
              author={item.authorName}
              content={item.content}
              timestamp={toRelative(item.createdAt)}
              imageUrl={item.imageUrl}
              comments={item.comments}
              likes={item.likes}
              onLike={() => handleLike(item.id)}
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
});
