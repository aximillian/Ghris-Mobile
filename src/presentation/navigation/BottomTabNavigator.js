import React from "react";
import {createBottomTabNavigator} from "@react-navigation/bottom-tabs";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import HomeScreen from "../../features/home/HomeScreen";
import AttendanceListScreen from "../../features/attendance/AttendanceListScreen";
import ReimbursementListScreen from "../../features/reimbursement/ReimbursementListScreen";
import LeaveListScreen from "../../features/leave/LeaveListScreen";
import SettingsScreen from "../../features/settings/SettingsScreen";
import {useAppTheme} from "../theme/useAppTheme";
import {createTabIcon, getTabBarScreenOptions} from "./tabBarOptions";

const Tab = createBottomTabNavigator();

const homeIcon = createTabIcon("home-outline", "home");
const attendanceIcon = createTabIcon(
  "clipboard-text-outline",
  "clipboard-text",
);
const reimbursementIcon = createTabIcon("receipt");
const leaveIcon = createTabIcon("calendar-blank-outline", "calendar-blank");
const settingsIcon = createTabIcon("cog-outline", "cog");

// Lima tab Talent.
function BottomTabNavigator() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator screenOptions={getTabBarScreenOptions(theme, insets)}>
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          tabBarLabel: "Home",
          tabBarIcon: homeIcon,
        }}
      />

      <Tab.Screen
        name="Attendance"
        component={AttendanceListScreen}
        options={{
          tabBarLabel: "Attendance",
          tabBarIcon: attendanceIcon,
        }}
      />

      <Tab.Screen
        name="Reimbursement"
        component={ReimbursementListScreen}
        options={{
          tabBarLabel: "Reimburse",
          tabBarIcon: reimbursementIcon,
        }}
      />

      <Tab.Screen
        name="Leave"
        component={LeaveListScreen}
        options={{
          tabBarLabel: "Leave",
          tabBarIcon: leaveIcon,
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

export default BottomTabNavigator;
