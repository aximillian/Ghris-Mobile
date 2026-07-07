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
import ConfirmModal from '../../components/common/ConfirmModal';
import {useDialog} from '../../hooks/useDialog';
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';
import {diContainer} from '../../../di/container';
import {Logger} from '../../../infrastructure/logger/Logger';
import {useAppTheme} from '../../theme/useAppTheme';
import {API_CONFIG} from '../../../shared/constants/ApiConstants';
import {SecureStorage} from '../../../infrastructure/storage/SecureStorage';
import {getStatusBadgeConfig} from '../../../shared/utils/StatusBadgeHelper';

const {width} = Dimensions.get('window');
const logger = Logger;

export const LeaveDetailScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();
  const route = useRoute();
  const {leaveRequestId} = route.params;

  const [leaveRequest, setLeaveRequest] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedImageHeaders, setSelectedImageHeaders] = useState(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [isLoadingImage, setIsLoadingImage] = useState(false);

  const getLeaveRequestByIdUseCase = useMemo(
    () => diContainer.resolve('GetLeaveRequestByIdUseCase'),
    [],
  );

  useEffect(() => {
    loadLeaveRequest();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      loadLeaveRequest();
    }, []),
  );

  const loadLeaveRequest = async () => {
    try {
      logger.info('LeaveDetailScreen: Loading leave request', {leaveRequestId});
      setIsLoading(true);
      const result = await getLeaveRequestByIdUseCase.execute(leaveRequestId);
      setLeaveRequest(result);
      logger.info('LeaveDetailScreen: Leave request loaded', result);
    } catch (error) {
      logger.error('LeaveDetailScreen: Error loading leave request', error);
      show({type: 'info', variant: 'error', title: 'Failed to Load', message: error.message || 'Failed to load leave request detail'});
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = dateString => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleImagePress = async imagePath => {
    const fullUrl = getImageUrl(imagePath);
    logger.info('LeaveDetailScreen: Opening image', {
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
        show({type: 'info', variant: 'error', title: 'Login Required', message: 'Your session has expired. Please log in again.'});
        setShowImageModal(false);
        return;
      }

      setSelectedImageHeaders({
        Authorization: `Bearer ${token}`,
      });
      setIsLoadingImage(false);
    } catch (error) {
      logger.error('LeaveDetailScreen: Error loading image', error);
      show({type: 'info', variant: 'error', title: 'Failed to Load Image', message: 'Failed to load image. Please try again.'});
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
          <Text style={s.headerTitle}>Leave Detail</Text>
          <View style={{width: 40}} />
        </View>

        <View style={s.centerContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={s.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!leaveRequest) {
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
          <Text style={s.headerTitle}>Leave Detail</Text>
          <View style={{width: 40}} />
        </View>

        <View style={s.centerContainer}>
          <Icon name="alert-circle" size={48} color={theme.textMuted} />
          <Text style={s.emptyText}>Leave request not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const statusConfig = getStatusBadgeConfig(
    leaveRequest.approvalStatus || '',
    s,
  );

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
        <Text style={s.headerTitle}>Leave Detail</Text>
        <View style={{width: 40}} />
      </View>

      <ScrollView
        style={s.scrollView}
        showsVerticalScrollIndicator={false}>
        {/* Status Badge */}
        <View style={s.statusContainer}>
          <View style={[s.statusBadge, statusConfig.style]}>
            <Text style={[s.statusText, statusConfig.textStyle]}>
              {statusConfig.text}
            </Text>
          </View>
        </View>

        {/* Main Info Card */}
        <View style={s.card}>
          <View style={s.cardHeader}>
            <Icon name="calendar" size={24} color={theme.primaryBlue} />
            <Text style={s.cardTitle}>Leave Information</Text>
          </View>

          <View style={s.infoRow}>
            <Text style={s.infoLabel}>Leave Type</Text>
            <Text style={s.infoValue}>
              {leaveRequest.leaveTypeName || '-'}
            </Text>
          </View>

          <View style={s.infoRow}>
            <Text style={s.infoLabel}>Start Date</Text>
            <Text style={s.infoValue}>
              {formatDate(leaveRequest.leaveRequestStart)}
            </Text>
          </View>

          <View style={s.infoRow}>
            <Text style={s.infoLabel}>End Date</Text>
            <Text style={s.infoValue}>
              {formatDate(leaveRequest.leaveRequestEnd)}
            </Text>
          </View>

          {leaveRequest.projectName && (
            <View style={s.infoRow}>
              <Text style={s.infoLabel}>Project</Text>
              <Text style={s.infoValue}>
                {leaveRequest.projectName}
              </Text>
            </View>
          )}

          <View style={s.infoRowColumn}>
            <Text style={s.infoLabel}>Reason</Text>
            <Text style={s.infoValueMultiline}>
              {leaveRequest.leaveRequestReason}
            </Text>
          </View>
        </View>

        {/* Attachment Card */}
        {leaveRequest.leaveFile && (
          <View style={s.card}>
            <View style={s.cardHeader}>
              <Icon name="image" size={24} color={theme.primaryBlue} />
              <Text style={s.cardTitle}>Attachment</Text>
            </View>

            <TouchableOpacity
              style={s.imagePreview}
              onPress={() => handleImagePress(leaveRequest.leaveFile)}>
              <Image
                source={{uri: getImageUrl(leaveRequest.leaveFile)}}
                style={s.previewImage}
                resizeMode="cover"
              />

              <View style={s.imageOverlay}>
                <Icon name="maximize-2" size={24} color={theme.white} />
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Submitter Info Card */}
        {leaveRequest.userName && (
          <View style={s.card}>
            <View style={s.cardHeader}>
              <Icon name="user" size={24} color={theme.primaryBlue} />
              <Text style={s.cardTitle}>Submitted By</Text>
            </View>

            <View style={s.infoRow}>
              <Text style={s.infoLabel}>Name</Text>
              <Text style={s.infoValue}>
                {leaveRequest.userName}
              </Text>
            </View>

            {leaveRequest.userEmail && (
              <View style={s.infoRow}>
                <Text style={s.infoLabel}>Email</Text>
                <Text style={s.infoValue}>
                  {leaveRequest.userEmail}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Approver Info Card */}
        {leaveRequest.approverName && (
          <View style={s.card}>
            <View style={s.cardHeader}>
              <Icon name="check-circle" size={24} color={theme.primaryBlue} />
              <Text style={s.cardTitle}>Approver</Text>
            </View>

            <View style={s.infoRow}>
              <Text style={s.infoLabel}>Name</Text>
              <Text style={s.infoValue}>
                {leaveRequest.approverName}
              </Text>
            </View>

            {leaveRequest.approverEmail && (
              <View style={s.infoRow}>
                <Text style={s.infoLabel}>Email</Text>
                <Text style={s.infoValue}>
                  {leaveRequest.approverEmail}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Timestamp Card */}
        <View style={s.card}>
          <View style={s.cardHeader}>
            <Icon name="clock" size={24} color={theme.primaryBlue} />
            <Text style={s.cardTitle}>Timestamps</Text>
          </View>

          {leaveRequest.createdAt && (
            <View style={s.infoRow}>
              <Text style={s.infoLabel}>Created</Text>
              <Text style={s.infoValue}>
                {formatDate(leaveRequest.createdAt)}
              </Text>
            </View>
          )}

          {leaveRequest.updatedAt && (
            <View style={s.infoRow}>
              <Text style={s.infoLabel}>Last Updated</Text>
              <Text style={s.infoValue}>
                {formatDate(leaveRequest.updatedAt)}
              </Text>
            </View>
          )}
        </View>

        <View style={{height: 24}} />
      </ScrollView>

      {/* Image Modal */}
      <Modal
        visible={showImageModal}
        transparent={true}
        onRequestClose={() => setShowImageModal(false)}>
        <View style={s.modalContainer}>
          <TouchableOpacity
            style={s.modalCloseButton}
            onPress={() => setShowImageModal(false)}>
            <Icon name="x" size={30} color={theme.white} />
          </TouchableOpacity>

          {isLoadingImage ? (
            <View style={s.modalLoadingContainer}>
              <ActivityIndicator size="large" color={theme.white} />
              <Text style={s.modalLoadingText}>
                Loading image...
              </Text>
            </View>
          ) : selectedImage ? (
            <Image
              source={
                selectedImageHeaders
                  ? {uri: selectedImage, headers: selectedImageHeaders}
                  : {uri: selectedImage}
              }
              style={s.modalImage}
              resizeMode="contain"
            />
          ) : (
            <View style={s.modalLoadingContainer}>
              <Icon name="alert-circle" size={48} color={theme.white} />
              <Text style={s.modalLoadingText}>
                Failed to load image
              </Text>
            </View>
          )}
        </View>
      </Modal>

      <ConfirmModal {...dialogProps} />
    </SafeAreaView>
  );
};

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.backgroundGray,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 12,
      backgroundColor: theme.white,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    backButton: {
      padding: 8,
      marginLeft: -8,
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.textMain,
    },
    scrollView: {
      flex: 1,
    },
    centerContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    loadingText: {
      marginTop: 12,
      fontSize: 16,
      color: theme.textMuted,
    },
    emptyText: {
      marginTop: 12,
      fontSize: 16,
      color: theme.textMuted,
    },
    statusContainer: {
      alignItems: 'center',
      paddingVertical: 16,
    },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      gap: 6,
    },
    statusText: {
      fontSize: 14,
      fontWeight: '600',
    },
    card: {
      backgroundColor: theme.white,
      marginHorizontal: 16,
      marginBottom: 16,
      borderRadius: 12,
      padding: 16,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
      gap: 8,
    },
    cardTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textMain,
    },
    infoRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    infoRowColumn: {
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    infoLabel: {
      fontSize: 14,
      color: theme.textMuted,
      flex: 1,
    },
    infoValue: {
      fontSize: 14,
      color: theme.textMain,
      fontWeight: '500',
      flex: 1,
      textAlign: 'right',
    },
    infoValueMultiline: {
      fontSize: 14,
      color: theme.textMain,
      marginTop: 8,
      lineHeight: 20,
    },
    imagePreview: {
      width: '100%',
      height: 200,
      borderRadius: 8,
      overflow: 'hidden',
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
    modalContainer: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.95)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalCloseButton: {
      position: 'absolute',
      top: 40,
      right: 20,
      zIndex: 1,
      padding: 8,
    },
    modalImage: {
      width: width - 32,
      height: '80%',
    },
    modalLoadingContainer: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalLoadingText: {
      marginTop: 16,
      fontSize: 16,
      color: theme.white,
    },
  });

export default LeaveDetailScreen;
