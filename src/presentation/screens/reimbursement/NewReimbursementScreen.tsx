import React, { useState, useCallback, useEffect } from 'react';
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
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { launchCamera, launchImageLibrary, Asset } from 'react-native-image-picker';
import { diContainer } from '../../../di/container';
import { GetReimbursementTypesUseCase } from '../../../core/usecases/reimbursement/GetReimbursementTypesUseCase';
import { CreateReimbursementUseCase } from '../../../core/usecases/reimbursement/CreateReimbursementUseCase';
import { ReimbursementType } from '../../../core/entities/Reimbursement';
import { Logger } from '../../../infrastructure/logger/Logger';
import { useAppTheme } from '../../theme/useAppTheme';
import { SPACING } from '../../theme/spacing';
import { TYPOGRAPHY } from '../../theme/typography';
import { RootStackParamList } from '../../navigation/types';
import Snackbar from '../../components/common/Snackbar';
import { useSnackbar } from '../../hooks/useSnackbar';

const logger = Logger;

type NewReimbursementScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'NewReimbursement'>;

interface ReimbursementDetail {
  id: string;
  typeId: string;
  typeName: string;
  amount: string;
  note: string;
}

export const NewReimbursementScreen: React.FC = () => {
  const theme = useAppTheme();
  const navigation = useNavigation<NewReimbursementScreenNavigationProp>();
  const snackbar = useSnackbar();
  const [types, setTypes] = useState<ReimbursementType[]>([]);
  const [details, setDetails] = useState<ReimbursementDetail[]>([
    { id: '1', typeId: '', typeName: '', amount: '', note: '' },
  ]);
  const [files, setFiles] = useState<Asset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [selectedDetailId, setSelectedDetailId] = useState<string>('');

  const getReimbursementTypesUseCase = diContainer.resolve<GetReimbursementTypesUseCase>(
    'GetReimbursementTypesUseCase'
  );
  const createReimbursementUseCase = diContainer.resolve<CreateReimbursementUseCase>(
    'CreateReimbursementUseCase'
  );

  useEffect(() => {
    loadTypes();
  }, []);

  const loadTypes = async () => {
    try {
      logger.info('NewReimbursementScreen: Loading reimbursement types');
      const result = await getReimbursementTypesUseCase.execute(true);
      setTypes(result);
      logger.info('NewReimbursementScreen: Types loaded', result);
    } catch (error) {
      logger.error('NewReimbursementScreen: Error loading types', error);
      snackbar.showError('Failed to load reimbursement types');
    } finally {
      setIsLoading(false);
    }
  };

  const addDetail = () => {
    const newId = (details.length + 1).toString();
    setDetails([...details, { id: newId, typeId: '', typeName: '', amount: '', note: '' }]);
  };

  const removeDetail = (id: string) => {
    if (details.length === 1) {
      snackbar.showWarning('At least one detail is required');
      return;
    }
    setDetails(details.filter(detail => detail.id !== id));
  };

  const updateDetail = (id: string, field: keyof ReimbursementDetail, value: string) => {
    setDetails(details.map(detail => 
      detail.id === id ? { ...detail, [field]: value } : detail
    ));
  };

  const selectType = (detailId: string) => {
    setSelectedDetailId(detailId);
    setShowTypeModal(true);
  };

  const handleTypeSelect = (type: ReimbursementType) => {
    setDetails(details.map(detail => 
      detail.id === selectedDetailId 
        ? { ...detail, typeId: type.id || '', typeName: type.name }
        : detail
    ));
    setShowTypeModal(false);
  };

  const requestCameraPermission = async (): Promise<boolean> => {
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
          }
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          snackbar.showWarning('Camera permission is required. Please enable it in Settings.');
          return false;
        }
        return true;
      } catch (err) {
        logger.error('NewReimbursementScreen: Error requesting camera permission', err);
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
      (response) => {
        if (response.didCancel) {
          logger.info('NewReimbursementScreen: User cancelled camera');
        } else if (response.errorCode) {
          logger.error('NewReimbursementScreen: Camera error', response.errorMessage);
          snackbar.showError('Failed to take photo');
        } else if (response.assets && response.assets.length > 0) {
          setFiles([...files, ...response.assets]);
          logger.info('NewReimbursementScreen: Photo taken');
        }
      }
    );
  };

  const handleChooseFromGallery = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        selectionLimit: 10,
      },
      (response) => {
        if (response.didCancel) {
          logger.info('NewReimbursementScreen: User cancelled gallery');
        } else if (response.errorCode) {
          logger.error('NewReimbursementScreen: Gallery error', response.errorMessage);
          snackbar.showError('Failed to choose photos');
        } else if (response.assets && response.assets.length > 0) {
          setFiles([...files, ...response.assets]);
          logger.info('NewReimbursementScreen: Photos selected', response.assets.length);
        }
      }
    );
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const validateForm = (): boolean => {
    logger.info('NewReimbursementScreen: Validating form', { detailsCount: details.length, filesCount: files.length });
    
    for (const detail of details) {
      if (!detail.typeId) {
        snackbar.showError(`Please select type for detail: ${detail.typeName || 'Not selected'}`);
        return false;
      }
      if (!detail.amount || parseFloat(detail.amount) <= 0) {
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
      logger.info('NewReimbursementScreen: Submitting reimbursement');

      const detailsData = details.map(detail => ({
        reimbursesTypeId: detail.typeId,
        reimbursesAmount: parseFloat(detail.amount),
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
      logger.error('NewReimbursementScreen: Error creating reimbursement', error);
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
      onRequestClose={() => setShowTypeModal(false)}
    >
      <View style={styles(theme).modalOverlay}>
        <View style={styles(theme).modalContent}>
          <View style={styles(theme).modalHeader}>
            <Text style={styles(theme).modalTitle}>Select Type</Text>
            <TouchableOpacity onPress={() => setShowTypeModal(false)}>
              <Icon name="close" size={24} color={theme.textMain} />
            </TouchableOpacity>
          </View>
          <ScrollView style={styles(theme).modalList}>
            {types.map(type => (
              <TouchableOpacity
                key={type.id}
                style={styles(theme).modalItem}
                onPress={() => handleTypeSelect(type)}
              >
                <Text style={styles(theme).modalItemText}>{type.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles(theme).container}>
        <StatusBar barStyle="dark-content" backgroundColor={theme.white} />
        
        {/* Header */}
        <View style={styles(theme).header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles(theme).backButton}>
            <Icon name="arrow-left" size={24} color={theme.textMain} />
          </TouchableOpacity>
          <Text style={styles(theme).headerTitle}>New Reimbursement</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles(theme).centerContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={styles(theme).loadingText}>Loading...</Text>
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
        <Text style={styles(theme).headerTitle}>New Reimbursement</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles(theme).content}>
        {/* Details Section */}
        <View style={styles(theme).section}>
          <View style={styles(theme).sectionHeader}>
            <Text style={styles(theme).sectionTitle}>Reimbursement Details</Text>
            <TouchableOpacity onPress={addDetail} style={styles(theme).addButton}>
              <Icon name="plus" size={20} color={theme.primaryBlue} />
              <Text style={styles(theme).addButtonText}>Add</Text>
            </TouchableOpacity>
          </View>

          {details.map((detail, index) => (
            <View key={detail.id} style={styles(theme).detailCard}>
              <View style={styles(theme).detailHeader}>
                <Text style={styles(theme).detailNumber}>Detail {index + 1}</Text>
                {details.length > 1 && (
                  <TouchableOpacity onPress={() => removeDetail(detail.id)}>
                    <Icon name="trash-can-outline" size={20} color={theme.error} />
                  </TouchableOpacity>
                )}
              </View>

              {/* Type Selection */}
              <TouchableOpacity
                style={styles(theme).typeSelector}
                onPress={() => selectType(detail.id)}
              >
                <Text style={styles(theme).label}>
                  Type <Text style={styles(theme).required}>*</Text>
                </Text>
                <View style={styles(theme).typeSelectorContent}>
                  <Text style={detail.typeName ? styles(theme).typeText : styles(theme).typePlaceholder}>
                    {detail.typeName || 'Select type'}
                  </Text>
                  <Icon name="chevron-down" size={20} color={theme.textSecondary} />
                </View>
              </TouchableOpacity>

              {/* Amount Input */}
              <View style={styles(theme).inputGroup}>
                <Text style={styles(theme).label}>
                  Amount <Text style={styles(theme).required}>*</Text>
                </Text>
                <TextInput
                  style={styles(theme).input}
                  placeholder="Enter amount"
                  placeholderTextColor={theme.textMuted}
                  value={detail.amount}
                  onChangeText={(text) => updateDetail(detail.id, 'amount', text)}
                  keyboardType="numeric"
                />
              </View>

              {/* Note Input */}
              <View style={styles(theme).inputGroup}>
                <Text style={styles(theme).label}>
                  Note <Text style={styles(theme).required}>*</Text>
                </Text>
                <TextInput
                  style={[styles(theme).input, styles(theme).textArea]}
                  placeholder="Enter note"
                  placeholderTextColor={theme.textMuted}
                  value={detail.note}
                  onChangeText={(text) => updateDetail(detail.id, 'note', text)}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>
            </View>
          ))}
        </View>

        {/* Files Section */}
        <View style={styles(theme).section}>
          <Text style={styles(theme).sectionTitle}>Receipts *</Text>
          
          <View style={styles(theme).imageActions}>
            <TouchableOpacity
              style={styles(theme).imageButton}
              onPress={handleTakePhoto}
            >
              <Icon name="camera" size={24} color={theme.primaryBlue} />
              <Text style={styles(theme).imageButtonText}>Camera</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles(theme).imageButton}
              onPress={handleChooseFromGallery}
            >
              <Icon name="image" size={24} color={theme.primaryBlue} />
              <Text style={styles(theme).imageButtonText}>Gallery</Text>
            </TouchableOpacity>
          </View>

          {files.length > 0 && (
            <View style={styles(theme).imagesGrid}>
              {files.map((file, index) => (
                <View key={index} style={styles(theme).imageContainer}>
                  <Image 
                    source={{ uri: file.uri }} 
                    style={styles(theme).imagePreview}
                  />
                  <TouchableOpacity
                    style={styles(theme).removeImageButton}
                    onPress={() => removeFile(index)}
                  >
                    <Icon name="close-circle" size={24} color={theme.error} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles(theme).submitButton, isSubmitting && styles(theme).submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color={theme.white} />
          ) : (
            <Text style={styles(theme).submitButtonText}>Submit Reimbursement</Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      {renderTypeModal()}
      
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
    color: '#FF0000',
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

export default NewReimbursementScreen;

