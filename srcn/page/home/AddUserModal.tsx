import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  withSequence,
  withDelay,
  interpolate,
  Extrapolate,
} from "react-native-reanimated";

interface UserType {
  id: number;
  name: string;
  email: string;
  phone?: string;
}

interface AddUserModalProps {
  visible: boolean;
  onClose: () => void;
  onAddUser: (user: UserType) => void;
}

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);
const AnimatedView = Animated.createAnimatedComponent(View);

const AddUserModal: React.FC<AddUserModalProps> = ({
  visible,
  onClose,
  onAddUser,
}) => {
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    phone: "",
  });

  // Shared values for animations
  const modalTranslateY = useSharedValue(800);
  const modalOpacity = useSharedValue(0);
  const contentOpacity = useSharedValue(0);
  const shakeValue = useSharedValue(0);
  const backdropOpacity = useSharedValue(0);

  React.useEffect(() => {
    if (visible) {
      // Reset values
      modalTranslateY.value = 800;
      modalOpacity.value = 0;
      contentOpacity.value = 0;
      backdropOpacity.value = 0;
      
      // Run entrance animations
      backdropOpacity.value = withTiming(1, { duration: 300 });
      modalTranslateY.value = withSpring(0, {
        damping: 15,
        mass: 0.8,
        stiffness: 120
      });
      modalOpacity.value = withTiming(1, { duration: 400 });
      
      // Stagger content animations
      contentOpacity.value = withDelay(150, withTiming(1, { duration: 300 }));
    } else {
      // Run exit animations
      backdropOpacity.value = withTiming(0, { duration: 250 });
      modalTranslateY.value = withTiming(800, { duration: 300 });
      modalOpacity.value = withTiming(0, { duration: 250 });
      contentOpacity.value = withTiming(0, { duration: 150 });
    }
  }, [visible]);

  const handleAddUser = () => {
    if (!newUser.name || !newUser.email) {
      // Shake animation when validation fails
      shakeValue.value = withSequence(
        withTiming(10, { duration: 50 }),
        withTiming(-10, { duration: 50 }),
        withTiming(10, { duration: 50 }),
        withTiming(0, { duration: 50 })
      );
      
      Alert.alert("Error", "Please fill all required fields");
      return;
    }

    // Create user object
    const userToAdd: UserType = {
      id: Math.floor(Math.random() * 1000), // Temporary ID
      name: newUser.name,
      email: newUser.email,
      phone: newUser.phone || "",
    };

    // Pass user to parent
    onAddUser(userToAdd);

    Alert.alert("Success", "User added successfully!");
    setNewUser({
      name: "",
      email: "",
      phone: "",
    });
    onClose();
  };

  // Animated styles
  const backdropStyle = useAnimatedStyle(() => {
    return {
      opacity: backdropOpacity.value,
    };
  });

  const modalStyle = useAnimatedStyle(() => {
    return {
      opacity: modalOpacity.value,
      transform: [{ translateY: modalTranslateY.value }],
    };
  });

  const contentStyle = useAnimatedStyle(() => {
    return {
      opacity: contentOpacity.value,
    };
  });

  const shakeStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: shakeValue.value }],
    };
  });

  return (
    <Modal visible={visible} animationType="none" transparent onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <Animated.View style={[styles.modalOverlay, backdropStyle]}>
          <Animated.View style={[styles.bottomSheet, modalStyle]}>
            <ScrollView contentContainerStyle={styles.modalContent}>
              <Animated.View style={contentStyle}>
                <Text style={styles.modalTitle}>Add New User</Text>

                <KeyboardAvoidingView 
                  behavior={Platform.OS === "ios" ? "padding" : "height"}
                >
                  <Animated.View style={shakeStyle}>
                    <TextInput
                      style={styles.input}
                      placeholder="Full Name *"
                      value={newUser.name}
                      onChangeText={text => setNewUser({ ...newUser, name: text })}
                      placeholderTextColor="#9e9ea7"
                    />
                  </Animated.View>

                  <Animated.View style={shakeStyle}>
                    <TextInput
                      style={styles.input}
                      placeholder="Email *"
                      value={newUser.email}
                      onChangeText={text => setNewUser({ ...newUser, email: text })}
                      keyboardType="email-address"
                      placeholderTextColor="#9e9ea7"
                      autoCapitalize="none"
                    />
                  </Animated.View>

                  <TextInput
                    style={styles.input}
                    placeholder="Phone"
                    value={newUser.phone}
                    onChangeText={text => setNewUser({ ...newUser, phone: text })}
                    keyboardType="phone-pad"
                    placeholderTextColor="#9e9ea7"
                  />
                </KeyboardAvoidingView>

                <View style={styles.modalButtons}>
                  <AnimatedTouchableOpacity
                    style={[styles.modalButton, styles.cancelButton]}
                    onPress={onClose}
                  >
                    <Text style={styles.buttonText}>Cancel</Text>
                  </AnimatedTouchableOpacity>

                  <AnimatedTouchableOpacity
                    style={[styles.modalButton, styles.confirmButton]}
                    onPress={handleAddUser}
                  >
                    <Text style={styles.buttonText}>Add User</Text>
                  </AnimatedTouchableOpacity>
                </View>
              </Animated.View>
            </ScrollView>
          </Animated.View>
        </Animated.View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  bottomSheet: {
    width: "100%",
    maxHeight: "80%",
    backgroundColor: "#1a1a1a",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 25,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.53,
    shadowRadius: 13.97,
    elevation: 21,
  },
  modalContent: {
    paddingBottom: 30,
  },
  modalTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    backgroundColor: "#2a2a2a",
    borderRadius: 12,
    padding: 14,
    marginBottom: 18,
    color: "#fff",
    fontSize: 16,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  modalButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginHorizontal: 6,
  },
  cancelButton: {
    backgroundColor: "#2a2a2a",
  },
  confirmButton: {
    backgroundColor: "#7c4dff",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});

export default AddUserModal;