// hooks/useLocation.tsx
import { useState, useEffect } from 'react';
import * as Location from 'expo-location';

const OFFICE_LAT = 22.5974333; // Update with your office latitude
const OFFICE_LNG = 77.7669812; // Update with your office longitude
const OFFICE_RADIUS = 100; // meters

interface LocationData {
  latitude: number;
  longitude: number;
}

const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
};

export function useLocation() {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [distance, setDistance] = useState<number>(0);
  const [isWithinRange, setIsWithinRange] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        setError('Location permission denied');
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const { latitude, longitude } = currentLocation.coords;
      setLocation({ latitude, longitude });

      const dist = calculateDistance(latitude, longitude, OFFICE_LAT, OFFICE_LNG);
      setDistance(dist);
      setIsWithinRange(dist <= OFFICE_RADIUS);
      setError(null);
    } catch (err) {
      setError('Failed to get location');
      console.error('Location error:', err);
    }
  };

  useEffect(() => {
    getLocation();
  }, []);

  return {
    location,
    distance,
    isWithinRange,
    error,
    refreshLocation: getLocation,
  };
}