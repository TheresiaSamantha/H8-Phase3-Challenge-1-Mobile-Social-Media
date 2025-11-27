import { View, Text, StyleSheet, Button } from "react-native";

export default function ProfileScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Profile</Text>
      <Text>@username</Text>
      <Button
        title="View Detail"
        onPress={() => navigation.navigate("Detail", { id: "1" })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 16 },
  title: { fontSize: 20, fontWeight: "600", marginBottom: 8 },
});
