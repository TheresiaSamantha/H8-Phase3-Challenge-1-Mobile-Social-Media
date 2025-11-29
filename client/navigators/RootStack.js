import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Image, TouchableOpacity, Text } from "react-native";
import HomeScreen from "../screens/HomeScreen";
import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import PostDetailScreen from "../screens/PostDetailScreen";
import DetailUserScreen from "../screens/DetailUserScreen";
import TabNavigator from "./TabNavigator";
import { useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";
import Ionicons from "@expo/vector-icons/Ionicons";
import ProfileScreen from "../screens/ProfileScreen";

const Stack = createNativeStackNavigator();

export default function RootStack() {
  const { isSignedIn } = useContext(AuthContext);
  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={({ navigation }) => ({
        /* Header customization per spec (14-17):
           - Centered Nama App, namanya The Populer
           - Right menu icon
           - Left search icon navigating to Search screen */
        headerStyle: { backgroundColor: "#f8f8f8" },
        headerTitleAlign: "center",
        headerTitle: () => (
          <>
            <Text style={{ fontSize: 18, fontWeight: "bold" }}>
              The Populer
            </Text>
          </>
        ),
        headerLeft: () => (
          <TouchableOpacity
            accessibilityLabel="Search"
            onPress={() => navigation.navigate("HomeTab", { screen: "Search" })}
            style={{ paddingHorizontal: 8 }}
          >
            <Ionicons name="search" style={{ fontSize: 18 }} />
          </TouchableOpacity>
        ),
        headerRight: () => (
          <TouchableOpacity
            accessibilityLabel="Menu"
            onPress={() => {
              /* TODO: open menu drawer or actions */
            }}
            style={{ paddingHorizontal: 8 }}
          >
            <Ionicons name="menu" style={{ fontSize: 20 }} />
          </TouchableOpacity>
        ),
      })}
    >
      {isSignedIn ? (
        <>
          <Stack.Screen name="HomeTab" component={TabNavigator} />
          <Stack.Screen
            name="PostDetail"
            component={PostDetailScreen}
            options={{ title: "Post Detail" }}
          />
          <Stack.Screen
            name="DetailUser"
            component={DetailUserScreen}
            options={{ title: "User Detail" }}
          />
          <Stack.Screen
            name="Profile"
            component={ProfileScreen}
            options={{ title: "Profil" }}
          />
        </>
      ) : (
        <>
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Register"
            component={RegisterScreen}
            options={{ title: "Register", headerShown: false }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}
