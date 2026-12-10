import React from "react";
import {View, Text, StyleSheet} from "react-native";
import {COLORS} from "../../theme/colors";
import {TYPOGRAPHY} from "../../theme/typography";
import {SPACING} from "../../theme/spacing";

// React hanya bisa menangkap error layar lewat komponen class.
class ErrorBoundary extends React.Component {
  // Awalnya belum ada error.
  constructor(props) {
    super(props);
    this.state = {hasError: false, error: null};
  }

  // Tandai ada error supaya layar pengganti tampil.
  static getDerivedStateFromError(error) {
    console.error("❌ ERROR BOUNDARY CAUGHT:", error);
    return {hasError: true, error: error};
  }

  // Catat detail error di log.
  componentDidCatch(error, errorInfo) {
    console.error("❌ ERROR BOUNDARY DETAIL:", error, errorInfo);
  }

  // Tampilkan layar pengganti saat error.
  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Something went wrong</Text>
          <Text style={styles.errorDetail}>Close GHRIS and open it again.</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: SPACING.lg,
    backgroundColor: COLORS.background,
  },
  errorText: {
    ...TYPOGRAPHY.headline,
    marginBottom: SPACING.sm,
    color: COLORS.textMain,
  },
  errorDetail: {
    ...TYPOGRAPHY.footnote,
    color: COLORS.errorColor,
    textAlign: "center",
  },
});

export default ErrorBoundary;
