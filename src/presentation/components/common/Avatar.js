import React, {useState} from "react";
import {Image, Text, View} from "react-native";
import {buildFileUrl} from "../../../shared/utils/fileUrl";
import {useAppTheme} from "../../theme/useAppTheme";

// "Dimas Arya" -> "DA", "Andi" -> "AN" (sama dengan CMS utils/personColor.js)
export const personInitials = (name = "") => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) {
    return "?";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

/**
 * Avatar orang: foto profil bila ada, selain itu inisial nama. Tidak ada gambar
 * bawaan — path kosong atau gambar gagal dimuat juga jatuh ke inisial.
 *
 * - `photo`   : UserProfilePath dari API, atau URI lokal (file://, content://) saat memilih foto
 * - `variant` : 'onPrimary' (di atas header berwarna primary) | 'tonal' (di atas permukaan terang)
 */
const Avatar = ({name, photo, size = 48, variant = "tonal", style}) => {
  const theme = useAppTheme();
  const uri =
    photo && /^(file|content|ph|assets-library):/i.test(photo)
      ? photo
      : buildFileUrl(photo);
  const [failedUri, setFailedUri] = useState(null);

  const box = {
    width: size,
    height: size,
    borderRadius: size / 2,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor:
      variant === "onPrimary" ? theme.onPrimaryFill : theme.primaryBlueLight,
  };

  if (uri && failedUri !== uri) {
    return (
      <View style={[box, style]}>
        <Image
          source={{uri}}
          style={{width: "100%", height: "100%"}}
          onError={() => setFailedUri(uri)}
        />
      </View>
    );
  }
  return (
    <View style={[box, style]} accessible accessibilityLabel={name || "User"}>
      <Text
        style={{
          color: variant === "onPrimary" ? theme.onPrimary : theme.primaryBlue,
          fontSize: Math.round(size * 0.38),
          fontWeight: "700",
          letterSpacing: 0.5,
        }}>
        {personInitials(name)}
      </Text>
    </View>
  );
};

export default Avatar;
