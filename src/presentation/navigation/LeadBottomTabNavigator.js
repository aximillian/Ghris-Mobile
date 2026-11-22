import React from "react";
import {createBottomTabNavigator} from "@react-navigation/bottom-tabs";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import LeadHomeScreen from "../../features/home/LeadHomeScreen";
import ApprovalScreen from "../../features/approval/ApprovalScreen";
import FeedbackScreen from "../../features/feedback/FeedbackScreen";
import SettingsScreen from "../../features/settings/SettingsScreen";
import {useAppTheme} from "../theme/useAppTheme";
import {createTabIcon, getTabBarScreenOptions} from "./tabBarOptions";

const Tab = createBottomTabNavigator();

const homeIcon = createTabIcon("home-outline", "home");
const approvalIcon = createTabIcon("check-decagram-outline", "check-decagram");
const feedbackIcon = createTabIcon("comment-text-outline", "comment-text");
const settingsIcon = createTabIcon("cog-outline", "cog");

// Empat tab Lead.
function LeadBottomTabNavigator() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator screenOptions={getTabBarScreenOptions(theme, insets)}>
      <Tab.Screen
        name="LeadHome"
        component={LeadHomeScreen}
        options={{
          tabBarLabel: "Home",
          tabBarIcon: homeIcon,
        }}
      />

      <Tab.Screen
        name="Approval"
        component={ApprovalScreen}
        options={{
          tabBarLabel: "Approval",
          tabBarIcon: approvalIcon,
        }}
      />

      <Tab.Screen
        name="Feedback"
        component={FeedbackScreen}
        options={{
          tabBarLabel: "Feedback",
          tabBarIcon: feedbackIcon,
        }}
      />

      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: "Settings",
          tabBarIcon: settingsIcon,
        }}
      />
    </Tab.Navigator>
  );
}

export default LeadBottomTabNavigator;
