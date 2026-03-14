import { Colors } from '@/constants/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, View } from 'react-native';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.secondary, // Red for active
        tabBarInactiveTintColor: colors.icon,
        headerShown: true,
        headerStyle: {
          backgroundColor: colors.headerBg,
          elevation: 4,
          shadowColor: colors.shadow,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
        },
        headerTitleStyle: {
          color: colors.textWhite,
          fontWeight: '600',
          fontSize: 18,
        },
        headerTitleAlign: 'center',
        headerRight: () => (
          <View style={{ marginRight: 16 }}>
            <Ionicons name="school" size={24} color={colors.textWhite} />
          </View>
        ),
        tabBarStyle: {
          backgroundColor: colors.cardBg,
          borderTopColor: colors.border,
          height: 60,
          paddingBottom: 5,
          paddingTop: 5,
          ...Platform.select({
            ios: {
              position: 'absolute',
            },
            default: {},
          }),
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'HCDC Library',
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? "home" : "home-outline"} 
              size={24} 
              color={focused ? colors.secondary : color} 
            />
          ),
        }}
      />
      <Tabs.Screen
        name="borrow"
        options={{
          title: 'Borrow Materials',
          tabBarLabel: 'Borrow',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? "book" : "book-outline"} 
              size={24} 
              color={focused ? colors.secondary : color} 
            />
          ),
        }}
      />
      <Tabs.Screen
        name="return"
        options={{
          title: 'Return Materials',
          tabBarLabel: 'Return',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? "return-up-back" : "return-up-back-outline"} 
              size={24} 
              color={focused ? colors.secondary : color} 
            />
          ),
        }}
      />
    </Tabs>
  );
}