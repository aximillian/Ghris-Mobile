import React, {useState, useEffect, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from "react-native";
import Screen from "../../components/common/Screen";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {useNavigation, useFocusEffect} from "@react-navigation/native";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {STORAGE_KEYS} from "../../../shared/constants/AppConstants";
import {API_CONFIG} from "../../../shared/constants/ApiConstants";
import {diContainer} from "../../../di/container";
import {useSnackbar} from "../../hooks/useSnackbar";
import Snackbar from "../../components/common/Snackbar";
import {Logger} from "../../../infrastructure/logger/Logger";
import {surface} from "../../theme/commonStyles";
import {roleLabel} from "../../../shared/utils/roleLabel";

const SettingsScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const snackbar = useSnackbar();
  const [userData, setUserData] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const logoutUseCase = useMemo(() => diContainer.get("LogoutUseCase"), []);
  const getMyProfileUseCase = useMemo(
    () => diContainer.get("GetMyProfileUseCase"),
    [],
  );

  useEffect(() => {
    loadUserData();
  }, []);

  // Reload data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadUserData();
    }, []),
  );

  const loadUserData = async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      if (data) {
        setUserData(JSON.parse(data));
      }
    } catch (error) {
      console.error("Failed to load user data:", error);
    }

    try {
      const fresh = await getMyProfileUseCase.execute();
      setUserData(fresh);
    } catch (error) {
      Logger.error("❌ Failed to refresh profile from server:", error);
    }
  };

  const getImageUrl = path => {
    if (!path) return null;
    if (path.startsWith("http")) return path;
    return `${API_CONFIG.baseUrl}${path}`;
  };

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logoutUseCase.execute();

      snackbar.showSuccess("Logged out successfully");

      // Tunggu sebentar untuk memastikan cleanup selesai
      await new Promise(resolve => setTimeout(resolve, 500));

      // Reset navigation ke Login
      navigation.reset({
        index: 0,
        routes: [{name: "Login"}],
      });
    } catch (error) {
      setIsLoggingOut(false);
      console.error("Logout error:", error);
      snackbar.showError("Failed to logout. Please try again.");
    }
  };

  const SettingItem = ({icon, title, subtitle, onPress, rightElement}) => (
    <TouchableOpacity
      style={s.settingItem}
      onPress={onPress}
      disabled={!onPress}>
      <View style={s.settingLeft}>
        <View style={s.iconContainer}>
          <Icon name={icon} size={20} color={theme.primaryBlue} />
        </View>
        <View style={s.settingContent}>
          <Text style={s.settingTitle}>{title}</Text>
          {subtitle && <Text style={s.settingSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      {rightElement || (
        <Icon name="chevron-right" size={22} color={theme.textTertiary} />
      )}
    </TouchableOpacity>
  );

  if (isLoggingOut) {
    return (
      <Screen style={s.loadingContainer}>
        <ActivityIndicator size="large" color={theme.primaryBlue} />
        <Text style={s.loadingText}>Logging out...</Text>
      </Screen>
    );
  }

  return (
    <Screen style={s.container}>
      <ScrollView style={s.container} contentContainerStyle={s.scrollContent}>
        {/* Profile Section */}
        <View style={s.profileSection}>
          {userData?.profilePhoto ? (
            <Image
              source={{uri: getImageUrl(userData.profilePhoto)}}
              style={s.avatarImage}
            />
          ) : (
            <View style={s.avatarPlaceholder}>
              <Icon name="account" size={44} color={theme.primaryHover} />
            </View>
          )}
          <Text style={s.userName}>{userData?.name || "User"}</Text>
          <Text style={s.userEmail}>{userData?.email || ""}</Text>
          <View style={s.roleBadge}>
            <Icon name="shield-account" size={14} color={theme.primaryHover} />
            <Text style={s.roleText}>
              {roleLabel(userData?.roleName) || "Lead"}
            </Text>
          </View>
          {userData?.jobTitle && (
            <Text style={s.userMeta}>{userData.jobTitle}</Text>
          )}
          {userData?.client?.name && (
            <Text style={s.userMeta}>{userData.client.name}</Text>
          )}
        </View>

        {/* Account Settings */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Account</Text>
          <View style={s.settingGroup}>
            {userData?.roleName === "Tenaga Kerja" && (
              <SettingItem
                icon="file-document-outline"
                title="My Documents"
                subtitle="View your active documents"
                onPress={() => navigation.navigate("MyDocuments")}
              />
            )}

            <SettingItem
              icon="account-edit"
              title="Edit Profile"
              subtitle="Update your personal information"
              onPress={() => navigation.navigate("EditProfile")}
            />

            <SettingItem
              icon="draw"
              title="Signature"
              subtitle="Used on your timesheet"
              onPress={() => navigation.navigate("Signature")}
            />

            <SettingItem
              icon="lock-reset"
              title="Change Password"
              subtitle="Update your security credentials"
              onPress={() => navigation.navigate("ChangePassword")}
            />
          </View>
        </View>

        {/* About */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>About</Text>
          <View style={s.settingGroup}>
            <SettingItem
              icon="information"
              title="About App"
              subtitle="Version 1.0.0"
              onPress={() => console.log("About")}
            />
          </View>
        </View>

        {/* Logout */}
        <View style={s.section}>
          <TouchableOpacity style={s.logoutButton} onPress={handleLogout}>
            <Icon name="logout" size={20} color={theme.error} />
            <Text style={s.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <Snackbar {...snackbar} />
      </ScrollView>
    </Screen>
  );
};

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: theme.background,
    },
    loadingText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      marginTop: SPACING.md,
    },
    // Gaya "inset grouped" iOS: grup kartu membulat dengan gutter.
    scrollContent: {
      ...surface.content(),
      paddingHorizontal: SPACING.md,
      paddingTop: SPACING.lg,
      paddingBottom: SPACING.xl,
    },
    profileSection: {
      ...surface.card(theme),
      alignItems: "center",
      paddingVertical: SPACING.lg,
      paddingHorizontal: SPACING.md,
      marginBottom: SPACING.lg,
    },
    userName: {
      ...TYPOGRAPHY.title3,
      color: theme.textMain,
      marginTop: SPACING.smd,
      textAlign: "center",
    },
    userEmail: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginTop: 2,
    },
    userMeta: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginTop: SPACING.xs,
    },
    avatarImage: {
      width: 80,
      height: 80,
      borderRadius: RADIUS.full,
    },
    avatarPlaceholder: {
      width: 80,
      height: 80,
      borderRadius: RADIUS.full,
      backgroundColor: theme.primaryBlueLight,
      alignItems: "center",
      justifyContent: "center",
    },
    // Badge tonal (D5), bukan blok biru solid.
    roleBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.xs,
      backgroundColor: theme.primaryBlueLight,
      paddingHorizontal: SPACING.smd,
      paddingVertical: SPACING.xs,
      borderRadius: RADIUS.full,
      marginTop: SPACING.smd,
    },
    roleText: {
      ...TYPOGRAPHY.caption,
      color: theme.primaryHover,
      fontWeight: "600",
    },
    section: {
      marginBottom: SPACING.lg,
    },
    sectionTitle: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      fontWeight: "600",
      paddingHorizontal: SPACING.xs,
      marginBottom: SPACING.sm,
    },
    settingGroup: {
      ...surface.card(theme),
      overflow: "hidden",
    },
    settingItem: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      minHeight: 60,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.smd,
      borderBottomWidth: 1,
      borderBottomColor: theme.separator,
    },
    settingLeft: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
      gap: SPACING.smd,
    },
    iconContainer: {
      width: 36,
      height: 36,
      borderRadius: RADIUS.md,
      backgroundColor: theme.primaryBlueLight,
      justifyContent: "center",
      alignItems: "center",
    },
    settingContent: {
      flex: 1,
    },
    settingTitle: {
      ...TYPOGRAPHY.body,
      color: theme.textMain,
      fontWeight: "500",
    },
    settingSubtitle: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginTop: 2,
    },
    // Logout di luar dialog = tombol destruktif tonal (B §8).
    logoutButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      minHeight: 52,
      backgroundColor: theme.errorLight,
      borderRadius: RADIUS.lg,
      gap: SPACING.sm,
    },
    logoutText: {
      ...TYPOGRAPHY.headline,
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.error,
    },
  });

export default SettingsScreen;
