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
  useColorScheme,
  Animated,
  Image
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { RootStackParamList } from '../../navigation/types';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { COLORS, DARK_COLORS, ColorScheme } from '../../constants/colors';
import SignatureCanvas from '../../ui/components/SignatureCanvas';
import { RequestOtpApi } from '../../services/api/AuthApi';
import { SPACING } from '../../constants/layout';
import { useRoles } from '../../hooks/useRoles';

const RegisterScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const scrollRef = React.useRef<ScrollView>(null);
  const colorScheme = useColorScheme();
  const theme: ColorScheme = colorScheme === 'dark' ? DARK_COLORS : COLORS;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [gender, setGender] = useState('');
  const [showGenderOptions, setShowGenderOptions] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showRoleOptions, setShowRoleOptions] = useState(false);
  const [selectedRole, setSelectedRole] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSignature, setShowSignature] = useState(false);
  const [signatureImage, setSignatureImage] = useState<string | null>(null);

  const [fullNameError, setFullNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');
  const [genderError, setGenderError] = useState('');
  const [roleError, setRoleError] = useState('');
  const [phoneNumberError, setPhoneNumberError] = useState('');
  const [addressError, setAddressError] = useState('');
  const [errorAnim] = useState(new Animated.Value(0));
  

  const { roles, loading, error } = useRoles();
  
  const validateInputs = () => {
  let valid = true;
  setFullNameError('');
  setEmailError('');
  setPasswordError('');
  setConfirmPasswordError('');
  setGenderError('');
  setRoleError('');
  setPhoneNumberError('');
  setAddressError('');

  if (!fullName.trim()) {
    setFullNameError('*Nama lengkap tidak boleh kosong');
    valid = false;
  }
  if (!email.trim()) {
    setEmailError('*Email tidak boleh kosong');
    valid = false;
  } else if (!/^[A-Za-z0-9._%+-]+@gmail\.com$/.test(email.trim())) {
    setEmailError('*Email harus menggunakan format @_ _ _ _.com');
    valid = false;
  }
  if (password.length < 6) {
    setPasswordError('*Password minimal 6 karakter');
    valid = false;
  }
  if (password !== confirmPassword) {
    setConfirmPasswordError('*Password dan konfirmasi password tidak sama');
    valid = false;
  }
  if (confirmPassword.length < 6) {
    setConfirmPasswordError('*Konfirmasi password tidak boleh kosong');
    valid = false;
  }
  if (!gender) {
    setGenderError('*Silakan pilih jenis kelamin');
    valid = false;
  }
    if (!selectedRole) {
    setRoleError('*Silakan pilih jabatan');
    valid = false;
  }
  if (!phoneNumber.trim()) {
    setPhoneNumberError('*Nomor telepon tidak boleh kosong');
    valid = false;
  } else if (!/^\d+$/.test(phoneNumber)) {
    setPhoneNumberError('*Nomor telepon hanya boleh angka');
    valid = false;
  }
  if (!address.trim()) {
    setAddressError('*Alamat tidak boleh kosong');
    valid = false;
  }
  return valid;
};

  const handleRegister = async () => {
    if (!validateInputs()) return;
    setIsLoading(true);
    try {
      // console.log('Requesting OTP for:', email);
      await RequestOtpApi(email.trim().toLowerCase());
      setIsLoading(false);
      
      const payload = {
        UserName: fullName,
        UserEmail: email.trim().toLowerCase(),
        UserPassword: password,
        UserSignPath: null,
        UserProfilePath: null,
        UserPhoneNo: phoneNumber,
        UserAddress: address,
        UserGender: gender === 'Laki-laki' ? 1 : 0, 
        RoleName: selectedRole, 
      };

      navigation.navigate('OtpScreen', {
        email: email.trim().toLowerCase(),
        payload,
        signatureImage
      });
      
    } catch (error: any) {
      // console.log('REGISTER ERROR:', error?.response?.data || error);
      Alert.alert('Error', 'Terjadi kesalahan saat registrasi. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    if (showSignature && scrollRef.current) {
      setTimeout(() => {
        scrollRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [showSignature]);

  React.useEffect(() => {
    if (
      fullNameError ||
      emailError ||
      passwordError ||
      confirmPasswordError ||
      genderError ||
      roleError ||
      phoneNumberError ||
      addressError
    ) {
      Animated.timing(errorAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }).start();
    } else {
      errorAnim.setValue(0);
    }
  }, [
    fullNameError,
    emailError,
    passwordError,
    confirmPasswordError,
    genderError,
    roleError,
    phoneNumberError,
    addressError,
  ]);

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
          ref={scrollRef}
          style={styles(theme).scrollView}
          contentContainerStyle={styles(theme).scrollContent}
          showsVerticalScrollIndicator={false}
          scrollEnabled={!showSignature}
        >
          {/* Header */}
          <LinearGradient
            colors={['#264295', '#1A2E6B']}
            style={styles(theme).header}
          >
            <TouchableOpacity
              style={styles(theme).backButton}
              onPress={() => navigation.goBack()}
            >
              <Icon name="arrow-left" size={24} color={theme.white} style={styles(theme).backIcon} />
            </TouchableOpacity>
            <Text style={styles(theme).headerTitle}>Daftar Akun</Text>
          </LinearGradient>

          {/* Main Content */}
          <View style={styles(theme).mainContent}>
            <View style={styles(theme).formContainer}>
              <Text style={styles(theme).welcomeText}>Bergabung dengan GEFAMI</Text>
              <Text style={styles(theme).subText}>Isi data diri Anda untuk membuat akun baru</Text>
              
              {/* Full Name Input */}
              <Text style={styles(theme).inputLabel}>Nama Lengkap
                <Text style={{ color: theme.errorColor }}>*</Text>
              </Text>
              <View style={[
                styles(theme).inputContainer, 
                fullNameError ? { borderColor: theme.errorColor } : null
              ]}>
                <Icon name="account" size={20} color={theme.textMuted} style={styles(theme).inputIcon} />
                <TextInput
                  style={styles(theme).textInput}
                  placeholder="Masukkan Nama Lengkap"
                  placeholderTextColor={theme.textMuted}
                  value={fullName}
                  onChangeText={text => {
                    setFullName(text);
                    setFullNameError('');
                  }}
                  autoCapitalize="words"
                />
              </View>
              {fullNameError ? (<Animated.Text
                style={[
                  styles(theme).errorText,
                  {
                    opacity: errorAnim,
                    transform: [
                      {
                        translateY: errorAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [10, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                {fullNameError}
              </Animated.Text>) : null}

              {/* Email Input */}
              <Text style={styles(theme).inputLabel}>Email
                <Text style={{ color: theme.errorColor }}>*</Text>
              </Text>
              <View style={[
                styles(theme).inputContainer,
                emailError ? { borderColor: theme.errorColor } : null
              ]}>
                <Icon name="email" size={20} color={theme.textMuted} style={styles(theme).inputIcon} />
                <TextInput
                  style={styles(theme).textInput}
                  placeholder="Masukkan Email"
                  placeholderTextColor={theme.textMuted}
                  value={email}
                  onChangeText={text => {
                    setEmail(text);
                    setEmailError('');
                  }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
              {emailError ? (<Animated.Text
                style={[
                  styles(theme).errorText,
                  {
                    opacity: errorAnim,
                    transform: [
                      {
                        translateY: errorAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [10, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                {emailError}
              </Animated.Text>) : null}

              {/* Password Input */}
              <Text style={styles(theme).inputLabel}>Password
                <Text style={{ color: theme.errorColor }}>*</Text>
              </Text>
              <View style={[
                styles(theme).inputContainer,
                passwordError ? { borderColor: theme.errorColor } : null
              ]}>
                <Icon name="lock" size={20} color={theme.textMuted} style={styles(theme).inputIcon} />
                <TextInput
                  style={styles(theme).textInput}
                  placeholder="Masukkan Password"
                  placeholderTextColor={theme.textMuted}
                  value={password}
                  onChangeText={text => {
                    setPassword(text);
                    setPasswordError('');
                  }}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  style={styles(theme).eyeButton}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Icon
                    name={showPassword ? "eye" : "eye-off"}
                    size={20}
                    color={theme.textMuted}
                    style={styles(theme).eyeIcon}
                  />
                </TouchableOpacity>
              </View>
              {passwordError ? (<Animated.Text
                style={[
                  styles(theme).errorText,
                  {
                    opacity: errorAnim,
                    transform: [
                      {
                        translateY: errorAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [10, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                {passwordError}
              </Animated.Text>) : null}

              {/* Confirm Password Input */}
              <Text style={styles(theme).inputLabel}>Konfirmasi Password
                <Text style={{ color: theme.errorColor }}>*</Text>
              </Text>
              <View style={[
                styles(theme).inputContainer,
                confirmPasswordError ? { borderColor: theme.errorColor } : null
              ]}>
                <Icon name="lock-check" size={20} color={theme.textMuted} style={styles(theme).inputIcon} />
                <TextInput
                  style={styles(theme).textInput}
                  placeholder="Masukkan Konfirmasi Password"
                  placeholderTextColor={theme.textMuted}
                  value={confirmPassword}
                  onChangeText={text => {
                    setConfirmPassword(text);
                    setConfirmPasswordError('');
                  }}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  style={styles(theme).eyeButton}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  <Icon
                    name={showConfirmPassword ? "eye" : "eye-off"}
                    size={20}
                    color={theme.textMuted}
                    style={styles(theme).eyeIcon}
                  />
                </TouchableOpacity>
              </View>
              {confirmPasswordError ? (<Animated.Text
                style={[
                  styles(theme).errorText,
                  {
                    opacity: errorAnim,
                    transform: [
                      {
                        translateY: errorAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [10, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                {confirmPasswordError}
              </Animated.Text>) : null}

              {/* Gender Selection */}
              <Text style={styles(theme).inputLabel}>Jenis Kelamin
                <Text style={{ color: theme.errorColor }}>*</Text>
              </Text>
              <View style={[
                styles(theme).inputContainer,
                genderError ? { borderColor: theme.errorColor } : null
              ]}>
                <Icon name="account" size={20} color={theme.textMuted} style={styles(theme).inputIcon} />
                <TouchableOpacity
                  style={{ flex: 1 }}
                  activeOpacity={0.7}
                  onPress={() => setShowGenderOptions(!showGenderOptions)}
                >
                  <Text style={{
                    color: gender ? theme.textMain : theme.textMuted,
                    fontSize: 16,
                    paddingVertical: 8,
                  }}>
                    {gender ? gender : 'Pilih Jenis Kelamin'}
                  </Text>
                </TouchableOpacity>
                <Icon name={showGenderOptions ? "chevron-up" : "chevron-down"} size={20} color={theme.textMuted} />
              </View>
              {genderError ? (<Animated.Text
                style={[
                  styles(theme).errorText,
                  {
                    opacity: errorAnim,
                    transform: [
                      {
                        translateY: errorAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [10, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                {genderError}
              </Animated.Text>) : null}

              {/* Gender Dropdown */}
              {showGenderOptions && (
                <View style={styles(theme).dropdownBox}>
                  <TouchableOpacity
                    style={styles(theme).dropdownOption}
                    activeOpacity={0.6}
                    onPress={() => {
                      setGender('Laki-laki');
                      setShowGenderOptions(false);
                      setGenderError('');
                    }}
                  >
                    <Text style={styles(theme).dropdownText}>Laki-laki</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles(theme).dropdownOption}
                    activeOpacity={0.6}
                    onPress={() => {
                      setGender('Perempuan');
                      setShowGenderOptions(false);
                      setGenderError('');
                    }}
                  >
                    <Text style={styles(theme).dropdownText}>Perempuan</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Jabatan/Role Selection */}
              <Text style={styles(theme).inputLabel}>Jabatan
                <Text style={{ color: theme.errorColor }}>*</Text>
              </Text>
              <View style={[
                styles(theme).inputContainer,
                roleError ? { borderColor: theme.errorColor } : null
              ]}>
                <Icon name="briefcase" size={20} color={theme.textMuted} style={styles(theme).inputIcon} />
                <TouchableOpacity
                  style={{ flex: 1 }}
                  activeOpacity={0.7}
                  onPress={() => setShowRoleOptions(!showRoleOptions)}
                  disabled={loading}
                >
                  <Text style={{
                    color: selectedRole ? theme.textMain : theme.textMuted,
                    fontSize: 16,
                    paddingVertical: 8,
                  }}>
                    {selectedRole ? selectedRole : loading ? 'Memuat jabatan...' : 'Pilih Jabatan'}
                  </Text>
                </TouchableOpacity>
                <Icon name={showRoleOptions ? "chevron-up" : "chevron-down"} size={20} color={theme.textMuted} />
              </View>
              {roleError ? (<Animated.Text
                style={[
                  styles(theme).errorText,
                  {
                    opacity: errorAnim,
                    transform: [
                      {
                        translateY: errorAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [10, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                {roleError}
              </Animated.Text>) : null}
              {error ? <Text style={styles(theme).errorText}>{error}</Text> : null}
              {showRoleOptions && !loading && (
                <View style={styles(theme).dropdownBox}>
                  {roles.map((role, idx) => (
                    <TouchableOpacity
                      key={role.RoleName + idx}
                      style={styles(theme).dropdownOption}
                      activeOpacity={0.6}
                      onPress={() => {
                        setSelectedRole(role.RoleName);
                        setShowRoleOptions(false);
                        setRoleError('');
                      }}
                    >
                      <Text style={styles(theme).dropdownText}>{role.RoleName}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Phone Number Input */}
              <Text style={styles(theme).inputLabel}>Nomor Telepon
                <Text style={{ color: theme.errorColor }}>*</Text>
              </Text>
              <View style={[
                styles(theme).inputContainer,
                phoneNumberError ? { borderColor: theme.errorColor } : null
              ]}>
                <Icon name="phone" size={20} color={theme.textMuted} style={styles(theme).inputIcon} />
                <TextInput
                  style={styles(theme).textInput}
                  placeholder="Masukkan Nomor Telepon"
                  placeholderTextColor={theme.textMuted}
                  value={phoneNumber}
                  onChangeText={text => {
                    setPhoneNumber(text.replace(/[^0-9]/g, ''));
                    setPhoneNumberError('');
                  }}
                  keyboardType="phone-pad"
                  maxLength={15}
                />
              </View>
              {phoneNumberError ? (<Animated.Text
                style={[
                  styles(theme).errorText,
                  {
                    opacity: errorAnim,
                    transform: [
                      {
                        translateY: errorAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [10, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                {phoneNumberError}
              </Animated.Text>) : null}

              {/* Address Input */}
              <Text style={styles(theme).inputLabel}>Alamat Lengkap
                <Text style={{ color: theme.errorColor }}>*</Text>
              </Text>
              <View style={[
                styles(theme).inputContainer,
                addressError ? { borderColor: theme.errorColor } : null
              ]}>
                <Icon name="home" size={20} color={theme.textMuted} style={styles(theme).inputIcon} />
                <TextInput
                  style={[styles(theme).textInput, styles(theme).addressInput]}
                  placeholder="Masukkan Alamat Lengkap"
                  placeholderTextColor={theme.textMuted}
                  value={address}
                  onChangeText={text => {
                    setAddress(text);
                    setAddressError('');
                  }}
                  multiline={true}
                  numberOfLines={3}
                />
              </View>
              {addressError ? (<Animated.Text
                style={[
                  styles(theme).errorText,
                  {
                    opacity: errorAnim,
                    transform: [
                      {
                        translateY: errorAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [10, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                {addressError}
              </Animated.Text>) : null}

              {/* Signature Input */}
              <Text style={styles(theme).inputLabel}>Tanda Tangan
                <Text style={{ color: theme.errorColor }}>*</Text>
              </Text>
              <View style={styles(theme).signatureContainer}>
                {showSignature ? (
                  <SignatureCanvas
                    onSave={img => {
                      setSignatureImage(img);
                      setShowSignature(false);
                      console.log('signatureImage:', signatureImage);
                    }}
                    onCancel={() => setShowSignature(false)}
                  />
                ) : (
                  <>
                    <TouchableOpacity
                      style={styles(theme).signatureButton}
                      onPress={() => setShowSignature(true)}
                    >
                      <Icon name="pen" size={20} color={theme.primaryBlue} />
                      <Text style={styles(theme).signatureButtonText}>
                        {signatureImage ? 'Ubah Tanda Tangan' : 'Tambah Tanda Tangan'}
                      </Text>
                    </TouchableOpacity>
                    
                    {signatureImage && !showSignature && (
                      <View style={{
                        alignItems: 'center',
                        marginTop: 8,
                        marginBottom: 8,
                      }}>
                        <Text style={[styles(theme).inputLabel, { alignSelf: 'flex-start' }]}>Pratinjau</Text>
                        <View
                          style={{
                            borderWidth: 1,
                            borderColor: '#e0e0e0',
                            borderRadius: 10,
                            backgroundColor: '#fff',
                            padding: 10,
                            width: '100%',
                            alignItems: 'center',
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: 2 },
                            shadowOpacity: 0.06,
                            shadowRadius: 6,
                            elevation: 2,
                          }}
                        >
                          <Image
                            source={{ uri: 'file://' + signatureImage }}
                            style={{
                              width: '100%',
                              height: 90,
                              borderRadius: 6,
                              resizeMode: 'contain',
                            }}
                          />
                        </View>
                      </View>
                    )}
                  </>
                )}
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
    </SafeAreaView>
  );
};

const styles = (theme: ColorScheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#1A2E6B',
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
    backIcon: {},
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
      borderRadius: 16, 
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.sm,
      marginBottom: SPACING.md,
      borderWidth: 1,
      borderColor: theme.borderColor,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
      elevation: 2,
    },
    inputLabel: {
      fontSize: 15,
      color: theme.textMain,
      marginBottom: 2,
      marginLeft: 18,
      fontWeight: '500',
    },
    inputIcon: {
      marginRight: SPACING.sm,
      fontSize: 20,
    },
    eyeIcon: {
      fontSize: 20,
    },
    dropdownIcon: {
      fontSize: 20,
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
      textAlignVertical: 'center',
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
    dropdownBox: {
      marginTop: -SPACING.sm,
      marginBottom: SPACING.md,
      backgroundColor: theme.backgroundMain,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.borderColor,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
      elevation: 2,
      zIndex: 10,
    },
    dropdownOption: {
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.borderColor,
    },
    dropdownText: {
      fontSize: 16,
      color: theme.textMain,
    },
    errorText: {
      color: theme.errorColor,
      marginTop: -12,
      marginBottom: 16,
      marginLeft: 18,
      fontSize: 13,
    },

    signatureContainer: {
      marginBottom: 16,
    },
    signatureLabel: {
      fontSize: 16,
      color: theme.textMain,
      marginBottom: 8,
      fontWeight: '600',
    },
    signatureButton: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.primaryBlue,
      borderRadius: 10,
      padding: 12,
      justifyContent: 'center',
      backgroundColor: '#F3F4F6',
    },
    signatureButtonText: {
      color: theme.primaryBlue,
      fontWeight: 'bold',
      marginLeft: 8,
      fontSize: 16,
    },
  });

export default RegisterScreen;