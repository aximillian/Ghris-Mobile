import React, {useState, useEffect, useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  Linking,
} from 'react-native';
import ConfirmModal from '../../components/common/ConfirmModal';
import {useDialog} from '../../hooks/useDialog';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation} from '@react-navigation/native';
import {useAppTheme} from '../../theme/useAppTheme';
import {SPACING} from '../../theme/spacing';
import {TYPOGRAPHY} from '../../theme/typography';
import {diContainer} from '../../../di/container';
import {Logger} from '../../../infrastructure/logger/Logger';

const MyDocumentsScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();

  const [isLoading, setIsLoading] = useState(true);
  const [documents, setDocuments] = useState([]);

  const getMyDocumentsUseCase = useMemo(
    () => diContainer.get('GetMyDocumentsUseCase'),
    [],
  );

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      setIsLoading(true);
      const myDocuments = await getMyDocumentsUseCase.execute();
      setDocuments(myDocuments);
    } catch (error) {
      Logger.error('❌ Failed to load documents:', error);
      show({type: 'info', variant: 'error', title: 'Failed to Load', message: 'Failed to load documents'});
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenFile = async file => {
    if (!file.url) {
      show({type: 'info', variant: 'error', title: 'File Unavailable', message: 'File tidak tersedia.'});
      return;
    }
    try {
      await Linking.openURL(file.url);
    } catch (error) {
      Logger.error('❌ Failed to open file:', error);
      show({type: 'info', variant: 'error', title: 'Failed to Open', message: 'Gagal membuka file.'});
    }
  };

  return (
    <SafeAreaView style={s.container}>
      <StatusBar barStyle="light-content" backgroundColor={theme.primaryBlue} />

      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.headerBack}>
          <Icon name="arrow-left" size={24} color={theme.white} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>My Documents</Text>
        <View style={{width: 40}} />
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
          {documents.length === 0 ? (
            <View style={s.emptyContainer}>
              <Icon name="file-document-outline" size={56} color={theme.textSecondary} />
              <Text style={s.emptyText}>No active documents found</Text>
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
                      <Icon name="file-pdf-box" size={20} color={theme.primaryBlue} />
                      <Text style={s.docFileName} numberOfLines={1}>
                        {file.name}
                      </Text>
                      <Icon name="open-in-new" size={16} color={theme.textSecondary} />
                    </TouchableOpacity>
                  ))}
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      )}

      <ConfirmModal {...dialogProps} />
    </SafeAreaView>
  );
};

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.primaryBlue,
      paddingHorizontal: SPACING.lg,
      paddingVertical: SPACING.md,
    },
    headerBack: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(255,255,255,0.15)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitle: {
      fontSize: TYPOGRAPHY.fontSize.lg,
      fontWeight: TYPOGRAPHY.fontWeight.bold,
      color: theme.white,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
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
      padding: SPACING.lg,
      paddingBottom: SPACING.xxl,
    },
    emptyContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: SPACING.xxl * 2,
      gap: SPACING.md,
    },
    emptyText: {
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.textSecondary,
    },
    card: {
      backgroundColor: theme.white,
      borderRadius: 16,
      paddingHorizontal: SPACING.md,
      elevation: 3,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.08,
      shadowRadius: 8,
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
      flexDirection: 'row',
      alignItems: 'center',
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
