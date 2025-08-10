import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, Dimensions, KeyboardAvoidingView, Platform } from 'react-native';
import CheckBox from '@react-native-community/checkbox';
import { useNavigation } from '@react-navigation/native';
import { COLORS, DARK_COLORS } from '../../constants/colors';
import { SPACING, BORDER_RADIUS, TYPOGRAPHY, SHADOW } from '../../constants/layout';
import { useColorScheme } from 'react-native';

const { width } = Dimensions.get('window');

export default function LoginScreen() {
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? DARK_COLORS : COLORS;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.backgroundMain }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles(theme).container}>
        <Image
          source={require('../../assets/ic_launcher_.png')}
          style={styles(theme).logo}
          resizeMode="contain"
        />
        <Text style={styles(theme).title}>Welcome Back</Text>
        <Text style={styles(theme).subtitle}>Sign in to continue</Text>

        <View style={styles(theme).inputContainer}>
          <Text style={styles(theme).label}>Email</Text>
          <TextInput
            style={styles(theme).input}
            placeholder="Enter your email"
            placeholderTextColor={theme.textLight}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={styles(theme).inputContainer}>
          <Text style={styles(theme).label}>Password</Text>
          <TextInput
            style={styles(theme).input}
            placeholder="Enter your password"
            placeholderTextColor={theme.textLight}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        <View style={styles(theme).row}>
          <View style={styles(theme).checkboxContainer}>
            <CheckBox
              value={rememberMe}
              onValueChange={setRememberMe}
              tintColors={{ true: theme.primaryGreen, false: theme.borderColor }}
            />
            <Text style={styles(theme).checkboxLabel}>Remember me</Text>
          </View>
          {/* Uncomment jika ada screen ForgotPassword */}
          {/* <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
            <Text style={styles(theme).forgot}>Forgot Password?</Text>
          </TouchableOpacity> */}
        </View>

        <TouchableOpacity style={styles(theme).loginButton}>
          <Text style={styles(theme).loginButtonText}>Login</Text>
        </TouchableOpacity>

        <View style={styles(theme).registerContainer}>
          <Text style={styles(theme).registerText}>Don't have an account?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles(theme).registerLink}> Register</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = (theme: typeof COLORS) =>
  StyleSheet.create({
    container: {
      flex: 1,
      padding: SPACING.screen,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.backgroundMain,
    },
    logo: {
      width: width * 0.28,
      height: width * 0.28,
      marginBottom: SPACING.lg,
    },
    title: {
      fontSize: TYPOGRAPHY.size.xxl,
      fontWeight: '700',
      color: theme.primaryBlue,
      marginBottom: SPACING.sm,
    },
    subtitle: {
      fontSize: TYPOGRAPHY.size.md,
      color: theme.textMuted,
      marginBottom: SPACING.xl,
    },
    inputContainer: {
      width: '100%',
      marginBottom: SPACING.md,
    },
    label: {
      fontSize: TYPOGRAPHY.size.sm,
      color: theme.textMuted,
      marginBottom: 4,
      marginLeft: 2,
    },
    input: {
      width: '100%',
      backgroundColor: theme.backgroundCard,
      borderRadius: BORDER_RADIUS.md,
      padding: SPACING.md,
      fontSize: TYPOGRAPHY.size.md,
      color: theme.textMain,
      borderWidth: 1,
      borderColor: theme.borderColor,
      ...SHADOW.xs,
    },
    row: {
      width: '100%',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: SPACING.lg,
    },
    checkboxContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    checkboxLabel: {
      color: theme.textMain,
      fontSize: TYPOGRAPHY.size.base,
      marginLeft: 4,
    },
    forgot: {
      color: theme.primaryBlue,
      fontSize: TYPOGRAPHY.size.base,
      fontWeight: '500',
    },
    loginButton: {
      width: '100%',
      backgroundColor: theme.primaryGreen,
      paddingVertical: SPACING.md,
      borderRadius: BORDER_RADIUS.button,
      alignItems: 'center',
      marginBottom: SPACING.lg,
      ...SHADOW.sm,
    },
    loginButtonText: {
      color: theme.white,
      fontSize: TYPOGRAPHY.size.lg,
      fontWeight: '700',
      letterSpacing: 1,
    },
    registerContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    registerText: {
      color: theme.textMuted,
      fontSize: TYPOGRAPHY.size.base,
    },
    registerLink: {
      color: theme.primaryBlue,
      fontWeight: '600',
      fontSize: TYPOGRAPHY.size.base,
    },
  });