import { View, Text, StyleSheet, Button } from "react-native";
import { useContext } from "react";
import { deleteItemAsync } from "expo-secure-store";
import { AuthContext } from "../contexts/AuthContext";

export default function ProfileScreen({ navigation }) {
  const { setIsSignedIn } = useContext(AuthContext);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Profile</Text>
      <Text>@username</Text>
      <Button
        title="Logout"
        onPress={async () => {
          await deleteItemAsync("token");
          setIsSignedIn(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 16 },
  title: { fontSize: 20, fontWeight: "600", marginBottom: 8 },
});
