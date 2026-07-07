import React, {useState, useEffect, useMemo} from 'react';
import {
  View,
  Text,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Image,
  Dimensions,
  Modal,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';
import {diContainer} from '../../../di/container';
import {Logger} from '../../../infrastructure/logger/Logger';
import {useAppTheme} from '../../theme/useAppTheme';
import {API_CONFIG} from '../../../shared/constants/ApiConstants';
import {SecureStorage} from '../../../infrastructure/storage/SecureStorage';
import Snackbar from '../../components/common/Snackbar';
import {useSnackbar} from '../../hooks/useSnackbar';
import {
  getStatusBadgeConfig,
  getStatusBadgeStyles,
} from '../../../shared/utils/StatusBadgeHelper';

const {width} = Dimensions.get('window');
const logger = Logger;

export const ReimbursementDetailScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const snackbar = useSnackbar();
  const {reimbursementId} = route.params;

  const [reimbursement, setReimbursement] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedImageHeaders, setSelectedImageHeaders] = useState(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [isLoadingImage, setIsLoadingImage] = useState(false);

  const getMyReimbursementsUseCase = useMemo(
    () => diContainer.resolve('GetMyReimbursementsUseCase'),
    [],
  );

  useEffect(() => {
    loadReimbursement();
  }, []);

  const loadReimbursement = async () => {
    try {
      logger.info('ReimbursementDetailScreen: Loading reimbursement', {
        reimbursementId,
      });
      const result = await getMyReimbursementsUseCase.execute();
      const found = result.data.find(r => r.id === reimbursementId);

      if (found) {
        setReimbursement(found);
        logger.info('ReimbursementDetailScreen: Reimbursement loaded', found);
      } else {
        logger.error('ReimbursementDetailScreen: Reimbursement not found');
      }
    } catch (error) {
      logger.error(
        'ReimbursementDetailScreen: Error loading reimbursement',
        error,
      );
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = amount => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = dateString => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  const handleImagePress = async imagePath => {
    const fullUrl = getImageUrl(imagePath);
    logger.info('ReimbursementDetailScreen: Opening image', {
      path: imagePath,
      fullUrl,
    });

    setSelectedImage(fullUrl);
    setShowImageModal(true);
    setIsLoadingImage(true);
    setSelectedImageHeaders(null);

    try {
      const token = await SecureStorage.getToken();

      if (!token) {
        logger.error('No access token found');
        snackbar.showError('Authentication required. Please login again.');
        setShowImageModal(false);
        return;
      }

      setSelectedImageHeaders({
        Authorization: `Bearer ${token}`,
      });
      setIsLoadingImage(false);
      logger.info('Image loaded successfully');
    } catch (error) {
      logger.error('ReimbursementDetailScreen: Error loading image', error);
      snackbar.showError('Failed to load image. Please try again.');
      setIsLoadingImage(false);
      setShowImageModal(false);
    }
  };

  const getImageUrl = path => {
    if (path.startsWith('http')) return path;
    return `${API_CONFIG.baseUrl}${path}`;
  };

  if (isLoading) {
    return (
      <SafeAreaView style={s.container}>
        <StatusBar
          barStyle={theme.isDark ? 'light-content' : 'dark-content'}
          backgroundColor={theme.white}
        />

        <View style={s.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={s.backButton}>
            <Icon name="arrow-left" size={24} color={theme.textMain} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Reimbursement Detail</Text>
          <View style={{width: 40}} />
        </View>

        <View style={s.centerContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={s.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!reimbursement) {
    return (
      <SafeAreaView style={s.container}>
        <StatusBar
          barStyle={theme.isDark ? 'light-content' : 'dark-content'}
          backgroundColor={theme.white}
        />

        <View style={s.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={s.backButton}>
            <Icon name="arrow-left" size={24} color={theme.textMain} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Reimbursement Detail</Text>
          <View style={{width: 40}} />
        </View>

        <View style={s.centerContainer}>
          <Icon name="alert-circle" size={48} color={theme.textMuted} />
          <Text style={s.emptyText}>Reimbursement not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.container}>
      <StatusBar
        barStyle={theme.isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.white}
      />

      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={s.backButton}>
          <Icon name="arrow-left" size={24} color={theme.textMain} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Reimbursement Detail</Text>
        <View style={{width: 40}} />
      </View>

      <ScrollView
        style={s.content}
        showsVerticalScrollIndicator={false}>
        {/* Status Card */}
        <View style={s.card}>
          <View style={s.statusRow}>
            <Text style={s.statusLabel}>Status</Text>
            {(() => {
              const statusConfig = getStatusBadgeConfig(
                reimbursement.approvalStatus || '',
                s,
              );
              return (
                <View style={[s.statusBadge, statusConfig.style]}>
                  <Text style={statusConfig.textStyle}>
                    {statusConfig.text}
                  </Text>
                </View>
              );
            })()}
          </View>

          <View style={s.totalRow}>
            <Text style={s.totalLabel}>Total Amount</Text>
            <Text style={s.totalAmount}>
              {formatCurrency(reimbursement.totalAmount || 0)}
            </Text>
          </View>
        </View>

        {/* Info Card */}
        <View style={s.card}>
          <Text style={s.sectionTitle}>Information</Text>

          {reimbursement.projectName && (
            <View style={s.infoRow}>
              <Icon name="briefcase" size={20} color={theme.textSecondary} />
              <View style={s.infoContent}>
                <Text style={s.infoLabel}>Project</Text>
                <Text style={s.infoValue}>
                  {reimbursement.projectName}
                </Text>
              </View>
            </View>
          )}

          <View style={s.infoRow}>
            <Icon name="calendar" size={20} color={theme.textSecondary} />
            <View style={s.infoContent}>
              <Text style={s.infoLabel}>Submitted At</Text>
              <Text style={s.infoValue}>
                {formatDate(reimbursement.createdAt || '')}
              </Text>
            </View>
          </View>

          {reimbursement.approverName && (
            <View style={s.infoRow}>
              <Icon name="user" size={20} color={theme.textSecondary} />
              <View style={s.infoContent}>
                <Text style={s.infoLabel}>Approver</Text>
                <Text style={s.infoValue}>
                  {reimbursement.approverName}
                </Text>
                {reimbursement.approverEmail && (
                  <Text style={s.infoSubValue}>
                    {reimbursement.approverEmail}
                  </Text>
                )}
              </View>
            </View>
          )}
        </View>

        {/* Details */}
        <View style={s.card}>
          <Text style={s.sectionTitle}>Details</Text>

          {reimbursement.details.map((detail, index) => (
            <View key={index} style={s.detailCard}>
              <View style={s.detailHeader}>
                <View style={s.detailTypeRow}>
                  <Icon name="file-text" size={18} color={theme.primaryBlue} />
                  <Text style={s.detailType}>
                    {detail.reimbursesTypeName}
                  </Text>
                </View>
                <Text style={s.detailAmount}>
                  {formatCurrency(detail.reimbursesAmount)}
                </Text>
              </View>

              {detail.reimbursesNote && (
                <View style={s.detailNote}>
                  <Icon
                    name="message-square"
                    size={16}
                    color={theme.textSecondary}
                  />

                  <Text style={s.noteText}>
                    {detail.reimbursesNote}
                  </Text>
                </View>
              )}

              {detail.reimbursesPath && (
                <TouchableOpacity
                  style={s.imagePreview}
                  onPress={() => handleImagePress(detail.reimbursesPath)}>
                  <Image
                    source={{uri: getImageUrl(detail.reimbursesPath)}}
                    style={s.previewImage}
                    resizeMode="cover"
                  />

                  <View style={s.imageOverlay}>
                    <Icon name="eye" size={20} color={theme.white} />
                    <Text style={s.viewText}>View</Text>
                  </View>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Image Modal */}
      <Modal
        visible={showImageModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowImageModal(false)}>
        <View style={s.modalOverlay}>
          <TouchableOpacity
            style={s.modalClose}
            onPress={() => setShowImageModal(false)}
            activeOpacity={0.8}>
            <Icon name="x" size={30} color={theme.white} />
          </TouchableOpacity>

          {isLoadingImage ? (
            <View style={s.modalLoading}>
              <ActivityIndicator size="large" color={theme.white} />
              <Text style={s.modalLoadingText}>
                Loading image...
              </Text>
            </View>
          ) : selectedImage ? (
            <ScrollView
              contentContainerStyle={s.modalScrollContent}
              maximumZoomScale={3}
              minimumZoomScale={1}
              showsVerticalScrollIndicator={false}
              showsHorizontalScrollIndicator={false}>
              <Image
                source={
                  selectedImageHeaders
                    ? {uri: selectedImage, headers: selectedImageHeaders}
                    : {uri: selectedImage}
                }
                style={s.modalImage}
                resizeMode="contain"
              />
            </ScrollView>
          ) : (
            <View style={s.modalLoading}>
              <Icon name="alert-circle" size={48} color={theme.white} />
              <Text style={s.modalLoadingText}>
                Failed to load image
              </Text>
            </View>
          )}
        </View>
      </Modal>

      <Snackbar {...snackbar} />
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
      paddingHorizontal: 20,
      paddingVertical: 16,
      backgroundColor: theme.white,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    backButton: {
      width: 40,
      height: 40,
      justifyContent: 'center',
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.textMain,
    },
    centerContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    loadingText: {
      marginTop: 12,
      fontSize: 14,
      color: theme.textSecondary,
    },
    emptyText: {
      marginTop: 12,
      fontSize: 16,
      color: theme.textMuted,
    },
    content: {
      flex: 1,
      padding: 16,
    },
    card: {
      backgroundColor: theme.white,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
    statusRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
      paddingBottom: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    statusLabel: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textMain,
    },
    statusBadge: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
    },
    ...getStatusBadgeStyles(theme),
    statusText: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.white,
      textTransform: 'capitalize',
    },
    totalRow: {
      alignItems: 'center',
    },
    totalLabel: {
      fontSize: 14,
      color: theme.textSecondary,
      marginBottom: 8,
    },
    totalAmount: {
      fontSize: 28,
      fontWeight: '700',
      color: theme.primaryBlue,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textMain,
      marginBottom: 16,
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 16,
    },
    infoContent: {
      marginLeft: 12,
      flex: 1,
    },
    infoLabel: {
      fontSize: 12,
      color: theme.textSecondary,
      marginBottom: 4,
    },
    infoValue: {
      fontSize: 14,
      fontWeight: '500',
      color: theme.textMain,
    },
    infoSubValue: {
      fontSize: 12,
      color: theme.textSecondary,
      marginTop: 2,
    },
    detailCard: {
      backgroundColor: theme.background,
      borderRadius: 8,
      padding: 12,
      marginBottom: 12,
    },
    detailHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    detailTypeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    detailType: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textMain,
      marginLeft: 8,
    },
    detailAmount: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.primaryBlue,
    },
    detailNote: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 8,
    },
    noteText: {
      fontSize: 13,
      color: theme.textSecondary,
      marginLeft: 8,
      flex: 1,
    },
    imagePreview: {
      marginTop: 8,
      borderRadius: 8,
      overflow: 'hidden',
      height: 200,
      position: 'relative',
    },
    previewImage: {
      width: '100%',
      height: '100%',
    },
    imageOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.3)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    viewText: {
      marginTop: 4,
      fontSize: 12,
      fontWeight: '600',
      color: theme.white,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.95)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalScrollContent: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100%',
    },
    modalLoading: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalLoadingText: {
      marginTop: 16,
      fontSize: 14,
      color: theme.white,
    },
    modalClose: {
      position: 'absolute',
      top: 40,
      right: 20,
      zIndex: 10,
      width: 44,
      height: 44,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'rgba(0,0,0,0.5)',
      borderRadius: 22,
    },
    modalImage: {
      width: width,
      height: width * 1.2,
    },
  });

export default ReimbursementDetailScreen;
