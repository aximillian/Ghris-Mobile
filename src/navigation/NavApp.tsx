import React from 'react';
import { createStackNavigator, CardStyleInterpolators, TransitionPresets } from '@react-navigation/stack';
import { RootStackParamList } from './types';
import SplashScreen from '../screens/Onboarding/SplashScreen';
import Onboarding1 from '../screens/Onboarding/Onboarding';
import Onboarding2 from '../screens/Onboarding/Onboarding2';
import Onboarding3 from '../screens/Onboarding/Onboarding3';
import LoginScreen from '../screens/Auth/LoginScreen';
import RegisterScreen from '../screens/Auth/RegisterScreen';
import OtpScreen from '../screens/Auth/OtpScreen';
import HomeScreen from '../screens/Home/HomeScreen';

const Stack = createStackNavigator<RootStackParamList>();

export default function NavApp() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        ...TransitionPresets.FadeFromBottomAndroid,
      }}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen
        name="Onboarding1"
        component={Onboarding1}
        options={{
          cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
          gestureEnabled: true,
        }}
      />
      <Stack.Screen
        name="Onboarding2"
        component={Onboarding2}
        options={{
          cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS, 
          gestureEnabled: true,
        }}
      />
      <Stack.Screen
        name="Onboarding3"
        component={Onboarding3}
        options={{
          cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
          gestureEnabled: true,
        }}
      />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="OtpScreen" component={OtpScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Home">
        {props => (
          <HomeScreen
            {...props}
            onLogout={() => props.navigation.reset({ index: 0, routes: [{ name: 'Login' }] })}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}