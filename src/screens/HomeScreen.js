import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, FlatList, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../constants/colors';
import { isAppActivated, getStudentCount } from '../utils/activation';

const HomeScreen = ({ navigation }) => {
  const [students, setStudents] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [isActivated, setIsActivated] = useState(false);
  const [studentCount, setStudentCount] = useState(0);

  const loadStudents = async () => {
    try {
      const data = await AsyncStorage.getItem('students');
      if (data) {
        const studentsData = JSON.parse(data);
        setStudents(studentsData);
        setStudentCount(studentsData.length);
      }
    } catch (error) {
      console.log('خطا در لود:', error);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    const checkStatus = async () => {
      const activated = await isAppActivated();
      setIsActivated(activated);
    };
    checkStatus();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadStudents();
    });
    return unsubscribe;
  }, [navigation]);

  // کارت‌های اصلی (افقی)
  const MainCards = () => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingVertical: 16, paddingHorizontal: 8 }}>
      {/* کارت شاگردان */}
      <TouchableOpacity
        style={styles.mainCard}
        onPress={() => navigation.navigate('StudentsList')}
      >
        <View style={[styles.cardIcon, { backgroundColor: colors.primary }]}>
          <Text style={styles.cardIconText}>👥</Text>
        </View>
        <Text style={styles.cardTitle}>مدیریت شاگردان</Text>
        <Text style={styles.cardSubtitle}>{studentCount} شاگرد</Text>
        {!isActivated && (
          <View style={styles.limitBadge}>
            <Text style={styles.limitText}>{studentCount}/10</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* کارت مالی */}
      <TouchableOpacity
        style={styles.mainCard}
        onPress={() => navigation.navigate('Finance')}
      >
        <View style={[styles.cardIcon, { backgroundColor: colors.gold }]}>
          <Text style={styles.cardIconText}>💰</Text>
        </View>
        <Text style={styles.cardTitle}>مدیریت مالی</Text>
        <Text style={styles.cardSubtitle}>شهریه و بدهی‌ها</Text>
        <View style={[styles.badge, { backgroundColor: colors.success }]}>
          <Text style={styles.badgeText}>فعال</Text>
        </View>
      </TouchableOpacity>

      {/* کارت درمانی (Coming Soon) */}
      <TouchableOpacity style={[styles.mainCard, styles.comingSoonCard]}>
        <View style={[styles.cardIcon, { backgroundColor: colors.accent }]}>
          <Text style={styles.cardIconText}>🩺</Text>
        </View>
        <Text style={styles.cardTitle}>حرکات درمانی</Text>
        <Text style={styles.cardSubtitle}>آسیب‌ها و تراپی</Text>
        <View style={[styles.badge, { backgroundColor: colors.warning }]}>
          <Text style={styles.badgeText}>به زودی</Text>
        </View>
      </TouchableOpacity>

      {/* کارت اخبار */}
      <TouchableOpacity style={[styles.mainCard, styles.comingSoonCard]}>
        <View style={[styles.cardIcon, { backgroundColor: colors.secondary }]}>
          <Text style={styles.cardIconText}>📰</Text>
        </View>
        <Text style={styles.cardTitle}>اخبار فدراسیون</Text>
        <Text style={styles.cardSubtitle}>آخرین خبرها</Text>
        <View style={[styles.badge, { backgroundColor: colors.warning }]}>
          <Text style={styles.badgeText}>به زودی</Text>
        </View>
      </TouchableOpacity>

      {/* کارت مقایسه */}
      <TouchableOpacity style={[styles.mainCard, styles.comingSoonCard]}>
        <View style={[styles.cardIcon, { backgroundColor: colors.dark }]}>
          <Text style={styles.cardIconText}>📊</Text>
        </View>
        <Text style={styles.cardTitle}>گزارشات و مقایسه</Text>
        <Text style={styles.cardSubtitle}>نمودار پیشرفت</Text>
        <View style={[styles.badge, { backgroundColor: colors.warning }]}>
          <Text style={styles.badgeText}>به زودی</Text>
        </View>
      </TouchableOpacity>
    </ScrollView>
  );

  // کارت هر شاگرد (عمودی)
  const StudentCard = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.studentCard,
        { borderRightColor: item.payments?.some(p => !p.paid) ? colors.danger : colors.success }
      ]}
      onPress={() => navigation.navigate('StudentProfile', { student: item })}
      onLongPress={() => {
        // نمایش پاپ‌آپ با اطلاعات کامل
        Alert.alert(
          item.name,
          `📞 ${item.phone || 'ندارد'}\n⚖️ وزن: ${item.weight || '?'} kg\n🎂 سن: ${item.birthDate || '?'}\n🥋 سطح: ${item.levelTitle || 'مبتدی'}\n💰 وضعیت: ${item.payments?.some(p => !p.paid) ? 'بدهکار' : 'تسویه'}`,
          [{ text: 'باشه' }]
        );
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontSize: 18, fontWeight: 'bold', textAlign: 'right' }}>
          {item.name} {item.isSenior ? '⭐' : ''}
        </Text>
        <View style={[styles.paymentBadge, { backgroundColor: item.payments?.some(p => !p.paid) ? colors.danger : colors.success }]}>
          <Text style={{ color: 'white', fontSize: 12 }}>
            {item.payments?.some(p => !p.paid) ? 'بدهکار' : 'تسویه'}
          </Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
        <Text style={{ color: 'gray' }}>{item.phone}</Text>
        <View style={{ flexDirection: 'row' }}>
          <Text style={{ color: colors.primary, marginLeft: 8 }}>{item.weight || '?'}kg</Text>
          <Text style={{ color: colors.accent }}>{item.levelTitle || 'مبتدی'}</Text>
        </View>
      </View>

      {item.strengths?.length > 0 && (
        <View style={{ flexDirection: 'row', marginTop: 8, flexWrap: 'wrap' }}>
          <Text style={{ color: colors.success, fontSize: 12 }}>✅ {item.strengths.slice(0, 2).join(' • ')}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  // فیلتر شاگردان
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

      {/* کارت‌های اصلی افقی */}
      <MainCards />

      {/* لیست شاگردان */}
      <FlatList
        data={filteredStudents}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <StudentCard item={item} />}
        ListHeaderComponent={
          <Text style={{ fontSize: 18, fontWeight: 'bold', textAlign: 'right', padding: 16 }}>
            📋 لیست شاگردان ({filteredStudents.length})
          </Text>
        }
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
          alignItems: 'center',
          zIndex: 1000,
          elevation: 10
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

const styles = {
  mainCard: {
    backgroundColor: 'white',
    width: 140,
    height: 160,
    borderRadius: 16,
    padding: 12,
    marginHorizontal: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  comingSoonCard: {
    opacity: 0.6,
  },
  cardIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardIconText: {
    fontSize: 24,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  cardSubtitle: {
    fontSize: 12,
    color: 'gray',
    textAlign: 'center',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 4,
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
  },
  limitBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: colors.warning,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  limitText: {
    color: 'white',
    fontSize: 10,
  },
  studentCard: {
    backgroundColor: 'white',
    margin: 8,
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
    borderRightWidth: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  paymentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
};

export default HomeScreen;
