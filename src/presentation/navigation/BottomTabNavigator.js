import React from "react";
import {createBottomTabNavigator} from "@react-navigation/bottom-tabs";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import HomeScreen from "../screens/home/HomeScreen";
import AttendanceListScreen from "../screens/attendance/AttendanceListScreen";
import ReimbursementListScreen from "../screens/reimbursement/ReimbursementListScreen";
import LeaveListScreen from "../screens/leave/LeaveListScreen";
import SettingsScreen from "../screens/settings/SettingsScreen";
import {useAppTheme} from "../theme/useAppTheme";
import {createTabIcon, getTabBarScreenOptions} from "./tabBarOptions";

const Tab = createBottomTabNavigator();

const homeIcon = createTabIcon("home-outline", "home");
const attendanceIcon = createTabIcon("clock-outline", "clock-check");
const reimbursementIcon = createTabIcon("cash-multiple");
const leaveIcon = createTabIcon("calendar-blank-outline", "calendar-blank");
const settingsIcon = createTabIcon("cog-outline", "cog");

const BottomTabNavigator = () => {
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
};

export default BottomTabNavigator;
