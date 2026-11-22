import React, {useState} from "react";
import {Image, Text, View} from "react-native";
import {buildFileUrl} from "../../../shared/utils/fileUrl";
import {useAppTheme} from "../../theme/useAppTheme";

// Ambil inisial nama.
function personInitials(name) {
  let text = "";
  if (name) {
    text = String(name).trim();
  }
  const parts = [];
  for (const part of text.split(/\s+/)) {
    if (part) {
      parts.push(part);
    }
  }
  if (parts.length === 0) {
    return "?";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// Avatar user.
function Avatar(props) {
  const {name, photo, style} = props;
  let size = props.size;
  if (size === undefined) {
    size = 48;
  }
  let variant = props.variant;
  if (variant === undefined) {
    variant = "tonal";
  }
  const theme = useAppTheme();
  const [failedUri, setFailedUri] = useState(null);

  // Ubah path foto jadi alamat lengkap.
  let uri = buildFileUrl(photo);
  if (photo && /^(file|content|ph|assets-library):/i.test(photo)) {
    uri = photo;
  }

  let backgroundColor = theme.primaryBlueLight;
  let textColor = theme.primaryBlue;
  if (variant === "onPrimary") {
    backgroundColor = theme.onPrimaryFill;
    textColor = theme.onPrimary;
  }

  const box = {
    width: size,
    height: size,
    borderRadius: size / 2,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: backgroundColor,
  };

  // Tandai foto ini gagal dimuat supaya berganti ke inisial.
  function handleImageError() {
    setFailedUri(uri);
  }

  if (uri && failedUri !== uri) {
    return (
      <View style={[box, style]}>
        <Image
          source={{uri: uri}}
          style={{width: "100%", height: "100%"}}
          onError={handleImageError}
        />
      </View>
    );
  }

  let label = "User";
  if (name) {
    label = name;
  }
  return (
    <View style={[box, style]} accessible accessibilityLabel={label}>
      <Text
        style={{
          color: textColor,
          fontSize: Math.round(size * 0.38),
          fontWeight: "700",
          letterSpacing: 0.5,
        }}>
        {personInitials(name)}
      </Text>
    </View>
  );
}

export default Avatar;
