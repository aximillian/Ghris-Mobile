import React, {useState, useEffect, useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Modal,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';
import ConfirmModal from '../../components/common/ConfirmModal';
import {useDialog} from '../../hooks/useDialog';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAppTheme} from '../../theme/useAppTheme';
import {SPACING} from '../../theme/spacing';
import {TYPOGRAPHY} from '../../theme/typography';
import {diContainer} from '../../../di/container';

const FeedbackScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const {dialogProps, show} = useDialog();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [projects, setProjects] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showAssessmentTypeDropdown, setShowAssessmentTypeDropdown] =
    useState(false);

  // Form fields
  const [assessmentType, setAssessmentType] = useState('assessment');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [assessmentPeriod, setAssessmentPeriod] = useState('');

  const getTeamMembersUseCase = useMemo(
    () => diContainer.get('GetTeamMembersUseCase'),
    [],
  );
  const createAssessmentUseCase = useMemo(
    () => diContainer.get('CreateAssessmentUseCase'),
    [],
  );

  useEffect(() => {
    loadTeamMembers();
  }, []);

  const loadTeamMembers = async () => {
    try {
      setLoading(true);
      const data = await getTeamMembersUseCase.execute();

      // Convert object to array for easier rendering
      const projectsArray = Object.entries(data).map(
        ([projectId, projectData]) => ({
          projectId,
          projectName: projectData.ProjectName,
          members: projectData.Members,
        }),
      );

      setProjects(projectsArray);
    } catch (error) {
      show({type: 'info', variant: 'error', title: 'Failed to Load', message: error.message || 'Failed to load team member data'});
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadTeamMembers();
    setRefreshing(false);
  };

  const openAssessmentModal = (member, projectId) => {
    setSelectedMember(member);
    setSelectedProjectId(projectId);
    setAssessmentType('assessment');
    setShowAssessmentTypeDropdown(false);
    setTitle('');
    setNotes('');
    setAssessmentPeriod('');
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedMember(null);
    setSelectedProjectId('');
    setAssessmentType('assessment');
    setShowAssessmentTypeDropdown(false);
    setTitle('');
    setNotes('');
    setAssessmentPeriod('');
  };

  const handleSubmitAssessment = async () => {
    if (!selectedMember || !selectedProjectId) return;

    if (!title.trim() || !notes.trim() || !assessmentPeriod.trim()) {
      show({type: 'info', variant: 'warning', title: 'Required', message: 'Please complete all required fields.'});
      return;
    }

    try {
      setSubmitting(true);
      await createAssessmentUseCase.execute({
        userId: selectedMember.UserId,
        projectId: selectedProjectId,
        assessmentType: assessmentType,
        assessmentPeriod: assessmentPeriod.trim(),
        title: title.trim(),
        notes: notes.trim(),
      });

      closeModal();
      show({type: 'info', variant: 'success', title: 'Success', message: 'Assessment submitted successfully.'});
    } catch (error) {
      show({type: 'info', variant: 'error', title: 'Failed', message: error.message || 'Failed to submit assessment'});
    } finally {
      setSubmitting(false);
    }
  };

  const renderMemberCard = (member, projectId) => (
    <View key={member.UserId} style={s.memberCard}>
      <View style={s.memberInfo}>
        <View style={s.avatarContainer}>
          <Icon name="account-circle" size={48} color={theme.primaryBlue} />
        </View>
        <View style={s.memberDetails}>
          <Text style={s.memberName}>{member.UserName}</Text>
          <Text style={s.memberEmail}>{member.UserEmail}</Text>
        </View>
      </View>
      <TouchableOpacity
        style={s.assessButton}
        onPress={() => openAssessmentModal(member, projectId)}>
        <Icon name="clipboard-text" size={20} color={theme.white} />
        <Text style={s.assessButtonText}>Assess</Text>
      </TouchableOpacity>
    </View>
  );

  const renderProjectSection = ({item}) => (
    <View style={s.projectSection}>
      <View style={s.projectHeader}>
        <Icon name="folder-outline" size={24} color={theme.primaryBlue} />
        <Text style={s.projectTitle}>{item.projectName}</Text>
      </View>
      <View style={s.membersContainer}>
        {item.members.map(member => renderMemberCard(member, item.projectId))}
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={s.container}>
        <StatusBar
          barStyle={theme.isDark ? 'light-content' : 'dark-content'}
          backgroundColor={theme.white}
        />

        {/* Header */}
        <View style={s.header}>
          <View style={s.backButton} />
          <Text style={s.headerTitle}>Feedback</Text>
          <View style={s.backButton} />
        </View>

        <View style={s.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={s.loadingText}>Loading team members...</Text>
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
        <View style={s.backButton} />
        <Text style={s.headerTitle}>Feedback</Text>
        <View style={s.backButton} />
      </View>

      {projects.length === 0 ? (
        <View style={s.emptyContainer}>
          <Icon
            name="account-group-outline"
            size={80}
            color={theme.textMuted}
          />

          <Text style={s.emptyText}>No team members found</Text>
          <Text style={s.emptySubText}>
            Team members will appear here when assigned to projects
          </Text>
        </View>
      ) : (
        <FlatList
          data={projects}
          renderItem={renderProjectSection}
          keyExtractor={item => item.projectId}
          contentContainerStyle={s.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[theme.primaryBlue]}
              tintColor={theme.primaryBlue}
            />
          }
        />
      )}

      {/* Assessment Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={closeModal}>
        <KeyboardAvoidingView
          style={s.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={s.modalContent}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Create Feedback</Text>
              <TouchableOpacity onPress={closeModal}>
                <Icon name="close" size={24} color={theme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {selectedMember && (
                <View style={s.selectedMemberInfo}>
                  <Icon
                    name="account-circle"
                    size={40}
                    color={theme.primaryBlue}
                  />

                  <View style={{marginLeft: SPACING.md}}>
                    <Text style={s.selectedMemberName}>
                      {selectedMember.UserName}
                    </Text>
                    <Text style={s.selectedMemberEmail}>
                      {selectedMember.UserEmail}
                    </Text>
                  </View>
                </View>
              )}

              <View style={s.inputContainer}>
                <Text style={s.label}>
                  Assessment Type <Text style={s.required}>*</Text>
                </Text>
                <View style={s.dropdownContainer}>
                  <TouchableOpacity
                    style={s.dropdown}
                    onPress={() =>
                      setShowAssessmentTypeDropdown(!showAssessmentTypeDropdown)
                    }
                    disabled={submitting}>
                    <Text style={s.dropdownText}>
                      {assessmentType === 'complaint'
                        ? 'Complaint'
                        : assessmentType === 'assessment'
                          ? 'Assessment'
                          : 'Suggestion'}
                    </Text>
                    <Icon
                      name={
                        showAssessmentTypeDropdown
                          ? 'chevron-up'
                          : 'chevron-down'
                      }
                      size={20}
                      color={theme.textMuted}
                    />
                  </TouchableOpacity>

                  {showAssessmentTypeDropdown && (
                    <View style={s.dropdownList}>
                      <TouchableOpacity
                        style={[
                          s.dropdownItem,
                          assessmentType === 'complaint' &&
                            s.dropdownItemSelected,
                        ]}
                        onPress={() => {
                          setAssessmentType('complaint');
                          setShowAssessmentTypeDropdown(false);
                        }}>
                        <Text
                          style={[
                            s.dropdownItemText,
                            assessmentType === 'complaint' &&
                              s.dropdownItemTextSelected,
                          ]}>
                          Complaint
                        </Text>
                        {assessmentType === 'complaint' && (
                          <Icon
                            name="check"
                            size={20}
                            color={theme.primaryBlue}
                          />
                        )}
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[
                          s.dropdownItem,
                          assessmentType === 'assessment' &&
                            s.dropdownItemSelected,
                        ]}
                        onPress={() => {
                          setAssessmentType('assessment');
                          setShowAssessmentTypeDropdown(false);
                        }}>
                        <Text
                          style={[
                            s.dropdownItemText,
                            assessmentType === 'assessment' &&
                              s.dropdownItemTextSelected,
                          ]}>
                          Assessment
                        </Text>
                        {assessmentType === 'assessment' && (
                          <Icon
                            name="check"
                            size={20}
                            color={theme.primaryBlue}
                          />
                        )}
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[
                          s.dropdownItem,
                          assessmentType === 'suggestion' &&
                            s.dropdownItemSelected,
                        ]}
                        onPress={() => {
                          setAssessmentType('suggestion');
                          setShowAssessmentTypeDropdown(false);
                        }}>
                        <Text
                          style={[
                            s.dropdownItemText,
                            assessmentType === 'suggestion' &&
                              s.dropdownItemTextSelected,
                          ]}>
                          Suggestion
                        </Text>
                        {assessmentType === 'suggestion' && (
                          <Icon
                            name="check"
                            size={20}
                            color={theme.primaryBlue}
                          />
                        )}
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              </View>

              <View style={s.inputContainer}>
                <Text style={s.label}>
                  Title <Text style={s.required}>*</Text>
                </Text>
                <TextInput
                  style={s.input}
                  placeholder="e.g., Monthly Performance Review"
                  placeholderTextColor={theme.textMuted}
                  value={title}
                  onChangeText={setTitle}
                  editable={!submitting}
                />
              </View>

              <View style={s.inputContainer}>
                <Text style={s.label}>
                  Assessment Period{' '}
                  <Text style={s.required}>*</Text>
                </Text>
                <TextInput
                  style={s.input}
                  placeholder="e.g., Desember 2025"
                  placeholderTextColor={theme.textMuted}
                  value={assessmentPeriod}
                  onChangeText={setAssessmentPeriod}
                  editable={!submitting}
                />
              </View>

              <View style={s.inputContainer}>
                <Text style={s.label}>
                  Notes <Text style={s.required}>*</Text>
                </Text>
                <TextInput
                  style={[s.input, s.textArea]}
                  placeholder="Enter your assessment notes..."
                  placeholderTextColor={theme.textMuted}
                  value={notes}
                  onChangeText={setNotes}
                  multiline
                  numberOfLines={6}
                  textAlignVertical="top"
                  editable={!submitting}
                />
              </View>

              <View style={s.modalActions}>
                <TouchableOpacity
                  style={[
                    s.modalButton,
                    s.cancelButton,
                  ]}
                  onPress={closeModal}
                  disabled={submitting}>
                  <Text style={s.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    s.modalButton,
                    s.submitButton,
                    submitting && s.submitButtonDisabled,
                  ]}
                  onPress={handleSubmitAssessment}
                  disabled={submitting}>
                  {submitting ? (
                    <ActivityIndicator size="small" color={theme.white} />
                  ) : (
                    <Text style={s.submitButtonText}>Submit</Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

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
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.md,
      backgroundColor: theme.backgroundCard,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    backButton: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitle: {
      ...TYPOGRAPHY.h2,
      fontSize: 20,
      fontWeight: '700',
      color: theme.text,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    loadingText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      marginTop: SPACING.md,
    },
    listContent: {
      padding: SPACING.md,
    },
    projectSection: {
      marginBottom: SPACING.lg,
      backgroundColor: theme.backgroundCard,
      borderRadius: 12,
      padding: SPACING.md,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    projectHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: SPACING.md,
      paddingBottom: SPACING.sm,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    projectTitle: {
      ...TYPOGRAPHY.h4,
      color: theme.text,
      fontWeight: '600',
      marginLeft: SPACING.sm,
      flex: 1,
    },
    membersContainer: {
      gap: SPACING.sm,
    },
    memberCard: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: SPACING.md,
      backgroundColor: theme.backgroundSecondary,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme.border,
    },
    memberInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    avatarContainer: {
      marginRight: SPACING.md,
    },
    memberDetails: {
      flex: 1,
    },
    memberName: {
      ...TYPOGRAPHY.body,
      color: theme.text,
      fontWeight: '600',
      marginBottom: 4,
    },
    memberEmail: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
    },
    assessButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.primaryBlue,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.sm,
      borderRadius: 8,
      gap: 6,
    },
    assessButtonText: {
      ...TYPOGRAPHY.caption,
      color: theme.white,
      fontWeight: '600',
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: SPACING.xl,
    },
    emptyText: {
      ...TYPOGRAPHY.h3,
      color: theme.text,
      marginTop: SPACING.lg,
      textAlign: 'center',
    },
    emptySubText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      marginTop: SPACING.sm,
      textAlign: 'center',
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: theme.backgroundCard,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      padding: SPACING.lg,
      maxHeight: '90%',
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: SPACING.lg,
    },
    modalTitle: {
      ...TYPOGRAPHY.h3,
      color: theme.text,
      fontWeight: '600',
    },
    selectedMemberInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: SPACING.md,
      backgroundColor: theme.backgroundSecondary,
      borderRadius: 12,
      marginBottom: SPACING.lg,
    },
    selectedMemberName: {
      ...TYPOGRAPHY.body,
      color: theme.text,
      fontWeight: '600',
    },
    selectedMemberEmail: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
      marginTop: 4,
    },
    inputContainer: {
      marginBottom: SPACING.md,
    },
    label: {
      ...TYPOGRAPHY.body,
      color: theme.text,
      fontWeight: '600',
      marginBottom: SPACING.sm,
    },
    required: {
      color: '#FF0000',
      fontWeight: 'bold',
    },
    input: {
      ...TYPOGRAPHY.body,
      backgroundColor: theme.backgroundSecondary,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 8,
      padding: SPACING.md,
      color: theme.text,
    },
    dropdownContainer: {
      width: '100%',
    },
    dropdown: {
      ...TYPOGRAPHY.body,
      backgroundColor: theme.backgroundSecondary,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 8,
      padding: SPACING.md,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    dropdownText: {
      ...TYPOGRAPHY.body,
      color: theme.text,
    },
    dropdownList: {
      backgroundColor: theme.backgroundSecondary,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 8,
      marginTop: SPACING.xs,
      overflow: 'hidden',
    },
    dropdownItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: SPACING.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    dropdownItemSelected: {
      backgroundColor: theme.primaryBlue + '10',
    },
    dropdownItemText: {
      ...TYPOGRAPHY.body,
      color: theme.text,
    },
    dropdownItemTextSelected: {
      color: theme.primaryBlue,
      fontWeight: '600',
    },
    textArea: {
      height: 120,
      textAlignVertical: 'top',
    },
    modalActions: {
      flexDirection: 'row',
      gap: SPACING.md,
      marginTop: SPACING.lg,
    },
    modalButton: {
      flex: 1,
      paddingVertical: SPACING.md,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cancelButton: {
      backgroundColor: theme.backgroundSecondary,
      borderWidth: 1,
      borderColor: theme.border,
    },
    cancelButtonText: {
      ...TYPOGRAPHY.body,
      color: theme.text,
      fontWeight: '600',
    },
    submitButton: {
      backgroundColor: theme.primaryBlue,
    },
    submitButtonDisabled: {
      opacity: 0.6,
    },
    submitButtonText: {
      ...TYPOGRAPHY.body,
      color: theme.white,
      fontWeight: '600',
    },
  });

export default FeedbackScreen;
