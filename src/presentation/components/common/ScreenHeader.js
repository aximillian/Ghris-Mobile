import React from "react";
import {View, Text, Pressable, StyleSheet} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, RADIUS, SCREEN_MARGIN} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {surface} from "../../theme/commonStyles";

// Geser tombol 48dp agar ikon 24dp sejajar dengan tepi isi.
const ICON_INSET = (48 - 24) / 2;

// Tombol ikon bulat 48dp untuk kembali atau aksi header.
export function HeaderIconButton(props) {
  const theme = useAppTheme();
  let color = theme.textPrimary;
  if (props.color) {
    color = props.color;
  }
  return (
    <Pressable
      onPress={props.onPress}
      disabled={props.disabled === true}
      accessibilityRole="button"
      accessibilityLabel={props.label}
      style={({pressed}) => [
        styles.iconButton,
        pressed && {backgroundColor: theme.surfaceMuted},
      ]}>
      <Icon name={props.icon} size={24} color={color} />
    </Pressable>
  );
}

// Header gaya Login/Register: judul besar rata kiri tanpa bar.
function ScreenHeader(props) {
  const theme = useAppTheme();

  let right = null;
  if (props.right) {
    right = <View style={styles.rightSlot}>{props.right}</View>;
  } else if (props.actionIcon) {
    right = (
      <View style={styles.rightSlot}>
        <HeaderIconButton
          icon={props.actionIcon}
          label={props.actionLabel}
          onPress={props.onAction}
          color={theme.primary}
        />
      </View>
    );
  }

  const titleBlock = (
    <View style={styles.titleBlock}>
      <Text
        style={[styles.title, {color: theme.textPrimary}]}
        numberOfLines={2}
        accessibilityRole="header">
        {props.title}
      </Text>
      {props.subtitle ? (
        <Text style={[styles.subtitle, {color: theme.textSecondary}]}>
          {props.subtitle}
        </Text>
      ) : null}
    </View>
  );

  // Layar tab: judul dan aksi dalam satu baris.
  if (!props.onBack) {
    return (
      <View style={[styles.container, styles.rootRow, props.style]}>
        {titleBlock}
        {right}
      </View>
    );
  }

  // Layar lanjutan: tombol kembali di atas judul.
  return (
    <View style={[styles.container, props.style]}>
      <View style={styles.topRow}>
        <HeaderIconButton
          icon="arrow-left"
          label="Back"
          onPress={props.onBack}
        />
        {right}
      </View>
      {titleBlock}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...surface.content(),
    paddingHorizontal: SCREEN_MARGIN,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  rootRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    paddingTop: SPACING.md,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginLeft: -ICON_INSET,
    marginBottom: SPACING.sm,
  },
  rightSlot: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: -ICON_INSET,
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    ...TYPOGRAPHY.title1,
  },
  subtitle: {
    ...TYPOGRAPHY.subheadline,
    fontWeight: "400",
    marginTop: SPACING.sm,
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.full,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default ScreenHeader;
