import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar, View, Text, TouchableOpacity, TextInput, FlatList, ScrollView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from './src/constants/colors';
import { commonStyles } from './src/styles/common';
import CustomAlert from './src/components/CustomAlert';
import { isAppActivated, getStudentCount, canAddStudent, wrestlingLevels, calculateLevelByAge, uwwCategories } from './src/utils/activation';
import StudentsListScreen from './src/screens/StudentsListScreen';
import FinanceScreen from './src/screens/FinanceScreen';
import ActivationScreen from './src/screens/ActivationScreen';
import EditStudentScreen from './src/screens/EditStudentScreen';
import AttendanceScreen from './src/screens/AttendanceScreen';


const Stack = createNativeStackNavigator();

// صفحه اصلی (بدون جستجو و شاگردان اخیر)
const HomeScreen = ({ navigation }) => {
  const [students, setStudents] = useState([]);
  const [isActivated, setIsActivated] = useState(false);
  const [studentCount, setStudentCount] = useState(0);

  const loadStudents = async () => {
    try {
      const data = await AsyncStorage.getItem('students');
      if (data) setStudents(JSON.parse(data));
    } catch (error) {
      console.log('خطا در لود:', error);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadStudents();
    });
    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    const checkStatus = async () => {
      const activated = await isAppActivated();
      setIsActivated(activated);
      const count = await getStudentCount();
      setStudentCount(count);
    };
    checkStatus();
  }, [students]);

  // کارت‌های منوی اصلی (عمودی)
  const MenuCard = ({ title, icon, color, onPress, badge, comingSoon }) => (
    <TouchableOpacity
      style={[styles.menuCard, comingSoon && styles.comingSoonCard]}
      onPress={onPress}
      disabled={comingSoon}
    >
      <View style={[styles.menuIcon, { backgroundColor: color }]}>
        <Text style={styles.menuIconText}>{icon}</Text>
      </View>
      <View style={styles.menuContent}>
        <Text style={styles.menuTitle}>{title}</Text>
        {badge && <Text style={styles.menuBadge}>{badge}</Text>}
      </View>
      {comingSoon && (
        <View style={styles.comingSoonBadge}>
          <Text style={styles.comingSoonText}>به زودی</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* هدر ساده */}
      <View style={{ padding: 20, backgroundColor: colors.primary, alignItems: 'center' }}>
        <Text style={{ color: 'white', fontSize: 24, fontWeight: 'bold' }}>
          🏆 باشگاه کشتی
        </Text>
      </View>

      {/* وضعیت محدودیت */}
      {!isActivated && (
        <View style={styles.limitContainer}>
          <Text style={{ color: colors.warning, fontWeight: 'bold' }}>
            {studentCount}/10 شاگرد
          </Text>
          <Text style={{ color: colors.text }}>
            {10 - studentCount} تا مونده
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Activation')}>
            <Text style={{ color: colors.primary, fontWeight: 'bold' }}>
              فعال‌سازی
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* منوی اصلی - کارت‌های عمودی */}
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <View style={{ padding: 16 }}>
          <Text style={styles.sectionTitle}>📋 منوی اصلی</Text>

          <MenuCard
            title="مدیریت شاگردان"
            icon="👥"
            color={colors.primary}
            onPress={() => navigation.navigate('StudentsList')}
            badge={`${studentCount} نفر`}
          />

          <MenuCard
            title="مدیریت مالی"
            icon="💰"
            color={colors.gold}
            onPress={() => navigation.navigate('Finance')}
          />

          <MenuCard
            title="حضور و غیاب"
            icon="📅"
            color={colors.secondary}
            onPress={() => navigation.navigate('Attendance')}
          />

          <MenuCard
            title="حرکات درمانی"
            icon="🩺"
            color={colors.accent}
            comingSoon={true}
          />

          <MenuCard
            title="گزارشات و آمار"
            icon="📊"
            color={colors.dark}
            comingSoon={true}
          />

          <MenuCard
            title="اخبار فدراسیون"
            icon="📰"
            color={colors.accent}
            onPress={() => navigation.navigate('News')}
            comingSoon={true}
/>
        </View>
      </ScrollView>
    </View>
  );
};

// صفحه افزودن شاگرد
const AddStudentScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [weight, setWeight] = useState('');
  const [level, setLevel] = useState('مبتدی');
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState('success');

  // محاسبه خودکار سطح بر اساس سن
  const calculateAge = (birthDateStr) => {
    if (!birthDateStr || birthDateStr.length < 10) return null;
    const parts = birthDateStr.split('/');
    if (parts.length !== 3) return null;

    const year = parseInt(parts[0]);
    const month = parseInt(parts[1]);
    const day = parseInt(parts[2]);

    const today = new Date();
    const birth = new Date(year, month - 1, day);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age;
  };

  const handleBirthDateChange = (text) => {
    setBirthDate(text);
    if (text.length === 10) {
      const age = calculateAge(text);
      if (age) {
        const suggestedLevel = calculateLevelByAge(age);
        setLevel(suggestedLevel);
      }
    }
  };

  const saveStudent = async () => {
    if (!name.trim()) {
      setAlertMessage('لطفاً نام شاگرد را وارد کنید');
      setAlertType('warning');
      setAlertVisible(true);
      setTimeout(() => setAlertVisible(false), 1500);
      return;
    }

    const allowed = await canAddStudent();
    if (!allowed) {
      setAlertMessage('⚠️ به حداکثر تعداد رسیده‌اید\nبرای افزودن بیشتر، اپ رو فعال کنید');
      setAlertType('warning');
      setAlertVisible(true);
      setTimeout(() => {
        setAlertVisible(false);
        navigation.navigate('Activation');
      }, 2000);
      return;
    }

    try {
      const existing = await AsyncStorage.getItem('students');
      const students = existing ? JSON.parse(existing) : [];

      // محاسبه رده سنی UWW
      let uwwCategory = '';
      if (birthDate && birthDate.length === 10) {
        const age = calculateAge(birthDate);
        const category = uwwCategories.find(c => age >= c.minAge && age <= c.maxAge);
        uwwCategory = category ? category.name : '';
      }

      const newStudent = {
        id: Date.now().toString(),
        name,
        phone,
        birthDate,
        weight: weight ? parseFloat(weight) : null,
        level,
        uwwCategory,
        isSenior: level === 'ارشد',
        joinDate: new Date().toLocaleDateString('fa-IR'),
        payments: Array.from({ length: 12 }, (_, i) => ({
          month: i,
          paid: false,
          amount: 200000
        })),
        tuition: tuition ? parseInt(tuition.replace(/,/g, '')) : 200000,
        payments: [],
        strengths: [],
        weaknesses: [],
        attendance: [],
      };

      students.push(newStudent);
      await AsyncStorage.setItem('students', JSON.stringify(students));

      setAlertMessage('✓ شاگرد با موفقیت اضافه شد');
      setAlertType('success');
      setAlertVisible(true);

      setTimeout(() => {
        setAlertVisible(false);
        navigation.navigate('StudentsList');
      }, 1500);

    } catch (error) {
      setAlertMessage('خطا در ذخیره‌سازی');
      setAlertType('error');
      setAlertVisible(true);
      setTimeout(() => setAlertVisible(false), 1500);
    }
  };

  return (
    <ScrollView style={commonStyles.container}>
      <Text style={commonStyles.label}>نام و نام خانوادگی *</Text>
      <TextInput
        style={commonStyles.input}
        value={name}
        onChangeText={setName}
        placeholder="مثال: علی رضایی"
      />

      <Text style={commonStyles.label}>شماره تماس</Text>
      <TextInput
        style={commonStyles.input}
        value={phone}
        onChangeText={setPhone}
        placeholder="۰۹۱۲XXX"
        keyboardType="phone-pad"
      />

      <Text style={commonStyles.label}>تاریخ تولد (سال/ماه/روز)</Text>
      <TextInput
        style={commonStyles.input}
        value={birthDate}
        onChangeText={handleBirthDateChange}
        placeholder="مثال: ۱۳۸۵/۰۶/۱۵"
        maxLength={10}
      />

      <Text style={commonStyles.label}>وزن (کیلوگرم)</Text>
      <TextInput
        style={commonStyles.input}
        value={weight}
        onChangeText={setWeight}
        placeholder="مثال: ۶۵"
        keyboardType="numeric"
      />

      <Text style={commonStyles.label}>شهریه ماهانه (تومان)</Text>
      <TextInput
        style={commonStyles.input}
        value={tuition}
        onChangeText={setTuition}
        placeholder="۵۰۰,۰۰۰"
        keyboardType="numeric"
      />

      <Text style={commonStyles.label}>سطح</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginBottom: 20 }}>
        {wrestlingLevels.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={{
              backgroundColor: level === item.name ? item.color : '#f0f0f0',
              padding: 10,
              margin: 5,
              borderRadius: 20,
              minWidth: 70,
              alignItems: 'center'
            }}
            onPress={() => setLevel(item.name)}
          >
            <Text style={{ color: level === item.name ? 'white' : colors.text }}>
              {item.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[commonStyles.button, commonStyles.buttonPrimary]}
        onPress={saveStudent}
      >
        <Text style={commonStyles.buttonText}>ذخیره شاگرد</Text>
      </TouchableOpacity>

      <CustomAlert
        visible={alertVisible}
        message={alertMessage}
        type={alertType}
        onClose={() => setAlertVisible(false)}
      />
    </ScrollView>
  );
};

// صفحه پروفایل شاگرد
const StudentProfileScreen = ({ route, navigation }) => {
  const { student } = route.params;

  const calculateAge = (birthDate) => {
    if (!birthDate || birthDate.length < 10) return 'نامشخص';
    try {
      const parts = birthDate.split('/');
      if (parts.length !== 3) return 'نامشخص';

      const year = parseInt(parts[0]);
      const month = parseInt(parts[1]);
      const day = parseInt(parts[2]);

      const today = new Date();
      const birth = new Date(year, month - 1, day);
      let age = today.getFullYear() - birth.getFullYear();
      const m = today.getMonth() - birth.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;

      return age > 0 ? age + ' سال' : 'نامشخص';
    } catch (error) {
      return 'نامشخص';
    }
  };

  const handleDelete = async () => {
  Alert.alert(
    'حذف شاگرد',
    `آیا از حذف ${student.name} اطمینان دارید؟`,
    [
      { text: 'انصراف', style: 'cancel' },
      {
        text: 'حذف',
        style: 'destructive',
        onPress: async () => {
          try {
            const data = await AsyncStorage.getItem('students');
            console.log('دیتای قبل:', data); // برای دیباگ

            const students = data ? JSON.parse(data) : [];
            const filtered = students.filter(s => s.id !== student.id);

            console.log('دیتای بعد:', filtered); // برای دیباگ

            await AsyncStorage.setItem('students', JSON.stringify(filtered));

            // برگشت به صفحه لیست شاگردان و رفرش
            navigation.navigate('StudentsList');
          } catch (error) {
            console.log('خطا در حذف:', error);
            alert('خطا در حذف شاگرد');
          }
        }
      }
    ]
  );
};

  return (
    <ScrollView style={commonStyles.container}>
      <View style={[commonStyles.card, { alignItems: 'center', marginHorizontal: 0 }]}>
        <View style={{
          width: 100,
          height: 100,
          borderRadius: 50,
          backgroundColor: colors.primary,
          justifyContent: 'center',
          alignItems: 'center',
          marginBottom: 16
        }}>
          <Text style={{ fontSize: 40, color: 'white' }}>👤</Text>
        </View>

        <Text style={{ fontSize: 24, fontWeight: 'bold' }}>{student.name}</Text>
        {student.isSenior && <Text style={{ color: colors.gold, fontSize: 18 }}>⭐ ارشد باشگاه</Text>}

        <View style={{ width: '100%', marginTop: 20 }}>
          <InfoRow label="📞 شماره تماس" value={student.phone || 'ندارد'} />
          <InfoRow label="📅 تاریخ تولد" value={student.birthDate || 'ندارد'} />
          <InfoRow label="🎂 سن" value={student.birthDate ? calculateAge(student.birthDate) : 'نامشخص'} />
          <InfoRow label="⚖️ وزن" value={student.weight ? student.weight + ' kg' : 'نامشخص'} />
          <InfoRow label="🥋 سطح" value={student.level || 'مبتدی'} />
          <InfoRow label="🏆 رده UWW" value={student.uwwCategory || 'نامشخص'} />
          <InfoRow label="📅 تاریخ عضویت" value={student.joinDate} />
        </View>

        {/* دکمه‌های ویرایش و حذف */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 20, width: '100%' }}>
          <TouchableOpacity
            style={[commonStyles.button, { backgroundColor: colors.primary, flex: 0.45 }]}
            onPress={() => {
              navigation.navigate('EditStudent', { student });
            }}
          >
            <Text style={commonStyles.buttonText}>✏️ ویرایش</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[commonStyles.button, { backgroundColor: colors.danger, flex: 0.45 }]}
            onPress={handleDelete}
          >
            <Text style={commonStyles.buttonText}>🗑️ حذف</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const InfoRow = ({ label, value }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 12, borderBottomWidth: 1, borderBottomColor: '#eee' }}>
    <Text style={{ color: 'gray' }}>{value}</Text>
    <Text style={{ fontWeight: '500' }}>{label}</Text>
  </View>
);

// استایل‌های صفحه اصلی
const styles = {
  menuCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  menuIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuIconText: {
    fontSize: 24,
  },
  menuContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  menuBadge: {
    backgroundColor: colors.primary + '20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 12,
  },
  comingSoonCard: {
    opacity: 0.7,
  },
  comingSoonBadge: {
    backgroundColor: colors.warning,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    position: 'absolute',
    top: 8,
    right: 8,
  },
  comingSoonText: {
    color: 'white',
    fontSize: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'right',
    marginBottom: 12,
    color: colors.primary,
  },
  limitContainer: {
    backgroundColor: colors.warning + '20',
    padding: 12,
    margin: 16,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.warning,
  },
  infoChip: {
    backgroundColor: colors.primary + '20',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    marginHorizontal: 4,
    marginVertical: 2,
  },
  infoChipText: {
    color: colors.primary,
    fontSize: 12,
  },
};

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar backgroundColor={colors.primary} barStyle="light-content" />
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: 'white',
          headerTitleStyle: { fontWeight: 'bold' },
          headerTitleAlign: 'center'
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: '🏆 باشگاه کشتی' }} />
        <Stack.Screen name="AddStudent" component={AddStudentScreen} options={{ title: '➕ افزودن شاگرد' }} />
        <Stack.Screen name="StudentProfile" component={StudentProfileScreen} options={{ title: '📋 پروفایل شاگرد' }} />
        <Stack.Screen name="Activation" component={ActivationScreen} options={{ title: '🔐 فعال‌سازی' }} />
        <Stack.Screen name="StudentsList" component={StudentsListScreen} options={{ title: '📋 لیست شاگردان' }} />
        <Stack.Screen name="Finance" component={FinanceScreen} options={{ title: '💰 مدیریت مالی' }} />
        <Stack.Screen name="EditStudent" component={EditStudentScreen} options={{ title: '✏️ ویرایش شاگرد' }} />
        <Stack.Screen name="Attendance" component={AttendanceScreen} options={{ title: '📅 حضور و غیاب' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
