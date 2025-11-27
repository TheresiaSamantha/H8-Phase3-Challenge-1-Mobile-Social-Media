import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Button,
  Platform,
  StatusBar,
} from "react-native";
import { useState } from "react";
import ThreadCard from "../components/ThreadCard";
import Composer from "../components/Composer";

export default function HomeScreen({ navigation }) {
  const [posts, setPosts] = useState([
    {
      id: "1",
      author: "@alice",
      authorId: "u1",
      content: "Hello Threads!",
      tags: ["intro"],
      imageUrl: "https://placehold.co/600x300/png",
      comments: [
        {
          username: "bob",
          content: "Welcome!",
          createdAt: new Date().toISOString(),
        },
        {
          username: "carol",
          content: "Nice pic",
          createdAt: new Date().toISOString(),
        },
      ],
      likes: [{ username: "bob" }],
      createdAt: new Date(Date.now() - 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "2",
      author: "@bob",
      authorId: "u2",
      content: "GraphQL + RN",
      tags: ["graphql", "react-native"],
      imageUrl: null,
      comments: [],
      likes: [],
      createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ]);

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
  };

  const toRelative = (iso) => {
    const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
    if (diff < 60) return `${diff}s`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    return `${Math.floor(diff / 86400)}d`;
  };

  return (
    <View style={styles.container}>
      {/* <View style={styles.headerRow}>
        <Text style={styles.title}>Threads</Text>
      </View> */}
      <Composer onPost={onPost} />
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ThreadCard
            author={item.author}
            content={item.content}
            timestamp={toRelative(item.createdAt)}
            imageUrl={item.imageUrl}
            comments={item.comments}
            likes={item.likes}
            onLike={() => handleLike(item.id)}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 16,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight || 24 : 16,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  title: { fontSize: 20, fontWeight: "700" },
});
