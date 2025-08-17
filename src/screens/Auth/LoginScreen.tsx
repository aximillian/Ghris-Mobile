import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  useColorScheme,
  ActivityIndicator,
  Animated
} from 'react-native';
import Toast from 'react-native-toast-message';
import CheckBox from '@react-native-community/checkbox';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation, NavigationProp, useFocusEffect } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/types';
import { COLORS, DARK_COLORS, ColorScheme } from '../../constants/colors';
import { SPACING } from '../../constants/layout';
import { LoginApi } from '../../services/api/AuthApi';

const LoginScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const theme: ColorScheme = colorScheme === 'dark' ? DARK_COLORS : COLORS;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loginError, setLoginError] = useState('');
  const [errorAnim] = useState(new Animated.Value(0));

  const handleLogin = useCallback(async () => {
    let valid = true;
    setEmailError('');
    setPasswordError('');
    setLoginError('');

    if (!email.trim()) {
      setEmailError('*Email wajib diisi');
      valid = false;
    } else if (!/^[A-Za-z0-9._%+-]+@gmail\.com$/.test(email.trim())) {
      setEmailError('*Email harus menggunakan format @_ _ _ _.com');
      valid = false;
    }
    if (!password) {
      setPasswordError('*Password wajib diisi');
      valid = false;
    }
    if (!valid) return;

    setIsLoading(true);
    try {
      const payload = {
        UserEmail: email.trim().toLowerCase(),
        UserPassword: password,
        rememberMe: rememberMe,
      };
      await LoginApi(payload);
      Toast.show({
        type: 'success',
        text1: 'Login Berhasil',
        text2: 'Selamat datang kembali!',
      });
      navigation.reset({
        index: 0,
        routes: [{ name: 'Home' }],
      });
    } catch (error: any) {
      const msg = error?.response?.data?.message || 'Terjadi kesalahan saat login';
      setLoginError(msg);
      Toast.show({
        type: 'error',
        text1: 'Login Gagal',
        text2: msg,
      });
    } finally {
      setIsLoading(false);
    }
  }, [email, password, rememberMe, navigation]);

  React.useEffect(() => {
    if (emailError || passwordError || loginError) {
      Animated.timing(errorAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }).start();
    } else {
      errorAnim.setValue(0);
    }
  }, [emailError, passwordError, loginError]);

  useFocusEffect(
    useCallback(() => {
      setEmail('');
      setPassword('');
      setEmailError('');
      setPasswordError('');
      setLoginError('');
      setShowPassword(false);
      setIsLoading(false);
    }, [])
  );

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
            <Text style={styles(theme).headerTitle}>Masuk Akun</Text>
          </LinearGradient>

          {/* Logo */}
          <View style={styles(theme).logoContainer}>
            <Icon name="account-circle" size={88} color={theme.white} />
          </View>

          {/* Main Content */}
          <View style={styles(theme).mainContent}>
              <Text style={styles(theme).welcomeText}>Selamat Datang di GEFAMI</Text>
              <Text style={styles(theme).subText}>Masuk untuk melanjutkan ke aplikasi</Text>
              
              {/* Email Input */}
              <View style={{ marginBottom: 4 }}>
              <Text style={styles(theme).inputLabel}>Email
                <Text style={{ color: theme.errorColor }}>*</Text>
              </Text>
              </View>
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
              {emailError ? (
                <Animated.Text
                  style={[
                    styles(theme).errorText,
                    { opacity: errorAnim, transform: [{ translateY: errorAnim.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }
                  ]}
                >
                  {emailError}
                </Animated.Text>
              ) : null}

              {/* Password Input */}
              <View style={{ marginBottom: 4 }}>
                <Text style={styles(theme).inputLabel}>Password
                  <Text style={{ color: theme.errorColor }}>*</Text>
                </Text>
              </View>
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
              {passwordError ? (
                <Animated.Text
                  style={[
                    styles(theme).errorText,
                    { opacity: errorAnim, transform: [{ translateY: errorAnim.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }
                  ]}
                >
                  {passwordError}
                </Animated.Text>
              ) : null}
      
              {/* Login Error */}
              {loginError ? (
                <Animated.Text
                  style={[
                    styles(theme).errorText,
                    { opacity: errorAnim, transform: [{ translateY: errorAnim.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }
                  ]}
                >
                  {loginError}
                </Animated.Text>
              ) : null}
            
              {/* Remember Me */}
              <View style={styles(theme).row}>
                <View style={styles(theme).checkboxContainer}>
                  <CheckBox
                    value={rememberMe}
                    onValueChange={setRememberMe}
                    tintColors={{ true: theme.primaryGreen, false: theme.borderColor }}
                  />
                  <Text style={styles(theme).checkboxLabel}>Ingat saya</Text>
                </View>
                <TouchableOpacity>
                  <Text style={styles(theme).forgot}>Lupa Password?</Text>
                </TouchableOpacity>
            </View>
            
              {/* Login Button */}
              <TouchableOpacity
                style={styles(theme).loginButton}
                onPress={handleLogin}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color={theme.white} />
                ) : (
                  <Text style={styles(theme).loginButtonText}>Masuk</Text>
                )}
              </TouchableOpacity>
            
              {/* Register Link */}
              <View style={styles(theme).registerContainer}>
                <Text style={styles(theme).registerText}>Belum punya akun? </Text>
                <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                  <Text style={styles(theme).registerLink}>Daftar di sini</Text>
                </TouchableOpacity>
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
    logoContainer: {
      alignItems: 'center',
      marginTop: 32,
      marginBottom: 16,
    },
    mainContent: {
      flex: 1,
      backgroundColor: theme.white,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingTop: SPACING.xl,
      paddingHorizontal: 24,
      paddingBottom: 32,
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
    textInput: {
      flex: 1,
      fontSize: 16,
      color: theme.textMain,
      paddingVertical: SPACING.sm,
    },
    eyeButton: {
      padding: SPACING.xs,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: SPACING.md,
    },
    checkboxContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    checkboxLabel: {
      color: theme.textMain,
      fontSize: 16,
      marginLeft: 4,
    },
    forgot: {
      color: theme.primaryBlue,
      fontSize: 16,
      fontWeight: '500',
    },
    loginButton: {
      backgroundColor: theme.primaryGreen,
      borderRadius: 16,
      paddingVertical: SPACING.md,
      alignItems: 'center',
      marginTop: SPACING.lg,
      marginBottom: SPACING.md,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.10,
      shadowRadius: 8,
      elevation: 4,
    },
    loginButtonText: {
      color: theme.white,
      fontSize: 16,
      fontWeight: '600',
    },
    registerContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: SPACING.md,
    },
    registerText: {
      fontSize: 16,
      color: theme.textMuted,
    },
    registerLink: {
      fontSize: 16,
      color: theme.primaryBlue,
      fontWeight: '600',
    },
    errorText: {
      color: theme.errorColor,
      marginTop: -12,
      marginBottom: 8,
      marginLeft: 18,
      fontSize: 13,
    },
  });

export default LoginScreen;