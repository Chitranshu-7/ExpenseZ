import React, { useEffect, useState } from "react";
import { View, StyleSheet, ScrollView, Alert } from "react-native";
import { useNavigation } from "@react-navigation/native";

import TransactionList from "./page/home/TransactionsList";
import UserList from "./page/home/UsersList";
import AddUserModal from "./page/home/AddUserModal";
import AddTransactionModal from "./page/home/AddTransactionModal";
import {
  calculateNetBalance,
  calculateTotalBorrowed,
  calculateTotalDeposited,
  calculateTotalLent,
  Transaction as TransactionType,
  UserType,
} from "../ApiData";
import Header from "./page/home/Header";
import QuickStats from "./page/home/QuickStats";
import ActionButtons from "./page/home/ActionButtons";
import { getRealm } from "./bd/realm";

export default function HomeScreen() {
  const navigation = useNavigation();
  const [users, setUsers] = useState<UserType[]>([]);
  const [transactions, setTransactions] = useState<TransactionType[]>([]);
  const [showUserForm, setShowUserForm] = useState(false);
  const [showTransactionForm, setShowTransactionForm] = useState(false);

  // 📊 Calculate stats
  const totalLent = calculateTotalLent(transactions);
  const totalBorrowed = calculateTotalBorrowed(transactions);
  const totalDeposited = calculateTotalDeposited(transactions);
  const netBalance = calculateNetBalance(transactions);

  // 🔄 Load Realm data
  useEffect(() => {
    const realm = getRealm();

    const loadedUsers = realm.objects<UserType>("User");
    const loadedTransactions = realm.objects<TransactionType>("Transaction");

    // ✅ Map Realm objects into plain arrays
    const usersArray: UserType[] = loadedUsers.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
    }));

    const transactionsArray: TransactionType[] = loadedTransactions.map((t) => ({
      id: t.id,
      userId: t.userId,
      userName: t.userName,
      type: t.type as "lend" | "borrow" | "deposit",
      amount: t.amount,
      date: t.date,
      description: t.description,
      category: t.category,
    }));

    console.log("✅ Loaded users from Realm:", usersArray);
    console.log("✅ Loaded transactions from Realm:", transactionsArray);

    setUsers(usersArray);
    setTransactions(transactionsArray);

    return () => {
      if (!realm.isClosed) realm.close();
    };
  }, []);

  // 👤 Add User
  const addUser = (newUser: { name: string; email: string; phone: string }) => {
    try {
      const realm = getRealm();
      let createdUser: UserType;

      realm.write(() => {
        // Auto-increment ID
        const lastUser = realm.objects<UserType>("User").sorted("id", true)[0];
        const nextId = lastUser ? lastUser.id + 1 : 1;

        createdUser = realm.create<UserType>("User", {
          id: nextId,
          name: newUser.name,
          email: newUser.email.toLowerCase(),
          phone: newUser.phone,
        });

        console.log("✅ User written to Realm:", createdUser);
      });

      // Update state
      setUsers((prev) => [...prev, createdUser!]);
      setShowUserForm(false);
      Alert.alert("Success", "User added successfully");
    } catch (err) {
      console.error("❌ Error adding user:", err);
      Alert.alert("Error", "Could not add user");
    }
  };

  // 💸 Add Transaction
const addTransaction = (transaction: TransactionType) => {
  try {
    const realm = getRealm();
    let createdTransaction: TransactionType;

    realm.write(() => {
      const lastTransaction = realm
        .objects<TransactionType>("Transaction")
        .sorted("id", true)[0];
      const nextId = lastTransaction ? lastTransaction.id + 1 : 1;

      createdTransaction = realm.create<TransactionType>("Transaction", {
        id: nextId,
        userId: transaction.userId,
        userName: transaction.userName,
        type: transaction.type,
        amount: transaction.amount,
        date: new Date(),
        description: transaction.description || "",
        category: transaction.category || null,
      });
    });

    // console.log("✅ Transaction written to Realm:", createdTransaction);

    // ✅ Only update local state manually, do NOT rely on useEffect to re-map everything
    setTransactions((prev) => [...prev, {
      id: createdTransaction.id,
      userId: createdTransaction.userId,
      userName: createdTransaction.userName,
      type: createdTransaction.type as "lend" | "borrow" | "deposit",
      amount: createdTransaction.amount,
      date: createdTransaction.date,
      description: createdTransaction.description,
      category: createdTransaction.category,
    }]);

    setShowTransactionForm(false);
    Alert.alert("Success", "Transaction added successfully");
  } catch (err) {
    console.error("❌ Error adding transaction:", err);
    Alert.alert("Error", "Could not add transaction");
  }
};


  return (
    <View style={styles.screen}>
      <ScrollView style={styles.container}>
        {/* Header with Net Balance */}
        <Header netBalance={netBalance} />

        {/* Quick Stats */}
        <QuickStats
          totalLent={totalLent}
          totalBorrowed={totalBorrowed}
          totalDeposited={totalDeposited}
        />

        {/* Action Buttons */}
        <ActionButtons
          onAddUser={() => setShowUserForm(true)}
          onAddTransaction={() => setShowTransactionForm(true)}
        />

        {/* Recent Transactions */}
        <TransactionList
          transactions={transactions}
          onSeeAll={() => navigation.navigate("Trans" as never)}
        />

        {/* Users List */}
        <UserList
          users={users}
          transactions={transactions}
          onAddUser={() => setShowUserForm(true)}
        />
      </ScrollView>

      {/* Modals */}
      <AddUserModal
        visible={showUserForm}
        onClose={() => setShowUserForm(false)}
        onAddUser={addUser}
      />
      <AddTransactionModal
        visible={showTransactionForm}
        onClose={() => setShowTransactionForm(false)}
        onAddTransaction={addTransaction}
        users={users}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#0f0f0f",
  },
  container: {
    flex: 1,
    padding: 16,
  },
});
