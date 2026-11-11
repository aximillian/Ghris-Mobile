import React, {useState, useEffect, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from "react-native";
import AppModal from "../../components/common/AppModal";
import Screen from "../../components/common/Screen";
import ConfirmModal from "../../components/common/ConfirmModal";
import {useDialog} from "../../hooks/useDialog";
import {useNavigation} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Avatar from "../../components/common/Avatar";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, SHADOWS, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {diContainer} from "../../../di/container";

import {surface} from "../../theme/commonStyles";
import {
  QUALITY_ITEMS,
  RESPONSIVENESS_ITEMS,
  SOFT_SKILL_ITEMS,
  RECOMMENDATION_OPTIONS,
} from "./assessmentRubric";

const EMPTY_SCORES = {
  scoreTargetSuitability: 0,
  scoreReliability: 0,
  scoreDocumentationQuality: 0,
  scoreResponseSpeed: 0,
  scoreDeadlineAccuracy: 0,
  scoreEmergencyHandling: 0,
  scoreCommunicationClarity: 0,
  scoreInitiative: 0,
  scoreAttitudeEthics: 0,
};

const FeedbackScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const {dialogProps, show} = useDialog();
  const navigation = useNavigation();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [projects, setProjects] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Form fields
  const [scores, setScores] = useState(EMPTY_SCORES);
  const [recommendation, setRecommendation] = useState("");
  const [mainStrengths, setMainStrengths] = useState("");
  const [improvementAreas, setImprovementAreas] = useState("");

  const getTeamMembersUseCase = useMemo(
    () => diContainer.get("GetTeamMembersUseCase"),
    [],
  );
  const createAssessmentUseCase = useMemo(
    () => diContainer.get("CreateAssessmentUseCase"),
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
      show({
        type: "info",
        variant: "error",
        title: "Failed to Load",
        message: error.message || "Failed to load team member data",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadTeamMembers();
    setRefreshing(false);
  };

  const resetFormFields = () => {
    setScores(EMPTY_SCORES);
    setRecommendation("");
    setMainStrengths("");
    setImprovementAreas("");
  };

  const openAssessmentModal = (member, projectId) => {
    setSelectedMember(member);
    setSelectedProjectId(projectId);
    resetFormFields();
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedMember(null);
    setSelectedProjectId("");
    resetFormFields();
  };

  const formatDateForDisplay = date => {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const handleSubmitAssessment = async () => {
    if (!selectedMember || !selectedProjectId) return;

    const allScored = Object.values(scores).every(
      value => value >= 1 && value <= 5,
    );
    if (!allScored) {
      show({
        type: "info",
        variant: "warning",
        title: "Required",
        message: "Please rate all criteria (1-5).",
      });
      return;
    }
    if (!recommendation) {
      show({
        type: "info",
        variant: "warning",
        title: "Required",
        message: "Please select a recommendation.",
      });
      return;
    }
    if (!mainStrengths.trim() || !improvementAreas.trim()) {
      show({
        type: "info",
        variant: "warning",
        title: "Required",
        message: "Please fill in main strengths and improvement areas.",
      });
      return;
    }

    try {
      setSubmitting(true);
      await createAssessmentUseCase.execute({
        userId: selectedMember.UserId,
        projectId: selectedProjectId,
        ...scores,
        recommendation,
        mainStrengths: mainStrengths.trim(),
        improvementAreas: improvementAreas.trim(),
      });

      closeModal();
      show({
        type: "info",
        variant: "success",
        title: "Success",
        message: "Assessment submitted successfully.",
      });
    } catch (error) {
      show({
        type: "info",
        variant: "error",
        title: "Failed",
        message: error.message || "Failed to submit assessment",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const renderScoreItem = item => (
    <View key={item.key} style={s.scoreItem}>
      <Text style={s.scoreItemLabel}>{item.label}</Text>
      <Text style={s.scoreItemDesc}>{item.desc}</Text>
      <View style={s.scoreOptions}>
        {[1, 2, 3, 4, 5].map(value => (
          <TouchableOpacity
            key={value}
            style={[
              s.scoreOption,
              scores[item.key] === value && s.scoreOptionSelected,
            ]}
            onPress={() => setScores(prev => ({...prev, [item.key]: value}))}
            disabled={submitting}>
            <Text
              style={[
                s.scoreOptionText,
                scores[item.key] === value && s.scoreOptionTextSelected,
              ]}>
              {value}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderScoreCategory = (categoryTitle, items) => (
    <View style={s.scoreCategory}>
      <Text style={s.scoreCategoryTitle}>{categoryTitle}</Text>
      {items.map(renderScoreItem)}
    </View>
  );

  const renderMemberCard = (member, projectId) => (
    <View key={member.UserId} style={s.memberCard}>
      <View style={s.memberInfo}>
        <Avatar name={member.UserName} size={44} style={s.avatarContainer} />
        <View style={s.memberDetails}>
          <Text style={s.memberName}>{member.UserName}</Text>
          <Text style={s.memberEmail}>{member.UserEmail}</Text>
          {/* Kontrak berakhir <= 30 hari & belum dinilai: HR butuh rekomendasi (§3.2). */}
          {member.AssessmentRequested && (
            <View style={s.requestBadge}>
              <Icon
                name="clock-alert-outline"
                size={14}
                color={theme.warning}
              />
              <Text style={s.requestBadgeText}>
                Assessment requested · contract ends{" "}
                {new Date(`${member.ContractEnd}T00:00:00`).toLocaleDateString(
                  "en-GB",
                  {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  },
                )}
              </Text>
            </View>
          )}
        </View>
      </View>
      <TouchableOpacity
        style={s.assessButton}
        onPress={() => openAssessmentModal(member, projectId)}>
        <Icon name="clipboard-text" size={20} color={theme.onPrimary} />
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
      <Screen style={s.container}>
        <StatusBar
          barStyle={theme.isDark ? "light-content" : "dark-content"}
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
      </Screen>
    );
  }

  return (
    <Screen style={s.container}>
      <StatusBar
        barStyle={theme.isDark ? "light-content" : "dark-content"}
        backgroundColor={theme.white}
      />

      {/* Header; tombol kanan membuka penilaian yang pernah dikirim */}
      <View style={s.header}>
        <View style={s.backButton} />
        <Text style={s.headerTitle}>Feedback</Text>
        <TouchableOpacity
          style={s.backButton}
          onPress={() => navigation.navigate("MyAssessments")}
          accessibilityLabel="My assessments">
          <Icon name="history" size={24} color={theme.textMain} />
        </TouchableOpacity>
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
      <AppModal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={closeModal}>
        <KeyboardAvoidingView
          style={s.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : "height"}>
          <View style={s.modalContent}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Employee Assessment</Text>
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
                <Text style={s.label}>Periode Penilaian</Text>
                <View style={s.dropdown}>
                  <Text style={s.dropdownText}>
                    {selectedMember?.NextPeriodStart
                      ? `${formatDateForDisplay(
                          new Date(selectedMember.NextPeriodStart),
                        )} s/d hari ini`
                      : "... s/d hari ini"}
                  </Text>
                  <Icon name="calendar" size={20} color={theme.textMuted} />
                </View>
                <Text style={s.periodHint}>
                  Otomatis lanjut dari penilaian terakhir (atau tanggal
                  bergabung kalau ini penilaian pertama).
                </Text>
              </View>

              {renderScoreCategory("Quality", QUALITY_ITEMS)}
              {renderScoreCategory("Responsiveness", RESPONSIVENESS_ITEMS)}
              {renderScoreCategory("Soft Skills", SOFT_SKILL_ITEMS)}

              <View style={s.inputContainer}>
                <Text style={s.label}>
                  Rekomendasi <Text style={s.required}>*</Text>
                </Text>
                <View style={s.recommendationRow}>
                  {RECOMMENDATION_OPTIONS.map(option => (
                    <TouchableOpacity
                      key={option.value}
                      style={[
                        s.recommendationOption,
                        recommendation === option.value &&
                          s.recommendationOptionSelected,
                      ]}
                      onPress={() => setRecommendation(option.value)}
                      disabled={submitting}>
                      <Text
                        style={[
                          s.recommendationOptionText,
                          recommendation === option.value &&
                            s.recommendationOptionTextSelected,
                        ]}>
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={s.inputContainer}>
                <Text style={s.label}>
                  Kelebihan Utama <Text style={s.required}>*</Text>
                </Text>
                <TextInput
                  style={[s.input, s.textArea]}
                  placeholder="Apa hal paling positif dari kinerja mereka selama periode ini?"
                  placeholderTextColor={theme.textMuted}
                  value={mainStrengths}
                  onChangeText={setMainStrengths}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  editable={!submitting}
                />
              </View>

              <View style={s.inputContainer}>
                <Text style={s.label}>
                  Area Perbaikan <Text style={s.required}>*</Text>
                </Text>
                <TextInput
                  style={[s.input, s.textArea]}
                  placeholder="Apa saran atau kritik agar kinerja mereka bisa lebih baik ke depannya?"
                  placeholderTextColor={theme.textMuted}
                  value={improvementAreas}
                  onChangeText={setImprovementAreas}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  editable={!submitting}
                />
              </View>

              <View style={s.modalActions}>
                <TouchableOpacity
                  style={[s.modalButton, s.cancelButton]}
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
                    <ActivityIndicator size="small" color={theme.onPrimary} />
                  ) : (
                    <Text style={s.submitButtonText}>Submit</Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </AppModal>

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
      ...surface.header(theme),
    },
    backButton: {
      ...surface.iconButton(),
    },
    headerTitle: {
      ...surface.headerTitle(theme),
    },
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    loadingText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      marginTop: SPACING.md,
    },
    listContent: {
      ...surface.content(),
      padding: SPACING.md,
    },
    projectSection: {
      marginBottom: SPACING.lg,
      backgroundColor: theme.backgroundCard,
      borderRadius: RADIUS.lg,
      padding: SPACING.md,
      ...SHADOWS.md,
    },
    projectHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: SPACING.md,
      paddingBottom: SPACING.sm,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    projectTitle: {
      ...TYPOGRAPHY.h4,
      color: theme.text,
      fontWeight: "600",
      marginLeft: SPACING.sm,
      flex: 1,
    },
    membersContainer: {
      gap: SPACING.sm,
    },
    memberCard: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      padding: SPACING.md,
      backgroundColor: theme.backgroundSecondary,
      borderRadius: RADIUS.lg,
      borderWidth: 1,
      borderColor: theme.border,
    },
    memberInfo: {
      flexDirection: "row",
      alignItems: "center",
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
      fontWeight: "600",
      marginBottom: 4,
    },
    memberEmail: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
    },
    requestBadge: {
      flexDirection: "row",
      alignItems: "center",
      alignSelf: "flex-start",
      gap: 4,
      marginTop: SPACING.xs,
      paddingHorizontal: SPACING.sm,
      paddingVertical: 2,
      borderRadius: RADIUS.sm,
      backgroundColor: theme.warningLight,
    },
    requestBadgeText: {
      ...TYPOGRAPHY.caption,
      color: theme.warning,
      fontWeight: "600",
    },
    assessButton: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.primaryBlue,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.sm,
      borderRadius: RADIUS.md,
      gap: 6,
    },
    assessButtonText: {
      ...TYPOGRAPHY.caption,
      color: theme.onPrimary,
      fontWeight: "600",
    },
    emptyContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: SPACING.xl,
    },
    emptyText: {
      ...TYPOGRAPHY.h3,
      color: theme.text,
      marginTop: SPACING.lg,
      textAlign: "center",
    },
    emptySubText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      marginTop: SPACING.sm,
      textAlign: "center",
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: theme.overlay,
      justifyContent: "flex-end",
    },
    modalContent: {
      backgroundColor: theme.backgroundCard,
      borderTopLeftRadius: RADIUS.xl,
      borderTopRightRadius: RADIUS.xl,
      padding: SPACING.lg,
      maxHeight: "90%",
    },
    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: SPACING.lg,
    },
    modalTitle: {
      ...TYPOGRAPHY.h3,
      color: theme.text,
      fontWeight: "600",
    },
    selectedMemberInfo: {
      flexDirection: "row",
      alignItems: "center",
      padding: SPACING.md,
      backgroundColor: theme.backgroundSecondary,
      borderRadius: RADIUS.md,
      marginBottom: SPACING.lg,
    },
    selectedMemberName: {
      ...TYPOGRAPHY.body,
      color: theme.text,
      fontWeight: "600",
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
      ...TYPOGRAPHY.subheadline,
      color: theme.textBody,
      marginBottom: SPACING.sm,
    },
    required: {
      color: theme.error,
      fontWeight: "bold",
    },
    input: {
      minHeight: 48,
      ...TYPOGRAPHY.body,
      backgroundColor: theme.white,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: RADIUS.md,
      padding: SPACING.md,
      color: theme.text,
    },
    dropdown: {
      minHeight: 48,
      ...TYPOGRAPHY.body,
      backgroundColor: theme.white,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: RADIUS.md,
      padding: SPACING.md,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    dropdownText: {
      ...TYPOGRAPHY.body,
      color: theme.text,
    },
    periodHint: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
      marginTop: SPACING.xs,
    },
    textArea: {
      height: 120,
      textAlignVertical: "top",
    },
    scoreCategory: {
      marginBottom: SPACING.md,
    },
    scoreCategoryTitle: {
      ...TYPOGRAPHY.body,
      color: theme.textMain,
      fontWeight: "700",
      marginBottom: SPACING.sm,
    },
    scoreItem: {
      backgroundColor: theme.backgroundSecondary,
      borderRadius: RADIUS.md,
      borderWidth: 1,
      borderColor: theme.border,
      padding: SPACING.md,
      marginBottom: SPACING.sm,
    },
    scoreItemLabel: {
      ...TYPOGRAPHY.body,
      color: theme.text,
      fontWeight: "600",
      marginBottom: 4,
    },
    scoreItemDesc: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
      marginBottom: SPACING.sm,
    },
    scoreOptions: {
      flexDirection: "row",
      gap: SPACING.sm,
    },
    scoreOption: {
      flex: 1,
      paddingVertical: SPACING.sm,
      borderRadius: RADIUS.md,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.backgroundCard,
      alignItems: "center",
    },
    scoreOptionSelected: {
      backgroundColor: theme.primaryBlue,
      borderColor: theme.primaryBlue,
    },
    scoreOptionText: {
      ...TYPOGRAPHY.body,
      color: theme.text,
      fontWeight: "600",
    },
    scoreOptionTextSelected: {
      color: theme.onPrimary,
    },
    recommendationRow: {
      flexDirection: "row",
      gap: SPACING.sm,
    },
    recommendationOption: {
      flex: 1,
      paddingVertical: SPACING.md,
      borderRadius: RADIUS.md,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.backgroundSecondary,
      alignItems: "center",
    },
    recommendationOptionSelected: {
      backgroundColor: theme.primaryBlue,
      borderColor: theme.primaryBlue,
    },
    recommendationOptionText: {
      ...TYPOGRAPHY.caption,
      color: theme.text,
      fontWeight: "600",
      textAlign: "center",
    },
    recommendationOptionTextSelected: {
      color: theme.onPrimary,
    },
    modalActions: {
      flexDirection: "row",
      gap: SPACING.md,
      marginTop: SPACING.lg,
    },
    modalButton: {
      flex: 1,
      paddingVertical: SPACING.md,
      borderRadius: RADIUS.md,
      alignItems: "center",
      justifyContent: "center",
    },
    cancelButton: {
      backgroundColor: theme.backgroundSecondary,
      borderWidth: 1,
      borderColor: theme.border,
    },
    cancelButtonText: {
      ...TYPOGRAPHY.body,
      color: theme.text,
      fontWeight: "600",
    },
    submitButton: {
      backgroundColor: theme.primaryBlue,
      minHeight: 52,
      justifyContent: "center",
      paddingHorizontal: SPACING.md,
    },
    submitButtonDisabled: {
      opacity: 0.6,
    },
    submitButtonText: {
      ...TYPOGRAPHY.headline,
      color: theme.onPrimary,
    },
  });

export default FeedbackScreen;
