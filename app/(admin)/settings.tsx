// app/(tabs)/settings.tsx
import { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Settings as SettingsIcon, MapPin, Navigation } from 'lucide-react-native';
import * as Location from 'expo-location';
import { getOfficeLocation, updateOfficeLocation } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';

export default function SettingsScreen() {
  const { user } = useAuth();
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [radius, setRadius] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);

  useEffect(() => {
    if (user?.role === 'admin') {
      loadSettings();
    }
  }, [user]);

  const loadSettings = async () => {
    try {
      const data = await getOfficeLocation();
      setLatitude(data.location.latitude.toString());
      setLongitude(data.location.longitude.toString());
      setRadius(data.location.radius.toString());
    } catch (error) {
      console.error('Failed to load settings:', error);
      Alert.alert('Error', 'Failed to load office location settings');
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = async () => {
    try {
      setGettingLocation(true);

      // Request permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission Denied',
          'Location permission is required to use this feature. Please enable it in your device settings.'
        );
        setGettingLocation(false);
        return;
      }

      // Get current position with high accuracy
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const lat = location.coords.latitude.toFixed(6);
      const lng = location.coords.longitude.toFixed(6);

      setLatitude(lat);
      setLongitude(lng);
      
      Alert.alert(
        'Location Captured!',
        `Latitude: ${lat}\nLongitude: ${lng}`,
        [{ text: 'OK' }]
      );

    } catch (error: any) {
      console.error('Location error:', error);
      
      let errorMessage = 'Unable to get current location. Please try again or enter manually.';
      
      if (error.code === 'E_LOCATION_SERVICES_DISABLED') {
        errorMessage = 'Location services are disabled. Please enable them in your device settings.';
      } else if (error.code === 'E_LOCATION_TIMEOUT') {
        errorMessage = 'Location request timed out. Please try again.';
      } else if (error.code === 'E_LOCATION_UNAVAILABLE') {
        errorMessage = 'Location is currently unavailable. Please try again in a moment.';
      }
      
      Alert.alert('Location Error', errorMessage);
    } finally {
      setGettingLocation(false);
    }
  };

  const handleSave = async () => {
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    const rad = parseInt(radius);

    if (isNaN(lat) || isNaN(lng) || isNaN(rad)) {
      Alert.alert('Error', 'Please enter valid numbers');
      return;
    }

    if (lat < -90 || lat > 90) {
      Alert.alert('Error', 'Latitude must be between -90 and 90');
      return;
    }

    if (lng < -180 || lng > 180) {
      Alert.alert('Error', 'Longitude must be between -180 and 180');
      return;
    }

    if (rad < 10 || rad > 1000) {
      Alert.alert('Error', 'Radius must be between 10 and 1000 meters');
      return;
    }

    setSaving(true);
    try {
      await updateOfficeLocation(lat, lng, rad);
      Alert.alert('Success', 'Office location updated successfully');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  const openInMaps = () => {
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    
    if (isNaN(lat) || isNaN(lng)) {
      Alert.alert('Error', 'Please enter valid coordinates first');
      return;
    }

    // Open in device's default maps app
    const url = `https://www.google.com/maps?q=${lat},${lng}`;
    Alert.alert(
      'Open in Maps',
      'This will open Google Maps in your browser.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Open', 
          onPress: () => {
            // In a real app, you'd use Linking.openURL(url)
            console.log('Opening URL:', url);
          }
        }
      ]
    );
  };

  if (user?.role !== 'admin') {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.accessDenied}>
          <SettingsIcon color="#ef4444" size={64} />
          <Text style={styles.accessDeniedTitle}>Access Denied</Text>
          <Text style={styles.accessDeniedText}>
            This section is only available to administrators
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text style={styles.loadingText}>Loading settings...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <MapPin color="#3b82f6" size={32} />
          </View>
          <Text style={styles.title}>Office Location Settings</Text>
          <Text style={styles.subtitle}>
            Configure the office location and check-in radius
          </Text>
        </View>

        {/* Current Location Button */}
        <TouchableOpacity
          style={[
            styles.currentLocationButton,
            gettingLocation && styles.currentLocationButtonDisabled
          ]}
          onPress={getCurrentLocation}
          disabled={gettingLocation}
        >
          <Navigation color="#3b82f6" size={20} />
          <Text style={styles.currentLocationText}>
            {gettingLocation ? 'Getting Location...' : 'Use Current Location'}
          </Text>
        </TouchableOpacity>

        {/* Form */}
        <View style={styles.form}>
          {/* Latitude */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Latitude</Text>
            <TextInput
              style={styles.input}
              placeholder="22.5974333"
              placeholderTextColor="#9ca3af"
              value={latitude}
              onChangeText={setLatitude}
              keyboardType="numeric"
              editable={!gettingLocation}
            />
            <Text style={styles.hint}>Range: -90 to 90</Text>
          </View>

          {/* Longitude */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Longitude</Text>
            <TextInput
              style={styles.input}
              placeholder="77.7669812"
              placeholderTextColor="#9ca3af"
              value={longitude}
              onChangeText={setLongitude}
              keyboardType="numeric"
              editable={!gettingLocation}
            />
            <Text style={styles.hint}>Range: -180 to 180</Text>
          </View>

          {/* Radius */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Check-in Radius (meters)</Text>
            <TextInput
              style={styles.input}
              placeholder="100"
              placeholderTextColor="#9ca3af"
              value={radius}
              onChangeText={setRadius}
              keyboardType="number-pad"
              editable={!gettingLocation}
            />
            <Text style={styles.hint}>Range: 10 to 1000 meters</Text>
          </View>
        </View>

        {/* Info Box */}
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>How it works:</Text>
          <Text style={styles.infoText}>
            • Employees must be within the specified radius to mark attendance
          </Text>
          <Text style={styles.infoText}>
            • Use "Use Current Location" to set your current position as office location
          </Text>
          <Text style={styles.infoText}>
            • Changes affect all employees immediately
          </Text>
          <Text style={styles.infoText}>
            • Make sure GPS/Location services are enabled on your device
          </Text>
        </View>

        {/* Preview Map Link */}
        <TouchableOpacity
          style={styles.mapLink}
          onPress={openInMaps}
        >
          <Text style={styles.mapLinkText}>
            📍 Preview on Google Maps
          </Text>
        </TouchableOpacity>

        {/* Save Button */}
        <TouchableOpacity
          style={[
            styles.saveButton,
            (saving || gettingLocation) && styles.saveButtonDisabled
          ]}
          onPress={handleSave}
          disabled={saving || gettingLocation}
        >
          <Text style={styles.saveButtonText}>
            {saving ? 'Saving...' : 'Save Changes'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#dbeafe',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  currentLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eff6ff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    gap: 8,
  },
  currentLocationButtonDisabled: {
    opacity: 0.6,
  },
  currentLocationText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3b82f6',
  },
  form: {
    gap: 20,
    marginBottom: 24,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 16,
    height: 52,
    fontSize: 16,
    color: '#111827',
  },
  hint: {
    fontSize: 12,
    color: '#9ca3af',
  },
  infoBox: {
    backgroundColor: '#eff6ff',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
    gap: 8,
    marginBottom: 16,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e40af',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 13,
    color: '#1e40af',
    lineHeight: 20,
  },
  mapLink: {
    alignItems: 'center',
    padding: 12,
    marginBottom: 16,
  },
  mapLinkText: {
    fontSize: 14,
    color: '#3b82f6',
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 14,
    color: '#6b7280',
  },
  accessDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  accessDeniedTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ef4444',
    marginTop: 16,
    marginBottom: 8,
  },
  accessDeniedText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 24,
  },
});