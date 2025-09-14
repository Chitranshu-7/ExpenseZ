import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Transaction, UserType,  } from '../../../ApiData';

interface UserListProps {
  users: UserType[];
  transactions: Transaction[];
  onAddUser: () => void;
}

const UserList: React.FC<UserListProps> = ({
  users,
  transactions,
  onAddUser,
}) => {
  return (
    <View style={styles.usersContainer}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Users</Text>
        <TouchableOpacity style={styles.addButton} onPress={onAddUser}>
          <Icon name="plus" size={18} color="#fff" />
          <Text style={styles.addButtonText}>Add New</Text>
        </TouchableOpacity>
      </View>

      {users.map(user => {
        const lentAmount = transactions
          .filter(t => Number(t.userId) === user.id && t.type === 'lend')
          .reduce((sum, t) => sum + t.amount, 0);
        
        const borrowedAmount = transactions
          .filter(t => Number(t.userId) === user.id && t.type === 'borrow')
          .reduce((sum, t) => sum + t.amount, 0);
        
        return (
          <View key={user.id} style={styles.userCard}>
            <View style={styles.userMainInfo}>
              <View style={styles.userIconContainer}>
                <Icon name="account" size={24} color="#7c4dff" />
              </View>
              <View style={styles.userDetails}>
                <Text style={styles.userName}>{user.name}</Text>
                <View style={styles.contactInfo}>
                  <Icon name="email-outline" size={12} color="#9e9ea7" />
                  <Text style={styles.userEmail}>{user.email}</Text>
                </View>
                <View style={styles.contactInfo}>
                  <Icon name="phone-outline" size={12} color="#9e9ea7" />
                  <Text style={styles.userPhone}>{user.phone}</Text>
                </View>
              </View>
            </View>
            
            <View style={styles.financialInfo}>
              <View style={styles.amountContainer}>
                <View style={[styles.amountBadge, styles.lentBadge]}>
                  <Icon name="arrow-up" size={12} color="#4caf50" />
                  <Text style={[styles.amountText, styles.lentText]}>
                    Lent: ${lentAmount}
                  </Text>
                </View>
                <View style={[styles.amountBadge, styles.borrowedBadge]}>
                  <Icon name="arrow-down" size={12} color="#f44336" />
                  <Text style={[styles.amountText, styles.borrowedText]}>
                    Borrowed: ${borrowedAmount}
                  </Text>
                </View>
              </View>
              
              <View style={styles.balanceContainer}>
                <Text style={[
                  styles.balanceText, 
                  {color: lentAmount > borrowedAmount ? '#4caf50' : '#f44336'}
                ]}>
                  ${Math.abs(lentAmount - borrowedAmount)}
                </Text>
                <Text style={styles.balanceLabel}>
                  {lentAmount > borrowedAmount ? 'Owes you' : 'You owe'}
                </Text>
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  usersContainer: {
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
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#7c4dff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  userCard: {
    backgroundColor: '#232323',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userMainInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2a2a2a',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  contactInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  userEmail: {
    color: '#9e9ea7',
    fontSize: 12,
    marginLeft: 4,
  },
  userPhone: {
    color: '#9e9ea7',
    fontSize: 12,
    marginLeft: 4,
  },
  financialInfo: {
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
    marginBottom: 4,
  },
  lentBadge: {
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
  },
  borrowedBadge: {
    backgroundColor: 'rgba(244, 67, 54, 0.2)',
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
    color: '#f44336',
  },
  balanceContainer: {
    alignItems: 'center',
  },
  balanceText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  balanceLabel: {
    color: '#9e9ea7',
    fontSize: 10,
    marginTop: 2,
  },
});

export default UserList;