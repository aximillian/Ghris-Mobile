import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAppTheme } from '../../theme/useAppTheme';
import { SPACING } from '../../theme/spacing';
import { TYPOGRAPHY } from '../../theme/typography';

interface Employee {
  id: string;
  name: string;
  position: string;
  department: string;
  avatar?: string;
  lastFeedback?: string;
}

const ReportScreen: React.FC = () => {
  const theme = useAppTheme();
  const [searchQuery, setSearchQuery] = useState('');

  const [employees] = useState<Employee[]>([
    {
      id: '1',
      name: 'John Doe',
      position: 'Software Engineer',
      department: 'IT',
      lastFeedback: '2024-12-15'
    },
    {
      id: '2',
      name: 'Jane Smith',
      position: 'Frontend Developer',
      department: 'IT',
      lastFeedback: '2024-12-10'
    },
    {
      id: '3',
      name: 'Mike Johnson',
      position: 'Backend Developer',
      department: 'IT',
    },
    {
      id: '4',
      name: 'Sarah Williams',
      position: 'UI/UX Designer',
      department: 'Design',
      lastFeedback: '2024-12-20'
    },
  ]);

  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.position.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleEmployeePress = (employee: Employee) => {
    // Navigate to feedback form
    console.log('Give feedback to:', employee);
  };

  const renderItem = ({ item }: { item: Employee }) => (
    <TouchableOpacity
      style={styles(theme).card}
      onPress={() => handleEmployeePress(item)}
    >
      <View style={styles(theme).cardContent}>
        <Icon name="account-circle" size={50} color={theme.primaryBlue} />
        
        <View style={styles(theme).employeeInfo}>
          <Text style={styles(theme).employeeName}>{item.name}</Text>
          <Text style={styles(theme).employeePosition}>{item.position}</Text>
          <View style={styles(theme).departmentBadge}>
            <Icon name="domain" size={14} color={theme.primaryBlue} />
            <Text style={styles(theme).departmentText}>{item.department}</Text>
          </View>
          
          {item.lastFeedback && (
            <View style={styles(theme).feedbackInfo}>
              <Icon name="comment-check" size={14} color={theme.success} />
              <Text style={styles(theme).feedbackDate}>
                Last feedback: {item.lastFeedback}
              </Text>
            </View>
          )}
        </View>

        <Icon name="chevron-right" size={24} color={theme.textSecondary} />
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles(theme).container}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.white} />
      
      {/* Header */}
      <View style={styles(theme).header}>
        <View style={styles(theme).backButton} />
        <Text style={styles(theme).headerTitle}>Reports</Text>
        <View style={styles(theme).backButton} />
      </View>

      {/* Search Bar */}
      <View style={styles(theme).searchWrapper}>
        <View style={styles(theme).searchContainer}>
          <Icon name="magnify" size={20} color={theme.textSecondary} />
          <TextInput
            style={styles(theme).searchInput}
            placeholder="Search employee..."
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Icon name="close-circle" size={20} color={theme.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles(theme).subtitle}>
          Give feedback to your team members for HR visibility
        </Text>
      </View>

      {filteredEmployees.length > 0 ? (
        <FlatList
          data={filteredEmployees}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles(theme).listContent}
        />
      ) : (
        <View style={styles(theme).emptyContainer}>
          <Icon name="account-search" size={80} color={theme.textSecondary} />
          <Text style={styles(theme).emptyText}>No employees found</Text>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = (theme: ColorScheme) => StyleSheet.create({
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
  searchWrapper: {
    backgroundColor: theme.backgroundCard,
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.background,
    borderRadius: 8,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
  },
  subtitle: {
    ...TYPOGRAPHY.caption,
    color: theme.textSecondary,
    marginTop: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    ...TYPOGRAPHY.body,
    color: theme.text,
    padding: 0,
  },
  listContent: {
    padding: SPACING.md,
  },
  card: {
    backgroundColor: theme.backgroundCard,
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  employeeInfo: {
    flex: 1,
  },
  employeeName: {
    ...TYPOGRAPHY.body,
    fontWeight: '600',
    color: theme.text,
  },
  employeePosition: {
    ...TYPOGRAPHY.caption,
    color: theme.textSecondary,
    marginTop: SPACING.xs,
  },
  departmentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: theme.lightBlue,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: SPACING.xs,
  },
  departmentText: {
    ...TYPOGRAPHY.caption,
    color: theme.primaryBlue,
    fontSize: 11,
    fontWeight: '600',
  },
  feedbackInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.xs,
  },
  feedbackDate: {
    ...TYPOGRAPHY.caption,
    color: theme.success,
    fontSize: 11,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  emptyText: {
    ...TYPOGRAPHY.body,
    color: theme.textSecondary,
    marginTop: SPACING.md,
  },
});

export default ReportScreen;

