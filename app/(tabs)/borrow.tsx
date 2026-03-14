import { CDCard } from '@/components/cd-card';
import { Colors } from '@/constants/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import {
    calculateDueDate,
    formatDate,
    PENALTY_PER_DAY,
} from '@/utils/date-utils';
import {
    BorrowedCD,
    CD,
    getBorrowedRecords,
    getCDInventory,
    getTotalBorrowed,
    updateBorrowedRecords,
    updateCDInventory,
    updateTotalBorrowed,
} from '@/utils/storage';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

// Generate a unique ID
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
};

export default function BorrowScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [cds, setCds] = useState<CD[]>([]);
  const [selectedCD, setSelectedCD] = useState<CD | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [borrowerName, setBorrowerName] = useState('');

  const loadData = async () => {
    const inventory = await getCDInventory();
    setCds(inventory);
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const handleBorrow = async () => {
    if (!selectedCD) return;
    
    if (!borrowerName.trim()) {
      Alert.alert('Error', 'Please enter borrower name');
      return;
    }

    if (selectedCD.availableCopies <= 0) {
      Alert.alert('Not Available', 'CD not available');
      setModalVisible(false);
      setSelectedCD(null);
      setBorrowerName('');
      return;
    }

    try {
      const updatedCDs = cds.map(cd => {
        if (cd.id === selectedCD.id) {
          return { ...cd, availableCopies: cd.availableCopies - 1 };
        }
        return cd;
      });
      
      const borrowDate = new Date();
      const dueDate = calculateDueDate(borrowDate);
      
      const newBorrowedRecord: BorrowedCD = {
        id: generateId(),
        cdId: selectedCD.id,
        cdTitle: selectedCD.title,
        cdArtist: selectedCD.artist,
        borrowerName: borrowerName.trim(),
        borrowDate: formatDate(borrowDate),
        dueDate: formatDate(dueDate),
        penalty: 0,
        isReturned: false,
      };

      const existingBorrowed = await getBorrowedRecords();
      const updatedBorrowed = [...existingBorrowed, newBorrowedRecord];

      const currentTotalBorrowed = await getTotalBorrowed();
      await updateTotalBorrowed(currentTotalBorrowed + 1);

      await updateCDInventory(updatedCDs);
      await updateBorrowedRecords(updatedBorrowed);

      Alert.alert('Success', 'CD borrowed successfully!');
      
      setSelectedCD(null);
      setBorrowerName('');
      setModalVisible(false);
      
      await loadData();
    } catch (error) {
      Alert.alert('Error', 'Failed to borrow CD');
      console.error(error);
    }
  };

  const availableCDs = cds.filter(cd => cd.availableCopies > 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView>
        <Text style={[styles.header, { color: colors.text }]}>Select a CD to Borrow</Text>
        
        {availableCDs.length > 0 ? (
          availableCDs.map((cd) => (
            <CDCard
              key={cd.id}
              id={cd.id}
              title={cd.title}
              artist={cd.artist}
              availableCopies={cd.availableCopies}
              onPress={() => {
                setSelectedCD(cd);
                setModalVisible(true);
              }}
            />
          ))
        ) : (
          <Text style={[styles.emptyText, { color: colors.icon }]}>
            No CDs available for borrowing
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
              Borrow CD
            </Text>
            
            {selectedCD && (
              <View style={styles.modalDetails}>
                <Text style={[styles.modalText, { color: colors.text }]}>
                  Title: {selectedCD.title}
                </Text>
                <Text style={[styles.modalText, { color: colors.text }]}>
                  Artist: {selectedCD.artist}
                </Text>
                <Text style={[styles.modalText, { color: colors.text }]}>
                  Available Copies: {selectedCD.availableCopies}
                </Text>
              </View>
            )}

            <TextInput
              style={[styles.input, { 
                backgroundColor: colors.background,
                color: colors.text,
                borderColor: colors.border,
              }]}
              placeholder="Enter borrower name"
              placeholderTextColor={colors.icon}
              value={borrowerName}
              onChangeText={setBorrowerName}
            />

            <Text style={[styles.infoText, { color: colors.icon }]}>
              Due date: 7 days from borrow date
            </Text>
            <Text style={[styles.infoText, { color: colors.icon }]}>
              Penalty: PHP {PENALTY_PER_DAY} per day overdue
            </Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => {
                  setSelectedCD(null);
                  setBorrowerName('');
                  setModalVisible(false);
                }}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.button, styles.borrowButton]}
                onPress={handleBorrow}
              >
                <Text style={styles.buttonText}>Borrow</Text>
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
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  infoText: {
    fontSize: 14,
    marginBottom: 8,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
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
  borrowButton: {
    backgroundColor: '#4CAF50',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});