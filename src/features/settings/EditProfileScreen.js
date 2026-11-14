// Ubah profil sendiri: foto, nomor HP, dan alamat. Data lain hanya dilihat dan diubah HR di CMS.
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
import {launchCamera, launchImageLibrary} from "react-native-image-picker";
import Screen from "../../presentation/components/common/Screen";
import Avatar from "../../presentation/components/common/Avatar";
import Button from "../../presentation/components/common/Button";
import Input from "../../presentation/components/common/Input";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import Snackbar from "../../presentation/components/common/Snackbar";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useSnackbar} from "../../presentation/hooks/useSnackbar";
import {useDiscardGuard} from "../../presentation/hooks/useDiscardGuard";
import {useCameraPermission} from "../../presentation/hooks/useCameraPermission";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {Logger} from "../../infrastructure/logger/Logger";
import {roleLabel} from "../../shared/utils/roleLabel";
import {readCachedUser} from "../../shared/utils/userCache";
import {getMyProfile, updateMyProfile} from "./settingsApi";

const PHOTO_OPTIONS = {
  mediaType: "photo",
  quality: 0.8,
  maxWidth: 1024,
  maxHeight: 1024,
};

// Ambil foto pertama dari hasil kamera/galeri. Hasilnya null kalau dibatalkan atau gagal.
function firstPhoto(response) {
  if (response.didCancel || response.errorCode) {
    return null;
  }
  if (!response.assets || response.assets.length === 0) {
    return null;
  }
  return response.assets[0];
}

const EditProfileScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();
  const snackbar = useSnackbar();
  const ensureCamera = useCameraPermission(show);

  const [user, setUser] = useState(null);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  // Foto baru yang dipilih tapi belum disimpan, contoh {uri, type, name}.
  const [newPhoto, setNewPhoto] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  // Isi form dari profil. Profil dari login belum punya nomor HP, alamat, dan skill.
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

  // Isian dianggap berubah kalau berbeda dari profil yang tersimpan atau ada foto baru.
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

  // Simpan foto yang dipilih sebagai berkas yang siap diunggah.
  function keepPhoto(asset) {
    if (!asset) {
      return;
    }
    let name = asset.fileName;
    if (!name) {
      name = "profile.jpg";
    }
    let type = asset.type;
    if (!type) {
      type = "image/jpeg";
    }
    setNewPhoto({uri: asset.uri, type: type, name: name});
  }

  async function takePhoto() {
    if (!(await ensureCamera("take your profile photo"))) {
      return;
    }
    launchCamera(PHOTO_OPTIONS, response => keepPhoto(firstPhoto(response)));
  }

  function chooseFromGallery() {
    launchImageLibrary(PHOTO_OPTIONS, response =>
      keepPhoto(firstPhoto(response)),
    );
  }

  function handlePhotoPress() {
    show({
      type: "actions",
      title: "Profile photo",
      actions: [
        {text: "Take photo", icon: "camera", onPress: takePhoto},
        {
          text: "Choose from gallery",
          icon: "image",
          onPress: chooseFromGallery,
        },
        {text: "Cancel", variant: "cancel", onPress: () => {}},
      ],
    });
  }

  // Simpan perubahan. Kolom yang salah ditandai dari balasan 422 Service.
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

  function renderInfo(label, value) {
    return (
      <View style={s.infoRow}>
        <Text style={s.infoLabel}>{label}</Text>
        <Text style={s.infoValue}>{value}</Text>
      </View>
    );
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
    <View style={s.header}>
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={s.iconButton}
        accessibilityLabel="Back">
        <Icon name="arrow-left" size={24} color={theme.textMain} />
      </TouchableOpacity>
      <Text style={s.headerTitle}>Edit profile</Text>
      <View style={s.iconButton} />
    </View>
  );

  if (!user) {
    return (
      <Screen style={s.container}>
        <StatusBar barStyle={barStyle} backgroundColor={theme.white} />
        {header}
        <View style={s.centerContainer}>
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
  const isTalent = user.roleName === "Tenaga Kerja";
  let skills = [];
  if (user.skills) {
    skills = user.skills;
  }
  const isLead = user.roleName === "Lead";
  let company = "";
  if (user.client) {
    company = user.client.name;
    if (user.client.location) {
      company = `${company} · ${user.client.location}`;
    }
  }

  return (
    <Screen style={s.container}>
      <StatusBar barStyle={barStyle} backgroundColor={theme.white} />
      {header}

      <KeyboardAvoidingView style={s.flex} behavior={keyboardBehavior}>
        <ScrollView
          contentContainerStyle={s.content}
          keyboardShouldPersistTaps="handled">
          <TouchableOpacity
            style={s.avatarWrapper}
            onPress={handlePhotoPress}
            accessibilityLabel="Change profile photo">
            <Avatar name={user.name} photo={photo} size={96} />
            <View style={s.avatarBadge}>
              <Icon name="camera" size={14} color={theme.onPrimary} />
            </View>
          </TouchableOpacity>

          <View style={s.card}>
            <Input
              label="Phone number"
              value={phone}
              onChangeText={text => setPhone(text.replace(/[^0-9+]/g, ""))}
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
              style={s.textArea}
              error={fieldErrors.UserAddress}
              editable={!isSaving}
            />
          </View>

          <Text style={s.groupTitle}>Ask your HR to change these</Text>
          <View style={s.card}>
            {renderInfo("Name", user.name)}
            {renderInfo("Email", user.email)}
            {renderInfo("Role", roleLabel(user.roleName))}
            {isTalent && user.jobTitle
              ? renderInfo("Job title", user.jobTitle)
              : null}
            {isLead && company ? renderInfo("Company", company) : null}
            {isTalent && skills.length > 0 ? (
              <View style={s.infoRow}>
                <Text style={s.infoLabel}>Skills</Text>
                <View style={s.skillsWrap}>
                  {skills.map(skill => (
                    <View key={skill} style={s.skillChip}>
                      <Text style={s.skillText}>{skill}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : null}
          </View>
        </ScrollView>

        <View style={s.footer}>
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
};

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
    avatarWrapper: {
      alignSelf: "center",
      marginVertical: SPACING.md,
    },
    avatarBadge: {
      position: "absolute",
      bottom: 2,
      right: 2,
      width: 28,
      height: 28,
      borderRadius: RADIUS.full,
      backgroundColor: theme.primaryBlue,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
      borderColor: theme.white,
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
    groupTitle: {
      ...TYPOGRAPHY.footnote,
      fontWeight: "600",
      color: theme.textSecondary,
      paddingHorizontal: SPACING.xs,
      marginBottom: SPACING.sm,
    },
    infoRow: {
      paddingVertical: SPACING.sm,
      borderBottomWidth: 1,
      borderBottomColor: theme.separator,
    },
    infoLabel: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
    },
    infoValue: {
      ...TYPOGRAPHY.body,
      color: theme.textMain,
      marginTop: 2,
    },
    skillsWrap: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: SPACING.xs,
      marginTop: SPACING.xs,
    },
    skillChip: {
      backgroundColor: theme.backgroundSecondary,
      paddingHorizontal: SPACING.sm,
      paddingVertical: 4,
      borderRadius: RADIUS.xs,
    },
    skillText: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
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
