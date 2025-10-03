// hooks/useAuth.js
import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithCredential,
} from "firebase/auth";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import { auth } from "../firebaseConfig";



// Complete the auth session for web browser
WebBrowser.maybeCompleteAuthSession();

// --- STORAGE KEY
const STORAGE_KEY = "@user";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // null = not loaded yet

  // Google Auth Request Hook
  const [request, response, promptAsync] = Google.useAuthRequest({
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    expoClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  });

  // Handle Google Auth Response
  useEffect(() => {
    if (response?.type === "success") {
      const { authentication } = response;
      const credential = GoogleAuthProvider.credential(
        authentication.idToken,
        authentication.accessToken
      );
      signInWithCredential(auth, credential).catch((error) => {
        console.error("Google sign-in error:", error);
      });
    }
  }, [response]);

  useEffect(() => {
    // Listen to Firebase auth state so if user is already signed in, we get notified
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const userData = {
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName || "",
          photoURL: fbUser.photoURL || "",
        };
        setUser(userData);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
      } else {
        setUser(null);
        await AsyncStorage.removeItem(STORAGE_KEY);
      }
    });

    // Also try to restore from async storage while the onAuthStateChanged settles
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw && !user) setUser(JSON.parse(raw));
      } catch (e) {
        console.warn("Failed to read user from storage", e);
      }
    })();

    return () => unsub();
  }, []);

  // Email / password sign in with custom error messages
  const signIn = async (email, password) => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      // onAuthStateChanged will handle persisting user and updating context
      return cred;
    } catch (error) {
      // Transform Firebase errors into user-friendly messages
      let errorMessage = "An error occurred during sign in";
      
      switch (error.code) {
        case "auth/user-not-found":
          errorMessage = "Email not registered. Please sign up.";
          break;
        case "auth/wrong-password":
          errorMessage = "Incorrect password. Please try again.";
          break;
        case "auth/invalid-email":
          errorMessage = "Invalid email address.";
          break;
        case "auth/user-disabled":
          errorMessage = "This account has been disabled.";
          break;
        case "auth/invalid-credential":
          errorMessage = "Email not registered. Please sign up.";
          break;
        case "auth/too-many-requests":
          errorMessage = "Too many failed attempts. Please try again later.";
          break;
        default:
          errorMessage = error.message;
      }
      
      // Create a new error with the friendly message
      const friendlyError = new Error(errorMessage);
      friendlyError.code = error.code;
      throw friendlyError;
    }
  };

  // Email / password sign up with custom error messages
  const signUp = async (email, password) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      return cred;
    } catch (error) {
      let errorMessage = "An error occurred during sign up";
      
      switch (error.code) {
        case "auth/email-already-in-use":
          errorMessage = "This email is already registered. Please sign in.";
          break;
        case "auth/invalid-email":
          errorMessage = "Invalid email address.";
          break;
        case "auth/weak-password":
          errorMessage = "Password is too weak. Use at least 6 characters.";
          break;
        case "auth/operation-not-allowed":
          errorMessage = "Email/password sign up is not enabled.";
          break;
        default:
          errorMessage = error.message;
      }
      
      const friendlyError = new Error(errorMessage);
      friendlyError.code = error.code;
      throw friendlyError;
    }
  };

  // Sign out
  const signOut = async () => {
    await firebaseSignOut(auth);
    await AsyncStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  // Google sign-in using the new expo-auth-session API
  const signInWithGoogle = async () => {
    try {
      if (!request) {
        throw new Error("Google sign-in is not ready yet. Please try again.");
      }
      
      // Trigger the Google sign-in flow
      const result = await promptAsync();
      
      if (result.type !== "success") {
        throw new Error("Google sign-in was cancelled or failed");
      }
      
      // The actual sign-in is handled by the useEffect hook above
      return result;
    } catch (err) {
      console.error("Google login error", err);
      throw err;
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, setUser, signIn, signUp, signOut, signInWithGoogle }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);