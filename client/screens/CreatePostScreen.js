import { useState } from "react";
import { View, TextInput, Button, StyleSheet } from "react-native";
import { gql } from "@apollo/client";
import { useMutation } from "@apollo/client/react";
import { KeyboardAvoidingView } from "react-native";

const ADD_POST = gql`
  mutation AddPost($content: String!, $tags: [String], $imageUrl: String) {
    addPost(content: $content, tags: $tags, imageUrl: $imageUrl) {
      content
      createdAt
      tags
    }
  }
`;

export default function CreatePostScreen({ navigation }) {
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [addPost, { loading: loadingPost }] = useMutation(ADD_POST);

  const onSubmit = async () => {
    try {
      const tags = tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      await addPost({
        variables: {
          content,
          tags,
          imageUrl: imageUrl || undefined,
        },
        refetchQueries: ["Posts"],
      });
      navigation.navigate("HomeTab", { screen: "Home" });
    } catch (error) {
      Alert.alert("Create Post Failed", error.message);
    }
  };
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <View style={styles.container}>
        {/* ada input content, imageUrl, tags */}
        <TextInput
          style={styles.input}
          placeholder="Write a post..."
          value={content}
          onChangeText={setContent}
          multiline
        />
        <TextInput
          style={styles.input}
          placeholder="Image URL"
          value={imageUrl}
          onChangeText={setImageUrl}
        />
        <TextInput
          style={styles.input}
          placeholder="Tags (comma separated)"
          value={tagsInput}
          onChangeText={setTagsInput}
        />
        <Button title="Publish" onPress={onSubmit} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    minHeight: 100,
    padding: 12,
    marginBottom: 12,
  },
});
