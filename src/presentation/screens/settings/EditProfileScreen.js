import React, {useState, useEffect, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from "react-native";
import Screen from "../../components/common/Screen";
import ConfirmModal from "../../components/common/ConfirmModal";
import {useDialog} from "../../hooks/useDialog";
import {useCameraPermission} from "../../hooks/useCameraPermission";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Avatar from "../../components/common/Avatar";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {useNavigation} from "@react-navigation/native";
import {launchCamera, launchImageLibrary} from "react-native-image-picker";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, RADIUS, SHADOWS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {STORAGE_KEYS} from "../../../shared/constants/AppConstants";
import {diContainer} from "../../../di/container";
import {Logger} from "../../../infrastructure/logger/Logger";

import {surface} from "../../theme/commonStyles";
import {roleLabel} from "../../../shared/utils/roleLabel";
const EditProfileScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();
  const ensureCamera = useCameraPermission(show);

  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [userId, setUserId] = useState("");
  const [name, setName] = useState("");
  const [phoneNo, setPhoneNo] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [roleName, setRoleName] = useState("");
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [photoUri, setPhotoUri] = useState(null);
  const [jobTitle, setJobTitle] = useState(null);
  const [client, setClient] = useState(null);
  const [skills, setSkills] = useState([]);

  const updateUserUseCase = useMemo(
    () => diContainer.get("UpdateUserUseCase"),
    [],
  );
  const getMyProfileUseCase = useMemo(
    () => diContainer.get("GetMyProfileUseCase"),
    [],
  );

  useEffect(() => {
    loadUserData();
  }, []);

  const applyUser = user => {
    setUserId(user.id || "");
    setName(user.name || "");
    setPhoneNo(user.phone || "");
    setEmail(user.email || "");
    setRoleName(user.roleName || "");
    setProfilePhoto(user.profilePhoto || null);
    setAddress(user.address || "");
    setJobTitle(user.jobTitle || null);
    setClient(user.client || null);
    setSkills(user.skills || []);
  };

  const loadUserData = async () => {
    try {
      setIsLoading(true);
      // Render cepat dari cache dulu, lalu refresh dari server untuk
      // dapatkan jobTitle/client/skills terbaru.
      const cached = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      const hasCache = !!cached;
      if (cached) {
        applyUser(JSON.parse(cached));
      }

      try {
        const fresh = await getMyProfileUseCase.execute();
        applyUser(fresh);
      } catch (fetchError) {
        Logger.error("❌ Failed to refresh profile from server:", fetchError);
        if (!hasCache) {
          throw fetchError;
        }
      }
    } catch (error) {
      Logger.error("❌ Failed to load user data:", error);
      show({
        type: "info",
        variant: "error",
        title: "Failed to Load",
        message: "Failed to load user data",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleTakePhoto = async () => {
    if (!(await ensureCamera("foto profil"))) {
      return;
    }
    launchCamera(
      {mediaType: "photo", quality: 0.8, maxWidth: 1024, maxHeight: 1024},
      response => {
        if (
          !response.didCancel &&
          !response.errorCode &&
          response.assets?.[0]
        ) {
          setPhotoUri(response.assets[0].uri || null);
        }
      },
    );
  };

  const handleChooseFromGallery = () => {
    launchImageLibrary(
      {mediaType: "photo", quality: 0.8, maxWidth: 1024, maxHeight: 1024},
      response => {
        if (
          !response.didCancel &&
          !response.errorCode &&
          response.assets?.[0]
        ) {
          setPhotoUri(response.assets[0].uri || null);
        }
      },
    );
  };

  const handlePhotoPress = () => {
    const hasPhoto = !!(photoUri || profilePhoto);
    const actions = hasPhoto
      ? [
          {text: "Take Photo", icon: "camera", onPress: handleTakePhoto},
          {
            text: "Choose from Gallery",
            icon: "image",
            onPress: handleChooseFromGallery,
          },
          {
            text: "Remove Photo",
            icon: "trash-can-outline",
            variant: "destructive",
            onPress: () => {
              setPhotoUri(null);
              setProfilePhoto(null);
            },
          },
          {text: "Cancel", variant: "cancel", onPress: () => {}},
        ]
      : [
          {text: "Take Photo", icon: "camera", onPress: handleTakePhoto},
          {
            text: "Choose from Gallery",
            icon: "image",
            onPress: handleChooseFromGallery,
          },
          {text: "Cancel", variant: "cancel", onPress: () => {}},
        ];

    show({
      type: "actions",
      title: "Profile Photo",
      message: "Choose photo source",
      actions,
    });
  };

  const handleSave = async () => {
    if (!name.trim()) {
      show({
        type: "info",
        variant: "warning",
        title: "Required",
        message: "Full name cannot be empty.",
      });
      return;
    }

    try {
      setIsSaving(true);

      let photoFile = null;
      if (photoUri) {
        const fileName = photoUri.split("/").pop() || "profile.jpg";
        const fileType = fileName.split(".").pop();
        photoFile = {uri: photoUri, type: `image/${fileType}`, name: fileName};
      }

      const updateData = {userId, name: name.trim()};
      if (phoneNo.trim()) updateData.phoneNo = phoneNo.trim();
      if (address.trim()) updateData.address = address.trim();
      if (photoFile) updateData.profilePhoto = photoFile;

      await updateUserUseCase.execute(updateData);

      show({
        type: "info",
        variant: "success",
        title: "Profile Updated",
        message: "Your profile has been updated successfully.",
        onConfirm: () => navigation.goBack(),
      });
    } catch (error) {
      Logger.error("❌ Failed to update profile:", error);
      show({
        type: "info",
        variant: "error",
        title: "Failed to Save",
        message: error.message || "Failed to update profile",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <Screen style={s.container}>
        <StatusBar
          barStyle="light-content"
          backgroundColor={theme.primaryBlue}
        />
        <View style={s.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={s.headerBack}>
            <Icon name="arrow-left" size={24} color={theme.onPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Edit Profile</Text>
          <View style={s.headerSpacer} />
        </View>
        <View style={s.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={s.loadingText}>Loading profile...</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={s.container}>
      <StatusBar barStyle="light-content" backgroundColor={theme.primaryBlue} />

      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={s.headerBack}>
          <Icon name="arrow-left" size={24} color={theme.onPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Edit Profile</Text>
        <View style={s.headerSpacer} />
      </View>

      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          {/* Avatar Section */}
          <View style={s.avatarSection}>
            <TouchableOpacity
              style={s.avatarWrapper}
              onPress={handlePhotoPress}
              activeOpacity={0.8}>
              <Avatar
                name={name}
                photo={photoUri || profilePhoto}
                size={96}
                variant="onPrimary"
                style={s.avatarImage}
              />
              <View style={s.avatarBadge}>
                <Icon name="camera" size={14} color={theme.onPrimary} />
              </View>
            </TouchableOpacity>
            <Text style={s.avatarName}>{name || "Your Name"}</Text>
            <View style={s.rolePill}>
              <Icon name="shield-account" size={13} color={theme.onPrimary} />
              <Text style={s.rolePillText}>{roleLabel(roleName)}</Text>
            </View>
          </View>

          {/* Read-only info */}
          <View style={s.card}>
            <View style={s.infoRow}>
              <View style={s.infoIconBox}>
                <Icon
                  name="email-outline"
                  size={18}
                  color={theme.primaryBlue}
                />
              </View>
              <View style={s.infoText}>
                <Text style={s.infoLabel}>Email</Text>
                <Text style={s.infoValue}>{email || "-"}</Text>
              </View>
            </View>
            <View style={s.cardDivider} />
            <View style={s.infoRow}>
              <View style={s.infoIconBox}>
                <Icon
                  name="shield-account-outline"
                  size={18}
                  color={theme.primaryBlue}
                />
              </View>
              <View style={s.infoText}>
                <Text style={s.infoLabel}>Role</Text>
                <Text style={s.infoValue}>{roleLabel(roleName) || "-"}</Text>
              </View>
            </View>

            {roleName === "Tenaga Kerja" && jobTitle && (
              <>
                <View style={s.cardDivider} />
                <View style={s.infoRow}>
                  <View style={s.infoIconBox}>
                    <Icon
                      name="briefcase-outline"
                      size={18}
                      color={theme.primaryBlue}
                    />
                  </View>
                  <View style={s.infoText}>
                    <Text style={s.infoLabel}>Job Title</Text>
                    <Text style={s.infoValue}>{jobTitle}</Text>
                  </View>
                </View>
              </>
            )}

            {roleName === "Lead" && client && (
              <>
                <View style={s.cardDivider} />
                <View style={s.infoRow}>
                  <View style={s.infoIconBox}>
                    <Icon name="domain" size={18} color={theme.primaryBlue} />
                  </View>
                  <View style={s.infoText}>
                    <Text style={s.infoLabel}>Company</Text>
                    <Text style={s.infoValue}>
                      {client.name}
                      {client.location ? ` · ${client.location}` : ""}
                    </Text>
                  </View>
                </View>
              </>
            )}
          </View>

          {roleName === "Tenaga Kerja" && skills.length > 0 && (
            <>
              <Text style={s.sectionTitle}>Skills</Text>
              <View style={s.skillsWrap}>
                {skills.map(skill => (
                  <View key={skill} style={s.skillChip}>
                    <Text style={s.skillChipText}>{skill}</Text>
                  </View>
                ))}
              </View>
            </>
          )}

          {/* Editable Fields */}
          <Text style={s.sectionTitle}>Personal Information</Text>

          <View style={s.card}>
            {/* Full Name */}
            <View style={s.fieldRow}>
              <Icon
                name="account-outline"
                size={20}
                color={theme.primaryBlue}
                style={s.fieldIcon}
              />
              <View style={s.fieldContent}>
                <Text style={s.fieldLabel}>
                  Full Name <Text style={s.required}>*</Text>
                </Text>
                <TextInput
                  style={s.fieldInput}
                  value={name}
                  onChangeText={setName}
                  placeholder="Enter your full name"
                  placeholderTextColor={theme.textMuted}
                  autoCapitalize="words"
                />
              </View>
            </View>

            <View style={s.cardDivider} />

            {/* Phone */}
            <View style={s.fieldRow}>
              <Icon
                name="phone-outline"
                size={20}
                color={theme.primaryBlue}
                style={s.fieldIcon}
              />
              <View style={s.fieldContent}>
                <Text style={s.fieldLabel}>Phone Number</Text>
                <TextInput
                  style={s.fieldInput}
                  value={phoneNo}
                  onChangeText={text => setPhoneNo(text.replace(/[^0-9]/g, ""))}
                  placeholder="08123456789"
                  placeholderTextColor={theme.textMuted}
                  keyboardType="phone-pad"
                />
              </View>
            </View>

            <View style={s.cardDivider} />

            {/* Address */}
            <View style={[s.fieldRow, {alignItems: "flex-start"}]}>
              <Icon
                name="map-marker-outline"
                size={20}
                color={theme.primaryBlue}
                style={[s.fieldIcon, {marginTop: 4}]}
              />
              <View style={s.fieldContent}>
                <Text style={s.fieldLabel}>Address</Text>
                <TextInput
                  style={[s.fieldInput, s.textArea]}
                  value={address}
                  onChangeText={setAddress}
                  placeholder="Enter your address"
                  placeholderTextColor={theme.textMuted}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>
            </View>
          </View>

          {/* Save Button */}
          <TouchableOpacity
            style={[s.saveBtn, isSaving && s.saveBtnDisabled]}
            onPress={handleSave}
            disabled={isSaving}
            activeOpacity={0.85}>
            {isSaving ? (
              <ActivityIndicator size="small" color={theme.onPrimary} />
            ) : (
              <>
                <Icon
                  name="content-save-outline"
                  size={20}
                  color={theme.onPrimary}
                />
                <Text style={s.saveBtnText}>Save Changes</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      <ConfirmModal {...dialogProps} />
    </Screen>
  );
};

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    // Header
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: theme.primaryBlue,
      paddingHorizontal: SPACING.lg,
      paddingVertical: SPACING.md,
    },
    headerBack: {
      width: 44,
      height: 44,
      borderRadius: RADIUS.full,
      backgroundColor: theme.onPrimaryFill,
      alignItems: "center",
      justifyContent: "center",
    },
    headerTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.onPrimary,
    },
    headerSpacer: {
      width: 44,
    },
    // Loading
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    loadingText: {
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.textSecondary,
      marginTop: SPACING.md,
    },
    // Scroll
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      ...surface.content(),
      paddingBottom: SPACING.xxl,
    },
    // Avatar
    avatarSection: {
      alignItems: "center",
      backgroundColor: theme.primaryBlue,
      paddingTop: SPACING.lg,
      paddingBottom: SPACING.xxl,
    },
    avatarWrapper: {
      position: "relative",
      marginBottom: SPACING.md,
    },
    avatarImage: {
      borderWidth: 3,
      borderColor: theme.onPrimaryBorder,
    },
    avatarBadge: {
      position: "absolute",
      bottom: 2,
      right: 2,
      backgroundColor: theme.darkBlue,
      width: 28,
      height: 28,
      borderRadius: RADIUS.full,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
      borderColor: theme.white,
    },
    avatarName: {
      fontSize: TYPOGRAPHY.fontSize.xl,
      fontWeight: TYPOGRAPHY.fontWeight.bold,
      color: theme.onPrimary,
      marginBottom: SPACING.xs,
    },
    rolePill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      backgroundColor: theme.onPrimaryFill,
      paddingHorizontal: SPACING.md,
      paddingVertical: 4,
      borderRadius: RADIUS.full,
    },
    rolePillText: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.onPrimary,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
    },
    // Card
    card: {
      backgroundColor: theme.white,
      marginHorizontal: SPACING.lg,
      marginTop: -SPACING.lg,
      borderRadius: RADIUS.lg,
      paddingHorizontal: SPACING.md,
      ...SHADOWS.md,
      marginBottom: SPACING.lg,
    },
    cardDivider: {
      height: 1,
      backgroundColor: theme.border,
      marginLeft: 44,
    },
    // Info rows (read-only)
    infoRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: SPACING.md,
      gap: SPACING.md,
    },
    infoIconBox: {
      width: 36,
      height: 36,
      borderRadius: RADIUS.md,
      backgroundColor: theme.lightBlue,
      alignItems: "center",
      justifyContent: "center",
    },
    infoText: {
      flex: 1,
    },
    infoLabel: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginBottom: 2,
    },
    infoValue: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
    },
    // Skills
    skillsWrap: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: SPACING.sm,
      marginHorizontal: SPACING.lg,
      marginBottom: SPACING.lg,
    },
    skillChip: {
      backgroundColor: theme.lightBlue,
      paddingHorizontal: SPACING.md,
      paddingVertical: 6,
      borderRadius: RADIUS.full,
    },
    skillChipText: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
      color: theme.primaryBlue,
    },
    // Section title
    sectionTitle: {
      ...TYPOGRAPHY.footnote,
      fontWeight: "600",
      color: theme.textSecondary,
      marginHorizontal: SPACING.lg,
      marginBottom: SPACING.sm,
      marginTop: SPACING.sm,
    },
    // Editable field rows
    fieldRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: SPACING.sm,
      gap: SPACING.md,
    },
    fieldIcon: {
      width: 24,
      textAlign: "center",
    },
    fieldContent: {
      flex: 1,
      paddingVertical: SPACING.xs,
    },
    fieldLabel: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginBottom: SPACING.xs,
    },
    fieldInput: {
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.text,
      padding: 0,
      margin: 0,
    },
    textArea: {
      minHeight: 60,
      lineHeight: 20,
    },
    required: {
      color: theme.errorColor,
    },
    // Save button
    saveBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: SPACING.sm,
      backgroundColor: theme.primaryBlue,
      marginHorizontal: SPACING.lg,
      paddingVertical: SPACING.md + 2,
      borderRadius: RADIUS.md,
    },
    saveBtnDisabled: {
      opacity: 0.6,
    },
    saveBtnText: {
      fontSize: TYPOGRAPHY.fontSize.md,
      fontWeight: TYPOGRAPHY.fontWeight.bold,
      color: theme.onPrimary,
      letterSpacing: 0.3,
    },
  });

export default EditProfileScreen;
