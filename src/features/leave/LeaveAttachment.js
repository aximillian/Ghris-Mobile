import React, {useState, useMemo} from "react";
import {View, Text, StyleSheet, TouchableOpacity, Image} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import AppModal from "../../presentation/components/common/AppModal";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";

// fileUrl alamat lampiran. Tidak tampil apa-apa kalau kosong.
function LeaveAttachment(props) {
  const fileUrl = props.fileUrl;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [showPhoto, setShowPhoto] = useState(false);

  if (!fileUrl) {
    return null;
  }

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Attachment</Text>
      <TouchableOpacity
        onPress={() => setShowPhoto(true)}
        accessibilityLabel="Open attachment">
        <Image
          source={{uri: fileUrl}}
          style={styles.attachment}
          resizeMode="cover"
        />
      </TouchableOpacity>

      {/* Lampiran ukuran penuh */}
      <AppModal
        visible={showPhoto}
        transparent
        onRequestClose={() => setShowPhoto(false)}>
        <View style={styles.photoModal}>
          <TouchableOpacity
            style={styles.photoClose}
            onPress={() => setShowPhoto(false)}
            accessibilityLabel="Close">
            <Icon name="close" size={30} color={theme.onPrimary} />
          </TouchableOpacity>
          <Image
            source={{uri: fileUrl}}
            style={styles.photoFull}
            resizeMode="contain"
          />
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
    attachment: {
      width: "100%",
      height: 200,
      borderRadius: RADIUS.control,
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

export default LeaveAttachment;
