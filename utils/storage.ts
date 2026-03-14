import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEYS = {
  CD_INVENTORY: 'cd_inventory',
  BORROWED_RECORDS: 'borrowed_records',
  TOTAL_INCOME: 'total_income',
  TOTAL_BORROWED: 'total_borrowed'
};

export interface CD {
  id: string;
  title: string;
  artist: string;
  availableCopies: number;
  totalCopies: number;
}

export interface BorrowedCD {
  id: string;
  cdId: string;
  cdTitle: string;
  cdArtist: string;
  borrowerName: string;
  borrowDate: string;
  dueDate: string;
  returnDate?: string;
  penalty: number;
  isReturned: boolean;
}

// Generate a unique ID
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
};

// Your new default CDs
const getDefaultCDs = (): CD[] => {
  return [
    { id: generateId(), title: '1989', artist: 'Taylor Swift', availableCopies: 3, totalCopies: 3 },
    { id: generateId(), title: '21', artist: 'Adele', availableCopies: 2, totalCopies: 2 },
    { id: generateId(), title: 'Happier Than Ever', artist: 'Billie Eilish', availableCopies: 4, totalCopies: 4 },
    { id: generateId(), title: 'Abbey Road', artist: 'The Beatles', availableCopies: 2, totalCopies: 2 },
    { id: generateId(), title: 'Fearless', artist: 'Taylor Swift', availableCopies: 3, totalCopies: 3 },
  ];
};

// Force reset to default data
export const resetToDefaultData = async () => {
  try {
    console.log('Resetting to default data...');
    
    const defaultCDs = getDefaultCDs();
    await AsyncStorage.setItem(STORAGE_KEYS.CD_INVENTORY, JSON.stringify(defaultCDs));
    await AsyncStorage.setItem(STORAGE_KEYS.BORROWED_RECORDS, JSON.stringify([]));
    await AsyncStorage.setItem(STORAGE_KEYS.TOTAL_INCOME, '0');
    await AsyncStorage.setItem(STORAGE_KEYS.TOTAL_BORROWED, '0');
    
    console.log('Reset complete with CDs:', defaultCDs);
    return true;
  } catch (error) {
    console.error('Error resetting data:', error);
    return false;
  }
};

// Initialize default CD inventory (only if empty)
export const initializeData = async () => {
  try {
    console.log('Initializing data...');
    
    const existing = await AsyncStorage.getItem(STORAGE_KEYS.CD_INVENTORY);
    if (!existing) {
      const defaultCDs = getDefaultCDs();
      await AsyncStorage.setItem(STORAGE_KEYS.CD_INVENTORY, JSON.stringify(defaultCDs));
      console.log('Default CDs initialized:', defaultCDs);
    } else {
      console.log('Existing CDs found:', JSON.parse(existing));
    }

    if (!await AsyncStorage.getItem(STORAGE_KEYS.BORROWED_RECORDS)) {
      await AsyncStorage.setItem(STORAGE_KEYS.BORROWED_RECORDS, JSON.stringify([]));
    }

    if (!await AsyncStorage.getItem(STORAGE_KEYS.TOTAL_INCOME)) {
      await AsyncStorage.setItem(STORAGE_KEYS.TOTAL_INCOME, '0');
    }

    if (!await AsyncStorage.getItem(STORAGE_KEYS.TOTAL_BORROWED)) {
      await AsyncStorage.setItem(STORAGE_KEYS.TOTAL_BORROWED, '0');
    }
    
    console.log('Initialization complete');
  } catch (error) {
    console.error('Error initializing data:', error);
  }
};

// Debug function to check storage
export const debugStorage = async () => {
  try {
    console.log('=== STORAGE DEBUG START ===');
    
    const keys = await AsyncStorage.getAllKeys();
    console.log('All storage keys:', keys);
    
    for (const key of keys) {
      const value = await AsyncStorage.getItem(key);
      console.log(`${key}:`, value ? JSON.parse(value) : 'null');
    }
    
    console.log('=== STORAGE DEBUG END ===');
    return true;
  } catch (error) {
    console.error('Debug storage error:', error);
    return false;
  }
};

// CD Inventory functions
export const getCDInventory = async (): Promise<CD[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.CD_INVENTORY);
    console.log('getCDInventory - raw data:', data);
    const result = data ? JSON.parse(data) : [];
    console.log('getCDInventory - parsed:', result);
    return result;
  } catch (error) {
    console.error('Error getting CD inventory:', error);
    return [];
  }
};

export const updateCDInventory = async (cds: CD[]): Promise<void> => {
  try {
    console.log('updateCDInventory - saving:', cds);
    await AsyncStorage.setItem(STORAGE_KEYS.CD_INVENTORY, JSON.stringify(cds));
    
    // Verify save
    const saved = await AsyncStorage.getItem(STORAGE_KEYS.CD_INVENTORY);
    console.log('updateCDInventory - verification - saved:', saved);
  } catch (error) {
    console.error('Error updating CD inventory:', error);
  }
};

// Borrowed records functions
export const getBorrowedRecords = async (): Promise<BorrowedCD[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.BORROWED_RECORDS);
    console.log('getBorrowedRecords - raw data:', data);
    const result = data ? JSON.parse(data) : [];
    console.log('getBorrowedRecords - parsed:', result);
    return result;
  } catch (error) {
    console.error('Error getting borrowed records:', error);
    return [];
  }
};

export const updateBorrowedRecords = async (records: BorrowedCD[]): Promise<void> => {
  try {
    console.log('updateBorrowedRecords - saving:', records);
    await AsyncStorage.setItem(STORAGE_KEYS.BORROWED_RECORDS, JSON.stringify(records));
    
    // Verify save
    const saved = await AsyncStorage.getItem(STORAGE_KEYS.BORROWED_RECORDS);
    console.log('updateBorrowedRecords - verification - saved:', saved);
  } catch (error) {
    console.error('Error updating borrowed records:', error);
  }
};

// Stats functions
export const getTotalIncome = async (): Promise<number> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.TOTAL_INCOME);
    console.log('getTotalIncome - raw data:', data);
    const result = data ? parseInt(data) : 0;
    console.log('getTotalIncome - parsed:', result);
    return result;
  } catch (error) {
    console.error('Error getting total income:', error);
    return 0;
  }
};

export const updateTotalIncome = async (income: number): Promise<void> => {
  try {
    console.log('updateTotalIncome - saving:', income);
    await AsyncStorage.setItem(STORAGE_KEYS.TOTAL_INCOME, income.toString());
    
    // Verify save
    const saved = await AsyncStorage.getItem(STORAGE_KEYS.TOTAL_INCOME);
    console.log('updateTotalIncome - verification - saved:', saved);
  } catch (error) {
    console.error('Error updating total income:', error);
  }
};

export const getTotalBorrowed = async (): Promise<number> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.TOTAL_BORROWED);
    console.log('getTotalBorrowed - raw data:', data);
    const result = data ? parseInt(data) : 0;
    console.log('getTotalBorrowed - parsed:', result);
    return result;
  } catch (error) {
    console.error('Error getting total borrowed:', error);
    return 0;
  }
};

export const updateTotalBorrowed = async (count: number): Promise<void> => {
  try {
    console.log('updateTotalBorrowed - saving:', count);
    await AsyncStorage.setItem(STORAGE_KEYS.TOTAL_BORROWED, count.toString());
    
    // Verify save
    const saved = await AsyncStorage.getItem(STORAGE_KEYS.TOTAL_BORROWED);
    console.log('updateTotalBorrowed - verification - saved:', saved);
  } catch (error) {
    console.error('Error updating total borrowed:', error);
  }
};