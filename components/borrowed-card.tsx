import { Colors } from '@/constants/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface BorrowedCardProps {
  title: string;
  artist: string;
  borrowerName: string;
  borrowDate: string;
  dueDate: string;
  penalty: number;
  onPress: () => void;
}

export const BorrowedCard: React.FC<BorrowedCardProps> = ({
  title,
  artist,
  borrowerName,
  borrowDate,
  dueDate,
  penalty,
  onPress,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isOverdue = penalty > 0;

  return (
    <TouchableOpacity 
      style={[styles.container, { backgroundColor: colors.cardBg }]} 
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Status bar - Red for overdue, Blue for on time */}
      <View 
        style={[
          styles.statusBar, 
          { backgroundColor: isOverdue ? colors.overdue : colors.primary }
        ]} 
      />

      <View style={styles.content}>
        {/* Header with status */}
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
              {title}
            </Text>
            <Text style={[styles.artist, { color: colors.textLight }]} numberOfLines={1}>
              {artist}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: isOverdue ? colors.overdue + '15' : colors.primary + '15' }]}>
            <Ionicons 
              name={isOverdue ? "alert-circle" : "time"} 
              size={14} 
              color={isOverdue ? colors.overdue : colors.primary} 
            />
            <Text style={[styles.statusText, { color: isOverdue ? colors.overdue : colors.primary }]}>
              {isOverdue ? `PHP ${penalty}` : 'On Time'}
            </Text>
          </View>
        </View>

        {/* Borrower Info */}
        <View style={[styles.borrowerCard, { backgroundColor: colors.surface }]}>
          <Ionicons name="person" size={16} color={colors.textLight} />
          <Text style={[styles.borrowerName, { color: colors.text }]}>{borrowerName}</Text>
          <View style={[styles.studentBadge, { backgroundColor: colors.secondary + '15' }]}>
            <Text style={[styles.studentBadgeText, { color: colors.secondary }]}>
              STUDENT
            </Text>
          </View>
        </View>

        {/* Dates */}
        <View style={styles.datesContainer}>
          <View style={styles.dateRow}>
            <Ionicons name="calendar-outline" size={14} color={colors.textLight} />
            <Text style={[styles.dateLabel, { color: colors.textLight }]}>Borrowed:</Text>
            <Text style={[styles.dateValue, { color: colors.text }]}>{borrowDate}</Text>
          </View>
          <View style={styles.dateRow}>
            <Ionicons name="flag-outline" size={14} color={isOverdue ? colors.overdue : colors.textLight} />
            <Text style={[styles.dateLabel, { color: colors.textLight }]}>Due:</Text>
            <Text style={[styles.dateValue, { color: isOverdue ? colors.overdue : colors.text }]}>
              {dueDate}
            </Text>
          </View>
        </View>

        {/* Return Button */}
        <TouchableOpacity 
          style={[styles.returnButton, { backgroundColor: colors.secondary }]}
          onPress={onPress}
        >
          <Text style={styles.returnButtonText}>Return Material</Text>
          <Ionicons name="arrow-forward" size={16} color="#FFF" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    overflow: 'hidden',
  },
  statusBar: {
    height: 4,
    width: '100%',
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleContainer: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  artist: {
    fontSize: 13,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  borrowerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
    gap: 8,
  },
  borrowerName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  studentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  studentBadgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  datesContainer: {
    marginBottom: 16,
    gap: 6,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dateLabel: {
    fontSize: 13,
    width: 65,
  },
  dateValue: {
    fontSize: 13,
    fontWeight: '500',
  },
  returnButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  returnButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
});