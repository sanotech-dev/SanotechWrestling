import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../../constants/colors';
import { commonStyles } from '../../styles/common';

// توابع کمکی
const toPersianNumber = (num) => {
  if (num === null || num === undefined || num === '') return '';
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return num.toString().replace(/\d/g, (d) => persianDigits[parseInt(d)]);
};

const calculateAge = (birthDate) => {
  if (!birthDate || birthDate.length < 10) return 'نامشخص';
  try {
    // birthDate به فرمت ۱۳۸۵/۰۶/۱۵
    const parts = birthDate.split('/');
    if (parts.length !== 3) return 'نامشخص';

    const year = parseInt(parts[0].replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
    const month = parseInt(parts[1].replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
    const day = parseInt(parts[2].replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));

    const today = new Date();
    const persianYear = today.getFullYear() - 621;
    let age = persianYear - year;

    // بررسی ماه و روز (ساده شده)
    if (month > today.getMonth() + 1) age--;

    return age > 0 ? toPersianNumber(age) + ' سال' : 'نامشخص';
  } catch (error) {
    return 'نامشخص';
  }
};

const getUWWCategory = (birthDate) => {
  const age = parseInt(calculateAge(birthDate));
  if (isNaN(age)) return 'نامشخص';

  if (age <= 14) return 'نونهالان';
  if (age <= 16) return 'نوجوانان';
  if (age <= 19) return 'جوانان';
  if (age <= 22) return 'امیدها';
  return 'بزرگسالان';
};

const StudentProfileScreen = ({ route, navigation }) => {
  const { student } = route.params;

  const fullName =
    `${student.firstName || ''} ${student.lastName || ''}`.trim() || student.name || '';

  const handleDelete = () => {
    Alert.alert('حذف شاگرد', `آیا از حذف ${fullName} اطمینان دارید؟`, [
      { text: 'انصراف', style: 'cancel' },
      {
        text: 'حذف',
        style: 'destructive',
        onPress: async () => {
          try {
            const data = await AsyncStorage.getItem('students');
            const students = data ? JSON.parse(data) : [];
            const filtered = students.filter((s) => s.id !== student.id);
            await AsyncStorage.setItem('students', JSON.stringify(filtered));
            navigation.navigate('StudentsList');
          } catch (error) {
            Alert.alert('خطا', 'مشکل در حذف شاگرد');
          }
        },
      },
    ]);
  };

  const InfoRow = ({ label, value }) => (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || '---'}</Text>
    </View>
  );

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
            {student.status === 'active'
              ? '🟢 فعال'
              : student.status === 'inactive'
                ? '🟡 نیمه‌فعال'
                : '🔴 راکد'}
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
        <InfoRow
          label="وزن فعلی"
          value={student.weight ? `${toPersianNumber(student.weight)} kg` : '---'}
        />
        <InfoRow label="تاریخ عضویت" value={student.joinDate} />
        <InfoRow label="اعتبار بیمه" value={student.insuranceExpiry || '---'} />
      </Section>

      {/* آمار حضور */}
      <Section title="📊 آمار حضور">
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>
              {toPersianNumber(student.attendance?.length || 0)}
            </Text>
            <Text style={styles.statLabel}>حضور</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>۰</Text>
            <Text style={styles.statLabel}>غیبت</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>۰</Text>
            <Text style={styles.statLabel}>تاخیر</Text>
          </View>
        </View>
      </Section>

      {/* نقاط قوت */}
      {student.strengths?.length > 0 && (
        <Section title="✅ نقاط قوت">
          {student.strengths.map((item, index) => (
            <View key={index} style={styles.strengthItem}>
              <Text style={styles.strengthText}>• {item}</Text>
            </View>
          ))}
        </Section>
      )}

      {/* نقاط ضعف */}
      {student.weaknesses?.length > 0 && (
        <Section title="❌ نقاط ضعف">
          {student.weaknesses.map((item, index) => (
            <View key={index} style={styles.weaknessItem}>
              <Text style={styles.weaknessText}>• {item}</Text>
            </View>
          ))}
        </Section>
      )}

      {/* دکمه‌های عملیات */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[commonStyles.button, styles.editButton]}
          onPress={() => navigation.navigate('EditStudent', { student })}
        >
          <Text style={[commonStyles.buttonText, styles.editButtonText]}>✏️ ویرایش</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[commonStyles.button, styles.deleteButton]} onPress={handleDelete}>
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
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoLabel: {
    fontSize: 14,
    color: 'gray',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'right',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
  },
  statLabel: {
    fontSize: 12,
    color: 'gray',
    marginTop: 4,
  },
  strengthItem: {
    paddingVertical: 4,
  },
  strengthText: {
    fontSize: 14,
    color: colors.success,
  },
  weaknessItem: {
    paddingVertical: 4,
  },
  weaknessText: {
    fontSize: 14,
    color: colors.danger,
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

export default StudentProfileScreen;
