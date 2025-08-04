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
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface RegisterScreenProps {
  onRegister: () => void;
  onBackToLogin: () => void;
}

// Simple constants for now
const COLORS = {
  primaryGreen: '#6BB67E',
  primaryBlue: '#264295',
  white: '#FFFFFF',
  textMain: '#232323',
  textMuted: '#6B7280',
  backgroundMain: '#FAFAFA',
  borderColor: '#E5E7EB',
};

const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

const RegisterScreen: React.FC<RegisterScreenProps> = ({ onRegister, onBackToLogin }) => {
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
          onPress: () => onRegister()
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
    <SafeAreaView style={styles.container}>
      <StatusBar 
        barStyle="light-content" 
        backgroundColor={COLORS.primaryBlue} 
        translucent={false}
      />
      
      <KeyboardAvoidingView 
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={onBackToLogin}
            >
              <Text style={styles.backIcon}>←</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Daftar Akun</Text>
          </View>

          {/* Main Content */}
          <View style={styles.mainContent}>
            <View style={styles.formContainer}>
              <Text style={styles.welcomeText}>Bergabung dengan GEFAMI</Text>
              <Text style={styles.subText}>Isi data diri Anda untuk membuat akun baru</Text>

              {/* Full Name Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputIcon}>👤</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Nama Lengkap"
                  placeholderTextColor={COLORS.textMuted}
                  value={fullName}
                  onChangeText={setFullName}
                  autoCapitalize="words"
                />
              </View>

              {/* Email Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputIcon}>📧</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Email"
                  placeholderTextColor={COLORS.textMuted}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              {/* Password Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputIcon}>🔒</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Password"
                  placeholderTextColor={COLORS.textMuted}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity 
                  style={styles.eyeButton}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Text style={styles.eyeIcon}>
                    {showPassword ? "👁️" : "🙈"}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Confirm Password Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputIcon}>🔒</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Konfirmasi Password"
                  placeholderTextColor={COLORS.textMuted}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity 
                  style={styles.eyeButton}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  <Text style={styles.eyeIcon}>
                    {showConfirmPassword ? "👁️" : "🙈"}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Gender Selection */}
              <TouchableOpacity 
                style={styles.inputContainer}
                onPress={() => setShowGenderModal(true)}
              >
                <Text style={styles.inputIcon}>👤</Text>
                <Text style={[styles.textInput, { color: gender ? COLORS.textMain : COLORS.textMuted }]}>
                  {gender || 'Pilih Jenis Kelamin'}
                </Text>
                <Text style={styles.dropdownIcon}>▼</Text>
              </TouchableOpacity>

              {/* Phone Number Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputIcon}>📱</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Nomor Telepon"
                  placeholderTextColor={COLORS.textMuted}
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  keyboardType="phone-pad"
                />
              </View>

              {/* Address Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputIcon}>🏠</Text>
                <TextInput
                  style={[styles.textInput, styles.addressInput]}
                  placeholder="Alamat Lengkap"
                  placeholderTextColor={COLORS.textMuted}
                  value={address}
                  onChangeText={setAddress}
                  multiline={true}
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>

              {/* Register Button */}
              <TouchableOpacity 
                style={[styles.registerButton, isLoading && styles.disabledButton]}
                onPress={handleRegister}
                disabled={isLoading}
              >
                <Text style={styles.registerButtonText}>
                  {isLoading ? 'Mendaftar...' : 'Daftar'}
                </Text>
              </TouchableOpacity>

              {/* Login Link */}
              <View style={styles.loginLinkContainer}>
                <Text style={styles.loginLinkText}>Sudah punya akun? </Text>
                <TouchableOpacity onPress={onBackToLogin}>
                  <Text style={styles.loginLink}>Masuk di sini</Text>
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
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Pilih Jenis Kelamin</Text>
            
            <TouchableOpacity 
              style={styles.genderOption}
              onPress={() => selectGender('Laki-laki')}
            >
              <Text style={styles.inputIcon}>👨</Text>
              <Text style={styles.genderOptionText}>Laki-laki</Text>
              {gender === 'Laki-laki' && <Text style={styles.checkIcon}>✓</Text>}
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.genderOption}
              onPress={() => selectGender('Perempuan')}
            >
              <Text style={styles.inputIcon}>👩</Text>
              <Text style={styles.genderOptionText}>Perempuan</Text>
              {gender === 'Perempuan' && <Text style={styles.checkIcon}>✓</Text>}
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={() => setShowGenderModal(false)}
            >
              <Text style={styles.cancelButtonText}>Batal</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primaryBlue,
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
    backgroundColor: COLORS.primaryBlue,
  },
  backButton: {
    padding: SPACING.sm,
    marginRight: SPACING.md,
  },
  backIcon: {
    fontSize: 24,
    color: COLORS.white,
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  mainContent: {
    flex: 1,
    backgroundColor: COLORS.white,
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
    color: COLORS.textMain,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  subText: {
    fontSize: 16,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: SPACING.xl,
    lineHeight: 22,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundMain,
    borderRadius: 12,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderColor,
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
    color: COLORS.textMain,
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
    backgroundColor: COLORS.primaryGreen,
    borderRadius: 12,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  disabledButton: {
    backgroundColor: COLORS.textMuted,
  },
  registerButtonText: {
    color: COLORS.white,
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
    color: COLORS.textMuted,
  },
  loginLink: {
    fontSize: 16,
    color: COLORS.primaryBlue,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: SPACING.xl,
    width: '80%',
    maxWidth: 300,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textMain,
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
    color: COLORS.textMain,
    marginLeft: SPACING.sm,
  },
  cancelButton: {
    backgroundColor: COLORS.textMuted,
    borderRadius: 12,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  cancelButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '500',
  },
});

export default RegisterScreen;
