import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
  useColorScheme,
  Modal,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAppTheme } from '../../theme/useAppTheme';
import { SPACING } from '../../theme/spacing';
import { TYPOGRAPHY } from '../../theme/typography';
import { diContainer } from '../../../di/container';
import { GetTeamMembersUseCase } from '../../../core/usecases/feedback/GetTeamMembersUseCase';
import { CreateAssessmentUseCase } from '../../../core/usecases/feedback/CreateAssessmentUseCase';
import { TeamMember, TeamMembersByProject, ProjectWithMembers } from '../../../core/entities/Feedback';
import Button from '../../components/common/Button';

interface ProjectData {
  projectId: string;
  projectName: string;
  members: TeamMember[];
}

const FeedbackScreen: React.FC = () => {
  const theme = useAppTheme();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  // Form fields
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');

  const getTeamMembersUseCase = diContainer.get<GetTeamMembersUseCase>('GetTeamMembersUseCase');
  const createAssessmentUseCase = diContainer.get<CreateAssessmentUseCase>('CreateAssessmentUseCase');

  useEffect(() => {
    loadTeamMembers();
  }, []);

  const loadTeamMembers = async () => {
    try {
      setLoading(true);
      const data: TeamMembersByProject = await getTeamMembersUseCase.execute();
      
      // Convert object to array for easier rendering
      const projectsArray: ProjectData[] = Object.entries(data).map(([projectId, projectData]) => ({
        projectId,
        projectName: projectData.ProjectName,
        members: projectData.Members,
      }));

      setProjects(projectsArray);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load team members');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadTeamMembers();
    setRefreshing(false);
  };

  const openAssessmentModal = (member: TeamMember, projectId: string) => {
    setSelectedMember(member);
    setSelectedProjectId(projectId);
    setTitle('');
    setNotes('');
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedMember(null);
    setSelectedProjectId('');
    setTitle('');
    setNotes('');
  };

  const handleSubmitAssessment = async () => {
    if (!selectedMember || !selectedProjectId) return;

    if (!title.trim() || !notes.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      setSubmitting(true);
      await createAssessmentUseCase.execute({
        userId: selectedMember.UserId,
        projectId: selectedProjectId,
        assessmentType: 'assessment',
        title: title.trim(),
        notes: notes.trim(),
      });

      Alert.alert('Success', 'Assessment submitted successfully');
      closeModal();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to submit assessment');
    } finally {
      setSubmitting(false);
    }
  };

  const renderMemberCard = (member: TeamMember, projectId: string) => (
    <View key={member.UserId} style={styles(theme).memberCard}>
      <View style={styles(theme).memberInfo}>
        <View style={styles(theme).avatarContainer}>
          <Icon name="account-circle" size={48} color={theme.primaryBlue} />
        </View>
        <View style={styles(theme).memberDetails}>
          <Text style={styles(theme).memberName}>{member.UserName}</Text>
          <Text style={styles(theme).memberEmail}>{member.UserEmail}</Text>
        </View>
      </View>
      <TouchableOpacity
        style={styles(theme).assessButton}
        onPress={() => openAssessmentModal(member, projectId)}
      >
        <Icon name="clipboard-text" size={20} color={theme.white} />
        <Text style={styles(theme).assessButtonText}>Assess</Text>
      </TouchableOpacity>
    </View>
  );

  const renderProjectSection = ({ item }: { item: ProjectData }) => (
    <View style={styles(theme).projectSection}>
      <View style={styles(theme).projectHeader}>
        <Icon name="folder-outline" size={24} color={theme.primaryBlue} />
        <Text style={styles(theme).projectTitle}>{item.projectName}</Text>
      </View>
      <View style={styles(theme).membersContainer}>
        {item.members.map((member) => renderMemberCard(member, item.projectId))}
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles(theme).container}>
        <StatusBar barStyle="dark-content" backgroundColor={theme.white} />
        
        {/* Header */}
        <View style={styles(theme).header}>
          <View style={styles(theme).backButton} />
          <Text style={styles(theme).headerTitle}>Feedback</Text>
          <View style={styles(theme).backButton} />
        </View>
        
        <View style={styles(theme).loadingContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={styles(theme).loadingText}>Loading team members...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles(theme).container}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.white} />
      
      {/* Header */}
      <View style={styles(theme).header}>
        <View style={styles(theme).backButton} />
        <Text style={styles(theme).headerTitle}>Feedback</Text>
        <View style={styles(theme).backButton} />
      </View>

      {projects.length === 0 ? (
        <View style={styles(theme).emptyContainer}>
          <Icon name="account-group-outline" size={80} color={theme.textMuted} />
          <Text style={styles(theme).emptyText}>No team members found</Text>
          <Text style={styles(theme).emptySubText}>
            Team members will appear here when assigned to projects
          </Text>
        </View>
      ) : (
        <FlatList
          data={projects}
          renderItem={renderProjectSection}
          keyExtractor={(item) => item.projectId}
          contentContainerStyle={styles(theme).listContent}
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
        onRequestClose={closeModal}
      >
        <KeyboardAvoidingView
          style={styles(theme).modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles(theme).modalContent}>
            <View style={styles(theme).modalHeader}>
              <Text style={styles(theme).modalTitle}>Create Assessment</Text>
              <TouchableOpacity onPress={closeModal}>
                <Icon name="close" size={24} color={theme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {selectedMember && (
                <View style={styles(theme).selectedMemberInfo}>
                  <Icon name="account-circle" size={40} color={theme.primaryBlue} />
                  <View style={{ marginLeft: SPACING.md }}>
                    <Text style={styles(theme).selectedMemberName}>
                      {selectedMember.UserName}
                    </Text>
                    <Text style={styles(theme).selectedMemberEmail}>
                      {selectedMember.UserEmail}
                    </Text>
                  </View>
                </View>
              )}

              <View style={styles(theme).inputContainer}>
                <Text style={styles(theme).label}>
                  Title <Text style={styles(theme).required}>*</Text>
                </Text>
                <TextInput
                  style={styles(theme).input}
                  placeholder="e.g., Monthly Performance Review"
                  placeholderTextColor={theme.textMuted}
                  value={title}
                  onChangeText={setTitle}
                  editable={!submitting}
                />
              </View>

              <View style={styles(theme).inputContainer}>
                <Text style={styles(theme).label}>
                  Notes <Text style={styles(theme).required}>*</Text>
                </Text>
                <TextInput
                  style={[styles(theme).input, styles(theme).textArea]}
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

              <View style={styles(theme).modalActions}>
                <TouchableOpacity
                  style={[styles(theme).modalButton, styles(theme).cancelButton]}
                  onPress={closeModal}
                  disabled={submitting}
                >
                  <Text style={styles(theme).cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles(theme).modalButton,
                    styles(theme).submitButton,
                    submitting && styles(theme).submitButtonDisabled,
                  ]}
                  onPress={handleSubmitAssessment}
                  disabled={submitting}
                >
                  {submitting ? (
                    <ActivityIndicator size="small" color={theme.white} />
                  ) : (
                    <Text style={styles(theme).submitButtonText}>Submit</Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = (theme: ColorScheme) =>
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
      shadowOffset: { width: 0, height: 2 },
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

