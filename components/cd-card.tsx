import { Colors } from '@/constants/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface CDCardProps {
  id: string;
  title: string;
  artist: string;
  availableCopies: number;
  onPress: () => void;
}

export const CDCard: React.FC<CDCardProps> = ({ 
  title, 
  artist, 
  availableCopies, 
  onPress 
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <TouchableOpacity 
      style={[styles.container, { backgroundColor: colors.cardBg }]} 
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Blue accent bar */}
      <View style={[styles.accentBar, { backgroundColor: colors.primary }]} />
      
      <View style={styles.content}>
        <View style={styles.leftSection}>
          <View style={[styles.iconContainer, { backgroundColor: colors.primary + '15' }]}>
            <Ionicons name="disc" size={28} color={colors.primary} />
          </View>
        </View>

        <View style={styles.middleSection}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {title}
          </Text>
          <Text style={[styles.artist, { color: colors.textLight }]} numberOfLines={1}>
            {artist}
          </Text>
          <View style={styles.metadata}>
            <Ionicons name="barcode-outline" size={12} color={colors.textLight} />
            <Text style={[styles.metadataText, { color: colors.textLight }]}>
              CD-{Math.floor(Math.random() * 1000)}
            </Text>
          </View>
        </View>

        <View style={styles.rightSection}>
          <View style={[styles.copyBadge, { backgroundColor: colors.available }]}>
            <Text style={styles.copyNumber}>{availableCopies}</Text>
          </View>
          <Text style={[styles.copyLabel, { color: colors.textLight }]}>
            {availableCopies === 1 ? 'copy' : 'copies'}
          </Text>
        </View>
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
    position: 'relative',
  },
  accentBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  content: {
    flexDirection: 'row',
    padding: 12,
    paddingLeft: 20,
  },
  leftSection: {
    marginRight: 12,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  middleSection: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  artist: {
    fontSize: 13,
    marginBottom: 4,
  },
  metadata: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metadataText: {
    fontSize: 11,
  },
  rightSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  copyBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  copyNumber: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  copyLabel: {
    fontSize: 10,
  },
});