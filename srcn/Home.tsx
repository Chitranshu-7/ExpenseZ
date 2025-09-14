import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withRepeat, 
  withTiming, 
  Easing 
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');

const Home = () => {
  const scale = useSharedValue(1);
  const rotate = useSharedValue(0);
  const opacity = useSharedValue(1);

  // Animate values infinitely
  scale.value = withRepeat(
    withTiming(1.5, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
    -1,
    true
  );
  rotate.value = withRepeat(
    withTiming(360, { duration: 2500, easing: Easing.inOut(Easing.ease) }),
    -1,
    false
  );
  opacity.value = withRepeat(
    withTiming(0.3, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
    -1,
    true
  );

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: scale.value },
        { rotate: `${rotate.value}deg` },
      ],
      opacity: opacity.value,
    };
  });

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.box, animatedStyle]} />
    </View>
  );
};

export default Home;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a1a', // dark background for modern look
  },
  box: {
    width: width * 0.4,
    height: width * 0.4,
    backgroundColor: '#ff6b81', // modern accent color
    borderRadius: 20,
    shadowColor: '#ff6b81',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10, // for Android shadow
  },
});
