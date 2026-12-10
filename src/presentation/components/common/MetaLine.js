import React, {useMemo} from "react";
import {View, Text, StyleSheet} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";

// numberOfLines 0 berarti teks tampil lengkap.
function MetaLine(props) {
  const {icon, text, iconColor} = props;
  let numberOfLines = props.numberOfLines;
  if (numberOfLines === undefined) {
    numberOfLines = 1;
  }
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  let color = theme.textSecondary;
  if (iconColor) {
    color = iconColor;
  }

  return (
    <View style={styles.row}>
      <Icon name={icon} size={16} color={color} />
      <Text style={styles.text} numberOfLines={numberOfLines}>
        {text}
      </Text>
    </View>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
    },
    text: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      flexShrink: 1,
    },
  });

export default MetaLine;
