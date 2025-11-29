import { useState } from "react";
import { View, TextInput, Button, StyleSheet } from "react-native";

export default function Composer({ onPost }) {
  const [text, setText] = useState("");
  const submit = () => {
    if (text.trim().length) {
      onPost?.(text.trim());
      setText("");
    }
  };
  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="What's new?"
        value={text}
        onChangeText={setText}
      />
      <Button title="Post" onPress={submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: "row", gap: 8, paddingVertical: 8 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 12,
  },
});
