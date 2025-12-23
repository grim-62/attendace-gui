// app/(tabs)/history.tsx
import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Clock, CheckCircle, XCircle, Calendar } from 'lucide-react-native';
import { getAttendanceRecords } from '../../services/api';

export default function HistoryScreen() {
  const [records, setRecords] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    try {
      const data = await getAttendanceRecords();
      setRecords(data.records);
    } catch (error) {
      console.error('Failed to load records:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRecords();
    setRefreshing(false);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (date: string) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.recordCard}>
      <View style={[
        styles.iconContainer,
        item.type === 'checkin' ? styles.iconGreen : styles.iconOrange
      ]}>
        {item.type === 'checkin' ? (
          <CheckCircle color="#10b981" size={24} />
        ) : (
          <XCircle color="#f59e0b" size={24} />
        )}
      </View>
      
      <View style={styles.recordContent}>
        <Text style={styles.recordType}>
          {item.type === 'checkin' ? 'Check In' : 'Check Out'}
        </Text>
        <View style={styles.recordDetails}>
          <Calendar color="#6b7280" size={14} />
          <Text style={styles.recordDate}>{formatDate(item.date)}</Text>
        </View>
        {item.location && (
          <Text style={styles.recordDistance}>
            Distance: {item.location.distance}m
          </Text>
        )}
      </View>

      <View style={styles.timeContainer}>
        <Clock color="#9ca3af" size={16} />
        <Text style={styles.recordTime}>{formatTime(item.timestamp)}</Text>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Clock color="#9ca3af" size={64} />
      <Text style={styles.emptyTitle}>No Records Yet</Text>
      <Text style={styles.emptyText}>
        Your attendance history will appear here
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Attendance History</Text>
        <Text style={styles.subtitle}>View your past attendance records</Text>
      </View>

      <FlatList
        data={records}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={!loading ? renderEmpty : null}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    padding: 20,
    paddingBottom: 16,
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
  listContent: {
    padding: 20,
    paddingTop: 8,
  },
  recordCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconGreen: {
    backgroundColor: '#d1fae5',
  },
  iconOrange: {
    backgroundColor: '#fed7aa',
  },
  recordContent: {
    flex: 1,
  },
  recordType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  recordDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  recordDate: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 6,
  },
  recordDistance: {
    fontSize: 12,
    color: '#9ca3af',
  },
  timeContainer: {
    alignItems: 'flex-end',
  },
  recordTime: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginTop: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
});