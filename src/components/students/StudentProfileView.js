import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../../constants/colors';
import { commonStyles } from '../../styles/common';
import InfoRow from './InfoRow';
import { calculateAge, getUWWCategory } from '../../utils/dateHelpers';
import { toPersianNumber } from '../../utils/numberConverter';

const StudentProfileView = ({ route, navigation }) => {
  const { student } = route.params;
  const fullName = `${student.firstName || ''} ${student.lastName || ''}`.trim() || student.name || '';

  const handleDelete = () => {
    Alert.alert(
      'حذف شاگرد',
      `آیا از حذف ${fullName} اطمینان دارید؟`,
      [
        { text: 'انصراف', style: 'cancel' },
        {
          text: 'حذف',
          style: 'destructive',
          onPress: async () => {
            try {
              const data = await AsyncStorage.getItem('students');
              const students = data ? JSON.parse(data) : [];
              const filtered = students.filter(s => s.id !== student.id);
              await AsyncStorage.setItem('students', JSON.stringify(filtered));
              navigation.navigate('StudentsList');
            } catch (error) {
              Alert.alert('خطا', 'مشکل در حذف شاگرد');
            }
          }
        }
      ]
    );
  };

  const Section = ({ title, children }) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );

  return (
    <ScrollView style={commonStyles.container}>
      {/* هدر پروفایل */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>👤</Text>
        </View>
        <Text style={styles.name}>{fullName}</Text>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>
            {student.status === 'active' ? '🟢 فعال' :
             student.status === 'inactive' ? '🟡 نیمه‌فعال' : '🔴 راکد'}
          </Text>
        </View>
      </View>

      {/* اطلاعات شخصی */}
      <Section title="📋 اطلاعات شخصی">
        <InfoRow label="نام پدر" value={student.fatherName} />
        <InfoRow label="کد ملی" value={student.nationalCode} />
        <InfoRow label="تاریخ تولد" value={student.birthDate} />
        <InfoRow label="سن" value={calculateAge(student.birthDate)} />
        <InfoRow label="رده UWW" value={getUWWCategory(student.birthDate)} />
        <InfoRow label="شماره تماس" value={student.phone} />
        <InfoRow label="آدرس" value={student.address} />
      </Section>

      {/* اطلاعات ورزشی */}
      <Section title="🥋 اطلاعات ورزشی">
        <InfoRow label="وزن فعلی" value={student.weight ? `${toPersianNumber(student.weight)} kg` : '---'} />
        <InfoRow label="تاریخ عضویت" value={student.joinDate} />
        <InfoRow label="اعتبار بیمه" value={student.insuranceExpiry || '---'} />
      </Section>

      {/* دکمه‌های عملیات */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[commonStyles.button, styles.editButton]}
          onPress={() => navigation.navigate('EditStudent', { student })}
        >
          <Text style={[commonStyles.buttonText, styles.editButtonText]}>✏️ ویرایش</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[commonStyles.button, styles.deleteButton]}
          onPress={handleDelete}
        >
          <Text style={commonStyles.buttonText}>🗑️ حذف</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 20 }} />
    </ScrollView>
  );
};

const styles = {
  header: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 50,
    color: 'white',
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
  },
  statusText: {
    fontSize: 12,
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 12,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 8,
  },
  editButton: {
    backgroundColor: colors.primary,
    flex: 0.45,
  },
  editButtonText: {
    color: 'white',
  },
  deleteButton: {
    backgroundColor: colors.danger,
    flex: 0.45,
  },
};

export default StudentProfileView;
