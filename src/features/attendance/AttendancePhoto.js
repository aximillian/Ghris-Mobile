import React, {useState, useMemo} from "react";
import {View, StyleSheet, TouchableOpacity, Image} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import AppModal from "../../presentation/components/common/AppModal";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";

// fileUrl alamat foto. Tidak tampil apa-apa kalau kosong.
function AttendancePhoto(props) {
  const fileUrl = props.fileUrl;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [showPhoto, setShowPhoto] = useState(false);

  if (!fileUrl) {
    return null;
  }

  return (
    <>
      <TouchableOpacity
        onPress={() => setShowPhoto(true)}
        accessibilityLabel="Open photo">
        <Image
          source={{uri: fileUrl}}
          style={styles.photo}
          resizeMode="cover"
        />
      </TouchableOpacity>

      {/* Foto kerja ukuran penuh */}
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
    </>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    photo: {
      width: "100%",
      height: 260,
      borderRadius: RADIUS.card,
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

export default AttendancePhoto;
