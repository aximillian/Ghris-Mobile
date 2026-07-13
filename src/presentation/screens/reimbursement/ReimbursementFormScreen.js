import React, {useState, useEffect, useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Image,
  Modal,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {launchCamera, launchImageLibrary} from 'react-native-image-picker';
import {diContainer} from '../../../di/container';
import {Logger} from '../../../infrastructure/logger/Logger';
import {useAppTheme} from '../../theme/useAppTheme';
import {SPACING} from '../../theme/spacing';
import {TYPOGRAPHY} from '../../theme/typography';
import Snackbar from '../../components/common/Snackbar';
import {useSnackbar} from '../../hooks/useSnackbar';

const logger = Logger;

export const ReimbursementFormScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const snackbar = useSnackbar();
  const [types, setTypes] = useState([]);
  const [details, setDetails] = useState([
    {id: '1', typeId: '', typeName: '', amount: '', note: ''},
  ]);
  const [files, setFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [selectedDetailId, setSelectedDetailId] = useState('');

  const getReimbursementTypesUseCase = useMemo(
    () => diContainer.resolve('GetReimbursementTypesUseCase'),
    [],
  );
  const createReimbursementUseCase = useMemo(
    () => diContainer.resolve('CreateReimbursementUseCase'),
    [],
  );

  useEffect(() => {
    loadTypes();
  }, []);

  const loadTypes = async () => {
    try {
      logger.info('ReimbursementFormScreen: Loading reimbursement types');
      const result = await getReimbursementTypesUseCase.execute(true);
      setTypes(result);
      logger.info('ReimbursementFormScreen: Types loaded', result);
    } catch (error) {
      logger.error('ReimbursementFormScreen: Error loading types', error);
      snackbar.showError('Failed to load reimbursement types');
    } finally {
      setIsLoading(false);
    }
  };

  const addDetail = () => {
    const newId = (details.length + 1).toString();
    setDetails([
      ...details,
      {id: newId, typeId: '', typeName: '', amount: '', note: ''},
    ]);
  };

  const removeDetail = id => {
    if (details.length === 1) {
      snackbar.showWarning('At least one detail is required');
      return;
    }
    setDetails(details.filter(detail => detail.id !== id));
  };

  // Format number with thousand separators (dots)
  const formatAmount = text => {
    // Remove all non-digit characters
    const cleanText = text.replace(/\D/g, '');

    if (!cleanText) return '';

    // Add thousand separators (dots)
    return cleanText.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  const updateDetail = (id, field, value) => {
    // Format amount field with thousand separators
    const formattedValue = field === 'amount' ? formatAmount(value) : value;

    setDetails(
      details.map(detail =>
        detail.id === id ? {...detail, [field]: formattedValue} : detail,
      ),
    );
  };

  const selectType = detailId => {
    setSelectedDetailId(detailId);
    setShowTypeModal(true);
  };

  const handleTypeSelect = type => {
    setDetails(
      details.map(detail =>
        detail.id === selectedDetailId
          ? {...detail, typeId: type.id || '', typeName: type.name}
          : detail,
      ),
    );
    setShowTypeModal(false);
  };

  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message: 'App needs access to your camera to take photos',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          snackbar.showWarning(
            'Camera permission is required. Please enable it in Settings.',
          );
          return false;
        }
        return true;
      } catch (err) {
        logger.error(
          'ReimbursementFormScreen: Error requesting camera permission',
          err,
        );
        return false;
      }
    }
    return true;
  };

  const handleTakePhoto = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return;

    launchCamera(
      {
        mediaType: 'photo',
        quality: 0.8,
        saveToPhotos: true,
      },
      response => {
        if (response.didCancel) {
          logger.info('ReimbursementFormScreen: User cancelled camera');
        } else if (response.errorCode) {
          logger.error(
            'ReimbursementFormScreen: Camera error',
            response.errorMessage,
          );
          snackbar.showError('Failed to take photo');
        } else if (response.assets && response.assets.length > 0) {
          setFiles([...files, ...response.assets]);
          logger.info('ReimbursementFormScreen: Photo taken');
        }
      },
    );
  };

  const handleChooseFromGallery = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        selectionLimit: 10,
      },
      response => {
        if (response.didCancel) {
          logger.info('ReimbursementFormScreen: User cancelled gallery');
        } else if (response.errorCode) {
          logger.error(
            'ReimbursementFormScreen: Gallery error',
            response.errorMessage,
          );
          snackbar.showError('Failed to choose photos');
        } else if (response.assets && response.assets.length > 0) {
          setFiles([...files, ...response.assets]);
          logger.info(
            'ReimbursementFormScreen: Photos selected',
            response.assets.length,
          );
        }
      },
    );
  };

  const removeFile = index => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const validateForm = () => {
    logger.info('ReimbursementFormScreen: Validating form', {
      detailsCount: details.length,
      filesCount: files.length,
    });

    for (const detail of details) {
      if (!detail.typeId) {
        snackbar.showError(
          `Please select type for detail: ${detail.typeName || 'Not selected'}`,
        );
        return false;
      }
      // Remove dots before validating amount
      const cleanAmount = detail.amount.replace(/\./g, '');
      if (!cleanAmount || parseFloat(cleanAmount) <= 0) {
        snackbar.showError('Please enter valid amount for all details');
        return false;
      }
      if (!detail.note.trim()) {
        snackbar.showError('Please enter note for all details');
        return false;
      }
    }

    if (files.length === 0) {
      snackbar.showError('Please attach at least one receipt');
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setIsSubmitting(true);
      logger.info('ReimbursementFormScreen: Submitting reimbursement');

      const detailsData = details.map(detail => ({
        reimbursesTypeId: detail.typeId,
        // Remove dots (thousand separators) before parsing
        reimbursesAmount: parseFloat(detail.amount.replace(/\./g, '')),
        reimbursesNote: detail.note,
      }));

      const request = {
        details: detailsData,
        reimbursementFiles: files,
      };

      await createReimbursementUseCase.execute(request);

      snackbar.showSuccess('Reimbursement created successfully');
      setTimeout(() => {
        navigation.goBack();
      }, 1500);
    } catch (error) {
      logger.error(
        'ReimbursementFormScreen: Error creating reimbursement',
        error,
      );
      snackbar.showError('Failed to create reimbursement');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderTypeModal = () => (
    <Modal
      visible={showTypeModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowTypeModal(false)}>
      <View style={s.modalOverlay}>
        <View style={s.modalContent}>
          <View style={s.modalHeader}>
            <Text style={s.modalTitle}>Select Type</Text>
            <TouchableOpacity onPress={() => setShowTypeModal(false)}>
              <Icon name="close" size={24} color={theme.textMain} />
            </TouchableOpacity>
          </View>
          <ScrollView style={s.modalList}>
            {types.map(type => (
              <TouchableOpacity
                key={type.id}
                style={s.modalItem}
                onPress={() => handleTypeSelect(type)}>
                <Text style={s.modalItemText}>{type.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  if (isLoading) {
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
          <Text style={s.headerTitle}>New Reimbursement</Text>
          <View style={{width: 40}} />
        </View>

        <View style={s.centerContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={s.loadingText}>Loading...</Text>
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
        <Text style={s.headerTitle}>New Reimbursement</Text>
        <View style={{width: 40}} />
      </View>

      <ScrollView style={s.content}>
        {/* Details Section */}
        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>
              Reimbursement Details
            </Text>
            <TouchableOpacity
              onPress={addDetail}
              style={s.addButton}>
              <Icon name="plus" size={20} color={theme.primaryBlue} />
              <Text style={s.addButtonText}>Add</Text>
            </TouchableOpacity>
          </View>

          {details.map((detail, index) => (
            <View key={detail.id} style={s.detailCard}>
              <View style={s.detailHeader}>
                <Text style={s.detailNumber}>
                  Detail {index + 1}
                </Text>
                {details.length > 1 && (
                  <TouchableOpacity onPress={() => removeDetail(detail.id)}>
                    <Icon
                      name="trash-can-outline"
                      size={20}
                      color={theme.error}
                    />
                  </TouchableOpacity>
                )}
              </View>

              {/* Type Selection */}
              <TouchableOpacity
                style={s.typeSelector}
                onPress={() => selectType(detail.id)}>
                <Text style={s.label}>
                  Type <Text style={s.required}>*</Text>
                </Text>
                <View style={s.typeSelectorContent}>
                  <Text
                    style={
                      detail.typeName
                        ? s.typeText
                        : s.typePlaceholder
                    }>
                    {detail.typeName || 'Select type'}
                  </Text>
                  <Icon
                    name="chevron-down"
                    size={20}
                    color={theme.textSecondary}
                  />
                </View>
              </TouchableOpacity>

              {/* Amount Input */}
              <View style={s.inputGroup}>
                <Text style={s.label}>
                  Amount <Text style={s.required}>*</Text>
                </Text>
                <TextInput
                  style={s.input}
                  placeholder="Enter amount"
                  placeholderTextColor={theme.textMuted}
                  value={detail.amount}
                  onChangeText={text => updateDetail(detail.id, 'amount', text)}
                  keyboardType="numeric"
                />
              </View>

              {/* Note Input */}
              <View style={s.inputGroup}>
                <Text style={s.label}>
                  Note <Text style={s.required}>*</Text>
                </Text>
                <TextInput
                  style={[s.input, s.textArea]}
                  placeholder="Enter note"
                  placeholderTextColor={theme.textMuted}
                  value={detail.note}
                  onChangeText={text => updateDetail(detail.id, 'note', text)}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>
            </View>
          ))}
        </View>

        {/* Files Section */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Receipts *</Text>

          <View style={s.imageActions}>
            <TouchableOpacity
              style={s.imageButton}
              onPress={handleTakePhoto}>
              <Icon name="camera" size={24} color={theme.primaryBlue} />
              <Text style={s.imageButtonText}>Camera</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={s.imageButton}
              onPress={handleChooseFromGallery}>
              <Icon name="image" size={24} color={theme.primaryBlue} />
              <Text style={s.imageButtonText}>Gallery</Text>
            </TouchableOpacity>
          </View>

          {files.length > 0 && (
            <View style={s.imagesGrid}>
              {files.map((file, index) => (
                <View key={index} style={s.imageContainer}>
                  <Image
                    source={{uri: file.uri}}
                    style={s.imagePreview}
                  />

                  <TouchableOpacity
                    style={s.removeImageButton}
                    onPress={() => removeFile(index)}>
                    <Icon name="close-circle" size={24} color={theme.error} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[
            s.submitButton,
            isSubmitting && s.submitButtonDisabled,
          ]}
          onPress={handleSubmit}
          disabled={isSubmitting}>
          {isSubmitting ? (
            <ActivityIndicator color={theme.white} />
          ) : (
            <Text style={s.submitButtonText}>
              Submit Reimbursement
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      {renderTypeModal()}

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
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.md,
      backgroundColor: theme.white,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    backButton: {
      width: 40,
      height: 40,
      justifyContent: 'center',
      alignItems: 'center',
    },
    headerTitle: {
      ...TYPOGRAPHY.h3,
      color: theme.textMain,
      fontWeight: '600',
    },
    centerContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    loadingText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      marginTop: SPACING.md,
    },
    content: {
      flex: 1,
    },
    section: {
      padding: SPACING.md,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: SPACING.md,
    },
    sectionTitle: {
      ...TYPOGRAPHY.h3,
      color: theme.textMain,
      fontWeight: '600',
    },
    addButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    addButtonText: {
      ...TYPOGRAPHY.body,
      color: theme.primaryBlue,
      fontWeight: '500',
    },
    detailCard: {
      backgroundColor: theme.white,
      borderRadius: 12,
      padding: SPACING.md,
      marginBottom: SPACING.md,
      elevation: 1,
    },
    detailHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: SPACING.sm,
    },
    detailNumber: {
      ...TYPOGRAPHY.body,
      color: theme.textMain,
      fontWeight: '600',
    },
    inputGroup: {
      marginBottom: SPACING.md,
    },
    label: {
      ...TYPOGRAPHY.body,
      color: theme.textMain,
      fontWeight: '500',
      marginBottom: SPACING.xs,
    },
    required: {
      color: theme.error,
      fontWeight: 'bold',
    },
    input: {
      backgroundColor: theme.background,
      borderRadius: 8,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.sm,
      ...TYPOGRAPHY.body,
      color: theme.textMain,
      borderWidth: 1,
      borderColor: theme.border,
    },
    textArea: {
      height: 80,
      paddingTop: SPACING.sm,
    },
    typeSelector: {
      marginBottom: SPACING.md,
    },
    typeSelectorContent: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: theme.background,
      borderRadius: 8,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.sm,
      borderWidth: 1,
      borderColor: theme.border,
    },
    typeText: {
      ...TYPOGRAPHY.body,
      color: theme.textMain,
    },
    typePlaceholder: {
      ...TYPOGRAPHY.body,
      color: theme.textMuted,
    },
    imageActions: {
      flexDirection: 'row',
      gap: SPACING.md,
      marginBottom: SPACING.md,
    },
    imageButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: SPACING.xs,
      backgroundColor: theme.white,
      borderRadius: 8,
      paddingVertical: SPACING.md,
      borderWidth: 1,
      borderColor: theme.primaryBlue,
    },
    imageButtonText: {
      ...TYPOGRAPHY.body,
      color: theme.primaryBlue,
      fontWeight: '500',
    },
    imagesGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: SPACING.sm,
    },
    imageContainer: {
      position: 'relative',
      width: 100,
      height: 100,
    },
    imagePreview: {
      width: '100%',
      height: '100%',
      borderRadius: 8,
    },
    removeImageButton: {
      position: 'absolute',
      top: -8,
      right: -8,
      backgroundColor: theme.white,
      borderRadius: 12,
    },
    submitButton: {
      backgroundColor: theme.primaryBlue,
      borderRadius: 8,
      paddingVertical: SPACING.md,
      margin: SPACING.md,
      alignItems: 'center',
    },
    submitButtonDisabled: {
      opacity: 0.6,
    },
    submitButtonText: {
      ...TYPOGRAPHY.body,
      color: theme.white,
      fontWeight: '600',
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: theme.white,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      maxHeight: '50%',
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: SPACING.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    modalTitle: {
      ...TYPOGRAPHY.h3,
      color: theme.textMain,
      fontWeight: '600',
    },
    modalList: {
      maxHeight: 280,
    },
    modalItem: {
      paddingVertical: SPACING.md,
      paddingHorizontal: SPACING.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    modalItemText: {
      ...TYPOGRAPHY.body,
      color: theme.textMain,
    },
  });

export default ReimbursementFormScreen;
