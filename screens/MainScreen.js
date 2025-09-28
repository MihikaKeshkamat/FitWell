// screens/MainScreen.js
import React from "react";
import { View, Text, Button, StyleSheet } from "react-native";
import { useAuth } from "../hooks/useAuth";

const MainScreen = () => {
  const { handleSignOut } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome! 🎉</Text>
      <Button title="Sign Out" onPress={handleSignOut} />
    </View>
  );
};

export default MainScreen;

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 22, marginBottom: 20 },
});
