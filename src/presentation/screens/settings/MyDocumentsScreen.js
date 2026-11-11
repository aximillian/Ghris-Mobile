import React, {useState, useEffect, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  Linking,
} from "react-native";
import Screen from "../../components/common/Screen";
import ConfirmModal from "../../components/common/ConfirmModal";
import {useDialog} from "../../hooks/useDialog";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useNavigation} from "@react-navigation/native";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, SHADOWS, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {diContainer} from "../../../di/container";
import {Logger} from "../../../infrastructure/logger/Logger";

import {surface} from "../../theme/commonStyles";
const MyDocumentsScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();

  const [isLoading, setIsLoading] = useState(true);
  const [documents, setDocuments] = useState([]);
  const [personalFiles, setPersonalFiles] = useState([]);

  const getMyDocumentsUseCase = useMemo(
    () => diContainer.get("GetMyDocumentsUseCase"),
    [],
  );

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      setIsLoading(true);
      // Kontrak & berkas pribadi (§3.2) dimuat bersamaan.
      const [myDocuments, myPersonalFiles] = await Promise.all([
        getMyDocumentsUseCase.execute(),
        getMyDocumentsUseCase.personalFiles(),
      ]);
      setDocuments(myDocuments);
      setPersonalFiles(myPersonalFiles);
    } catch (error) {
      Logger.error("❌ Failed to load documents:", error);
      show({
        type: "info",
        variant: "error",
        title: "Failed to Load",
        message: "Failed to load documents",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenFile = async file => {
    if (!file.url) {
      show({
        type: "info",
        variant: "error",
        title: "File Unavailable",
        message: "File tidak tersedia.",
      });
      return;
    }
    try {
      await Linking.openURL(file.url);
    } catch (error) {
      Logger.error("❌ Failed to open file:", error);
      show({
        type: "info",
        variant: "error",
        title: "Failed to Open",
        message: "Gagal membuka file.",
      });
    }
  };

  // Berkas pribadi: URL diminta saat dibuka (server mencatat pembukaan).
  const handleOpenPersonalFile = async file => {
    try {
      const url = await getMyDocumentsUseCase.personalFileUrl(file.id);
      await handleOpenFile({url});
    } catch (error) {
      Logger.error("❌ Failed to open personal file:", error);
      show({
        type: "info",
        variant: "error",
        title: "Failed to Open",
        message: "Gagal membuka file.",
      });
    }
  };

  return (
    <Screen style={s.container}>
      <StatusBar barStyle="light-content" backgroundColor={theme.primaryBlue} />

      <View style={s.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={s.headerBack}>
          <Icon name="arrow-left" size={24} color={theme.onPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>My Documents</Text>
        <View style={s.headerSpacer} />
      </View>

      {isLoading ? (
        <View style={s.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={s.loadingText}>Loading documents...</Text>
        </View>
      ) : (
        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}>
          <Text style={s.sectionTitle}>Contracts</Text>
          {documents.length === 0 ? (
            <View style={s.emptyContainer}>
              <Icon
                name="file-document-outline"
                size={56}
                color={theme.textSecondary}
              />
              <Text style={s.emptyText}>No active contracts found</Text>
            </View>
          ) : (
            <View style={s.card}>
              {documents.map((doc, docIdx) => (
                <View key={doc.id}>
                  {docIdx > 0 && <View style={s.cardDivider} />}
                  <View style={s.docHeader}>
                    <Text style={s.docName}>{doc.name}</Text>
                    {doc.type && <Text style={s.docType}>{doc.type}</Text>}
                  </View>
                  {doc.files.map(file => (
                    <TouchableOpacity
                      key={file.id || file.url}
                      style={s.docFileRow}
                      onPress={() => handleOpenFile(file)}
                      activeOpacity={0.7}>
                      <Icon
                        name="file-pdf-box"
                        size={20}
                        color={theme.primaryBlue}
                      />
                      <Text style={s.docFileName} numberOfLines={1}>
                        {file.name}
                      </Text>
                      <Icon
                        name="open-in-new"
                        size={16}
                        color={theme.textSecondary}
                      />
                    </TouchableOpacity>
                  ))}
                </View>
              ))}
            </View>
          )}

          <Text style={s.sectionTitle}>Personal Files</Text>
          {personalFiles.length === 0 ? (
            <View style={s.emptySmall}>
              <Text style={s.emptyText}>No personal files yet</Text>
            </View>
          ) : (
            <View style={s.card}>
              {personalFiles.map((file, idx) => (
                <View key={file.id}>
                  {idx > 0 && <View style={s.cardDivider} />}
                  <TouchableOpacity
                    style={s.docFileRow}
                    onPress={() => handleOpenPersonalFile(file)}
                    activeOpacity={0.7}>
                    <Icon
                      name={
                        file.format === "pdf" ? "file-pdf-box" : "file-image"
                      }
                      size={20}
                      color={theme.primaryBlue}
                    />
                    <View style={s.personalText}>
                      <Text style={s.docFileName} numberOfLines={1}>
                        {file.type || file.name}
                      </Text>
                      {file.type && (
                        <Text style={s.docType} numberOfLines={1}>
                          {file.name}
                        </Text>
                      )}
                    </View>
                    <Icon
                      name="open-in-new"
                      size={16}
                      color={theme.textSecondary}
                    />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      )}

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
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      ...surface.content(),
      padding: SPACING.lg,
      paddingBottom: SPACING.xxl,
    },
    emptyContainer: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: SPACING.xxl * 2,
      gap: SPACING.md,
    },
    emptyText: {
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.textSecondary,
    },
    emptySmall: {
      alignItems: "center",
      paddingVertical: SPACING.lg,
    },
    sectionTitle: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
      color: theme.textSecondary,
      marginTop: SPACING.lg,
      marginBottom: SPACING.sm,
    },
    personalText: {
      flex: 1,
    },
    card: {
      backgroundColor: theme.white,
      borderRadius: RADIUS.lg,
      paddingHorizontal: SPACING.md,
      ...SHADOWS.md,
    },
    cardDivider: {
      height: 1,
      backgroundColor: theme.border,
    },
    docHeader: {
      paddingTop: SPACING.md,
      paddingHorizontal: SPACING.xs,
    },
    docName: {
      fontSize: TYPOGRAPHY.fontSize.md,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
      color: theme.text,
    },
    docType: {
      fontSize: TYPOGRAPHY.fontSize.xs,
      color: theme.textSecondary,
      marginTop: 2,
    },
    docFileRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
      paddingVertical: SPACING.sm,
      paddingHorizontal: SPACING.xs,
    },
    docFileName: {
      flex: 1,
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.text,
    },
  });

export default MyDocumentsScreen;
