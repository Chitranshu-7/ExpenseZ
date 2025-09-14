import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  useAnimatedScrollHandler,
  interpolate,
  Extrapolate,
  FadeIn,
  SlideInRight,
  ZoomIn,
  Layout,
} from 'react-native-reanimated';
import Realm from 'realm';
import { Transaction } from '../ApiData';
import { getRealm } from './bd/realm';

const { width } = Dimensions.get('window');
const AnimatedIcon = Animated.createAnimatedComponent(Icon);

export default function TransactionScreen() {
  const [data, setData] = useState<Transaction[]>([]);
  const scrollY = useSharedValue(0);
  const headerOpacity = useSharedValue(1);
  const headerTranslateY = useSharedValue(0);

  useEffect(() => {
    const realm = getRealm();
    const transactions = realm
      .objects<Transaction>('Transaction')
      .sorted('date', true);

    const mapped = transactions.map(t => ({
      id: t.id,
      userId: t.userId,
      userName: t.userName,
      type: t.type,
      amount: t.amount,
      date: t.date,
      description: t.description ?? '',
      category: t.category ?? null,
    }));

    console.log('✅ Loaded transactions:', mapped);
    setData(mapped);

    return () => {
      if (!realm.isClosed) realm.close();
    };
  }, []);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
      headerOpacity.value = interpolate(scrollY.value, [0, 80], [1, 0], Extrapolate.CLAMP);
      headerTranslateY.value = interpolate(scrollY.value, [0, 100], [0, -50], Extrapolate.CLAMP);
    },
  });

  const headerAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: headerOpacity.value,
      transform: [{ translateY: headerTranslateY.value }],
    };
  });

  const TransactionItem = ({ item, index }: { item: Transaction; index: number }) => {
    const itemAnimatedStyle = useAnimatedStyle(() => {
      const itemScrollScale = interpolate(
        scrollY.value,
        [-1, 0, 150 * index, 150 * (index + 2)],
        [1, 1, 1, 0.9],
        Extrapolate.CLAMP
      );
      const itemScrollOpacity = interpolate(
        scrollY.value,
        [-1, 0, 150 * index, 150 * (index + 1.5)],
        [1, 1, 1, 0],
        Extrapolate.CLAMP
      );
      return {
        opacity: itemScrollOpacity,
        transform: [{ scale: itemScrollScale }],
      };
    });

    const getIconName = () => {
      if (item.type === 'lend') return 'arrow-top-right';
      if (item.type === 'borrow') return 'arrow-bottom-left';
      return 'bank-transfer';
    };

    const getIconColor = () => {
      if (item.type === 'lend') return '#7c4dff';
      if (item.type === 'borrow') return '#ff6d4a';
      return '#4caf50';
    };

    const amountColor = item.type === 'borrow' ? '#ff6d4a' : '#7c4dff';

    return (
      <Animated.View
        style={[styles.transactionItem, itemAnimatedStyle]}
        entering={SlideInRight.springify().damping(14).delay(index * 120)}
        layout={Layout.springify()}
      >
        {/* Icon */}
        <Animated.View
          style={[
            styles.transactionIcon,
            {
              backgroundColor:
                item.type === 'lend'
                  ? 'rgba(124, 77, 255, 0.2)'
                  : item.type === 'borrow'
                  ? 'rgba(255, 109, 74, 0.2)'
                  : 'rgba(76, 175, 80, 0.2)',
            },
          ]}
          entering={ZoomIn.delay(index * 150).springify().damping(10)}
        >
          <AnimatedIcon name={getIconName()} size={22} color={getIconColor()} />
        </Animated.View>

        {/* Details */}
        <View style={styles.transactionDetails}>
          <Animated.Text
            entering={FadeIn.delay(index * 180)}
            style={styles.transactionName}
          >
            {item.userName}
          </Animated.Text>
          <Animated.Text
            entering={FadeIn.delay(index * 220)}
            style={styles.transactionDate}
          >
            {new Date(item.date).toLocaleString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
              hour12: true,
            })}
          </Animated.Text>
          {item.description ? (
            <Animated.Text
              entering={FadeIn.delay(index * 260)}
              style={styles.transactionDesc}
              numberOfLines={1}
            >
              {item.description}
            </Animated.Text>
          ) : null}
          <Animated.Text
            entering={FadeIn.delay(index * 300)}
            style={styles.transactionIdText}
          >
            ID: #{item.id}
          </Animated.Text>
        </View>

        {/* Amount + Type */}
        <View style={styles.transactionAmountContainer}>
          <Animated.Text
            entering={FadeIn.delay(index * 200)}
            style={[styles.transactionAmount, { color: amountColor }]}
          >
            {item.type === 'borrow' ? '-' : '+'}${item.amount.toFixed(2)}
          </Animated.Text>
          <Animated.View
            style={[
              styles.transactionType,
              {
                backgroundColor:
                  item.type === 'lend'
                    ? 'rgba(124, 77, 255, 0.2)'
                    : item.type === 'borrow'
                    ? 'rgba(255, 109, 74, 0.2)'
                    : 'rgba(76, 175, 80, 0.2)',
              },
            ]}
            entering={ZoomIn.delay(index * 250).springify()}
          >
            <Text style={styles.transactionTypeText}>{item.type}</Text>
          </Animated.View>
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <Animated.View
        style={[styles.headerContainer, headerAnimatedStyle]}
        entering={FadeIn.duration(600)}
      >
        <Text style={styles.header}>All Transactions</Text>
        <Animated.View
          style={styles.headerLine}
          entering={SlideInRight.duration(800)}
          layout={Layout.springify()}
        />
      </Animated.View>

      {/* List or Placeholder */}
      {data.length > 0 ? (
        <Animated.FlatList
          data={data}
          renderItem={({ item, index }) => <TransactionItem item={item} index={index} />}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.listContent}
          scrollEventThrottle={16}
          onScroll={scrollHandler}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <Animated.View
          style={styles.placeholderContainer}
          entering={FadeIn.duration(800)}
        >
          <AnimatedIcon
            name="receipt-text-remove"
            size={64}
            color="#9e9ea7"
            style={styles.placeholderIcon}
            entering={ZoomIn.delay(300).springify().damping(8)}
          />
          <Text style={styles.placeholderText}>No transactions found...</Text>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', padding: 16 },
  headerContainer: {
    marginBottom: 24,
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    zIndex: 10,
  },
  header: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  headerLine: {
    height: 4,
    width: 60,
    backgroundColor: '#7c4dff',
    borderRadius: 2,
  },
  listContent: { paddingBottom: 20, paddingTop: 100 },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
    backgroundColor: '#1e1e1e',
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  transactionIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  transactionDetails: { flex: 1, justifyContent: 'center' },
  transactionName: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
  },
  transactionDate: { color: '#9e9ea7', fontSize: 13, marginBottom: 6 },
  transactionDesc: {
    color: '#9e9ea7',
    fontSize: 13,
    fontStyle: 'italic',
    maxWidth: '90%',
    marginBottom: 6,
  },
  transactionAmountContainer: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  transactionAmount: { fontSize: 18, fontWeight: '800', marginBottom: 8 },
  transactionType: {
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  transactionTypeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
    textTransform: 'capitalize',
  },
  placeholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderIcon: { marginBottom: 16 },
  placeholderText: { color: '#9e9ea7', fontSize: 18, fontWeight: '500' },
  transactionIdText: { color: '#7c4dff', fontSize: 12, fontWeight: '500' },
});
