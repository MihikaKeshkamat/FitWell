import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  Dimensions,
} from "react-native";
import { useAuth } from "../hooks/useAuth";
import Onboarding1 from "../assets/Onboarding1.png";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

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
const OnboardingScreen = () => {
  const { loading, handleGoogleSignIn, handleEmailSignIn, handleEmailSignUp } =
    useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollViewRef = useRef(null);

  const handleScroll = (event) => {
    const offset = event.nativeEvent.contentOffset.x;
    const newIndex = Math.round(offset / SCREEN_WIDTH);
    if (newIndex !== activeIndex) {
      setActiveIndex(newIndex);
    }
  };

  const onGoogleSignIn = async () => {
    try {
      await handleGoogleSignIn();
    } catch (error) {
      Alert.alert("Sign In Error", error.message);
    }
  };

  return (
    <View style={styles.container}>
      {/* Top Image */}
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
            <View key={slide.id} style={styles.slide}>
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
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => handleEmailSignIn(email, password)}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Signing in..." : "Sign in"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.primaryButton, styles.signUpButton]}
          onPress={() => handleEmailSignUp(email, password)}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Signing up..." : "Sign up"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.googleButton}
          onPress={onGoogleSignIn}
          disabled={loading}
        >
          <Text style={styles.googleText}>
            {loading ? "Processing..." : "Sign in with Google"}
          </Text>
        </TouchableOpacity>

        <Text style={styles.privacyText}>
          Your health data is linked securely.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  topContainer: { flex: 0.57, width: SCREEN_WIDTH },
  slide: {
    width: SCREEN_WIDTH,
    justifyContent: "center",
    alignItems: "center",
  },
  paginationContainer: {
    flexDirection: "row",
    marginBottom: 16,
  },
  paginationDot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeDot: {
    width: 24,
    backgroundColor: "#14b8a6",
  },
  inactiveDot: {
    width: 8,
    backgroundColor: "#d1d5db",
  },
  slideImage: { width: "100%", height: "100%" },
  overlayContainer: {
    flex: 0.57,
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    marginTop: -40, // overlaps image
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 5,
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#6b7280",
    textAlign: "center",
    marginBottom: 16,
    maxWidth: 280,
    lineHeight: 20,
  },
  input: {
    width: "100%",
    maxWidth: 300,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  primaryButton: {
    width: "100%",
    maxWidth: 300,
    padding: 14,
    borderRadius: 25,
    backgroundColor: "#14b8a6",
    alignItems: "center",
    marginBottom: 12,
  },
  signUpButton: { backgroundColor: "#0f766e" },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  googleButton: {
    width: "100%",
    maxWidth: 300,
    padding: 14,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: "#d1d5db",
    alignItems: "center",
    marginBottom: 12,
  },
  googleText: { color: "#374151", fontWeight: "600", fontSize: 16 },
  privacyText: {
    marginTop: 16,
    fontSize: 12,
    color: "#9ca3af",
    textAlign: "center",
  },
});

export default OnboardingScreen;
