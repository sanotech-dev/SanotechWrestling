import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from './src/constants/colors';
import { commonStyles } from './src/styles/common';
import { isAppActivated, getStudentCount } from './src/utils/activation';

// screens
import StudentsListScreen from './src/screens/StudentsListScreen';
import FinanceScreen from './src/screens/FinanceScreen';
import ActivationScreen from './src/screens/ActivationScreen';
import AttendanceScreen from './src/screens/AttendanceScreen';
import AgeCategoryScreen from './src/screens/AgeCategoryScreen';

// components
import StudentProfileView from './src/components/students/StudentProfileView';
import StudentForm from './src/components/students/StudentForm';

const Stack = createNativeStackNavigator();

// صفحه اصلی (منوی اصلی)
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
      {/* هدر */}
      <View style={{ padding: 20, backgroundColor: colors.primary, alignItems: 'center' }}>
        <Text style={{ color: 'white', fontSize: 24, fontWeight: 'bold' }}>🏆 باشگاه کشتی</Text>
      </View>

      {/* وضعیت محدودیت */}
      {!isActivated && (
        <View style={styles.limitContainer}>
          <Text style={{ color: colors.warning, fontWeight: 'bold' }}>{studentCount}/10 شاگرد</Text>
          <Text style={{ color: colors.text }}>{10 - studentCount} تا مونده</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Activation')}>
            <Text style={{ color: colors.primary, fontWeight: 'bold' }}>فعال‌سازی</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* منوی اصلی */}
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <View style={{ padding: 16 }}>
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
            title="رده‌بندی سنی"
            icon="📊"
            color={colors.accent}
            onPress={() => navigation.navigate('AgeCategory')}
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
            comingSoon={true}
          />
        </View>
      </ScrollView>
    </View>
  );
};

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
        <Stack.Screen name="StudentsList" component={StudentsListScreen} options={{ title: '📋 لیست شاگردان' }} />
        <Stack.Screen name="AddStudent" component={StudentForm} options={{ title: '➕ افزودن شاگرد' }} />
        <Stack.Screen name="StudentProfile" component={StudentProfileView} options={{ title: '📋 پروفایل شاگرد' }} />
        <Stack.Screen name="EditStudent" component={StudentForm} options={{ title: '✏️ ویرایش شاگرد' }} />
        <Stack.Screen name="Finance" component={FinanceScreen} options={{ title: '💰 مدیریت مالی' }} />
        <Stack.Screen name="Attendance" component={AttendanceScreen} options={{ title: '📅 حضور و غیاب' }} />
        <Stack.Screen name="AgeCategory" component={AgeCategoryScreen} options={{ title: '⚙️ رده‌بندی سنی' }} />
        <Stack.Screen name="Activation" component={ActivationScreen} options={{ title: '🔐 فعال‌سازی' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
