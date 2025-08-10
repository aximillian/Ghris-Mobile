import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Modal,
  useColorScheme,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { COLORS, DARK_COLORS, ColorScheme } from '../../constants/colors';
import { SPACING } from '../../constants/layout';

const RegisterScreen: React.FC = () => {
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const theme: ColorScheme = colorScheme === 'dark' ? DARK_COLORS : COLORS;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [gender, setGender] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showGenderModal, setShowGenderModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const validateInputs = () => {
    if (!fullName.trim()) {
      Alert.alert('Error', 'Nama lengkap tidak boleh kosong');
      return false;
    }
    if (!email.trim()) {
      Alert.alert('Error', 'Email tidak boleh kosong');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Error', 'Format email tidak valid');
      return false;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'Password minimal 6 karakter');
      return false;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Password dan konfirmasi password tidak sama');
      return false;
    }
    if (!gender) {
      Alert.alert('Error', 'Silakan pilih jenis kelamin');
      return false;
    }
    if (!phoneNumber.trim()) {
      Alert.alert('Error', 'Nomor telepon tidak boleh kosong');
      return false;
    }
    if (!address.trim()) {
      Alert.alert('Error', 'Alamat tidak boleh kosong');
      return false;
    }
    return true;
  };

  const handleRegister = async () => {
    if (!validateInputs()) return;
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      // Save user data
      const userData = {
        fullName,
        email,
        gender,
        phoneNumber,
        address,
        registeredAt: new Date().toISOString(),
      };
      await AsyncStorage.setItem('userData', JSON.stringify(userData));
      Alert.alert(
        'Success',
        'Registrasi berhasil! Selamat datang di GEFAMI HRIS.',
        [{
          text: 'OK',
          onPress: () => navigation.goBack(),
        }]
      );
    } catch (error) {
      Alert.alert('Error', 'Terjadi kesalahan saat registrasi. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  const selectGender = (selectedGender: string) => {
    setGender(selectedGender);
    setShowGenderModal(false);
  };

  return (
    <SafeAreaView style={[styles(theme).container]}>
      <StatusBar
        barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={theme.primaryBlue}
        translucent={false}
      />
      <KeyboardAvoidingView
        style={styles(theme).keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles(theme).scrollView}
          contentContainerStyle={styles(theme).scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles(theme).header}>
            <TouchableOpacity
              style={styles(theme).backButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles(theme).backIcon}>←</Text>
            </TouchableOpacity>
            <Text style={styles(theme).headerTitle}>Daftar Akun</Text>
          </View>
          {/* Main Content */}
          <View style={styles(theme).mainContent}>
            <View style={styles(theme).formContainer}>
              <Text style={styles(theme).welcomeText}>Bergabung dengan GEFAMI</Text>
              <Text style={styles(theme).subText}>Isi data diri Anda untuk membuat akun baru</Text>
              {/* Full Name Input */}
              <View style={styles(theme).inputContainer}>
                <Text style={styles(theme).inputIcon}>👤</Text>
                <TextInput
                  style={styles(theme).textInput}
                  placeholder="Nama Lengkap"
                  placeholderTextColor={theme.textMuted}
                  value={fullName}
                  onChangeText={setFullName}
                  autoCapitalize="words"
                />
              </View>
              {/* Email Input */}
              <View style={styles(theme).inputContainer}>
                <Text style={styles(theme).inputIcon}>📧</Text>
                <TextInput
                  style={styles(theme).textInput}
                  placeholder="Email"
                  placeholderTextColor={theme.textMuted}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
              {/* Password Input */}
              <View style={styles(theme).inputContainer}>
                <Text style={styles(theme).inputIcon}>🔒</Text>
                <TextInput
                  style={styles(theme).textInput}
                  placeholder="Password"
                  placeholderTextColor={theme.textMuted}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  style={styles(theme).eyeButton}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Text style={styles(theme).eyeIcon}>
                    {showPassword ? "👁️" : "🙈"}
                  </Text>
                </TouchableOpacity>
              </View>
              {/* Confirm Password Input */}
              <View style={styles(theme).inputContainer}>
                <Text style={styles(theme).inputIcon}>🔒</Text>
                <TextInput
                  style={styles(theme).textInput}
                  placeholder="Konfirmasi Password"
                  placeholderTextColor={theme.textMuted}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  style={styles(theme).eyeButton}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  <Text style={styles(theme).eyeIcon}>
                    {showConfirmPassword ? "👁️" : "🙈"}
                  </Text>
                </TouchableOpacity>
              </View>
              {/* Gender Selection */}
              <TouchableOpacity
                style={styles(theme).inputContainer}
                onPress={() => setShowGenderModal(true)}
              >
                <Text style={styles(theme).inputIcon}>👤</Text>
                <Text style={[styles(theme).textInput, { color: gender ? theme.textMain : theme.textMuted }]}>
                  {gender || 'Pilih Jenis Kelamin'}
                </Text>
                <Text style={styles(theme).dropdownIcon}>▼</Text>
              </TouchableOpacity>
              {/* Phone Number Input */}
              <View style={styles(theme).inputContainer}>
                <Text style={styles(theme).inputIcon}>📱</Text>
                <TextInput
                  style={styles(theme).textInput}
                  placeholder="Nomor Telepon"
                  placeholderTextColor={theme.textMuted}
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  keyboardType="phone-pad"
                />
              </View>
              {/* Address Input */}
              <View style={styles(theme).inputContainer}>
                <Text style={styles(theme).inputIcon}>🏠</Text>
                <TextInput
                  style={[styles(theme).textInput, styles(theme).addressInput]}
                  placeholder="Alamat Lengkap"
                  placeholderTextColor={theme.textMuted}
                  value={address}
                  onChangeText={setAddress}
                  multiline={true}
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>
              {/* Register Button */}
              <TouchableOpacity
                style={[styles(theme).registerButton, isLoading && styles(theme).disabledButton]}
                onPress={handleRegister}
                disabled={isLoading}
              >
                <Text style={styles(theme).registerButtonText}>
                  {isLoading ? 'Mendaftar...' : 'Daftar'}
                </Text>
              </TouchableOpacity>
              {/* Login Link */}
              <View style={styles(theme).loginLinkContainer}>
                <Text style={styles(theme).loginLinkText}>Sudah punya akun? </Text>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                  <Text style={styles(theme).loginLink}>Masuk di sini</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      {/* Gender Selection Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={showGenderModal}
        onRequestClose={() => setShowGenderModal(false)}
      >
        <View style={styles(theme).modalOverlay}>
          <View style={styles(theme).modalContent}>
            <Text style={styles(theme).modalTitle}>Pilih Jenis Kelamin</Text>
            <TouchableOpacity
              style={styles(theme).genderOption}
              onPress={() => selectGender('Laki-laki')}
            >
              <Text style={styles(theme).inputIcon}>👨</Text>
              <Text style={styles(theme).genderOptionText}>Laki-laki</Text>
              {gender === 'Laki-laki' && <Text style={styles(theme).checkIcon}>✓</Text>}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles(theme).genderOption}
              onPress={() => selectGender('Perempuan')}
            >
              <Text style={styles(theme).inputIcon}>👩</Text>
              <Text style={styles(theme).genderOptionText}>Perempuan</Text>
              {gender === 'Perempuan' && <Text style={styles(theme).checkIcon}>✓</Text>}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles(theme).cancelButton}
              onPress={() => setShowGenderModal(false)}
            >
              <Text style={styles(theme).cancelButtonText}>Batal</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = (theme: ColorScheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.primaryBlue,
    },
    keyboardAvoidingView: {
      flex: 1,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: SPACING.lg,
      paddingVertical: SPACING.md,
      backgroundColor: theme.primaryBlue,
    },
    backButton: {
      padding: SPACING.sm,
      marginRight: SPACING.md,
    },
    backIcon: {
      fontSize: 24,
      color: theme.white,
      fontWeight: 'bold',
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.white,
    },
    mainContent: {
      flex: 1,
      backgroundColor: theme.white,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingTop: SPACING.xl,
    },
    formContainer: {
      paddingHorizontal: SPACING.lg,
      paddingBottom: SPACING.xl,
    },
    welcomeText: {
      fontSize: 20,
      fontWeight: 'bold',
      color: theme.textMain,
      textAlign: 'center',
      marginBottom: SPACING.sm,
    },
    subText: {
      fontSize: 16,
      color: theme.textMuted,
      textAlign: 'center',
      marginBottom: SPACING.xl,
      lineHeight: 22,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.backgroundMain,
      borderRadius: 12,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.sm,
      marginBottom: SPACING.md,
      borderWidth: 1,
      borderColor: theme.borderColor,
    },
    inputIcon: {
      marginRight: SPACING.sm,
      fontSize: 20,
    },
    eyeIcon: {
      fontSize: 20,
    },
    dropdownIcon: {
      fontSize: 16,
      color: '#9CA3AF',
    },
    checkIcon: {
      fontSize: 18,
      color: '#10B981',
      fontWeight: 'bold',
    },
    textInput: {
      flex: 1,
      fontSize: 16,
      color: theme.textMain,
      paddingVertical: SPACING.sm,
    },
    addressInput: {
      minHeight: 80,
      textAlignVertical: 'top',
    },
    eyeButton: {
      padding: SPACING.xs,
    },
    registerButton: {
      backgroundColor: theme.primaryGreen,
      borderRadius: 12,
      paddingVertical: SPACING.md,
      alignItems: 'center',
      marginTop: SPACING.lg,
      marginBottom: SPACING.md,
    },
    disabledButton: {
      backgroundColor: theme.textMuted,
    },
    registerButtonText: {
      color: theme.white,
      fontSize: 16,
      fontWeight: '600',
    },
    loginLinkContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: SPACING.md,
    },
    loginLinkText: {
      fontSize: 16,
      color: theme.textMuted,
    },
    loginLink: {
      fontSize: 16,
      color: theme.primaryBlue,
      fontWeight: '600',
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContent: {
      backgroundColor: theme.white,
      borderRadius: 16,
      padding: SPACING.xl,
      width: '80%',
      maxWidth: 300,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.textMain,
      textAlign: 'center',
      marginBottom: SPACING.lg,
    },
    genderOption: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: SPACING.md,
      paddingHorizontal: SPACING.sm,
      borderRadius: 8,
      marginBottom: SPACING.sm,
    },
    genderOptionText: {
      flex: 1,
      fontSize: 16,
      color: theme.textMain,
      marginLeft: SPACING.sm,
    },
    cancelButton: {
      backgroundColor: theme.textMuted,
      borderRadius: 12,
      paddingVertical: SPACING.sm,
      alignItems: 'center',
      marginTop: SPACING.md,
    },
    cancelButtonText: {
      color: theme.white,
      fontSize: 16,
      fontWeight: '500',
    },
  });

export default RegisterScreen;