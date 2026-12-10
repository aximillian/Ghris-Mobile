import {useFormFocus} from "../../presentation/hooks/useFormFocus";
import SkeletonCards from "../../presentation/components/common/SkeletonCards";
import FormMessage from "../../presentation/components/common/FormMessage";
import React, {useState, useEffect, useMemo} from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import {useNavigation} from "@react-navigation/native";
import Screen from "../../presentation/components/common/Screen";
import ScreenHeader from "../../presentation/components/common/ScreenHeader";
import Button from "../../presentation/components/common/Button";
import Input from "../../presentation/components/common/Input";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import Snackbar from "../../presentation/components/common/Snackbar";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useSnackbar} from "../../presentation/hooks/useSnackbar";
import {useDiscardGuard} from "../../presentation/hooks/useDiscardGuard";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, SCREEN_MARGIN} from "../../presentation/theme/spacing";
import {surface} from "../../presentation/theme/commonStyles";
import {Logger} from "../../infrastructure/logger/Logger";
import {readCachedUser} from "../../shared/utils/userCache";
import {getMyProfile, updateMyProfile} from "./settingsApi";
import ProfileInfoCard from "./ProfileInfoCard";
import ProfilePhotoPicker from "./ProfilePhotoPicker";
import {cleanPhone, phoneMaxLength} from "../../shared/utils/phone";

// Halaman Edit profile.
function EditProfileScreen() {
  const {scrollRef, fieldRef, revealErrors} = useFormFocus([
    "UserPhoneNo",
    "UserAddress",
  ]);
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
  const [formError, setFormError] = useState(null);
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
    setFormError(null);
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
        revealErrors(error.fieldErrors);
      } else {
        setFormError(error.message);
      }
    } finally {
      setIsSaving(false);
    }
  }

  // Simpan hanya angka dan + di depan, maksimal 15 angka.
  function handlePhoneChange(text) {
    setPhone(cleanPhone(text));
  }

  let keyboardBehavior;
  if (Platform.OS === "ios") {
    keyboardBehavior = "padding";
  }

  const header = (
    <ScreenHeader title="Edit profile" onBack={() => navigation.goBack()} />
  );

  if (!user) {
    return (
      <Screen style={styles.container}>
        {header}
        <View style={styles.centerContainer}>
          <SkeletonCards count={1} lines={3} />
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
      {header}

      <KeyboardAvoidingView style={styles.flex} behavior={keyboardBehavior}>
        <ScrollView
          ref={scrollRef}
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
              ref={fieldRef("UserPhoneNo")}
              required
              label="Phone number"
              value={phone}
              onChangeText={handlePhoneChange}
              placeholder="081234567890"
              keyboardType="phone-pad"
              maxLength={phoneMaxLength(phone)}
              error={fieldErrors.UserPhoneNo}
              editable={!isSaving}
            />
            <Input
              ref={fieldRef("UserAddress")}
              required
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
          <FormMessage message={formError} />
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
      backgroundColor: theme.canvas,
    },
    flex: {
      flex: 1,
    },
    centerContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    content: {
      ...surface.content(),
      padding: SCREEN_MARGIN,
      paddingBottom: SPACING.lg,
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
      paddingHorizontal: SCREEN_MARGIN,
      paddingTop: SPACING.sm,
      paddingBottom: SPACING.md,
      backgroundColor: theme.white,
      borderTopWidth: 1,
      borderTopColor: theme.separator,
    },
  });

export default EditProfileScreen;
