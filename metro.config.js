const {getDefaultConfig, mergeConfig} = require("@react-native/metro-config");

/**
 * Metro configuration
 * https://facebook.github.io/metro/docs/configuration
 *
 * @type {import('metro-config').MetroConfig}
 */
const config = {
  resolver: {
    // Jangan watch output build Gradle/Android (berubah/terhapus saat build -> ENOENT)
    blockList: [
      /node_modules[\\/].*[\\/]android[\\/]build[\\/].*/,
      /node_modules[\\/]@react-native[\\/]gradle-plugin[\\/].*/,
      /android[\\/]app[\\/]build[\\/].*/,
      /android[\\/]\.gradle[\\/].*/,
    ],
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
