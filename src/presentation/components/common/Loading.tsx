import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { SPACING } from '../../theme/spacing';
import { TYPOGRAPHY } from '../../theme/typography';
import { COLORS } from '../../theme/colors';
import { useAppTheme } from '../../theme/useAppTheme';

interface LoadingProps {
  message?: string;
  size?: 'small' | 'large';
  color?: string;
}

const Loading: React.FC<LoadingProps> = ({
  message = 'Memuat...',
  size = 'large',
  color,
}) => {
  const theme = useAppTheme();
  return (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={color || theme.primaryGreen} />
      {message && <Text style={[styles.message, { color: theme.textMuted }]}>{message}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  message: {
    marginTop: SPACING.md,
    fontSize: TYPOGRAPHY.fontSize.md,
    textAlign: 'center',
  },
});
export default Loading;