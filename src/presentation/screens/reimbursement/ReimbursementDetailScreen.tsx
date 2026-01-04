import React, { useState, useEffect } from 'react';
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
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Feather';
import { RootStackParamList } from '../../navigation/types';
import { Reimbursement } from '../../../core/entities/Reimbursement';
import { GetMyReimbursementsUseCase } from '../../../core/usecases/reimbursement/GetMyReimbursementsUseCase';
import { diContainer } from '../../../di/container';
import { Logger } from '../../../infrastructure/logger/Logger';
import { useAppTheme } from '../../theme/useAppTheme';
import { API_CONFIG } from '../../../shared/constants/ApiConstants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../../../shared/constants/AppConstants';
import Snackbar from '../../components/common/Snackbar';
import { useSnackbar } from '../../hooks/useSnackbar';
import { getStatusBadgeConfig, getStatusBadgeStyles } from '../../../shared/utils/StatusBadgeHelper';

const { width } = Dimensions.get('window');
const logger = Logger;

type ReimbursementDetailScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'ReimbursementDetail'>;
type ReimbursementDetailScreenRouteProp = RouteProp<RootStackParamList, 'ReimbursementDetail'>;

export const ReimbursementDetailScreen: React.FC = () => {
  const theme = useAppTheme();
  const navigation = useNavigation<ReimbursementDetailScreenNavigationProp>();
  const route = useRoute<ReimbursementDetailScreenRouteProp>();
  const snackbar = useSnackbar();
  const { reimbursementId } = route.params;

  const [reimbursement, setReimbursement] = useState<Reimbursement | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedImageData, setSelectedImageData] = useState<string | null>(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [isLoadingImage, setIsLoadingImage] = useState(false);

  const getMyReimbursementsUseCase = diContainer.resolve<GetMyReimbursementsUseCase>(
    'GetMyReimbursementsUseCase'
  );

  useEffect(() => {
    loadReimbursement();
  }, []);

  const loadReimbursement = async () => {
    try {
      logger.info('ReimbursementDetailScreen: Loading reimbursement', { reimbursementId });
      const result = await getMyReimbursementsUseCase.execute();
      const found = result.data.find(r => r.id === reimbursementId);
      
      if (found) {
        setReimbursement(found);
        logger.info('ReimbursementDetailScreen: Reimbursement loaded', found);
      } else {
        logger.error('ReimbursementDetailScreen: Reimbursement not found');
      }
    } catch (error) {
      logger.error('ReimbursementDetailScreen: Error loading reimbursement', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  const handleImagePress = async (imagePath: string) => {
    const fullUrl = getImageUrl(imagePath);
    logger.info('ReimbursementDetailScreen: Opening image', { path: imagePath, fullUrl });
    
    setSelectedImage(imagePath);
    setShowImageModal(true);
    setIsLoadingImage(true);
    setSelectedImageData(null);

    try {
      // Get token from AsyncStorage
      const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      
      if (!token) {
        logger.error('No access token found');
        snackbar.showError('Authentication required. Please login again.');
        setShowImageModal(false);
        return;
      }

      // Fetch image with auth header
      const response = await fetch(fullUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        logger.error('Failed to fetch image', { status: response.status });
        throw new Error(`HTTP ${response.status}`);
      }

      // Convert to base64
      const base64 = await response.text();
      const imageData = `data:image/jpeg;base64,${base64}`;
      
      setSelectedImageData(imageData);
      setIsLoadingImage(false);
      logger.info('Image loaded successfully');
    } catch (error) {
      logger.error('ReimbursementDetailScreen: Error loading image', error);
      snackbar.showError('Failed to load image. Please try again.');
      setIsLoadingImage(false);
      setShowImageModal(false);
    }
  };

  const getImageUrl = (path: string) => {
    if (path.startsWith('http')) return path;
    return `${API_CONFIG.baseUrl}${path}`;
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles(theme).container}>
        <StatusBar barStyle="dark-content" backgroundColor={theme.white} />
        
        <View style={styles(theme).header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles(theme).backButton}>
            <Icon name="arrow-left" size={24} color={theme.textMain} />
          </TouchableOpacity>
          <Text style={styles(theme).headerTitle}>Reimbursement Detail</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles(theme).centerContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={styles(theme).loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!reimbursement) {
    return (
      <SafeAreaView style={styles(theme).container}>
        <StatusBar barStyle="dark-content" backgroundColor={theme.white} />
        
        <View style={styles(theme).header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles(theme).backButton}>
            <Icon name="arrow-left" size={24} color={theme.textMain} />
          </TouchableOpacity>
          <Text style={styles(theme).headerTitle}>Reimbursement Detail</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles(theme).centerContainer}>
          <Icon name="alert-circle" size={48} color={theme.textMuted} />
          <Text style={styles(theme).emptyText}>Reimbursement not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles(theme).container}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.white} />
      
      {/* Header */}
      <View style={styles(theme).header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles(theme).backButton}>
          <Icon name="arrow-left" size={24} color={theme.textMain} />
        </TouchableOpacity>
        <Text style={styles(theme).headerTitle}>Reimbursement Detail</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles(theme).content} showsVerticalScrollIndicator={false}>
        {/* Status Card */}
        <View style={styles(theme).card}>
          <View style={styles(theme).statusRow}>
            <Text style={styles(theme).statusLabel}>Status</Text>
            {(() => {
              const statusConfig = getStatusBadgeConfig(reimbursement.approvalStatus || '', styles(theme));
              return (
                <View style={[styles(theme).statusBadge, statusConfig.style]}>
                  <Text style={statusConfig.textStyle}>{statusConfig.text}</Text>
                </View>
              );
            })()}
          </View>
          
          <View style={styles(theme).totalRow}>
            <Text style={styles(theme).totalLabel}>Total Amount</Text>
            <Text style={styles(theme).totalAmount}>
              {formatCurrency(reimbursement.totalAmount || 0)}
            </Text>
          </View>
        </View>

        {/* Info Card */}
        <View style={styles(theme).card}>
          <Text style={styles(theme).sectionTitle}>Information</Text>
          
          {reimbursement.projectName && (
            <View style={styles(theme).infoRow}>
              <Icon name="briefcase" size={20} color={theme.textSecondary} />
              <View style={styles(theme).infoContent}>
                <Text style={styles(theme).infoLabel}>Project</Text>
                <Text style={styles(theme).infoValue}>{reimbursement.projectName}</Text>
              </View>
            </View>
          )}

          <View style={styles(theme).infoRow}>
            <Icon name="calendar" size={20} color={theme.textSecondary} />
            <View style={styles(theme).infoContent}>
              <Text style={styles(theme).infoLabel}>Submitted At</Text>
              <Text style={styles(theme).infoValue}>{formatDate(reimbursement.createdAt || '')}</Text>
            </View>
          </View>

          {reimbursement.approverName && (
            <View style={styles(theme).infoRow}>
              <Icon name="user" size={20} color={theme.textSecondary} />
              <View style={styles(theme).infoContent}>
                <Text style={styles(theme).infoLabel}>Approver</Text>
                <Text style={styles(theme).infoValue}>{reimbursement.approverName}</Text>
                {reimbursement.approverEmail && (
                  <Text style={styles(theme).infoSubValue}>{reimbursement.approverEmail}</Text>
                )}
              </View>
            </View>
          )}
        </View>

        {/* Details */}
        <View style={styles(theme).card}>
          <Text style={styles(theme).sectionTitle}>Details</Text>
          
          {reimbursement.details.map((detail, index) => (
            <View key={index} style={styles(theme).detailCard}>
              <View style={styles(theme).detailHeader}>
                <View style={styles(theme).detailTypeRow}>
                  <Icon name="file-text" size={18} color={theme.primaryBlue} />
                  <Text style={styles(theme).detailType}>{detail.reimbursesTypeName}</Text>
                </View>
                <Text style={styles(theme).detailAmount}>{formatCurrency(detail.reimbursesAmount)}</Text>
              </View>
              
              {detail.reimbursesNote && (
                <View style={styles(theme).detailNote}>
                  <Icon name="message-square" size={16} color={theme.textSecondary} />
                  <Text style={styles(theme).noteText}>{detail.reimbursesNote}</Text>
                </View>
              )}

              {detail.reimbursesPath && (
                <TouchableOpacity 
                  style={styles(theme).imagePreview}
                  onPress={() => handleImagePress(detail.reimbursesPath!)}
                >
                  <Image 
                    source={{ uri: getImageUrl(detail.reimbursesPath) }} 
                    style={styles(theme).previewImage}
                    resizeMode="cover"
                  />
                  <View style={styles(theme).imageOverlay}>
                    <Icon name="eye" size={20} color={theme.white} />
                    <Text style={styles(theme).viewText}>View</Text>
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
        onRequestClose={() => setShowImageModal(false)}
      >
        <View style={styles(theme).modalOverlay}>
          <TouchableOpacity 
            style={styles(theme).modalClose}
            onPress={() => setShowImageModal(false)}
            activeOpacity={0.8}
          >
            <Icon name="x" size={30} color={theme.white} />
          </TouchableOpacity>
          
          {isLoadingImage ? (
            <View style={styles(theme).modalLoading}>
              <ActivityIndicator size="large" color={theme.white} />
              <Text style={styles(theme).modalLoadingText}>Loading image...</Text>
            </View>
          ) : selectedImageData ? (
            <ScrollView
              contentContainerStyle={styles(theme).modalScrollContent}
              maximumZoomScale={3}
              minimumZoomScale={1}
              showsVerticalScrollIndicator={false}
              showsHorizontalScrollIndicator={false}
            >
              <Image 
                source={{ uri: selectedImageData }} 
                style={styles(theme).modalImage}
                resizeMode="contain"
              />
            </ScrollView>
          ) : (
            <View style={styles(theme).modalLoading}>
              <Icon name="alert-circle" size={48} color={theme.white} />
              <Text style={styles(theme).modalLoadingText}>Failed to load image</Text>
            </View>
          )}
        </View>
      </Modal>
      
      <Snackbar {...snackbar} />
    </SafeAreaView>
  );
};

const styles = (theme: any) => StyleSheet.create({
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
    shadowOffset: { width: 0, height: 2 },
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


