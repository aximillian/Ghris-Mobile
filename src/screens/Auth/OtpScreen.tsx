import React, { useState } from 'react';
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
  ActivityIndicator,
  Animated,
  useColorScheme,
  Alert
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { VerifyOtpApi, RegisterApi } from '../../services/api/AuthApi';
import { RootStackParamList } from '../../navigation/types';
import { StackScreenProps } from '@react-navigation/stack';
import { COLORS, DARK_COLORS, ColorScheme } from '../../constants/colors';
import { SPACING } from '../../constants/layout';

type OtpScreenProps = StackScreenProps<RootStackParamList, 'OtpScreen'>;

const OtpScreen: React.FC<OtpScreenProps> = ({ route, navigation }) => {
  const { email, payload, signatureImage} = route.params;
  const colorScheme = useColorScheme();
  const theme: ColorScheme = colorScheme === 'dark' ? DARK_COLORS : COLORS;

  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [errorAnim] = useState(new Animated.Value(0));

  const handleVerifyOtp = async () => {
    setOtpError('');
    if (!otp || otp.length < 6) {
      setOtpError('*Kode OTP harus 6 digit');
      return;
    }
    setIsLoading(true);
    try {
      await VerifyOtpApi(email, otp);
      await RegisterApi(payload, signatureImage ?? undefined);
      setIsLoading(false);
      Alert.alert(
        'Success',
        'Registrasi berhasil! Silakan login.',
        [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
      );
    } catch (error: any) {
      setIsLoading(false);
      setOtpError(error?.response?.data?.message || 'OTP salah atau gagal verifikasi.');
    }
  };

  React.useEffect(() => {
    if (otpError) {
      Animated.timing(errorAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }).start();
    } else {
      errorAnim.setValue(0);
    }
  }, [otpError]);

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
            <Text style={styles(theme).headerTitle}>Verifikasi OTP</Text>
          </LinearGradient>

          {/* Main Content */}
          <View style={styles(theme).mainContent}>
            <View style={styles(theme).formContainer}>
              <Text style={styles(theme).welcomeText}>Cek Email Anda</Text>
              <Text style={styles(theme).subText}>
                Masukkan kode OTP yang telah dikirim ke email <Text style={{ fontWeight: 'bold', color: theme.primaryBlue }}>{email}</Text>
              </Text>

              {/* OTP Input */}
              <View style={[
                styles(theme).inputContainer,
                otpError ? { borderColor: '#E57373' } : null
              ]}>
                <Icon name="shield-key" size={20} color={theme.textMuted} style={styles(theme).inputIcon} />
                <TextInput
                  style={styles(theme).textInput}
                  placeholder="Kode OTP"
                  placeholderTextColor={theme.textMuted}
                  value={otp}
                  onChangeText={setOtp}
                  keyboardType="numeric"
                  maxLength={6}
                  autoFocus
                />
              </View>
              {otpError ? (
                <Animated.Text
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
                  {otpError}
                </Animated.Text>
              ) : null}

              {/* Verifikasi Button */}
              <TouchableOpacity
                style={[styles(theme).loginButton, isLoading && styles(theme).disabledButton]}
                onPress={handleVerifyOtp}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color={theme.white} />
                ) : (
                  <Text style={styles(theme).loginButtonText}>Verifikasi</Text>
                )}
              </TouchableOpacity>

              {/* Kembali ke Register */}
              <View style={styles(theme).registerContainer}>
                <Text style={styles(theme).registerText}>Belum dapat kode? </Text>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                  <Text style={styles(theme).registerLink}>Kembali</Text>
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
    inputIcon: {
      marginRight: SPACING.sm,
      fontSize: 20,
    },
    textInput: {
      flex: 1,
      fontSize: 16,
      color: theme.textMain,
      paddingVertical: SPACING.sm,
      letterSpacing: 4,
      textAlign: 'center',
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
    disabledButton: {
      backgroundColor: theme.textMuted,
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
      color: '#E57373',
      marginTop: -12,
      marginBottom: 8,
      marginLeft: 8,
      fontSize: 13,
    },
  });

export default OtpScreen;