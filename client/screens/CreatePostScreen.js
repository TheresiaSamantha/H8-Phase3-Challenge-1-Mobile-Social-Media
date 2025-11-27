import { useState } from "react";
import { View, TextInput, Button, StyleSheet } from "react-native";

export default function CreatePostScreen({ navigation }) {
  const [content, setContent] = useState("");
  const onSubmit = () => {
    if (!content.trim()) return;
    // TODO: integrate with GraphQL addPost
    navigation.navigate("Home");
    setContent("");
  };
  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Write a post..."
        value={content}
        onChangeText={setContent}
        multiline
      />
      <Button title="Publish" onPress={onSubmit} />
    </View>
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
