import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import HomeScreen from '../screens/home/HomeScreen';
import AttendanceListScreen from '../screens/attendance/AttendanceListScreen';
import ReimbursementListScreen from '../screens/reimbursement/ReimbursementListScreen';
import LeaveListScreen from '../screens/leave/LeaveListScreen';
import SettingsScreen from '../screens/settings/SettingsScreen';
import {useAppTheme} from '../theme/useAppTheme';

const Tab = createBottomTabNavigator();

const BottomTabNavigator = () => {
  const theme = useAppTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.tabBarActive,
        tabBarInactiveTintColor: theme.tabBarInactive,
        tabBarStyle: {
          height: 62,
          paddingBottom: 8,
          paddingTop: 8,
          backgroundColor: theme.tabBarBackground,
          borderTopColor: theme.tabBarBorder,
          borderTopWidth: 1,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}>
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({color, size}) => (
            <Icon name="home" size={size} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="Attendance"
        component={AttendanceListScreen}
        options={{
          tabBarLabel: 'Attendance',
          tabBarIcon: ({color, size}) => (
            <Icon name="clock-check-outline" size={size} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="Reimbursement"
        component={ReimbursementListScreen}
        options={{
          tabBarLabel: 'Reimburse',
          tabBarIcon: ({color, size}) => (
            <Icon name="cash-multiple" size={size} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="Leave"
        component={LeaveListScreen}
        options={{
          tabBarLabel: 'Leave',
          tabBarIcon: ({color, size}) => (
            <Icon name="calendar-blank" size={size} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Settings',
          tabBarIcon: ({color, size}) => (
            <Icon name="cog" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default BottomTabNavigator;
