import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
  Platform,
  Dimensions,
  Alert,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuth } from "../hooks/useAuth";
import Onboarding1 from '../assets/Onboarding1.png';
import MainScreen from './MainScreen';
const { width: screenWidth } = Dimensions.get('window');

const OnboardingAuth = () => {
  const scrollViewRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [secure, setSecure] = useState(true);
  const [loading, setLoading] = useState(false);

  const { signIn, signUp, signInWithGoogle, user } = useAuth();

 
  const onboardingSlides = [
    {
      id: 1,
      title: "Track Your Progress",
      description:
        "Seamlessly connect to Fitbit and Health Connect to monitor all your activities in one place.",
      image: Onboarding1,
    },
    {
      id: 2,
      title: "Achieve Your Goals",
      description:
        "Set personalized fitness goals and get smart, data-driven recommendations to crush them.",
      image: Onboarding1,
      
    },
    {
      id: 3,
      title: "Join the Community",
      description:
        "Motivate and compete with friends. See how your progress stacks up on the leaderboard.",
      image: Onboarding1,
      
    },
  ];

  const handleScroll = (event) => {
    const slideIndex = Math.round(
      event.nativeEvent.contentOffset.x / event.nativeEvent.layoutMeasurement.width
    );
    setActiveIndex(slideIndex);
  };

  const handleEmailSignIn = async () => {
    setLoading(true);
    try {
      await signIn(email, password);
    } catch (err) {
      Alert.alert("Sign in failed", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSignUp = async () => {
    setLoading(true);
    try {
      await signUp(email, password);
    } catch (err) {
      Alert.alert("Sign up failed", err.message);
    } finally {
      setLoading(false);
    }
  };

  const onGoogleSignIn = async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      Alert.alert("Google sign-in failed", err.message);
    } finally {
      setLoading(false);
    }
  };
  

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.container}>
          {/* Top Image Slider */}
          <View style={styles.topContainer}>
            <ScrollView
              ref={scrollViewRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onScroll={handleScroll}
              scrollEventThrottle={16}
            >
              {onboardingSlides.map((slide) => (
                <View key={slide.id} style={[styles.slide, { width: screenWidth }]}>
                  <Image
                    source={slide.image}
                    style={styles.slideImage}
                    resizeMode="cover"
                  />
                </View>
              ))}
            </ScrollView>
          </View>

          {/* Overlay Form */}
          <View style={styles.overlayContainer}>
            <Text style={styles.title}>{onboardingSlides[activeIndex].title}</Text>
            <Text style={styles.subtitle}>
              {onboardingSlides[activeIndex].description}
            </Text>

            {/* Pagination Dots */}
            <View style={styles.paginationContainer}>
              {onboardingSlides.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.paginationDot,
                    index === activeIndex ? styles.activeDot : styles.inactiveDot,
                  ]}
                />
              ))}
            </View>

            <TextInput
              style={styles.input}
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              editable={!loading}
            />

            <View style={styles.passwordRow}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Password"
                value={password}
                // value={secure ? password.replace(/./g, '•') : password}
                onChangeText={setPassword}
                secureTextEntry={secure}
                editable={!loading}
              />
              <TouchableOpacity
                onPress={() => setSecure((s) => !s)}
                style={styles.eyeButton}
                disabled={loading}
              >
                <MaterialCommunityIcons
                  name={secure ? "eye-off-outline" : "eye-outline"}
                  size={22}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={styles.smallButton}
                onPress={handleEmailSignIn}
                disabled={loading}
              >
                <Text style={styles.smallButtonText}>
                  {loading ? "..." : "Sign in"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.smallButton, styles.ghostButton]}
                onPress={handleEmailSignUp}
                disabled={loading}
              >
                <Text style={[styles.smallButtonText, styles.ghostText]}>
                  Sign up
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.googleButton}
              onPress={onGoogleSignIn}
              disabled={loading}
            >
              <MaterialCommunityIcons name="google" size={20} color="#DB4437" />
              <Text style={styles.googleText}>
                {loading ? "..." : "Sign in with Google"}
              </Text>
            </TouchableOpacity>

            <Text style={styles.privacyText}>
              Your health data is linked securely.
            </Text>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default OnboardingAuth;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  topContainer: { flex: 0.5 },
  slide: {height: "100%" },
  slideImage: { width: "100%", height: "100%" },

  overlayContainer: {
    flex: 0.5,
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    marginTop: -40,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 5,
    alignItems: "center",
  },

  title: { fontSize: 22, fontWeight: "700", textAlign: "center" },
  subtitle: { fontSize: 14, color: "#666", textAlign: "center", marginBottom: 12 },

  paginationContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 16,
  },
  paginationDot: { width: 8, height: 8, borderRadius: 4, margin: 4 },
  activeDot: { backgroundColor: "#07A086" },
  inactiveDot: { backgroundColor: "#ccc" },

  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    fontSize: 16,
  },
  passwordRow: { width: "100%", flexDirection: "row", alignItems: "center", marginBottom: 12 },
  eyeButton: { paddingHorizontal: 8 },

  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
    width: "100%",
  },
  smallButton: {
    flex: 0.48,
    backgroundColor: "#07A086",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  ghostButton: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#07A086",
  },
  smallButtonText: { color: "#fff", fontWeight: "600" },
  ghostText: { color: "#07A086" },

  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    paddingVertical: 10,
    borderRadius: 10,
    marginBottom: 10,
    width: "100%",
  },
  googleText: { marginLeft: 8, fontWeight: "600" },

  privacyText: { fontSize: 12, color: "#888", textAlign: "center" },

  // Logged-in UI
  loggedInContainer: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 20,
    justifyContent: "flex-start",
  },
  userBanner: { flexDirection: "row", alignItems: "center", marginTop: 40 },
  avatar: { width: 64, height: 64, borderRadius: 32 },
  avatarPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#E8F6F4",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarLetter: { fontSize: 28, fontWeight: "700", color: "#07A086" },
  bannerTitle: { fontSize: 20, fontWeight: "700" },
  bannerSubtitle: { fontSize: 16, color: "#666" },
});
