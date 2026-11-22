import React, {useState, useEffect, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from "react-native";
import {useNavigation} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Screen from "../../presentation/components/common/Screen";
import Button from "../../presentation/components/common/Button";
import Input from "../../presentation/components/common/Input";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import Snackbar from "../../presentation/components/common/Snackbar";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useSnackbar} from "../../presentation/hooks/useSnackbar";
import {useDiscardGuard} from "../../presentation/hooks/useDiscardGuard";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {surface} from "../../presentation/theme/commonStyles";
import {Logger} from "../../infrastructure/logger/Logger";
import {readCachedUser} from "../../shared/utils/userCache";
import {getMyProfile, updateMyProfile} from "./settingsApi";
import ProfileInfoCard from "./ProfileInfoCard";
import ProfilePhotoPicker from "./ProfilePhotoPicker";

// Halaman Edit profile.
function EditProfileScreen() {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();
  const snackbar = useSnackbar();

  const [user, setUser] = useState(null);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  // Foto baru yang belum disimpan.
  const [newPhoto, setNewPhoto] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  // Isi form dari profil.
  function applyUser(profile) {
    setUser(profile);
    setPhone(profile.phone || "");
    setAddress(profile.address || "");
  }

  // Tampilkan profil dari HP dulu, lalu perbarui dari Service.
  useEffect(() => {
    async function loadProfile() {
      const cached = await readCachedUser();
      if (cached) {
        applyUser(cached);
      }
      try {
        applyUser(await getMyProfile());
      } catch (error) {
        Logger.error("Failed to refresh profile:", error);
        if (!cached) {
          show({
            type: "info",
            variant: "error",
            title: "Couldn't load your profile",
            message: error.message,
          });
        }
      }
    }
    loadProfile();
  }, [show]);

  // Cek isian berubah.
  let savedPhone = "";
  let savedAddress = "";
  if (user && user.phone) {
    savedPhone = user.phone;
  }
  if (user && user.address) {
    savedAddress = user.address;
  }
  const hasChanges =
    user !== null &&
    (newPhoto !== null || phone !== savedPhone || address !== savedAddress);
  useDiscardGuard(hasChanges, show, "Your profile changes won't be saved.");

  // Simpan perubahan profil.
  async function handleSave() {
    setIsSaving(true);
    setFieldErrors({});
    try {
      const message = await updateMyProfile(
        user.id,
        phone.trim(),
        address.trim(),
        newPhoto,
      );
      setNewPhoto(null);
      applyUser(await readCachedUser());
      snackbar.showSuccess(message);
    } catch (error) {
      if (error.fieldErrors) {
        setFieldErrors(error.fieldErrors);
      } else {
        show({
          type: "info",
          variant: "error",
          title: "Couldn't save your profile",
          message: error.message,
        });
      }
    } finally {
      setIsSaving(false);
    }
  }

  // Simpan hanya angka dan tanda + di nomor HP.
  function handlePhoneChange(text) {
    setPhone(text.replace(/[^0-9+]/g, ""));
  }

  let barStyle = "dark-content";
  if (theme.isDark) {
    barStyle = "light-content";
  }
  let keyboardBehavior;
  if (Platform.OS === "ios") {
    keyboardBehavior = "padding";
  }

  const header = (
    <View style={styles.header}>
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={styles.iconButton}
        accessibilityLabel="Back">
        <Icon name="arrow-left" size={24} color={theme.textMain} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Edit profile</Text>
      <View style={styles.iconButton} />
    </View>
  );

  if (!user) {
    return (
      <Screen style={styles.container}>
        <StatusBar barStyle={barStyle} backgroundColor={theme.white} />
        {header}
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
        </View>
        <ConfirmModal {...dialogProps} />
      </Screen>
    );
  }

  let photo = user.profilePhoto;
  if (newPhoto) {
    photo = newPhoto.uri;
  }

  return (
    <Screen style={styles.container}>
      <StatusBar barStyle={barStyle} backgroundColor={theme.white} />
      {header}

      <KeyboardAvoidingView style={styles.flex} behavior={keyboardBehavior}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled">
          <ProfilePhotoPicker
            name={user.name}
            photo={photo}
            onPick={setNewPhoto}
            show={show}
          />

          <View style={styles.card}>
            <Input
              label="Phone number"
              value={phone}
              onChangeText={handlePhoneChange}
              placeholder="081234567890"
              keyboardType="phone-pad"
              error={fieldErrors.UserPhoneNo}
              editable={!isSaving}
            />
            <Input
              label="Address"
              value={address}
              onChangeText={setAddress}
              placeholder="Where do you live?"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              style={styles.textArea}
              error={fieldErrors.UserAddress}
              editable={!isSaving}
            />
          </View>

          <ProfileInfoCard user={user} />
        </ScrollView>

        <View style={styles.footer}>
          <Button
            title="Save"
            size="large"
            fullWidth
            loading={isSaving}
            onPress={handleSave}
          />
        </View>
      </KeyboardAvoidingView>

      <ConfirmModal {...dialogProps} />
      <Snackbar {...snackbar} />
    </Screen>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    flex: {
      flex: 1,
    },
    header: {
      ...surface.header(theme),
    },
    iconButton: {
      ...surface.iconButton(),
    },
    headerTitle: {
      ...surface.headerTitle(theme),
    },
    centerContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    content: {
      ...surface.content(),
      padding: SPACING.md,
      paddingBottom: SPACING.xl,
    },
    card: {
      ...surface.card(theme),
      padding: SPACING.md,
      marginBottom: SPACING.lg,
    },
    textArea: {
      minHeight: 80,
      paddingTop: SPACING.sm,
    },
    footer: {
      paddingHorizontal: SPACING.md,
      paddingTop: SPACING.sm,
      paddingBottom: SPACING.md,
      backgroundColor: theme.background,
      borderTopWidth: 1,
      borderTopColor: theme.separator,
    },
  });

export default EditProfileScreen;
