// Tab Settings: kartu profil, menu akun, dokumen (Talent), status notifikasi, versi aplikasi, dan Log out.
import React, {useState, useCallback, useMemo, useEffect} from "react";
import {
  AppState,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import {useNavigation, useFocusEffect} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Screen from "../../presentation/components/common/Screen";
import Avatar from "../../presentation/components/common/Avatar";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import {useDialog} from "../../presentation/hooks/useDialog";
import {
  promptNotification,
  notificationReason,
} from "../../presentation/hooks/useNotificationPrompt";
import {
  checkNotificationPermission,
  openAppSettings,
} from "../../infrastructure/permissions/permissions";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {logout} from "../auth/authApi";
import {Logger} from "../../infrastructure/logger/Logger";
import {APP_CONSTANTS} from "../../shared/constants/AppConstants";
import {roleLabel} from "../../shared/utils/roleLabel";
import {readCachedUser} from "../../shared/utils/userCache";
import {getMyProfile} from "./settingsApi";

// Subjudul baris Notifications per status izin.
const NOTIFICATION_STATUS_TEXT = {
  granted: "On",
  undetermined: "Not enabled yet",
  denied: "Off",
};

const SettingsScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();
  const [user, setUser] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [notificationStatus, setNotificationStatus] = useState(null);

  // Status izin notifikasi dipegang sistem HP, jadi dibaca ulang setiap kali bisa berubah.
  const loadNotificationStatus = useCallback(async () => {
    setNotificationStatus(await checkNotificationPermission());
  }, []);

  // Baca ulang saat app kembali aktif, misalnya setelah izin diubah di Settings HP.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", state => {
      if (state === "active") {
        loadNotificationStatus();
      }
    });
    return () => subscription.remove();
  }, [loadNotificationStatus]);

  // Tampilkan profil dari HP dulu, lalu perbarui dari Service setiap tab ini dibuka.
  useFocusEffect(
    useCallback(() => {
      async function loadProfile() {
        const cached = await readCachedUser();
        if (cached) {
          setUser(cached);
        }
        try {
          const fresh = await getMyProfile();
          setUser(fresh);
        } catch (error) {
          Logger.error("Failed to refresh profile:", error);
        }
      }
      loadProfile();
      loadNotificationStatus();
    }, [loadNotificationStatus]),
  );

  // Belum pernah ditanya: tampilkan dialog alasan yang sama dengan Home. Sudah diputuskan: buka Settings HP.
  function handleNotificationsPress() {
    if (notificationStatus === "undetermined") {
      let roleName = "";
      if (user) {
        roleName = user.roleName;
      }
      promptNotification(
        show,
        notificationReason(roleName),
        loadNotificationStatus,
      );
    } else {
      openAppSettings();
    }
  }

  // Keluar akun: hapus token di Service dan di HP, lalu ke Login.
  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      Logger.error("Logout failed:", error);
    }
    navigation.reset({index: 0, routes: [{name: "Login"}]});
  }

  function handleLogoutPress() {
    show({
      type: "confirm",
      variant: "warning",
      title: "Log out?",
      message: "You'll need to log in again to use GHRIS.",
      confirmText: "Log out",
      confirmVariant: "destructive",
      onConfirm: handleLogout,
    });
  }

  function renderRow(icon, title, subtitle, screenName) {
    return (
      <TouchableOpacity
        style={s.row}
        onPress={() => navigation.navigate(screenName)}>
        <View style={s.rowIcon}>
          <Icon name={icon} size={20} color={theme.primaryBlue} />
        </View>
        <View style={s.rowText}>
          <Text style={s.rowTitle}>{title}</Text>
          <Text style={s.rowSubtitle}>{subtitle}</Text>
        </View>
        <Icon name="chevron-right" size={22} color={theme.textTertiary} />
      </TouchableOpacity>
    );
  }

  if (isLoggingOut) {
    return (
      <Screen style={s.centerContainer}>
        <ActivityIndicator size="large" color={theme.primaryBlue} />
        <Text style={s.loadingText}>Logging out...</Text>
      </Screen>
    );
  }

  let name = "";
  let email = "";
  let photo = null;
  let role = "";
  let isTalent = false;
  if (user) {
    name = user.name;
    email = user.email;
    photo = user.profilePhoto;
    role = roleLabel(user.roleName);
    isTalent = user.roleName === "Tenaga Kerja";
  }

  return (
    <Screen style={s.container}>
      <ScrollView contentContainerStyle={s.content}>
        <View style={s.profileCard}>
          <Avatar name={name} photo={photo} size={80} />
          <Text style={s.userName}>{name}</Text>
          <Text style={s.userEmail}>{email}</Text>
          {role ? (
            <View style={s.roleBadge}>
              <Text style={s.roleText}>{role}</Text>
            </View>
          ) : null}
        </View>

        <Text style={s.groupTitle}>Account</Text>
        <View style={s.group}>
          {renderRow(
            "account-edit-outline",
            "Edit profile",
            "Photo, phone, and address",
            "EditProfile",
          )}
          {renderRow(
            "draw",
            "Signature",
            "Used on your timesheet",
            "Signature",
          )}
          {renderRow(
            "lock-reset",
            "Change password",
            "You'll log in again after",
            "ChangePassword",
          )}
        </View>

        {isTalent ? (
          <>
            <Text style={s.groupTitle}>Documents</Text>
            <View style={s.group}>
              {renderRow(
                "file-document-outline",
                "My documents",
                "Your contracts and personal files",
                "MyDocuments",
              )}
            </View>
          </>
        ) : null}

        <Text style={s.groupTitle}>Notifications</Text>
        <View style={s.group}>
          <TouchableOpacity style={s.row} onPress={handleNotificationsPress}>
            <View style={s.rowIcon}>
              <Icon name="bell-outline" size={20} color={theme.primaryBlue} />
            </View>
            <View style={s.rowText}>
              <Text style={s.rowTitle}>Notifications</Text>
              <Text style={s.rowSubtitle}>
                {notificationStatus
                  ? NOTIFICATION_STATUS_TEXT[notificationStatus]
                  : " "}
              </Text>
            </View>
            <Icon name="chevron-right" size={22} color={theme.textTertiary} />
          </TouchableOpacity>
        </View>

        <Text style={s.groupTitle}>About</Text>
        <View style={s.group}>
          <View style={s.row}>
            <View style={s.rowIcon}>
              <Icon
                name="information-outline"
                size={20}
                color={theme.primaryBlue}
              />
            </View>
            <View style={s.rowText}>
              <Text style={s.rowTitle}>Version</Text>
              <Text style={s.rowSubtitle}>{APP_CONSTANTS.VERSION}</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity style={s.logoutButton} onPress={handleLogoutPress}>
          <Icon name="logout" size={20} color={theme.error} />
          <Text style={s.logoutText}>Log out</Text>
        </TouchableOpacity>
      </ScrollView>

      <ConfirmModal {...dialogProps} />
    </Screen>
  );
};

const createStyles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    centerContainer: {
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
    content: {
      ...surface.content(),
      paddingHorizontal: SPACING.md,
      paddingTop: SPACING.lg,
      paddingBottom: SPACING.xl,
    },
    profileCard: {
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
    roleBadge: {
      backgroundColor: theme.primaryBlueLight,
      paddingHorizontal: SPACING.smd,
      paddingVertical: SPACING.xs,
      borderRadius: RADIUS.full,
      marginTop: SPACING.smd,
    },
    roleText: {
      ...TYPOGRAPHY.caption,
      color: theme.primaryHover,
    },
    groupTitle: {
      ...TYPOGRAPHY.footnote,
      fontWeight: "600",
      color: theme.textSecondary,
      paddingHorizontal: SPACING.xs,
      marginBottom: SPACING.sm,
    },
    group: {
      ...surface.card(theme),
      overflow: "hidden",
      marginBottom: SPACING.lg,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: 60,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.smd,
      borderBottomWidth: 1,
      borderBottomColor: theme.separator,
      gap: SPACING.smd,
    },
    rowIcon: {
      width: 36,
      height: 36,
      borderRadius: RADIUS.md,
      backgroundColor: theme.primaryBlueLight,
      justifyContent: "center",
      alignItems: "center",
    },
    rowText: {
      flex: 1,
    },
    rowTitle: {
      ...TYPOGRAPHY.body,
      fontWeight: "500",
      color: theme.textMain,
    },
    rowSubtitle: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginTop: 2,
    },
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
      color: theme.error,
    },
  });

export default SettingsScreen;
