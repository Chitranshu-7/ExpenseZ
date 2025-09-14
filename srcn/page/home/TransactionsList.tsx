import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Transaction } from '../../../ApiData';

interface TransactionListProps {
  transactions: Transaction[];
  onSeeAll?: () => void;
}

const TransactionList: React.FC<TransactionListProps> = ({ transactions, onSeeAll }) => {
  const renderTransaction = ({ item }: { item: Transaction }) => {
    return (
      <View style={styles.transactionCard}>
        <View style={styles.transactionMainInfo}>
          <View style={styles.transactionIconContainer}>
            <Icon 
              name={item.type === 'lend' ? 'arrow-top-right' : 'arrow-bottom-left'} 
              size={24} 
              color={item.type === 'lend' ? '#4caf50' : '#ff6d4a'} 
            />
          </View>
          <View style={styles.transactionDetails}>
            <Text style={styles.transactionName}>{item.userName}</Text>
            <View style={styles.transactionInfo}>
              <Text style={styles.transactionDesc}>{item.description}</Text>
            </View>
            <View style={styles.transactionInfo}>
                <Text style={styles.transactionId}>ID: #{item.id}</Text>
            </View>
          </View>
        </View>
        
        <View style={styles.transactionFinancialInfo}>
          <View style={styles.amountContainer}>
            <View style={[
              styles.amountBadge, 
              item.type === 'lend' ? styles.lentBadge : styles.borrowedBadge
            ]}>
              <Icon 
                name={item.type === 'lend' ? 'arrow-up' : 'arrow-down'} 
                size={12} 
                color={item.type === 'lend' ? '#4caf50' : '#ff6d4a'} 
              />
              <Text style={[
                styles.amountText,
                item.type === 'lend' ? styles.lentText : styles.borrowedText
              ]}>
                {item.type === 'lend' ? 'Lent: ' : 'Borrowed: '}${item.amount}
              </Text>
            </View>
          </View>
          
          <View style={styles.typeContainer}>
            <Text style={[
              styles.typeText,
              {color: item.type === 'lend' ? '#4caf50' : '#ff6d4a'}
            ]}>
              {item.type}
            </Text>
            {item.category && (
              <Text style={styles.categoryLabel}>
                {item.category}
              </Text>
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.transactionsContainer}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        <TouchableOpacity onPress={onSeeAll}>
          <Text style={styles.seeAllText}>See All</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={transactions.slice(0, 2)}
        renderItem={renderTransaction}
        keyExtractor={(item) => item.id.toString()}
        scrollEnabled={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  transactionsContainer: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  seeAllText: {
    color: '#7c4dff',
    fontSize: 14,
  },
  transactionCard: {
    backgroundColor: '#232323',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  transactionMainInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  transactionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2a2a2a',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  transactionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  transactionDesc: {
    color: '#9e9ea7',
    fontSize: 12,
    marginLeft: 4,
  },
  transactionId: {
    color: '#9e9ea7',
    fontSize: 12,
    marginLeft: 4,
  },
  transactionFinancialInfo: {
    alignItems: 'flex-end',
  },
  amountContainer: {
    marginBottom: 8,
  },
  amountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  lentBadge: {
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
  },
  borrowedBadge: {
    backgroundColor: 'rgba(255, 109, 74, 0.2)',
  },
  amountText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  lentText: {
    color: '#4caf50',
  },
  borrowedText: {
    color: '#ff6d4a',
  },
  typeContainer: {
    alignItems: 'center',
  },
  typeText: {
    fontSize: 16,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  categoryLabel: {
    color: '#9e9ea7',
    fontSize: 10,
    marginTop: 2,
  },
});

export default TransactionList;