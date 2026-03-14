import { BorrowedCard } from '@/components/borrowed-card';
import { CDCard } from '@/components/cd-card';
import { Colors } from '@/constants/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { calculatePenalty } from '@/utils/date-utils';
import {
    BorrowedCD,
    CD,
    getBorrowedRecords,
    getCDInventory,
    getTotalIncome,
    resetToDefaultData
} from '@/utils/storage';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    Alert,
    RefreshControl,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const router = useRouter();
  
  const [cds, setCds] = useState<CD[]>([]);
  const [borrowed, setBorrowed] = useState<BorrowedCD[]>([]);
  const [totalIncome, setTotalIncome] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const inventory = await getCDInventory();
      const borrowedRecords = await getBorrowedRecords();
      const income = await getTotalIncome();

      const activeBorrowed = borrowedRecords
        .filter(record => !record.isReturned)
        .map(record => ({
          ...record,
          penalty: calculatePenalty(record.dueDate)
        }));
      
      setCds(inventory);
      setBorrowed(activeBorrowed);
      setTotalIncome(income);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleReset = async () => {
    Alert.alert(
      'Reset Library Data',
      'This will reset all data to default. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            const success = await resetToDefaultData();
            if (success) {
              await loadData();
              Alert.alert('Success', 'Data has been reset');
            }
          }
        }
      ]
    );
  };

  const availableCDs = cds.filter(cd => cd.availableCopies > 0);
  const borrowedCDs = borrowed;
  const overdueCount = borrowedCDs.filter(cd => cd.penalty > 0).length;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" />
      
      {/* HCDC Header */}
      <View style={[styles.header, { backgroundColor: colors.headerBg }]}>
        <View style={styles.headerTop}>
          <View style={styles.headerLeft}>
            <Ionicons name="school" size={24} color="#FFF" />
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>HCDC Library</Text>
              <Text style={styles.headerSubtitle}>Multimedia Resource Center</Text>
            </View>
          </View>
          <TouchableOpacity onPress={handleReset} style={styles.resetButton}>
            <Ionicons name="refresh" size={22} color="#FFF" />
          </TouchableOpacity>
        </View>
        
        {/* HCDC Red Stripe */}
        <View style={[styles.redStripe, { backgroundColor: colors.secondary }]} />
      </View>

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: colors.cardBg }]}>
            <Ionicons name="disc" size={24} color={colors.primary} />
            <Text style={[styles.statNumber, { color: colors.text }]}>{cds.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textLight }]}>Total CDs</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.cardBg }]}>
            <Ionicons name="checkmark-circle" size={24} color={colors.success} />
            <Text style={[styles.statNumber, { color: colors.text }]}>{availableCDs.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textLight }]}>Available</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.cardBg }]}>
            <Ionicons name="time" size={24} color={colors.borrowed} />
            <Text style={[styles.statNumber, { color: colors.text }]}>{borrowedCDs.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textLight }]}>Borrowed</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.cardBg }]}>
            <Ionicons name="warning" size={24} color={colors.overdue} />
            <Text style={[styles.statNumber, { color: colors.text }]}>{overdueCount}</Text>
            <Text style={[styles.statLabel, { color: colors.textLight }]}>Overdue</Text>
          </View>
        </View>

        {/* Fines Card */}
        <View style={[styles.finesCard, { backgroundColor: colors.cardBg }]}>
          <View style={styles.finesHeader}>
            <Ionicons name="cash-outline" size={24} color={colors.secondary} />
            <Text style={[styles.finesTitle, { color: colors.text }]}>Total Fines Collected</Text>
          </View>
          <Text style={[styles.finesAmount, { color: colors.secondary }]}>PHP {totalIncome}</Text>
        </View>

        {/* Available CDs Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleContainer}>
              <View style={[styles.sectionDot, { backgroundColor: colors.primary }]} />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Available CDs</Text>
            </View>
            <View style={[styles.sectionBadge, { backgroundColor: colors.primary + '20' }]}>
              <Text style={[styles.sectionBadgeText, { color: colors.primary }]}>
                {availableCDs.length}
              </Text>
            </View>
          </View>
          
          {availableCDs.length > 0 ? (
            availableCDs.map((cd) => (
              <CDCard
                key={cd.id}
                id={cd.id}
                title={cd.title}
                artist={cd.artist}
                availableCopies={cd.availableCopies}
                onPress={() => router.push('/borrow')}
              />
            ))
          ) : (
            <View style={[styles.emptyState, { backgroundColor: colors.cardBg }]}>
              <Ionicons name="disc-outline" size={48} color={colors.textLight} />
              <Text style={[styles.emptyText, { color: colors.textLight }]}>
                No CDs available
              </Text>
            </View>
          )}
        </View>

        {/* Borrowed CDs Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleContainer}>
              <View style={[styles.sectionDot, { backgroundColor: colors.secondary }]} />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Borrowed CDs</Text>
            </View>
            <View style={[styles.sectionBadge, { backgroundColor: colors.secondary + '20' }]}>
              <Text style={[styles.sectionBadgeText, { color: colors.secondary }]}>
                {borrowedCDs.length}
              </Text>
            </View>
          </View>
          
          {borrowedCDs.length > 0 ? (
            borrowedCDs.map((record) => (
              <BorrowedCard
                key={record.id}
                title={record.cdTitle}
                artist={record.cdArtist}
                borrowerName={record.borrowerName}
                borrowDate={record.borrowDate}
                dueDate={record.dueDate}
                penalty={record.penalty}
                onPress={() => router.push('/return')}
              />
            ))
          ) : (
            <View style={[styles.emptyState, { backgroundColor: colors.cardBg }]}>
              <Ionicons name="time-outline" size={48} color={colors.textLight} />
              <Text style={[styles.emptyText, { color: colors.textLight }]}>
                No borrowed CDs
              </Text>
            </View>
          )}
        </View>

     
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 45,
    paddingBottom: 0,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTextContainer: {
    gap: 2,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#FFF',
    opacity: 0.9,
  },
  resetButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  redStripe: {
    height: 4,
    width: '100%',
  },
  scrollView: {
    flex: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    marginTop: 16,
    marginBottom: 12,
    gap: 8,
  },
  statCard: {
    width: '47%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    marginVertical: 4,
  },
  statLabel: {
    fontSize: 12,
  },
  finesCard: {
    marginHorizontal: 16,
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  finesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  finesTitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  finesAmount: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  sectionBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  sectionBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    marginHorizontal: 16,
    padding: 32,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
  },
  footer: {
    marginTop: 8,
    marginBottom: 20,
    alignItems: 'center',
  },
  footerStripe: {
    width: 60,
    height: 3,
    borderRadius: 2,
    marginBottom: 8,
  },
  footerText: {
    fontSize: 11,
  },
});