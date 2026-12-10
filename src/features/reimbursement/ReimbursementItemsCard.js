import React, {useState, useMemo} from "react";
import {View, Text, StyleSheet, TouchableOpacity, Image} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import AppModal from "../../presentation/components/common/AppModal";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {formatRupiah} from "./reimbursementFormat";

// Daftar item dan foto notanya.
function ReimbursementItemsCard(props) {
  const details = props.details;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  // Alamat foto nota yang sedang dibuka ukuran penuh.
  const [photoUrl, setPhotoUrl] = useState(null);

  // Satu baris item. Baris terakhir tanpa garis bawah.
  function renderItem(detail, index) {
    const isLast = index === details.length - 1;
    return (
      <View key={index} style={[styles.itemRow, !isLast && styles.itemDivider]}>
        {detail.fileUrl ? (
          <TouchableOpacity
            onPress={() => setPhotoUrl(detail.fileUrl)}
            accessibilityLabel={`Open receipt ${index + 1}`}>
            <Image source={{uri: detail.fileUrl}} style={styles.thumb} />
          </TouchableOpacity>
        ) : (
          <View style={[styles.thumb, styles.thumbEmpty]}>
            <Icon name="receipt" size={24} color={theme.textMuted} />
          </View>
        )}
        <View style={styles.itemText}>
          <View style={styles.itemTop}>
            <Text style={styles.itemType} numberOfLines={1}>
              {detail.reimbursesTypeName}
            </Text>
            <Text style={styles.itemAmount}>
              {formatRupiah(detail.reimbursesAmount)}
            </Text>
          </View>
          <Text style={styles.itemNote}>{detail.reimbursesNote}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Items</Text>
      {details.map(renderItem)}

      {/* Foto nota ukuran penuh */}
      <AppModal
        visible={photoUrl !== null}
        transparent
        onRequestClose={() => setPhotoUrl(null)}>
        <View style={styles.photoModal}>
          <TouchableOpacity
            style={styles.photoClose}
            onPress={() => setPhotoUrl(null)}
            accessibilityLabel="Close">
            <Icon name="close" size={30} color={theme.onPrimary} />
          </TouchableOpacity>
          {photoUrl && (
            <Image
              source={{uri: photoUrl}}
              style={styles.photoFull}
              resizeMode="contain"
            />
          )}
        </View>
      </AppModal>
    </View>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    card: {
      ...surface.card(theme),
      padding: SPACING.md,
    },
    cardTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
      marginBottom: SPACING.sm,
    },
    itemRow: {
      flexDirection: "row",
      gap: SPACING.md,
      paddingVertical: SPACING.md,
    },
    itemDivider: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.border,
    },
    thumb: {
      width: 64,
      height: 64,
      borderRadius: RADIUS.control,
    },
    thumbEmpty: {
      backgroundColor: theme.backgroundSecondary,
      justifyContent: "center",
      alignItems: "center",
    },
    itemText: {
      flex: 1,
      gap: 0,
    },
    itemTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: SPACING.sm,
    },
    itemType: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
      flex: 1,
    },
    itemAmount: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
    },
    itemNote: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
    },
    photoModal: {
      flex: 1,
      backgroundColor: theme.overlayStrong,
      justifyContent: "center",
      alignItems: "center",
    },
    photoClose: {
      position: "absolute",
      top: 40,
      right: 20,
      zIndex: 1,
      padding: SPACING.sm,
    },
    photoFull: {
      width: "92%",
      height: "80%",
    },
  });

export default ReimbursementItemsCard;
