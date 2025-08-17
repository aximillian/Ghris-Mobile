import 'react-native-gesture-handler';
import { enableScreens } from 'react-native-screens';
enableScreens();
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import NavApp from './src/navigation/NavApp';

export default function App() {
  return (
    <NavigationContainer>
      <NavApp />
      <Toast />
    </NavigationContainer>
  );
}