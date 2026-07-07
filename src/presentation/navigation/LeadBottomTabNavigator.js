import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import LeadHomeScreen from '../screens/home/LeadHomeScreen';
import ApprovalScreen from '../screens/approval/ApprovalScreen';
import FeedbackScreen from '../screens/feedback/FeedbackScreen';
import SettingsScreen from '../screens/settings/SettingsScreen';
import {useAppTheme} from '../theme/useAppTheme';

const Tab = createBottomTabNavigator();

const LeadBottomTabNavigator = () => {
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
        name="LeadHome"
        component={LeadHomeScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({color, size}) => (
            <Icon name="home" size={size} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="Approval"
        component={ApprovalScreen}
        options={{
          tabBarLabel: 'Approval',
          tabBarIcon: ({color, size}) => (
            <Icon name="check-decagram" size={size} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="Feedback"
        component={FeedbackScreen}
        options={{
          tabBarLabel: 'Feedback',
          tabBarIcon: ({color, size}) => (
            <Icon name="comment-text-outline" size={size} color={color} />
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

export default LeadBottomTabNavigator;
