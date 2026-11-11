// Aturan lint Mob: bawaan React Native, tetapi kutip ganda seperti Prettier.
module.exports = {
  root: true,
  extends: "@react-native",
  rules: {
    quotes: ["warn", "double", {avoidEscape: true}],
  },
};
