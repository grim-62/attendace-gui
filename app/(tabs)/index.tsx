// app/(tabs)/index.tsx
import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, CheckCircle, Clock, MapPin, TrendingUp } from 'lucide-react-native';
import { useAuth } from '../../hooks/useAuth';
import { useLocation } from '../../hooks/useLocation';
import { getAttendanceRecords, getAttendanceSummary } from '../../services/api';

export default function DashboardScreen() {
  const { user } = useAuth();
  const { location, isWithinRange, distance } = useLocation();
  const [summary, setSummary] = useState<any>(null);
  const [recentRecords, setRecentRecords] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [summaryData, recordsData] = await Promise.all([
        getAttendanceSummary(),
        getAttendanceRecords()
      ]);
      setSummary(summaryData.summary);
      setRecentRecords(recordsData.records.slice(0, 3));
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const formatTime = (date: string) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good day!</Text>
            <Text style={styles.userName}>{user?.name}</Text>
          </View>
          <View style={styles.logoCircle}>
            <Camera color="#3b82f6" size={28} />
          </View>
        </View>

        {/* Location Status Card */}
        <View style={[
          styles.card,
          isWithinRange ? styles.cardSuccess : styles.cardWarning
        ]}>
          <View style={styles.cardHeader}>
            <MapPin 
              color={isWithinRange ? '#10b981' : '#f59e0b'} 
              size={24} 
            />
            <Text style={styles.cardTitle}>Location Status</Text>
          </View>
          <Text style={[
            styles.locationStatus,
            isWithinRange ? styles.textSuccess : styles.textWarning
          ]}>
            {location ? (
              isWithinRange 
                ? `✓ Within Office Range (${distance}m)` 
                : `✗ Outside Office Range (${distance}m away)`
            ) : (
              'Getting location...'
            )}
          </Text>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, styles.statBlue]}>
            <View style={styles.statIcon}>
              <Clock color="#3b82f6" size={24} />
            </View>
            <Text style={styles.statValue}>{summary?.today || 0}</Text>
            <Text style={styles.statLabel}>Today</Text>
          </View>

          <View style={[styles.statCard, styles.statGreen]}>
            <View style={styles.statIcon}>
              <CheckCircle color="#10b981" size={24} />
            </View>
            <Text style={styles.statValue}>{summary?.thisMonth || 0}</Text>
            <Text style={styles.statLabel}>This Month</Text>
          </View>

          <View style={[styles.statCard, styles.statPurple]}>
            <View style={styles.statIcon}>
              <TrendingUp color="#8b5cf6" size={24} />
            </View>
            <Text style={styles.statValue}>{summary?.total || 0}</Text>
            <Text style={styles.statLabel}>Total Records</Text>
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          {recentRecords.length > 0 ? (
            recentRecords.map((record, index) => (
              <View key={index} style={styles.activityCard}>
                <View style={[
                  styles.activityIcon,
                  record.type === 'checkin' ? styles.activityIconGreen : styles.activityIconOrange
                ]}>
                  {record.type === 'checkin' ? (
                    <CheckCircle color="#10b981" size={20} />
                  ) : (
                    <Clock color="#f59e0b" size={20} />
                  )}
                </View>
                <View style={styles.activityContent}>
                  <Text style={styles.activityType}>
                    {record.type === 'checkin' ? 'Check In' : 'Check Out'}
                  </Text>
                  <Text style={styles.activityTime}>
                    {formatTime(record.timestamp)}
                  </Text>
                </View>
                <Text style={styles.activityDate}>
                  {new Date(record.date).toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric' 
                  })}
                </Text>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Clock color="#9ca3af" size={48} />
              <Text style={styles.emptyText}>No attendance records yet</Text>
            </View>
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <TouchableOpacity style={styles.actionButton}>
            <MapPin color="#3b82f6" size={20} />
            <Text style={styles.actionButtonText}>Mark Attendance</Text>
          </TouchableOpacity>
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
  scrollContent: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  logoCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#dbeafe',
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 2,
  },
  cardSuccess: {
    borderColor: '#d1fae5',
    backgroundColor: '#f0fdf4',
  },
  cardWarning: {
    borderColor: '#fed7aa',
    backgroundColor: '#fffbeb',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginLeft: 8,
  },
  locationStatus: {
    fontSize: 14,
    fontWeight: '600',
  },
  textSuccess: {
    color: '#10b981',
  },
  textWarning: {
    color: '#f59e0b',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  statBlue: {
    borderWidth: 2,
    borderColor: '#dbeafe',
  },
  statGreen: {
    borderWidth: 2,
    borderColor: '#d1fae5',
  },
  statPurple: {
    borderWidth: 2,
    borderColor: '#ede9fe',
  },
  statIcon: {
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityIconGreen: {
    backgroundColor: '#d1fae5',
  },
  activityIconOrange: {
    backgroundColor: '#fed7aa',
  },
  activityContent: {
    flex: 1,
  },
  activityType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  activityTime: {
    fontSize: 14,
    color: '#6b7280',
  },
  activityDate: {
    fontSize: 14,
    color: '#9ca3af',
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    padding: 16,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});