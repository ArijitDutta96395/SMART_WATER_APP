import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Platform,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
} from "react-native";
import QRCodeScanner from "react-native-qrcode-scanner";
import { RNCamera } from "react-native-camera";
import {
  check,
  request,
  PERMISSIONS,
  RESULTS,
  openSettings,
} from "react-native-permissions";
import LinearGradient from "react-native-linear-gradient";

const { width, height } = Dimensions.get("window");

// Background PNG (make sure it exists here 👇)
const scannerBg = require("../assets/images/backgrounds/qr_screen_bg.png");

export default function ScannerScreen({ navigation }: any) {
  const [authorized, setAuthorized] = useState(false);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const ensurePermission = async () => {
      if (Platform.OS === "android") {
        const status = await check(PERMISSIONS.ANDROID.CAMERA);
        if (status === RESULTS.GRANTED) return setAuthorized(true);
        if (status === RESULTS.BLOCKED) {
          setBlocked(true);
          return;
        }
        const req = await request(PERMISSIONS.ANDROID.CAMERA);
        if (req === RESULTS.GRANTED) setAuthorized(true);
        else if (req === RESULTS.BLOCKED) setBlocked(true);
      } else {
        const status = await check(PERMISSIONS.IOS.CAMERA);
        if (status === RESULTS.GRANTED) return setAuthorized(true);
        if (status === RESULTS.BLOCKED) {
          setBlocked(true);
          return;
        }
        const req = await request(PERMISSIONS.IOS.CAMERA);
        if (req === RESULTS.GRANTED) setAuthorized(true);
        else if (req === RESULTS.BLOCKED) setBlocked(true);
      }
    };
    ensurePermission();
  }, []);

  if (blocked) {
    return (
      <View style={styles.container}>
        <Image
          source={scannerBg}
          style={[styles.background, { width, height }]}
          resizeMode="cover"
        />
        <LinearGradient
          colors={["rgba(255,255,255,0.6)", "rgba(255,255,255,0.2)"]}
          style={styles.gradient}
        />

        <View style={styles.centeredContainer}>
          <Text style={styles.infoText}>
            Camera permission is blocked. Enable it in Settings.
          </Text>
          <TouchableOpacity style={styles.button} onPress={() => openSettings()}>
            <Text style={styles.buttonText}>Open App Settings</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (!authorized) {
    return (
      <View style={styles.container}>
        <Image
          source={scannerBg}
          style={[styles.background, { width, height }]}
          resizeMode="cover"
        />
        <LinearGradient
          colors={["rgba(255,255,255,0.6)", "rgba(255,255,255,0.2)"]}
          style={styles.gradient}
        />

        <View style={styles.centeredContainer}>
          <Text>Requesting camera permission…</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Background */}
      <Image
        source={scannerBg}
        style={[styles.background, { width, height }]}
        resizeMode="cover"
      />
      <LinearGradient
        colors={["rgba(255,255,255,0.6)", "rgba(255,255,255,0.2)"]}
        style={styles.gradient}
      />

      {/* QR Scanner */}
      <QRCodeScanner
        onRead={(e) =>
          navigation.replace("Dashboard", {
            scannedData: e.data,
            guest: true,
          })
        }
        reactivate={true}
        reactivateTimeout={700}
        showMarker={true}
        flashMode={RNCamera.Constants.FlashMode.auto}
        topContent={<Text style={styles.topText}>Scan a QR code</Text>}
        bottomContent={<Text style={styles.bottomText}>Align within frame</Text>}
        notAuthorizedView={<Text>Camera not authorized</Text>}
      />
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
  centeredContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  infoText: {
    marginBottom: 20,
    textAlign: "center",
    fontSize: 16,
    color: "#000",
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
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  topText: {
    fontSize: 18,
    marginBottom: 10,
    textAlign: "center",
    color: "#000",
  },
  bottomText: {
    fontSize: 14,
    marginTop: 10,
    textAlign: "center",
    color: "#000",
  },
});
