import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
  Alert,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { useAuth } from "../context/AuthContext";

const { width, height } = Dimensions.get("window");

// Background PNG (make sure this file exists in your assets)
const dashboardBg = require("../assets/images/backgrounds/dashboard_bg.png");

export default function DashboardScreen({ route, navigation }: any) {
  const { user, logout } = useAuth();
  const scannedData = route?.params?.scannedData ?? "No scan data";
  const guest = route?.params?.guest ?? false;

  const handleSensitiveAction = () => {
    if (guest) return; // no-op in read-only mode
    // Perform sensitive action here
  };

  const handleLogout = async () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          onPress: async () => {
            await logout();
            navigation.replace("Login");
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Background PNG */}
      <Image
        source={dashboardBg}
        style={[styles.background, { width, height }]}
        resizeMode="cover"
      />

      {/* Light Gradient Overlay */}
      <LinearGradient
        colors={["rgba(255,255,255,0.6)", "rgba(255,255,255,0.2)"]}
        style={styles.gradient}
      />

      {/* Foreground Content */}
      <View style={styles.content}>
        <Text style={styles.title}>Dashboard 📊</Text>
        <Text style={styles.subtitle}>
          Source: {guest ? "QR (read-only)" : "Authenticated"}
        </Text>
        <Text style={styles.subtitle}>Data: {scannedData}</Text>
        {user && <Text style={styles.subtitle}>User: {user.email}</Text>}

        {/* Action button (disabled for guests) */}
        <TouchableOpacity
          style={[styles.button, guest && styles.disabledButton]}
          onPress={handleSensitiveAction}
          disabled={guest}
        >
          <Text style={styles.buttonText}>
            {guest ? "Action (login required)" : "Perform Action"}
          </Text>
        </TouchableOpacity>

        {guest && (
          <TouchableOpacity
            style={styles.button}
            onPress={() =>
              navigation.navigate("Login", {
                next: {
                  screen: "Dashboard",
                  params: { scannedData, guest: false },
                },
              })
            }
          >
            <Text style={styles.buttonText}>Login to Manage</Text>
          </TouchableOpacity>
        )}

        {!guest && user && (
          <TouchableOpacity
            style={[styles.button, styles.logoutButton]}
            onPress={handleLogout}
          >
            <Text style={styles.buttonText}>Logout</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    position: "absolute",
    top: 0,
    left: 0,
  },
  gradient: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  title: {
    fontSize: 22,
    marginBottom: 20,
    fontWeight: "600",
    color: "#000",
  },
  subtitle: {
    marginBottom: 10,
    fontSize: 16,
    color: "#333",
  },
  button: {
    backgroundColor: "#007AFF",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginVertical: 8,
    elevation: 5, // Android shadow
    shadowColor: "#000", // iOS shadow
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  disabledButton: {
    backgroundColor: "#ccc",
  },
  logoutButton: {
    backgroundColor: "#FF3B30",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});
