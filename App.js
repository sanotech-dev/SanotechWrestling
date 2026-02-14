import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar, View, Text, TouchableOpacity, TextInput, FlatList } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from './src/constants/colors';
import CustomAlert from './src/components/CustomAlert';
import ActivationScreen from './src/screens/ActivationScreen';  // 👈 این خط رو اضافه کن
import { canAddStudent } from './src/utils/activation';  // 👈 مسیر رو اصلاح کن

const Stack = createNativeStackNavigator();

// صفحه اصلی (لیست شاگردان)
const HomeScreen = ({ navigation }) => {
  const [students, setStudents] = useState([]);
  const [searchText, setSearchText] = useState('');

  // لود کردن شاگردان از حافظه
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

  // فیلتر کردن بر اساس جستجو
  const filteredStudents = students.filter(s =>
    s.name?.includes(searchText) || s.phone?.includes(searchText)
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* نوار جستجو */}
      <View style={{ padding: 16, backgroundColor: colors.primary }}>
        <TextInput
          style={{
            backgroundColor: 'white',
            padding: 12,
            borderRadius: 25,
            fontSize: 16,
            textAlign: 'right'
          }}
          placeholder="🔍 جستجوی شاگرد..."
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      {/* لیست شاگردان */}
      <FlatList
        data={filteredStudents}
        keyExtractor={(item) => item.id || Math.random().toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={{
              backgroundColor: 'white',
              margin: 8,
              marginHorizontal: 16,
              padding: 16,
              borderRadius: 12,
              borderRightWidth: 5,
              borderRightColor: item.isSenior ? colors.gold : colors.secondary,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 3
            }}
            onPress={() => navigation.navigate('StudentProfile', { student: item })}
          >
            <Text style={{ fontSize: 18, fontWeight: 'bold', textAlign: 'right' }}>
              {item.name} {item.isSenior ? '⭐' : ''}
            </Text>
            <Text style={{ textAlign: 'right', color: 'gray', marginTop: 4 }}>
              {item.phone} | سطح: {item.level || 'مبتدی'}
            </Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={{ padding: 32, alignItems: 'center' }}>
            <Text>هیچ شاگردی یافت نشد</Text>
          </View>
        }
      />

      {/* دکمه افزودن شاگرد */}
      <TouchableOpacity
        style={{
          position: 'absolute',
          bottom: 20,
          left: 20,
          right: 20,
          backgroundColor: colors.secondary,
          padding: 16,
          borderRadius: 30,
          alignItems: 'center'
        }}
        onPress={() => navigation.navigate('AddStudent')}
      >
        <Text style={{ color: 'white', fontSize: 18, fontWeight: 'bold' }}>
          + افزودن شاگرد جدید
        </Text>
      </TouchableOpacity>
    </View>
  );
};

// صفحه افزودن شاگرد
const AddStudentScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [level, setLevel] = useState('مبتدی');
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState('success');

  const saveStudent = async () => {
    if (!name.trim()) {
      setAlertMessage('لطفاً نام شاگرد را وارد کنید');
      setAlertType('warning');
      setAlertVisible(true);
      setTimeout(() => setAlertVisible(false), 1500);
      return;
    }

    // بررسی محدودیت تعداد
    const allowed = await canAddStudent();
    if (!allowed) {
      setAlertMessage('⚠️ به حداکثر تعداد شاگردان در نسخه رایگان رسیده‌اید\nبرای افزودن بیشتر، اپ رو فعال کنید');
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

      const newStudent = {
        id: Date.now().toString(),
        name,
        phone,
        level,
        isSenior: false,
        joinDate: new Date().toLocaleDateString('fa-IR')
      };

      students.push(newStudent);
      await AsyncStorage.setItem('students', JSON.stringify(students));

      setAlertMessage('✓ شاگرد با موفقیت اضافه شد');
      setAlertType('success');
      setAlertVisible(true);

      setTimeout(() => {
        setAlertVisible(false);
        navigation.navigate('Home');
      }, 1500);

    } catch (error) {
      setAlertMessage('خطا در ذخیره‌سازی');
      setAlertType('error');
      setAlertVisible(true);
      setTimeout(() => setAlertVisible(false), 1500);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, padding: 16 }}>
      <Text style={{ fontSize: 18, textAlign: 'right', marginBottom: 8 }}>نام شاگرد:</Text>
      <TextInput
        style={{
          backgroundColor: 'white',
          padding: 12,
          borderRadius: 8,
          marginBottom: 16,
          textAlign: 'right'
        }}
        value={name}
        onChangeText={setName}
        placeholder="مثال: علی رضایی"
      />

      <Text style={{ fontSize: 18, textAlign: 'right', marginBottom: 8 }}>شماره تماس:</Text>
      <TextInput
        style={{
          backgroundColor: 'white',
          padding: 12,
          borderRadius: 8,
          marginBottom: 16,
          textAlign: 'right'
        }}
        value={phone}
        onChangeText={setPhone}
        placeholder="۰۹۱۲XXX"
        keyboardType="phone-pad"
      />

      <TouchableOpacity
        style={{
          backgroundColor: colors.primary,
          padding: 16,
          borderRadius: 8,
          alignItems: 'center',
          marginTop: 20
        }}
        onPress={saveStudent}
      >
        <Text style={{ color: 'white', fontSize: 18 }}>ذخیره شاگرد</Text>
      </TouchableOpacity>

      <CustomAlert
        visible={alertVisible}
        message={alertMessage}
        type={alertType}
        onClose={() => setAlertVisible(false)}
      />
    </View>
  );
};

// صفحه پروفایل شاگرد
const StudentProfileScreen = ({ route, navigation }) => {
  const { student } = route.params;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, padding: 16 }}>
      <View style={{ backgroundColor: 'white', borderRadius: 16, padding: 20, alignItems: 'center' }}>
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
          <InfoRow label="📞 شماره تماس" value={student.phone} />
          <InfoRow label="🥋 سطح" value={student.level} />
          <InfoRow label="📅 تاریخ عضویت" value={student.joinDate} />
        </View>
      </View>
    </View>
  );
};

const InfoRow = ({ label, value }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 12, borderBottomWidth: 1, borderBottomColor: '#eee' }}>
    <Text style={{ color: 'gray' }}>{value}</Text>
    <Text style={{ fontWeight: '500' }}>{label}</Text>
  </View>
);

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
      </Stack.Navigator>
    </NavigationContainer>
  );
}
