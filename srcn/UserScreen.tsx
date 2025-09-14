import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { getRealm } from './bd/realm';
import { Transaction } from '../ApiData';

const UserScreen = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    const realm = getRealm();

    const loadedTransactions = realm.objects<Transaction>('Transaction');

    // Map Realm objects → plain JS array
    const transactionsArray: Transaction[] = loadedTransactions.map((t) => ({
      id: t.id,
      userId: t.userId,
      userName: t.userName,
      type: t.type as 'lend' | 'borrow' | 'deposit',
      amount: t.amount,
      date: t.date,
      description: t.description,
      category: t.category,
    }));

    console.log('✅ Loaded transactions from Realm:', transactionsArray);

    setTransactions(transactionsArray);

    return () => {
      if (!realm.isClosed) realm.close();
    };
  }, []);

  const renderTransaction = ({ item }: { item: Transaction}) => (
    <View style={styles.transactionItem}>
      <Text style={styles.userName}>{item.userName}</Text>
      <Text>{item.type.toUpperCase()} ${item.amount}</Text>
      {item.description && <Text>{item.description}</Text>}
      <Text>{item.date.toDateString()}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {transactions.length === 0 ? (
        <Text style={styles.emptyText}>No transactions found.</Text>
      ) : (
        <FlatList
          data={transactions}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderTransaction}
        />
      )}
    </View>
  );
};

export default UserScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', padding: 16 },
  transactionItem: {
    padding: 12,
    backgroundColor: '#1e1e1e',
    borderRadius: 10,
    marginBottom: 10,
  },
  userName: { fontWeight: '700', color: '#fff', marginBottom: 4 },
  emptyText: { color: '#9e9ea7', textAlign: 'center', marginTop: 50 },
});
