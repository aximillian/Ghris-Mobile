import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

interface HomeScreenProps {
  onLogout: () => void;
  onGoToDependencyTest?: () => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onLogout, onGoToDependencyTest }) => {
  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Apakah Anda yakin ingin keluar?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            // Clear user session and navigate to login
            onLogout();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#264295" />
      
      {/* Header */}
      <LinearGradient colors={['#264295', '#1A2E6B']} style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.greeting}>Selamat Datang</Text>
            <Text style={styles.username}>John Doe</Text>
          </View>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Main Content */}
      <View style={styles.content}>
        <Text style={styles.title}>Dashboard GEFAMI HRIS</Text>
        
        <View style={styles.menuGrid}>
          <TouchableOpacity style={styles.menuItem}>
            <LinearGradient colors={['#6BB67E', '#4A9B60']} style={styles.menuGradient}>
              <Text style={styles.menuIcon}>⏰</Text>
              <Text style={styles.menuText}>Kehadiran</Text>
            </LinearGradient>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.menuItem}>
            <LinearGradient colors={['#F59E0B', '#D97706']} style={styles.menuGradient}>
              <Text style={styles.menuIcon}>🏖️</Text>
              <Text style={styles.menuText}>Cuti & Izin</Text>
            </LinearGradient>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.menuItem}>
            <LinearGradient colors={['#EF4444', '#DC2626']} style={styles.menuGradient}>
              <Text style={styles.menuIcon}>💰</Text>
              <Text style={styles.menuText}>Payroll</Text>
            </LinearGradient>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.menuItem}>
            <LinearGradient colors={['#8B5CF6', '#7C3AED']} style={styles.menuGradient}>
              <Text style={styles.menuIcon}>👤</Text>
              <Text style={styles.menuText}>Profile</Text>
            </LinearGradient>
          </TouchableOpacity>
          
          {onGoToDependencyTest && (
            <TouchableOpacity style={styles.menuItem} onPress={onGoToDependencyTest}>
              <LinearGradient colors={['#F59E0B', '#D97706']} style={styles.menuGradient}>
                <Text style={styles.menuIcon}>🧪</Text>
                <Text style={styles.menuText}>Test Dependencies</Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Quick Stats</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>22</Text>
              <Text style={styles.statLabel}>Hari Hadir</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>5</Text>
              <Text style={styles.statLabel}>Sisa Cuti</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>0</Text>
              <Text style={styles.statLabel}>Terlambat</Text>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FFFE',
  },
  header: {
    paddingTop: 20,
    paddingBottom: 24,
    paddingHorizontal: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
  },
  username: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: '700',
    marginTop: 4,
  },
  logoutButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  logoutText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 32,
    textAlign: 'center',
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  menuItem: {
    width: '48%',
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: 'rgba(0, 0, 0, 0.1)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  menuGradient: {
    padding: 24,
    alignItems: 'center',
    minHeight: 120,
    justifyContent: 'center',
  },
  menuIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  menuText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
    textAlign: 'center',
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    elevation: 4,
    shadowColor: 'rgba(0, 0, 0, 0.1)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 16,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: '#264295',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
});

export default HomeScreen;
