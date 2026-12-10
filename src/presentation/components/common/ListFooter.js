import React from "react";
import {View, Text, StyleSheet} from "react-native";
import Button from "./Button";
import CircularLoading from "./CircularLoading";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";

// Status pemuatan halaman berikutnya tanpa menutup daftar.
function ListFooter(props) {
  const theme = useAppTheme();
  if (props.loading) {
    return <CircularLoading style={styles.container} label="Loading more" />;
  }
  if (props.error) {
    return (
      <View style={styles.container}>
        <Text style={[styles.message, {color: theme.errorColor}]}>
          {props.error}
        </Text>
        <Button title="Try again" variant="tertiary" onPress={props.onRetry} />
      </View>
    );
  }
  if (props.hasItems && props.hasMore === false) {
    return (
      <Text
        style={[
          styles.container,
          styles.message,
          {color: theme.textSecondary},
        ]}>
        You're up to date
      </Text>
    );
  }
  return null;
}

const styles = StyleSheet.create({
  container: {padding: SPACING.md, alignItems: "center", gap: SPACING.sm},
  message: {...TYPOGRAPHY.footnote, textAlign: "center"},
});

export default ListFooter;
