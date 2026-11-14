// Dokumen Talent: kontrak yang berlaku dan yang akan mulai, serta berkas pribadi. Hanya untuk dilihat, HR yang mengunggah.
import React, {useState, useEffect, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Linking,
} from "react-native";
import {useNavigation} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Screen from "../../presentation/components/common/Screen";
import SkeletonCards from "../../presentation/components/common/SkeletonCards";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {Logger} from "../../infrastructure/logger/Logger";
import {
  getMyContracts,
  getMyPersonalFiles,
  getPersonalFileUrl,
} from "./settingsApi";

// Ikon berkas: PDF atau gambar.
function fileIcon(format) {
  if (format === "pdf") {
    return "file-pdf-box";
  }
  return "file-image";
}

// Ubah "2025-08-30" jadi "30 Aug 2025".
function formatDate(key) {
  return new Date(`${key}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const MyDocumentsScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();

  const [isLoading, setIsLoading] = useState(true);
  const [contracts, setContracts] = useState([]);
  const [personalFiles, setPersonalFiles] = useState([]);

  // Muat kontrak dan berkas pribadi sekaligus.
  useEffect(() => {
    async function loadDocuments() {
      try {
        const results = await Promise.all([
          getMyContracts(),
          getMyPersonalFiles(),
        ]);
        setContracts(results[0]);
        setPersonalFiles(results[1]);
      } catch (error) {
        show({
          type: "info",
          variant: "error",
          title: "Couldn't load your documents",
          message: error.message,
        });
      } finally {
        setIsLoading(false);
      }
    }
    loadDocuments();
  }, [show]);

  // Buka berkas di aplikasi lain (browser atau pembaca PDF).
  async function openUrl(url) {
    try {
      await Linking.openURL(url);
    } catch (error) {
      Logger.error("Failed to open file:", error);
      show({
        type: "info",
        variant: "error",
        title: "Couldn't open the file",
        message: "Try again in a bit.",
      });
    }
  }

  // Berkas pribadi: alamatnya diminta dulu ke Service, yang mencatat pembukaannya.
  async function openPersonalFile(file) {
    try {
      const url = await getPersonalFileUrl(file.id);
      await openUrl(url);
    } catch (error) {
      show({
        type: "info",
        variant: "error",
        title: "Couldn't open the file",
        message: error.message,
      });
    }
  }

  function renderFileRow(key, icon, title, subtitle, onPress) {
    return (
      <TouchableOpacity
        key={key}
        style={s.fileRow}
        onPress={onPress}
        activeOpacity={0.7}>
        <Icon name={icon} size={20} color={theme.primaryBlue} />
        <View style={s.fileText}>
          <Text style={s.fileName} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={s.fileMeta} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        <Icon name="open-in-new" size={16} color={theme.textSecondary} />
      </TouchableOpacity>
    );
  }

  function renderContracts() {
    if (contracts.length === 0) {
      return (
        <Text style={s.emptyText}>You don't have an active contract yet.</Text>
      );
    }
    return (
      <View style={s.card}>
        {contracts.map(contract => (
          <View key={contract.id} style={s.contract}>
            <Text style={s.contractName}>{contract.name}</Text>
            {/* Kontrak hasil Renew yang belum mulai (POC-25). */}
            {contract.isUpcoming ? (
              <Text style={s.contractMeta}>
                Starts {formatDate(contract.startDate)}
              </Text>
            ) : null}
            {contract.files.length === 0 ? (
              <Text style={s.contractMeta}>File not added yet</Text>
            ) : null}
            {contract.files.map(file =>
              renderFileRow(file.id, "file-pdf-box", file.name, file.type, () =>
                openUrl(file.url),
              ),
            )}
          </View>
        ))}
      </View>
    );
  }

  function renderPersonalFiles() {
    if (personalFiles.length === 0) {
      return (
        <Text style={s.emptyText}>HR hasn't added any files for you yet.</Text>
      );
    }
    return (
      <View style={s.card}>
        {personalFiles.map(file => {
          let title = file.name;
          let subtitle = null;
          if (file.type) {
            title = file.type;
            subtitle = file.name;
          }
          return renderFileRow(
            file.id,
            fileIcon(file.format),
            title,
            subtitle,
            () => openPersonalFile(file),
          );
        })}
      </View>
    );
  }

  let barStyle = "dark-content";
  if (theme.isDark) {
    barStyle = "light-content";
  }

  return (
    <Screen style={s.container}>
      <StatusBar barStyle={barStyle} backgroundColor={theme.white} />

      <View style={s.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={s.iconButton}
          accessibilityLabel="Back">
          <Icon name="arrow-left" size={24} color={theme.textMain} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>My documents</Text>
        <View style={s.iconButton} />
      </View>

      {isLoading ? (
        <SkeletonCards count={3} lines={1} />
      ) : (
        <ScrollView contentContainerStyle={s.content}>
          <Text style={s.groupTitle}>Contracts</Text>
          {renderContracts()}

          <Text style={s.groupTitle}>Personal files</Text>
          {renderPersonalFiles()}
        </ScrollView>
      )}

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
    groupTitle: {
      ...TYPOGRAPHY.footnote,
      fontWeight: "600",
      color: theme.textSecondary,
      paddingHorizontal: SPACING.xs,
      marginTop: SPACING.md,
      marginBottom: SPACING.sm,
    },
    card: {
      ...surface.card(theme),
      paddingHorizontal: SPACING.md,
    },
    contract: {
      paddingTop: SPACING.smd,
      paddingBottom: SPACING.xs,
      borderBottomWidth: 1,
      borderBottomColor: theme.separator,
    },
    contractName: {
      ...TYPOGRAPHY.headline,
      color: theme.text,
    },
    contractMeta: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginTop: 2,
      marginBottom: SPACING.xs,
    },
    fileRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
      minHeight: 44,
      paddingVertical: SPACING.sm,
    },
    fileText: {
      flex: 1,
    },
    fileName: {
      ...TYPOGRAPHY.subheadline,
      color: theme.text,
    },
    fileMeta: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
      marginTop: 2,
    },
    emptyText: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      paddingHorizontal: SPACING.xs,
    },
  });

export default MyDocumentsScreen;
