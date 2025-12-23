// app/(tabs)/employees.tsx - Complete Employee Management
import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity, Alert, Modal, TextInput, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Users, Mail, Shield, UserCheck, UserX, UserPlus, Edit2, Trash2, X } from 'lucide-react-native';
import { getEmployees, updateEmployeeRole, deleteEmployee, updateEmployee } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';

export default function Employees() {
  const { user } = useAuth();
  const router = useRouter();
  const [employees, setEmployees] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Edit Modal States
  const [editModal, setEditModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editRole, setEditRole] = useState<'admin' | 'employee'>('employee');

  useEffect(() => {
    if (user?.role === 'admin') {
      loadEmployees();
    }
  }, [user]);

  const loadEmployees = async () => {
    try {
      const data = await getEmployees();
      setEmployees(data.employees);
    } catch (error) {
      console.error('Failed to load employees:', error);
      Alert.alert('Error', 'Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEmployees();
    setRefreshing(false);
  };

  const handleRoleChange = (employeeId: string, currentRole: string, employeeName: string) => {
    const newRole = currentRole === 'admin' ? 'employee' : 'admin';
    
    Alert.alert(
      'Change Role',
      `Change ${employeeName}'s role from ${currentRole} to ${newRole}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              await updateEmployeeRole(employeeId, newRole);
              Alert.alert('Success', `Role updated to ${newRole}`);
              loadEmployees();
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to update role');
            }
          }
        }
      ]
    );
  };

  const handleEdit = (employee: any) => {
    setSelectedEmployee(employee);
    setEditName(employee.name);
    setEditEmail(employee.email);
    setEditRole(employee.role);
    setEditModal(true);
  };

  const handleSaveEdit = async () => {
    if (!editName.trim() || !editEmail.trim()) {
      Alert.alert('Error', 'Name and email are required');
      return;
    }

    if (!editEmail.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    try {
      await updateEmployee(selectedEmployee.id, {
        name: editName.trim(),
        email: editEmail.trim().toLowerCase(),
        role: editRole
      });
      Alert.alert('Success', 'Employee updated successfully');
      setEditModal(false);
      loadEmployees();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update employee');
    }
  };

  const handleDelete = (employeeId: string, employeeName: string) => {
    Alert.alert(
      'Delete Employee',
      `Are you sure you want to delete ${employeeName}?\n\nThis action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteEmployee(employeeId);
              Alert.alert('Success', 'Employee deleted successfully');
              loadEmployees();
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to delete employee');
            }
          }
        }
      ]
    );
  };

  const renderItem = ({ item }: { item: any }) => {
    const isCurrentUser = item.id === user?.id;
    
    return (
      <View style={styles.employeeCard}>
        <View style={[
          styles.avatarContainer,
          item.role === 'admin' ? styles.avatarAdmin : styles.avatarEmployee
        ]}>
          <Text style={styles.avatarText}>
            {item.name?.charAt(0).toUpperCase()}
          </Text>
        </View>

        <View style={styles.employeeInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.employeeName}>{item.name}</Text>
            {isCurrentUser && (
              <View style={styles.youBadge}>
                <Text style={styles.youBadgeText}>YOU</Text>
              </View>
            )}
          </View>
          
          <View style={styles.emailRow}>
            <Mail color="#6b7280" size={14} />
            <Text style={styles.employeeEmail}>{item.email}</Text>
          </View>
          
          <View style={styles.roleRow}>
            <Shield 
              color={item.role === 'admin' ? '#3b82f6' : '#10b981'} 
              size={14} 
            />
            <Text style={[
              styles.roleText,
              item.role === 'admin' ? styles.adminRole : styles.employeeRole
            ]}>
              {item.role?.toUpperCase()}
            </Text>
          </View>
        </View>

        {!isCurrentUser && (
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={[styles.actionButton, styles.editButton]}
              onPress={() => handleEdit(item)}
            >
              <Edit2 color="#3b82f6" size={18} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.actionButton,
                item.role === 'admin' ? styles.demoteButton : styles.promoteButton
              ]}
              onPress={() => handleRoleChange(item.id, item.role, item.name)}
            >
              {item.role === 'admin' ? (
                <UserX color="#f59e0b" size={18} />
              ) : (
                <UserCheck color="#10b981" size={18} />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.deleteButton]}
              onPress={() => handleDelete(item.id, item.name)}
            >
              <Trash2 color="#ef4444" size={18} />
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Users color="#9ca3af" size={64} />
      <Text style={styles.emptyTitle}>No Employees Found</Text>
      <Text style={styles.emptyText}>
        Employees will appear here once they register
      </Text>
    </View>
  );

  const renderStats = () => {
    const totalEmployees = employees.length;
    const admins = employees.filter(e => e.role === 'admin').length;
    const regularEmployees = employees.filter(e => e.role === 'employee').length;

    return (
      <View style={styles.statsContainer}>
        <View style={[styles.statCard, styles.statTotal]}>
          <Users color="#3b82f6" size={24} />
          <Text style={styles.statValue}>{totalEmployees}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>

        <View style={[styles.statCard, styles.statAdmins]}>
          <Shield color="#8b5cf6" size={24} />
          <Text style={styles.statValue}>{admins}</Text>
          <Text style={styles.statLabel}>Admins</Text>
        </View>

        <View style={[styles.statCard, styles.statEmployees]}>
          <UserCheck color="#10b981" size={24} />
          <Text style={styles.statValue}>{regularEmployees}</Text>
          <Text style={styles.statLabel}>Employees</Text>
        </View>
      </View>
    );
  };

  if (user?.role !== 'admin') {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.accessDenied}>
          <Shield color="#ef4444" size={64} />
          <Text style={styles.accessDeniedTitle}>Access Denied</Text>
          <Text style={styles.accessDeniedText}>
            This section is only available to administrators
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Employee Management</Text>
          <Text style={styles.subtitle}>Manage roles and view all employees</Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/add-employee' as any)}
        >
          <UserPlus color="#fff" size={20} />
        </TouchableOpacity>
      </View>

      {renderStats()}

      <FlatList
        data={employees}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={!loading ? renderEmpty : null}
      />

      {/* Edit Modal */}
      <Modal
        visible={editModal}
        transparent
        animationType="slide"
        onRequestClose={() => setEditModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Employee</Text>
              <TouchableOpacity onPress={() => setEditModal(false)}>
                <X color="#6b7280" size={24} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {/* Name Input */}
              <View style={styles.modalInputGroup}>
                <Text style={styles.modalLabel}>Full Name</Text>
                <View style={styles.modalInputWrapper}>
                  <UserCheck color="#9ca3af" size={20} />
                  <TextInput
                    style={styles.modalInput}
                    value={editName}
                    onChangeText={setEditName}
                    placeholder="John Doe"
                    autoCapitalize="words"
                  />
                </View>
              </View>

              {/* Email Input */}
              <View style={styles.modalInputGroup}>
                <Text style={styles.modalLabel}>Email Address</Text>
                <View style={styles.modalInputWrapper}>
                  <Mail color="#9ca3af" size={20} />
                  <TextInput
                    style={styles.modalInput}
                    value={editEmail}
                    onChangeText={setEditEmail}
                    placeholder="john.doe@company.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>
              </View>

              {/* Role Selection */}
              <View style={styles.modalInputGroup}>
                <Text style={styles.modalLabel}>Role</Text>
                <View style={styles.roleSelectionContainer}>
                  <TouchableOpacity
                    style={[
                      styles.roleSelectionButton,
                      editRole === 'employee' && styles.roleSelectionButtonActive
                    ]}
                    onPress={() => setEditRole('employee')}
                  >
                    <UserCheck
                      color={editRole === 'employee' ? '#10b981' : '#9ca3af'}
                      size={20}
                    />
                    <Text style={[
                      styles.roleSelectionText,
                      editRole === 'employee' && styles.roleSelectionTextActive
                    ]}>
                      Employee
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.roleSelectionButton,
                      editRole === 'admin' && styles.roleSelectionButtonActive
                    ]}
                    onPress={() => setEditRole('admin')}
                  >
                    <Shield
                      color={editRole === 'admin' ? '#3b82f6' : '#9ca3af'}
                      size={20}
                    />
                    <Text style={[
                      styles.roleSelectionText,
                      editRole === 'admin' && styles.roleSelectionTextActive
                    ]}>
                      Admin
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Save Button */}
              <TouchableOpacity
                style={styles.modalSaveButton}
                onPress={handleSaveEdit}
              >
                <Text style={styles.modalSaveButtonText}>Save Changes</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
  },
  statTotal: {
    borderColor: '#dbeafe',
  },
  statAdmins: {
    borderColor: '#ede9fe',
  },
  statEmployees: {
    borderColor: '#d1fae5',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  listContent: {
    padding: 20,
    paddingTop: 8,
  },
  employeeCard: {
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
    alignItems: 'center',
  },
  avatarContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarAdmin: {
    backgroundColor: '#3b82f6',
  },
  avatarEmployee: {
    backgroundColor: '#10b981',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  employeeInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  employeeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  youBadge: {
    marginLeft: 8,
    backgroundColor: '#fef3c7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  youBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#92400e',
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  employeeEmail: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 6,
  },
  roleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
  },
  adminRole: {
    color: '#3b82f6',
  },
  employeeRole: {
    color: '#10b981',
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: '#eff6ff',
  },
  promoteButton: {
    backgroundColor: '#d1fae5',
  },
  demoteButton: {
    backgroundColor: '#fef3c7',
  },
  deleteButton: {
    backgroundColor: '#fee2e2',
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  modalBody: {
    padding: 20,
  },
  modalInputGroup: {
    marginBottom: 20,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  modalInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 16,
    height: 52,
    gap: 12,
  },
  modalInput: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
  },
  roleSelectionContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  roleSelectionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    paddingVertical: 16,
    gap: 8,
  },
  roleSelectionButtonActive: {
    borderColor: '#3b82f6',
    backgroundColor: '#eff6ff',
  },
  roleSelectionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  roleSelectionTextActive: {
    color: '#3b82f6',
  },
  modalSaveButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  modalSaveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});