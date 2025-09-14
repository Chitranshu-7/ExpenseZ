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
} from "react-native";
import { Transaction, UserType } from "../../../ApiData";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  withSequence,
  withDelay,
  interpolate,
  Extrapolate,
  runOnJS,
} from "react-native-reanimated";

interface AddTransactionModalProps {
  visible: boolean;
  onClose: () => void;
  onAddTransaction: (transaction: Transaction) => void;
  users: UserType[];
}

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);
const AnimatedView = Animated.createAnimatedComponent(View);
const AnimatedText = Animated.createAnimatedComponent(Text);

const AddTransactionModal: React.FC<AddTransactionModalProps> = ({
  visible,
  onClose,
  onAddTransaction,
  users,
}) => {
  const [newTransaction, setNewTransaction] = useState({
    userId: "" as string | number,
    type: "lend" as "lend" | "borrow" | "deposit",
    amount: "",
    description: "",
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

  const handleAddTransaction = () => {
    if (!newTransaction.userId || !newTransaction.amount) {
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

    // ✅ Find user
    const user = users.find((u) => u.id === newTransaction.userId);

    if (!user) {
      Alert.alert("Error", "Selected user not found");
      return;
    }

    // ✅ Create transaction object (Realm write will happen in HomeScreen)
    const transactionToAdd: Transaction = {
      id: 0, // HomeScreen will assign the correct ID
      userId: Number(newTransaction.userId),
      userName: user.name,
      type: newTransaction.type,
      amount: parseFloat(newTransaction.amount),
      date: new Date(),
      description: newTransaction.description || "",
      category: null,
    };

    // Pass transaction to HomeScreen
    onAddTransaction(transactionToAdd);

    Alert.alert("Success", "Transaction added successfully!");
    setNewTransaction({
      userId: "",
      type: "lend",
      amount: "",
      description: "",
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
    <Modal visible={visible} animationType="none" transparent>
      <Animated.View style={[styles.modalOverlay, backdropStyle]}>
        <Animated.View style={[styles.bottomSheet, modalStyle]}>
          <ScrollView contentContainerStyle={styles.modalContent}>
            <Animated.View style={contentStyle}>
              <Text style={styles.modalTitle}>Add New Transaction</Text>

              <Text style={styles.label}>Select User *</Text>
              <View style={styles.picker}>
                {users.map((user) => (
                  <AnimatedTouchableOpacity
                    key={user.id}
                    style={[
                      styles.userOption,
                      newTransaction.userId === user.id && styles.selectedOption,
                    ]}
                    onPress={() =>
                      setNewTransaction({ ...newTransaction, userId: user.id })
                    }
                  >
                    <Text style={styles.optionText}>{user.name}</Text>
                  </AnimatedTouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Transaction Type *</Text>
              <View style={styles.typeSelector}>
                {["lend", "borrow", "deposit"].map((type) => (
                  <AnimatedTouchableOpacity
                    key={type}
                    style={[
                      styles.typeButton,
                      newTransaction.type === type && styles.typeButtonActive,
                    ]}
                    onPress={() =>
                      setNewTransaction({ ...newTransaction, type: type as any })
                    }
                  >
                    <Text style={styles.typeButtonText}>{type}</Text>
                  </AnimatedTouchableOpacity>
                ))}
              </View>

              <Animated.View style={shakeStyle}>
                <TextInput
                  style={styles.input}
                  placeholder="Amount *"
                  value={newTransaction.amount}
                  onChangeText={(text) =>
                    setNewTransaction({ ...newTransaction, amount: text })
                  }
                  keyboardType="numeric"
                  placeholderTextColor="#9e9ea7"
                />
              </Animated.View>

              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Description"
                value={newTransaction.description}
                onChangeText={(text) =>
                  setNewTransaction({ ...newTransaction, description: text })
                }
                multiline
                placeholderTextColor="#9e9ea7"
              />

              <View style={styles.modalButtons}>
                <AnimatedTouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={onClose}
                >
                  <Text style={styles.buttonText}>Cancel</Text>
                </AnimatedTouchableOpacity>

                <AnimatedTouchableOpacity
                  style={[styles.modalButton, styles.confirmButton]}
                  onPress={handleAddTransaction}
                >
                  <Text style={styles.buttonText}>Add</Text>
                </AnimatedTouchableOpacity>
              </View>
            </Animated.View>
          </ScrollView>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end", // bottom sheet effect
  },
  bottomSheet: {
    width: "100%",
    maxHeight: "90%", // taller modal
    backgroundColor: "#1e1e1e",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 25,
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
  label: {
    color: "#9e9ea7",
    marginBottom: 8,
    fontSize: 15,
    fontWeight: "600",
  },
  picker: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 20,
  },
  userOption: {
    backgroundColor: "#2a2a2a",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginRight: 8,
    marginBottom: 8,
  },
  selectedOption: {
    backgroundColor: "#7c4dff",
  },
  optionText: {
    color: "#fff",
    fontSize: 15,
  },
  typeSelector: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  typeButton: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#2a2a2a",
    alignItems: "center",
    marginHorizontal: 4,
  },
  typeButtonActive: {
    backgroundColor: "#7c4dff",
  },
  typeButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
  },
  input: {
    backgroundColor: "#2a2a2a",
    borderRadius: 12,
    padding: 14,
    marginBottom: 18,
    color: "#fff",
    fontSize: 16,
  },
  textArea: {
    height: 90,
    textAlignVertical: "top",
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

export default AddTransactionModal;