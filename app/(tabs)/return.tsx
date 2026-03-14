import { BorrowedCard } from '@/components/borrowed-card';
import { Colors } from '@/constants/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import {
    calculatePenalty,
    formatDate,
    PENALTY_PER_DAY,
} from '@/utils/date-utils';
import {
    BorrowedCD,
    CD,
    getBorrowedRecords,
    getCDInventory,
    getTotalBorrowed,
    getTotalIncome,
    updateBorrowedRecords,
    updateCDInventory,
    updateTotalBorrowed,
    updateTotalIncome,
} from '@/utils/storage';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function ReturnScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [borrowed, setBorrowed] = useState<BorrowedCD[]>([]);
  const [cds, setCds] = useState<CD[]>([]);
  const [selectedBorrowed, setSelectedBorrowed] = useState<BorrowedCD | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [calculatedPenalty, setCalculatedPenalty] = useState(0);

  const loadData = async () => {
    const inventory = await getCDInventory();
    const borrowedRecords = await getBorrowedRecords();
    
    const activeBorrowed = borrowedRecords.filter(record => !record.isReturned);
    
    const updatedBorrowed = activeBorrowed.map(record => ({
      ...record,
      penalty: calculatePenalty(record.dueDate)
    }));
    
    setCds(inventory);
    setBorrowed(updatedBorrowed);
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const handleReturnPress = (record: BorrowedCD) => {
    const penalty = calculatePenalty(record.dueDate);
    setSelectedBorrowed(record);
    setCalculatedPenalty(penalty);
    setModalVisible(true);
  };

  const handleReturn = async () => {
    if (!selectedBorrowed) return;

    try {
      const updatedCDs = cds.map(cd => {
        if (cd.id === selectedBorrowed.cdId) {
          return { ...cd, availableCopies: cd.availableCopies + 1 };
        }
        return cd;
      });

      const allBorrowed = await getBorrowedRecords();
      const updatedBorrowed = allBorrowed.map(record => {
        if (record.id === selectedBorrowed.id) {
          return {
            ...record,
            isReturned: true,
            returnDate: formatDate(new Date()),
            penalty: calculatedPenalty,
          };
        }
        return record;
      });

      if (calculatedPenalty > 0) {
        const currentIncome = await getTotalIncome();
        await updateTotalIncome(currentIncome + calculatedPenalty);
      }

      const currentTotalBorrowed = await getTotalBorrowed();
      await updateTotalBorrowed(currentTotalBorrowed - 1);

      await updateCDInventory(updatedCDs);
      await updateBorrowedRecords(updatedBorrowed);

      Alert.alert(
        'Success', 
        `CD returned successfully!${calculatedPenalty > 0 ? `\nPenalty: PHP ${calculatedPenalty}` : ''}`
      );
      
      setSelectedBorrowed(null);
      setModalVisible(false);
      await loadData();
    } catch (error) {
      Alert.alert('Error', 'Failed to return CD');
      console.error(error);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView>
        <Text style={[styles.header, { color: colors.text }]}>Select a Borrowed CD to Return</Text>
        
        {borrowed.length > 0 ? (
          borrowed.map((record) => (
            <BorrowedCard
              key={record.id}
              title={record.cdTitle}
              artist={record.cdArtist}
              borrowerName={record.borrowerName}
              borrowDate={record.borrowDate}
              dueDate={record.dueDate}
              penalty={record.penalty}
              onPress={() => handleReturnPress(record)}
            />
          ))
        ) : (
          <Text style={[styles.emptyText, { color: colors.icon }]}>
            No borrowed CDs to return
          </Text>
        )}
      </ScrollView>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.cardBg }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Return CD
            </Text>
            
            {selectedBorrowed && (
              <View style={styles.modalDetails}>
                <Text style={[styles.modalText, { color: colors.text }]}>
                  Title: {selectedBorrowed.cdTitle}
                </Text>
                <Text style={[styles.modalText, { color: colors.text }]}>
                  Artist: {selectedBorrowed.cdArtist}
                </Text>
                <Text style={[styles.modalText, { color: colors.text }]}>
                  Borrower: {selectedBorrowed.borrowerName}
                </Text>
                <Text style={[styles.modalText, { color: colors.text }]}>
                  Borrow Date: {selectedBorrowed.borrowDate}
                </Text>
                <Text style={[styles.modalText, { color: colors.text }]}>
                  Due Date: {selectedBorrowed.dueDate}
                </Text>
                
                {calculatedPenalty > 0 ? (
                  <Text style={[styles.penaltyText, { color: colors.overdue }]}>
                    Late Return Penalty: PHP {calculatedPenalty}
                  </Text>
                ) : (
                  <Text style={[styles.noPenaltyText, { color: colors.available }]}>
                    Returned on time - No penalty
                  </Text>
                )}
              </View>
            )}

            <Text style={[styles.infoText, { color: colors.icon }]}>
              Penalty rate: PHP {PENALTY_PER_DAY} per day overdue
            </Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => {
                  setSelectedBorrowed(null);
                  setModalVisible(false);
                }}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.button, styles.returnButton]}
                onPress={handleReturn}
              >
                <Text style={styles.buttonText}>Confirm Return</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    fontSize: 20,
    fontWeight: 'bold',
    margin: 16,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '90%',
    padding: 20,
    borderRadius: 12,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalDetails: {
    marginBottom: 16,
  },
  modalText: {
    fontSize: 16,
    marginBottom: 8,
  },
  penaltyText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 8,
    textAlign: 'center',
  },
  noPenaltyText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  infoText: {
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 8,
  },
  cancelButton: {
    backgroundColor: '#ff4444',
  },
  returnButton: {
    backgroundColor: '#4CAF50',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});