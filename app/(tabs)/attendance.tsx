// app/(tabs)/attendance.tsx
import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MapPin, CheckCircle, XCircle, Navigation } from 'lucide-react-native';
import { useLocation } from '../../hooks/useLocation';
import { markAttendance } from '../../services/api';

export default function AttendanceScreen() {
  const { location, isWithinRange, distance, refreshLocation } = useLocation();
  const [loading, setLoading] = useState(false);

  const handleMarkAttendance = async (type: 'checkin' | 'checkout') => {
    if (!location) {
      Alert.alert('Error', 'Unable to get your location. Please enable location services.');
      return;
    }

    if (!isWithinRange) {
      Alert.alert(
        'Out of Range',
        `You are ${distance}m away from office. Please move closer to mark attendance.`
      );
      return;
    }

    setLoading(true);
    try {
      await markAttendance(type, location.latitude, location.longitude);
      Alert.alert(
        'Success',
        `${type === 'checkin' ? 'Check-in' : 'Check-out'} marked successfully!`
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to mark attendance');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Mark Attendance</Text>
          <Text style={styles.subtitle}>
            Tap the button below to mark your attendance
          </Text>
        </View>

        {/* Location Status Card */}
        <View style={[
          styles.locationCard,
          isWithinRange ? styles.locationCardSuccess : styles.locationCardWarning
        ]}>
          <View style={styles.locationHeader}>
            <MapPin 
              color={isWithinRange ? '#10b981' : '#ef4444'} 
              size={32} 
            />
            <View style={styles.locationInfo}>
              <Text style={styles.locationTitle}>Location Status</Text>
              <Text style={[
                styles.locationStatus,
                isWithinRange ? styles.textSuccess : styles.textDanger
              ]}>
                {location ? (
                  isWithinRange 
                    ? '✓ Within Office Range' 
                    : '✗ Outside Office Range'
                ) : (
                  'Getting location...'
                )}
              </Text>
            </View>
          </View>

          <View style={styles.locationDetails}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Distance:</Text>
              <Text style={styles.detailValue}>
                {location ? `${distance}m from office` : '---'}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Allowed Range:</Text>
              <Text style={styles.detailValue}>Within 100m</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Coordinates:</Text>
              <Text style={styles.detailValue}>
                {location ? `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}` : '---'}
              </Text>
            </View>
          </View>

          <TouchableOpacity 
            style={styles.refreshButton}
            onPress={refreshLocation}
          >
            <Navigation color="#3b82f6" size={16} />
            <Text style={styles.refreshButtonText}>Refresh Location</Text>
          </TouchableOpacity>
        </View>

        {/* Attendance Buttons */}
        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={[
              styles.attendanceButton,
              styles.checkinButton,
              (!isWithinRange || loading) && styles.buttonDisabled
            ]}
            onPress={() => handleMarkAttendance('checkin')}
            disabled={!isWithinRange || loading}
          >
            <CheckCircle color="#fff" size={32} />
            <Text style={styles.buttonText}>Check In</Text>
            <Text style={styles.buttonSubtext}>Mark your arrival</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.attendanceButton,
              styles.checkoutButton,
              (!isWithinRange || loading) && styles.buttonDisabled
            ]}
            onPress={() => handleMarkAttendance('checkout')}
            disabled={!isWithinRange || loading}
          >
            <XCircle color="#fff" size={32} />
            <Text style={styles.buttonText}>Check Out</Text>
            <Text style={styles.buttonSubtext}>Mark your departure</Text>
          </TouchableOpacity>
        </View>

        {/* Info Box */}
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>Important Notes:</Text>
          <Text style={styles.infoText}>
            • You must be within 100 meters of the office to mark attendance
          </Text>
          <Text style={styles.infoText}>
            • Location services must be enabled on your device
          </Text>
          <Text style={styles.infoText}>
            • You can only mark each type once per day
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
  locationCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 2,
  },
  locationCardSuccess: {
    borderColor: '#d1fae5',
    backgroundColor: '#f0fdf4',
  },
  locationCardWarning: {
    borderColor: '#fecaca',
    backgroundColor: '#fef2f2',
  },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  locationInfo: {
    marginLeft: 12,
    flex: 1,
  },
  locationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  locationStatus: {
    fontSize: 14,
    fontWeight: '600',
  },
  textSuccess: {
    color: '#10b981',
  },
  textDanger: {
    color: '#ef4444',
  },
  locationDetails: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#eff6ff',
  },
  refreshButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3b82f6',
    marginLeft: 8,
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  attendanceButton: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  checkinButton: {
    backgroundColor: '#10b981',
  },
  checkoutButton: {
    backgroundColor: '#f59e0b',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 12,
  },
  buttonSubtext: {
    color: '#fff',
    fontSize: 12,
    marginTop: 4,
    opacity: 0.9,
  },
  infoBox: {
    backgroundColor: '#eff6ff',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e40af',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 13,
    color: '#1e40af',
    marginBottom: 4,
    lineHeight: 20,
  },
});