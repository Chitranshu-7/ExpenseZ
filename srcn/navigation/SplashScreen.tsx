import React, { useEffect } from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
  interpolate,
  Extrapolate,
  runOnJS
} from "react-native-reanimated";

type SplashProps = {
  onFinish: () => void;
};

export default function SplashScreen({ onFinish }: SplashProps) {
  const logoScale = useSharedValue(0);
  const logoOpacity = useSharedValue(0);
  const textOpacity = useSharedValue(0);
  const textTranslateY = useSharedValue(30);
  const bgOpacity = useSharedValue(0);
  const particlesOpacity = useSharedValue(0);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
    opacity: logoOpacity.value,
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [{ translateY: textTranslateY.value }],
  }));

  const bgStyle = useAnimatedStyle(() => ({
    opacity: bgOpacity.value,
  }));

  const particlesStyle = useAnimatedStyle(() => ({
    opacity: particlesOpacity.value,
  }));

  useEffect(() => {
    // Start background animation
    bgOpacity.value = withTiming(1, { duration: 800 });

    // Animate particles
    particlesOpacity.value = withSequence(
      withTiming(1, { duration: 500 }),
      withTiming(0.3, { duration: 1500 })
    );

    // Animate the logo with bounce effect
    logoScale.value = withSequence(
      withTiming(0.5, { duration: 300 }),
      withTiming(1.2, { duration: 400 }),
      withTiming(1, { duration: 300 })
    );
    
    logoOpacity.value = withTiming(1, { duration: 800 });

    // Animate text with delay
    textOpacity.value = withDelay(600, withTiming(1, { duration: 800 }));
    textTranslateY.value = withDelay(600, withTiming(0, { duration: 800 }));

    // Hide splash after 3 seconds
    const timer = setTimeout(() => {
      // Animate out
      logoScale.value = withTiming(1.5, { duration: 500 });
      logoOpacity.value = withTiming(0, { duration: 500 });
      textOpacity.value = withTiming(0, { duration: 500 });
      particlesOpacity.value = withTiming(0, { duration: 500 });
      
      // Call onFinish after animation completes
      setTimeout(() => {
        onFinish();
      }, 500);
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  // Particle positions (use numeric values for positioning)
  const particles = [
    { top: 100, left: 80, size: 12, delay: 0 },
    { top: 60, right: 70, size: 8, delay: 100 },
    { bottom: 120, left: 50, size: 10, delay: 200 },
    { bottom: 80, right: 90, size: 14, delay: 300 },
    { top: 160, right: 110, size: 6, delay: 400 },
  ];

  return (
    <View style={styles.container}>
      {/* Animated background elements */}
      <Animated.View style={[styles.background, bgStyle]} />
      
      {/* Floating particles */}
      {particles.map((particle, index) => (
        <Animated.View 
          key={index}
          style={[
            styles.particle,
            {
              ...(particle.top !== undefined ? { top: particle.top } : {}),
              ...(particle.left !== undefined ? { left: particle.left } : {}),
              ...(particle.right !== undefined ? { right: particle.right } : {}),
              ...(particle.bottom !== undefined ? { bottom: particle.bottom } : {}),
              width: particle.size,
              height: particle.size,
              borderRadius: particle.size / 2,
            },
            particlesStyle
          ]}
        />
      ))}
      
      <Animated.View style={[styles.logoContainer, logoStyle]}>
        <Image 
          source={require("../image/appstore.png")} 
          style={styles.logo} 
        />
      </Animated.View>
      
      <Animated.View style={textStyle}>
        <Text style={styles.text}>Expense Tracker</Text>
        <Text style={styles.subtext}>Experience the difference</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0a1a",
    alignItems: "center",
    justifyContent: "center",
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#0a0a1a",
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 30,
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 24,
    shadowColor: "#4a3aff",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
  text: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: 1,
    marginBottom: 8,
    textShadowColor: 'rgba(100, 100, 255, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  subtext: {
    color: "rgba(255, 255, 255, 0.7)",
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
    letterSpacing: 0.5,
  },
  particle: {
    position: 'absolute',
    backgroundColor: 'rgba(100, 120, 255, 0.6)',
  },
});